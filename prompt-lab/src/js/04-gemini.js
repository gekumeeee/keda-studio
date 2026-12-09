/* =====================================================================
   GEMINI
   ===================================================================== */
let modelCache=null;
async function pickModels(key){
  if(modelCache)return modelCache;
  let list=[];
  try{
    const r=await fetch('https://generativelanguage.googleapis.com/v1beta/models?pageSize=200',{headers:{'x-goog-api-key':key}});
    const j=await r.json().catch(()=>({}));
    if(!r.ok)throw new Error((j.error&&j.error.message)||('خطأ '+r.status));
    const ver=n=>parseFloat((n.match(/gemini-(\d+(?:\.\d+)?)/)||[0,0])[1]);
    const names=(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent'))
      .map(m=>m.name.replace(/^models\//,'')).filter(n=>/^gemini-\d+(\.\d+)?-flash(-lite)?$/.test(n));
    const flash=names.filter(n=>!n.endsWith('-lite')).sort((a,b)=>ver(b)-ver(a));
    const lite=names.filter(n=>n.endsWith('-lite')).sort((a,b)=>ver(b)-ver(a));
    list=flash.slice(0,1).concat(lite,flash.slice(1));
  }catch(e){if(/API key|permission|denied|invalid/i.test(String(e.message)))throw e;}
  const custom=store.get('gm','');
  if(custom&&!/^gemini-2\./.test(custom))list=[custom].concat(list.filter(m=>m!==custom));
  list=list.concat(['gemini-flash-latest','gemini-flash-lite-latest','gemini-3.5-flash-lite']);
  modelCache=[...new Set(list)].slice(0,5);
  return modelCache;
}
function hasKey(){return !!store.get('gk','');}
/* السرعة: موديلات Gemini الجديدة بتفكّر قبل ما ترد، ودا بياخد 10–30 ثانية.
   الأفكار والبرومبت مش محتاجين تفكير طويل، فبنقفله أو نخليه في الأقل.
   كل موديل بيقبل إعداد مختلف، فبنجرّب بالترتيب ونفتكر اللي اشتغل. */
const THINK_OK={};
function thinkOptions(model){
  if(model in THINK_OK)return [THINK_OK[model]];
  if(/gemini-2\.5-flash/.test(model))return [{thinkingBudget:0},null];
  if(/gemini-(1\.|2\.0)/.test(model))return [null];
  return [{thinkingLevel:'minimal'},{thinkingLevel:'low'},{thinkingBudget:0},null];
}
const GEMINI_TIMEOUT=30000,GEMINI_DEADLINE=60000; // لكل طلب، وللمحاولات كلها
async function callModel(model,key,body){
  for(const think of thinkOptions(model)){
    const cfg=Object.assign({},body.generationConfig);
    if(think)cfg.thinkingConfig=think;
    const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),GEMINI_TIMEOUT);
    let r;
    try{
      r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {method:'POST',headers:{'Content-Type':'application/json','x-goog-api-key':key},body:JSON.stringify(Object.assign({},body,{generationConfig:cfg})),signal:ctl.signal});
    }finally{clearTimeout(timer);}
    let j={};try{j=await r.json();}catch(e){}
    const msg=(j.error&&j.error.message)||'';
    // الموديل مش بيقبل الإعداد دا: جرّب اللي بعده
    if(r.status===400&&think&&/think/i.test(msg))continue;
    if(r.ok)THINK_OK[model]=think;
    return {r,j};
  }
  return {r:{ok:false,status:400},j:{error:{message:'thinking config rejected'}}};
}
async function gemini(system,user,schema){
  const key=store.get('gk','');
  if(!key){openSettings('اربط Gemini الأول عشان الخاصية دي.');throw new Error('حط مفتاح Gemini المجاني الأول من «ربط Gemini»');}
  const body={systemInstruction:{parts:[{text:system}]},contents:[{role:'user',parts:[{text:user}]}],
    generationConfig:Object.assign({temperature:1},schema?{responseMimeType:'application/json',responseSchema:schema}:{})};
  const models=await pickModels(key);
  let r=null,j={},lastErr='',lastModel='',quota=true,fatal=false;
  const t0=Date.now(),late=()=>Date.now()-t0>GEMINI_DEADLINE;
  for(let round=0;round<3&&!(r&&r.ok)&&!fatal&&!late();round++){
    if(round){setStat(`Gemini مزحوم، بحاول تاني (${round}/2)…`,'busy');await new Promise(res=>setTimeout(res,1500*round));}
    let busy=false;
    for(const model of models){
      if(late())break;
      lastModel=model;
      try{({r,j}=await callModel(model,key,body));}
      catch(e){lastErr=e&&e.name==='AbortError'?'Gemini اتأخر في الرد':'مفيش اتصال بالنت';busy=true;r=null;quota=false;continue;}
      if(r.ok){modelCache=[model].concat(models.filter(m=>m!==model));break;}
      lastErr=(j.error&&j.error.message)||('خطأ '+r.status);
      if(r.status!==429)quota=false;
      if(r.status===429||r.status>=500||/high demand|overloaded|unavailable/i.test(lastErr))busy=true;
      if(r.status===401||r.status===403||/API key/i.test(lastErr)){fatal=true;break;}
    }
    if(!busy)break;
  }
  if(!r||!r.ok){
    const head=quota?'خلصت الحصة المجانية دلوقتي':(/high demand|overloaded|unavailable/i.test(lastErr)?'Google مزحومة دلوقتي':'حصل خطأ');
    throw new Error(`${head} [${lastModel}: ${String(lastErr).slice(0,140)}]`);
  }
  const ps=(((j.candidates||[])[0]||{}).content||{}).parts||[];
  const t=ps.filter(x=>!x.thought).map(x=>x.text||'').join('').trim();
  if(!t)throw new Error('الرد جه فاضي، جرّب تاني');
  return t;
}

