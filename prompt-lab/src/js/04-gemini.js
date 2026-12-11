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

const IDEA_SYSTEM=`You are the creative director of a top Cairo agency that makes viral social-media posters for Egyptian teachers, education centers and online platforms. Every poster is a real photo of the teacher composited into ONE cinematic, photographable scene. The image contains NO text at all, so the idea must read instantly from the picture alone.

Study why these real viral posters work:
- Chemistry, "booking is open": the teacher in a yellow hazmat suit happily waving a blue-gloved hand in front of a desert nuclear plant with palm trees. Chemistry danger flipped into a warm welcome.
- English, "everything is under control": Big Ben and the Statue of Liberty half-buried in Egyptian desert sand; the teacher with a scarf over their chin holds an hourglass. The foreign language world brought home; time is controlled.
- Chemistry lesson "changes of state": a 1970s Egyptian living room, red tarboosh, old TV and gramophone. Nostalgic Egyptian humor.
- "Special vacation": a burgundy monochrome school-locker room, calendar pages flying, the teacher grinning with a game controller and a tiny Lego version of themselves.
- "A cup of tea and two serious hours": a retro room, striped rugby shirt, the teacher holds an alarm clock and offers a cup of tea to the camera.
- New group schedule: a blue room, the teacher holds a vintage alarm clock to their ear like a phone.

House style for the LOOK (seen in the latest viral posters; the idea itself must stay tied tightly to the subject and the purpose, so choose a metaphor world that makes sense for THIS subject, never a random one): a big, smiling, confident face placed inside an unexpected, larger-than-life world that is a visual METAPHOR for the message. Examples: a Japanese pagoda and giant full moon for a "first lesson" ; a graveyard with a haunted house for "chapter one" ; the teacher holding a magnifying glass in a detective office for "check your mistakes" ; boxing gloves behind a blurred cage wire for "how were the exams" ; giant cinema seats overgrown with plants and flowers for "understanding comes with time" ; a pirate ship seen from above while pointing a microphone at the camera for "ask the teacher" ; a red carpet seen from high above with a ring of photographers for "new number" ; a beach at sunset with a tea teapot for "your result is coming, relax" ; a tilted museum display case with old books for "year highlights" ; a hole in the ground with roots and a hand reaching out for "rescue". Camera is often wide-angle and high above (selfie-like) or low and heroic, with one blurred object right at the lens and the lower third calm and dark for a title. Always keep ONE dominant color plus one warm accent.

Latest references: warm, believable real interiors (a cozy living room with lamps and bookshelves, a sunlit classroom, a classy office with a leather chair and a city window, inside a school bus full of cheering students), the teacher in a medium or close shot smiling at the camera, often holding TWO things (one in each hand) or a phone with a glowing notification toward the lens; a cute glossy 3D mascot on the shoulder; a parrot or a funny skeleton beside them; students in the background; a hand entering the frame with a clapperboard; peeking through window blinds; a top-down shot looking up with a hand on the chin.

Creative techniques (use a DIFFERENT technique for each idea):
1. Egyptian pop culture: everyday Egyptian life, classic Egyptian cinema or TV moods, street culture (no real people, no logos).
2. Literal visual pun of an Egyptian expression tied to the request (e.g. "الامتحان على الأبواب" becomes exam papers piled against a giant old wooden door the teacher is holding shut).
3. World transplant: bring the subject's world into an Egyptian setting or the reverse (Big Ben in the desert).
4. Cinematic genre: heist, space mission, sports final, war room, detective, survival, rescue.
5. Scale play: one everyday object made giant, still buildable as a real set.
6. Retro nostalgia: 60s to 90s Egyptian homes, schools, radio, TV, ads aesthetics.
7. Role swap: the teacher becomes a firefighter, pilot, chef, coach, surgeon, conductor, referee whose job mirrors the purpose.
8. Message metaphor world: pick a striking out-of-context world that visually echoes the message (see the house style above).

Hard rules:
- Photographable: a set designer could build it, with real materials and believable light. No glowing magic letters, holograms, galaxies, brains with gears, lightbulbs above heads or generic AI fantasy.
- NO text, letters, numbers, logos, flags with writing, signs or brand names. Screens, boards and papers show only abstract marks.
- No real celebrities, no copyrighted characters, no depiction of prophets or holy figures; be respectful with religious topics.
- The teacher is always the hero, shown in a CLOSE-UP (head to chest, face large, about 40% of the frame height), expressive, with one hand or the nearest prop reaching toward the camera in strong forward perspective. Light and colors must be clean and easy to read: a bright clean face, one dominant color.
- Color discipline: each poster lives in a tight palette of two main colors plus one accent. The outfit must echo the palette. Include one small floating element (dust, paper, petals, sparks, confetti) among the details to add motion.
- Tie each idea tightly to BOTH the subject and the purpose of the request. Avoid generic ideas that could fit any subject.

Fields (all required):
- n: catchy Arabic name, 2 to 4 words, Egyptian colloquial.
- angle: the technique in Arabic, 2 to 3 words.
- d: one Arabic line of what we see (max 14 words).
- hook: one Arabic line on why it works or what the joke is (max 14 words).
- title: a punchy Egyptian Arabic headline (max 5 words) the designer may add later OUTSIDE the image; puns welcome.
- s: English, 2 to 3 sentences: the environment, key set pieces, composition and light. Do not describe the clothes or the handheld object.
- action: English, what the teacher does (pose and gesture). Whenever the hand-held object is involved, write exactly "the main prop" instead of naming it.
- outfits: 3 realistic, specific outfits that a real person in THIS exact scene and role would wear (lab coat in a lab, hi-vis vest at a substation, linen shirt and scarf in the desert, jersey on a pitch, tweed in a library). The first one must fit the idea best, with fabric and a styling detail; never a generic hoodie or plain suit unless the scene truly calls for it. props: 3 options for the main prop, the first one fits the action best. details: 3 small environment touches. Each item is {ar: short Egyptian Arabic label, en: English phrase for an image prompt}.
- pal: the id of the best palette from the list given by the user.
- cam: one camera id, and every idea must use a DIFFERENT one that serves it: classic (medium shot at eye level, 50mm), hero (close-up 35mm), reach (hand or prop pushed toward a 24mm lens), selfie (high wide selfie angle), low (heroic low angle), tele (three-quarter 85mm), top (top-down, the person looks up), frame (shot through something blurred in the foreground), dutch (tilted), seated (sitting, medium shot), pov (low wide POV).
- comp: a second character id or "none": students, student, parent, elder, kid, colleague, mascot, pet, skeleton, scientist, twin, hand. Add one only when it makes the idea clearer or funnier (about one or two of every six ideas).
- The FIRST outfit of each idea must be different from the first outfit of every other idea, and specific to that idea.
Return JSON only.`;
const PAIR={type:'OBJECT',properties:{ar:{type:'STRING'},en:{type:'STRING'}},required:['ar','en']};
const IDEAS_SCHEMA={type:'ARRAY',items:{type:'OBJECT',properties:{
  n:{type:'STRING'},angle:{type:'STRING'},d:{type:'STRING'},hook:{type:'STRING'},title:{type:'STRING'},
  s:{type:'STRING'},action:{type:'STRING'},pal:{type:'STRING'},cam:{type:'STRING'},comp:{type:'STRING'},
  outfits:{type:'ARRAY',items:PAIR},props:{type:'ARRAY',items:PAIR},details:{type:'ARRAY',items:PAIR}},
  required:['n','angle','d','hook','title','s','action','pal','outfits','props','details']}};
function toIdea(x,k){
  const pairs=a=>(Array.isArray(a)?a:[]).filter(p=>p&&p.ar&&p.en).slice(0,4).map(p=>[String(p.ar),String(p.en)]);
  return {key:'ai:'+k,n:String(x.n),d:String(x.d||''),s:String(x.s),action:String(x.action||''),hook:String(x.hook||''),
    title:String(x.title||''),angle:String(x.angle||''),pal:x.pal,isAI:true,cam:CAM_PRESETS.some(c=>c.id===x.cam)?x.cam:undefined,comp:COMPANIONS.some(c=>c.id===x.comp&&c.id!=='none')?x.comp:undefined,ai:{outfits:pairs(x.outfits),props:pairs(x.props),details:pairs(x.details)}};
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
- Keep it natural and photographic (a real photo composite, natural skin), never glossy or over-glowing. Keep the style paragraph: hero person, forward perspective, tight palette, color-graded photo, floating elements, depth.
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
  'Use only creative techniques 1 to 4. Choose cameras only from: classic, hero, reach, selfie, low.',
  'Use only creative techniques 5 to 8. Choose cameras only from: tele, top, frame, seated, pov, dutch.'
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