const IDEA_SYSTEM=`You are the creative director of the best Cairo studio making key-art posters for Egyptian teachers. The look is premium key art built around the teacher's face, from relaxed and classy to big-budget movie poster. The image has NO text: a designer adds a big 3D Arabic title later in the lower part, so the picture must carry the idea on its own.

What our best posters look like (study the pattern, never copy them):
- "Students' performance in the monthly exam": an extreme close-up of the smiling teacher, a battle-worn steel sword crossing the frame diagonally right in front of the face, half of the face lit by fire and sparks in orange, the other half in cool purple smoke.
- "One match is enough, start small": the teacher in a dark hood, a lit match held up beside the cheek, its flame lighting the face, a cosmic background with burning planets and stars.
- "First-year schedule": a horror-movie mood, the teacher smiling while lifting a hockey-style mask up onto the forehead, holding an axe, a red and blue haunted-forest glow behind.
- "Start of the payment" for first year: the teacher's smiling face inside an astronaut helmet, a planet reflected on the curved visor, deep space around.
- "Every attempt deserves credit": a giant side profile of the teacher in teal fog, and inside the head a tiny lone figure on a cliff edge throwing pebbles (double exposure).
- "Monthly review is on the platform": the top of the head opens like a lid and a phone with the platform plus paper notes pop out, a cozy blurred study behind.
- "Proud of our champions" (biology): the teacher smiling, a toy skeleton in a cowboy hat riding a toy dinosaur on the shoulder, DNA strands and a dark red forest behind.
- "Review is on YouTube": a wide selfie from inside a red-lit car, the hand pushed toward the lens.

The recipe:
1. ONE hero element that IS the message: a real, photographable object or effect, physically interacting with the teacher's face, head or hands (held beside the face, crossing the frame in the foreground, worn on the head, reflected in glasses or a visor, opening from the head, a double exposure inside the silhouette). Pick it from a metaphor, an Egyptian expression, a movie genre or the subject itself. It must make sense for THIS subject and THIS purpose.
2. The FACE is the poster: tight framing (extreme close-up or head-and-shoulders), the face 45 to 65% of the frame, eyes sharp, intense direct eye contact, a confident subtle smile or a calm intense look (not a cheesy laugh).
3. The background is an atmosphere, not a set: smoke, fog, embers and sparks, nebula and planets, rain, light rays, or the soft bokeh of a real place that fits the concept. Two or three depth layers and floating particles.
4. Light and color: light that fits the mood (soft and clean for relaxed ideas, dramatic for epic ones), a sculpting key and a colored rim, the hero element throwing its own light (fire glow, screen glow, sparks). A bold two-tone grade (warm orange vs cool purple or blue) or a rich monochrome (teal, deep red, blue). Deep blacks, the face clean and readable.
5. The OUTFIT IS PART OF THE IDEA, always: dress the teacher the way a film costume designer would dress this exact concept, as a stylish, believable, premium version, never a cheap party costume. Examples: a cosmic idea gets a dark hoodie with the hood up; a horror idea gets a distressed rugged jacket; a space idea gets a real astronaut suit; a detective idea gets a shirt with leather suspenders and a holster; a calm study idea gets a cream hoodie; a tea-and-revision idea gets a cozy knit cardigan. Real fabric and texture, toned to the palette, and the face stays the star.
6. Layout: the lower quarter darker and calmer for the title, the top corners clean for logos.
7. Made for social media thumbnails: each idea must read in ONE second at a small size: one face, one hero element, one clear color contrast, an uncluttered calm background. Prefer RELAXED, classy, pleasant moods ("رايق"): soft clean light, gentle gradients, cozy real places in bokeh, warm smiles, elegant minimal compositions. Use dark epic moods only where the idea really needs them.

Hard rules:
- Photoreal and buildable: real materials, believable light. No cartoon look, no glowing holograms, no brains with gears, no lightbulbs above heads, no generic AI fantasy clutter.
- NO text, letters, numbers, logos, signs or brand names anywhere. Screens and papers show only abstract marks.
- No real celebrities, no copyrighted characters, no religious figures; be respectful with religious topics. Horror and action moods stay playful, never gory: no blood, no wounds.
- The 4 ideas must be truly DIFFERENT from each other: different hero elements, different outfits, different moods, different color grades and different cameras.

Fields (all required):
- n: catchy Arabic name, 2 to 4 words, Egyptian colloquial.
- angle: the technique in Arabic, 2 to 3 words.
- d: one Arabic line of what we see, naming the hero element (max 14 words).
- hook: one Arabic line on why it works (max 14 words).
- title: a punchy Egyptian Arabic headline (max 5 words) the designer adds later; puns welcome.
- s: English, 2 to 3 sentences: the hero element and exactly how it sits against the face, the atmospheric background, the light and the color grade. Do not describe the clothes.
- action: English, the pose, the gesture and the expression. Whenever the hand-held or worn hero element is involved, write exactly "the main prop" instead of naming it.
- outfits: 3 outfits following rule 5, all tied to THIS idea (the first fits best, with fabric, color and one styling detail). props: 3 versions of the hero element, the first is the best. details: 3 atmosphere touches (particles, smoke, light effects). Each item is {ar: short Egyptian Arabic label, en: English phrase for an image prompt}.
- pal: the id of the best palette from the list given by the user.
- cam: one camera id, each idea a DIFFERENT one: hero (face fills the frame, 85mm), classic (head-and-shoulders, 85mm), profile (side profile, 85mm), tele (three-quarter, 85mm), frame (the hero element blurred in the foreground, 50mm), reach (the element pushed toward a 35mm lens), low (slightly low and heroic), selfie (wide selfie, only when the idea is a selfie), dutch (tilted, action), seated (half body, only when needed).
- comp: "none" in most ideas. Use a second character id (students, student, parent, elder, kid, colleague, mascot, pet, skeleton, scientist, twin, hand) only when it IS the hero element.
- mood: "calm" for relaxed, bright, clean or cozy ideas, "epic" for dark dramatic cinematic ones.
Return JSON only.`;
const PAIR={type:'OBJECT',properties:{ar:{type:'STRING'},en:{type:'STRING'}},required:['ar','en']};
const IDEAS_SCHEMA={type:'ARRAY',items:{type:'OBJECT',properties:{
  n:{type:'STRING'},angle:{type:'STRING'},d:{type:'STRING'},hook:{type:'STRING'},title:{type:'STRING'},
  s:{type:'STRING'},action:{type:'STRING'},pal:{type:'STRING'},cam:{type:'STRING'},comp:{type:'STRING'},
  mood:{type:'STRING',enum:['calm','epic']},outfits:{type:'ARRAY',items:PAIR},props:{type:'ARRAY',items:PAIR},details:{type:'ARRAY',items:PAIR}},
  required:['n','angle','d','hook','title','s','action','pal','outfits','props','details']}};
function toIdea(x,k){
  const pairs=a=>(Array.isArray(a)?a:[]).filter(p=>p&&p.ar&&p.en).slice(0,4).map(p=>[String(p.ar),String(p.en)]);
  return {key:'ai:'+k,n:String(x.n),d:String(x.d||''),s:String(x.s),action:String(x.action||''),hook:String(x.hook||''),
    title:String(x.title||''),angle:String(x.angle||''),pal:x.pal,isAI:true,mood:x.mood==='calm'?'calm':'epic',cam:CAM_PRESETS.some(c=>c.id===x.cam)?x.cam:undefined,comp:COMPANIONS.some(c=>c.id===x.comp&&c.id!=='none')?x.comp:undefined,ai:{outfits:pairs(x.outfits),props:pairs(x.props),details:pairs(x.details)}};
}
async function aiIdeas(count,extra){
  const sb=subj(),pur=S.purposes.map(id=>by(PURPOSES,id).l).join(' + ')||'غير محدد';
  const avoid=S.aiIdeas.map(i=>i.n).slice(0,30).join('، ');
  const user=[
    `Client request (Arabic): "${S.q||S.customText}"`,
    `Subject: ${sb.l} (${sb.en})`,`Purpose: ${pur}`,
    `Creative direction: ${by(DIRS,S.dir).en}`,`Boldness: ${by(BOLD,S.bold).en}`,
    `Number of ideas: ${count}`,
    `Palettes (choose one id for "pal"):\n${allPals().map(p=>p.id+': '+p.en).join('\n')}`,
    brandPal()?'The teacher has brand colors: use pal "brand" for every idea.':'',
    personaLines().length?'Teacher notes: '+personaLines().join(' '):'',
    S.reqP&&S.reqP.palette?`The client asked for these colors: ${S.reqP.palette.en}. Use pal "custom" for every idea.`:'',
    avoid?`Do NOT repeat or closely resemble these earlier ideas: ${avoid}`:'',
    extra||''
  ].filter(Boolean).join('\n');
  const txt=await gemini(IDEA_SYSTEM,user,IDEAS_SCHEMA);
  let arr=null;
  try{arr=JSON.parse(txt);}catch(e){const m=txt.match(/\[[\s\S]*\]/);if(m){try{arr=JSON.parse(m[0]);}catch(_){}}}
  if(!Array.isArray(arr))throw new Error('الرد مش مفهوم، جرّب تاني');
  const stamp=Date.now();
  const list=arr.filter(x=>x&&x.n&&x.s).map((x,i)=>toIdea(x,stamp+'-'+i));
  if(!list.length)throw new Error('مفيش أفكار في الرد، جرّب تاني');
  return list;
}
const PROMPT_SYSTEM=`You are an expert prompt engineer for photorealistic image generation (Gemini image / Nano Banana, GPT image, Midjourney). You receive a draft poster prompt. Rewrite it to get the strongest possible image:
- Keep every constraint: the face-reference instruction, aspect ratio and size, the palette with HEX values, lens, angle and lighting choices, the clean title space if present, and the strict NO TEXT rule (no letters, numbers, logos).
- Make the scene concrete and physically coherent: say where things are (foreground, midground, background), what the light hits, materials and textures, the exact gesture and expression. Fix contradictions; remove filler and cliches.
- Aim for a big-budget movie-poster portrait: the face large and razor sharp with intense eye contact, ONE hero element interacting with the face or hands and lighting it, an atmospheric background (smoke, sparks, fog, bokeh), dramatic side key plus colored rim, a bold two-tone or monochrome grade, high-end retouch with real pores. Simple dark real clothes, never costumes unless asked.
- Keep the same format as the draft: plain prose for prose, the same JSON keys for JSON, and Midjourney syntax with the same parameters at the end for Midjourney.
Return only the improved prompt.`;
async function improve(){
  const cur=S.draft;if(!cur)return;
  const out=await gemini(PROMPT_SYSTEM,cur,null);
  if(cur!==S.draft)return;
  S.improved=out.replace(/^```[a-z]*\s*/i,'').replace(/```\s*$/,'').trim();S.showOrig=false;
  renderImproved();toast('البرومبت اتحسّن ✨');
}
async function runAI(fn,btn,where){
  const old=btn?btn.innerHTML:'';
  if(btn){btn.disabled=true;btn.innerHTML='<span class="spin"></span> بيفكر…';}
  statTarget=where||'aiStatus';
  setStat(statTarget==='rstat'?'Gemini بيحسّن البرومبت…':(statTarget==='cstat'?'Gemini بيكتب الكابشن…':'Gemini بيجهّز 4 أفكار…'),'busy',statTarget);
  const target=statTarget;
  try{await fn();setStat('','',target);}
  catch(e){setStat(String(e.message||e),'err',target);}
  finally{if(btn){btn.disabled=false;btn.innerHTML=old;}statTarget=null;}
}
/* 4 أفكار بس: دفعتين بالتوازي (2 + 2) بتقنيات وزوايا مختلفة. كل فكرة
   بتظهر أول ما توصل، ولحد ما الأربعة يخلصوا الصفحة بتوضّح اللي جهز واللي
   لسه (S.aiLoading = عدد الدفعات اللي لسه، S.aiGot = الأفكار اللي وصلت). */
const IDEA_BATCHES=[
  'Make 2 RELAXED ideas (mood "calm"): clean, classy and pleasant, soft light, made for a calm social-media thumbnail; one built on an Egyptian expression or a cozy real-life moment, one built on a single beautiful object held beside the face. Choose cameras only from: classic, tele, reach, hero.',
  'Make these ideas: one cinematic movie-genre idea (mood "epic"), and one clever but clean photo-manipulation (double exposure, an opening head, a reflection or giant scale, any mood). Choose cameras only from: hero, profile, frame, low, dutch, selfie.'
];
const IDEAS_TOTAL=4;
function autoIdeas(more){
  const id=++S.reqId,old=more?S.aiIdeas:S.aiIdeas.filter(x=>x.orig);
  let got=[],pending=IDEA_BATCHES.length;
  S.aiLoading=pending;S.aiGot=0;S.page=0;renderIdeas();
  const show=()=>{S.aiIdeas=old.filter(x=>x.orig).concat(got,old.filter(x=>!x.orig));S.aiGot=got.length;S.page=0;};
  return runAI(async()=>{
    const per=IDEAS_TOTAL/IDEA_BATCHES.length;
    const res=await Promise.allSettled(IDEA_BATCHES.map(extra=>aiIdeas(per,extra).then(fresh=>{
      if(id!==S.reqId)return;
      got=got.concat(fresh.slice(0,per));show();
    }).finally(()=>{if(id===S.reqId){S.aiLoading=--pending;renderIdeas();}})));
    if(id!==S.reqId)return;
    if(!got.length){const f=res.find(x=>x.status==='rejected');if(f)throw f.reason;}
    toast(got.length>=IDEAS_TOTAL?'الأربع أفكار جاهزين ✓':`جهز ${got.length} من ${IDEAS_TOTAL}`);
  },null,'aiStatus');
}
function autoImproveOn(){return store.get('gauto','1')==='1';}
function maybeAutoImprove(){if(hasKey()&&autoImproveOn()&&S.idea)runAI(improve,null,'rstat');}
/* فكرة المستخدم: يفهمها فوراً، ولو Gemini متربط يكمّل الناقص ويحافظ على اللي اتقال */
function aiRefine(v,P,btn){
  return runAI(async()=>{
    const extra=`The client described their OWN idea (Arabic): "${v}".\nKeep its core and EVERY explicit choice they made${P.summaryEn?' ('+P.summaryEn+')':''}. Fill only what is missing (setting, set pieces, light, composition, action) so it becomes ONE concrete, photographable, well-designed concept. If the client named an outfit or a hand-held object, make it the FIRST item of outfits/props.${P.palette?' Use pal "custom".':''}`;
    const [idea]=await aiIdeas(1,extra);
    if(S.customText!==v)return;
    Object.assign(idea,{parsed:P,orig:v,key:'ai:u:'+Date.now()});
    applyIdea(idea);applyParsed(P);
    S.aiIdeas=[idea].concat(S.aiIdeas.filter(x=>!x.orig));
    renderIdeas();renderDetails();toast('Gemini كمّل فكرتك ✦');maybeAutoImprove();
  },btn,'aiStatus');
}
function useCustom(v,btn){
  const P=parseIdea(v);
  S.customText=v;
  const t=norm(v),toks=tokens(v),sb=SUBJECTS.find(s=>s.kw.some(k=>hit(t,toks,k)));
  if(sb&&S.subject==='other')S.subject=sb.id;
  applyIdea(customIdeaFrom(v,P));applyParsed(P);
  renderIdeas();renderDetails();afterPick(true);
  return hasKey()?aiRefine(v,P,btn):Promise.resolve();
}

