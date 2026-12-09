/* =====================================================================
   EXTRAS: كابشن البوست · ملخص للعميل · نسخ مختلفة · حملة · مشاركة · مكتبة
   ===================================================================== */
const subName=()=>{const sb=subj();return sb.id==='other'?'':sb.l.split(' /')[0];};
function gradeOf(q){
  const m=String(q||'').match(/(أولى|اولى|اولي|أولي|تانية|تانيه|ثانية|تالتة|تالته|ثالثة|رابعة|رابعه|خامسة|خامسه|سادسة|سادسه|[1-6])\s*(ثانوي|إعدادي|اعدادي|ابتدائي)/);
  if(m)return m[0];
  if(/ثانوي[ةه] عام[ةه]/.test(q||''))return 'ثانوية عامة';
  return '';
}
const CAP_T={
 schedule:[
  'فتحنا باب الحجز! 📢\nمجموعات {sub}{gr} بدأت، والأماكن محدودة جداً ⏳\nاحجز مكانك من دلوقتي قبل ما المجموعة تكمل 👇\n📍 المكان: [المكان]\n📞 للحجز: [رقم الحجز]',
  'الوقت بيجري والمجموعات بتكمل 🏃\n{who}بيفتح مجموعات {sub} جديدة{gr}.\nابعتلنا رسالة دلوقتي واحجز مكانك 💬\n🗓 المواعيد: [المواعيد]'],
 exam:[
  'الامتحان على الأبواب 🚪📚\nمراجعة نهائية شاملة {sub}{gr} هتلم المنهج كله في حصص مركّزة.\nمتسيبش حاجة للصدفة… احجز مراجعتك 👇\n🗓 [الميعاد]',
  'جاهز للمعركة؟ 🥊\nآخر لفة قبل الامتحان: حل امتحانات، أفكار متوقعة، وتثبيت لكل القوانين.\n{sub}{gr} — الحجز مفتوح دلوقتي.'],
 results:[
  'رفعتوا راسنا 🏆❤️\nألف مبروك لكل أبطالنا في {sub}{gr}، تعبكم ماراحش هدر.\nمنشن صاحبك اللي قفل الامتحان 👇',
  'مبروك يا أبطال 🎉\nنتيجة تفرّح… وده لسه البداية.\nفخورين بيكم جداً، والجاي أحلى ✨'],
 start:[
  'رجعنا 🔥\nسنة جديدة وبداية جديدة في {sub}{gr}.\nابدأ صح من أول حصة، والحجز مفتوح دلوقتي 👇',
  'البداية من هنا ✨\nخطة السنة جاهزة، والمذكرات جاهزة… فاضل انت.\nاحجز مكانك في مجموعات {sub}{gr} 📞 [رقم الحجز]'],
 holiday:[
  'إجازة مستحقة 😎🌴\nخدوا نفسكم وارتاحوا كويس، ونرجع أقوى بعد الإجازة.\nمواعيد الرجوع هتنزل قريب، خليك متابع 🔔'],
 course:[
  'كل اللي محتاجه في مكان واحد 📘\nمذكرة {sub}{gr} الجديدة نزلت: شرح مبسّط، أسئلة متدرجة، وملخصات للمراجعة.\nاطلبها دلوقتي 👇',
  'الخلاصة في إيدك ✍️\nكورس {sub}{gr} الكامل جاهز، من الصفر لحد الامتحان.\nالحجز والاستفسار في الرسائل 💬'],
 lesson:[
  'هنفهمها صح المرة دي 🎯\nشرح جديد في {sub}{gr} نزل دلوقتي.\nشوفه واكتبلنا أصعب جزء في الكومنتات 👇'],
 occasion:[
  'كل سنة وانتم طيبين 🌙✨\nمن كل قلبنا لكل طلابنا وأهاليهم… سنة سعيدة ومليانة نجاح.\n{who}'],
 motiv:[
  'إنت قدها 💪\nمش مهم بدأت إمتى، المهم إنك مكمّل.\nيوم ورا يوم هتوصل، وإحنا معاك للآخر.',
  'كمّل 🔥\nالتعب النهارده هو فرحة النتيجة بكرة.\nاكتب "قدها" في الكومنتات لو مكمّل معانا 👇'],
 intro:[
  'اتعرف عليّا 👋\n{who2}{sub}{gr}.\nهدفي إنك تفهم مش تحفظ، ونوصل للدرجة النهائية سوا 🎯'],
 _:['جاهز للجديد؟ ✨\n{sub}{gr}… تابعونا عشان متفوتكش أي حاجة 🔔']
};
const TITLE_X={schedule:['احجز مكانك','المجموعات بتكمل'],exam:['ليلة الامتحان','آخر مراجعة'],results:['أبطالنا الأوائل','فرحتنا بيكم'],start:['سنة جديدة يا أبطال','أول حصة'],
  holiday:['فصلة وراجعين','استريح شوية'],course:['المذكرة نزلت','من الصفر للامتحان'],lesson:['حلقة جديدة','افهمها صح'],occasion:['عيد سعيد','رمضان كريم'],motiv:['خليك قدها','مفيش مستحيل'],intro:['مستر/مس بتاعك','أهلاً بيكم']};
const TAG_P={schedule:'الحجز_مفتوح',exam:'مراجعة_نهائية',results:'مبروك_للأبطال',start:'سنة_دراسية_جديدة',holiday:'إجازة',course:'مذكرة',lesson:'شرح',occasion:'كل_سنة_وانتم_طيبين',motiv:'إنت_قدها',intro:'اتعرف_عليا'};
function captionPack(){
  if(S.caption&&S.caption.key===(S.idea&&S.idea.key))return S.caption;
  const pid=S.purposes[0]||'_',sub=subName(),gr=gradeOf(S.q),name=(PROFILE.name||'').trim();
  const fill=t=>t.replace(/\{sub\}/g,sub||'المادة').replace(/\{gr\}/g,gr?' '+gr:'').replace(/\{who\}/g,name?name+' ':'').replace(/\{who2\}/g,name?name+' — مدرس ':'مدرس ').replace(/\n{2,}/g,'\n').trim();
  const caps=(CAP_T[pid]||CAP_T._).map(fill);
  const titles=[...new Set([S.idea&&S.idea.title,...(pid!=='_'?by(PURPOSES,pid).titles:[]),...(TITLE_X[pid]||[])].filter(Boolean))].slice(0,6);
  const tags=[sub&&'#'+sub.replace(/\s+/g,'_'),gr&&'#'+gr.replace(/\s+/g,'_'),/(تالت|ثالث|3).*ثانوي|ثانوية عامة/.test(gr)&&'#ثانوية_عامة',TAG_P[pid]&&'#'+TAG_P[pid],name&&'#'+name.replace(/\s+/g,'_'),'#تعليم','#مصر'].filter(Boolean);
  return {key:S.idea&&S.idea.key,titles,caption:caps[hashStr(S.q+(S.idea&&S.idea.key||''))%caps.length],alt:caps,tags:[...new Set(tags)],ai:false};
}
const CAPTION_SYSTEM=`You write Egyptian Arabic social-media copy for teachers in Egypt (Facebook / Instagram posts that accompany a poster).
Return JSON with:
- titles: 5 punchy Egyptian Arabic headlines for the poster, max 5 words each, puns welcome, no emojis.
- caption: 3 to 6 short lines in friendly Egyptian colloquial with a few fitting emojis, a clear call to action. Never invent dates, prices or phone numbers; use placeholders like [الميعاد] or [رقم الحجز] when needed.
- hashtags: 6 to 8 Arabic hashtags with underscores instead of spaces, starting with #.`;
const CAPTION_SCHEMA={type:'OBJECT',properties:{titles:{type:'ARRAY',items:{type:'STRING'}},caption:{type:'STRING'},hashtags:{type:'ARRAY',items:{type:'STRING'}}},required:['titles','caption','hashtags']};
async function aiCaption(){
  const I=S.idea;if(!I)return;
  const user=[`Request (Arabic): "${S.q||S.customText}"`,`Subject: ${subj().l}`,`Purpose: ${S.purposes.map(id=>by(PURPOSES,id).l).join(' + ')||'general'}`,
    gradeOf(S.q)?`Grade: ${gradeOf(S.q)}`:'',PROFILE.name?`Teacher name: ${PROFILE.name}`:'',`Poster idea: ${I.n} — ${I.d}`,I.title?`Suggested headline: ${I.title}`:''].filter(Boolean).join('\n');
  const txt=await gemini(CAPTION_SYSTEM,user,CAPTION_SCHEMA);
  let j=null;try{j=JSON.parse(txt);}catch(e){const m=txt.match(/\{[\s\S]*\}/);if(m)try{j=JSON.parse(m[0]);}catch(_){}}
  if(!j||!j.caption)throw new Error('الرد مش مفهوم، جرّب تاني');
  S.caption={key:I.key,titles:(j.titles||[]).slice(0,6),caption:String(j.caption).trim(),alt:[String(j.caption).trim()],tags:(j.hashtags||[]).map(t=>t.startsWith('#')?t:'#'+t),ai:true};
  renderSidePanel();toast('Gemini كتب الكابشن ✦');
}

/* ---------- ملخص للعميل (بالعربي، للواتساب) ---------- */
function labelOf(list,v){const x=list.find(o=>(o[1]!=null?o[1]:o.id)===v);return x?String(x[0]!=null?x[0]:x.l).replace(/^✓ /,''):'';}
function briefText(){
  const I=S.idea;if(!I)return '';
  const o=options(),pal=by(allPals(),S.palette),cp=captionPack();
  const outfit=labelOf(o.outfits,S.outfit)||S.outfit,prop=labelOf(o.props,S.prop)||S.prop;
  const L=[
    '🎬 فكرة البوستر: '+I.n,
    I.sub?'📍 المكان: '+I.sub+(I.d?' — '+I.d:''):'📝 '+I.d,
    outfit?'👔 اللبس: '+outfit:'',
    prop?'✋ في الإيد: '+prop:'',
    S.comp!=='none'?'👥 معاه: '+by(COMPANIONS,S.comp).l+(S.compRef&&COMP_HUMAN.includes(S.comp)?' (هنحتاج صورته)':''):'',
    '🎨 الألوان: '+pal.n,
    '✨ الستايل: '+by(LOOKS,S.look).l.replace(/^\S+\s/,''),
    '📷 الكاميرا: '+[by(SIDE,S.side).l,by(ANGLE,S.angle).l,by(FRAMING,S.framing).l].join('، '),
    '📐 المقاس: '+by(FORMATS,S.format).l,
    cp.titles[0]?'🔤 العنوان المقترح: '+cp.titles[0]:'',
    'SEP',
    'الصورة من غير أي كتابة، والعنوان بيتحط بعدين في التصميم.'
  ];
  return (PROFILE.name?'لـ '+PROFILE.name+'\n':'')+L.filter(Boolean).join('\n').replace('\nSEP\n','\n\n');
}

/* ---------- snapshots (نسخ مختلفة / حملة / مشاركة / مكتبة) ---------- */
const SNAP_KEYS=['q','subject','purposes','dir','bold','page','idea','theme','outfit','prop','pose','expr','light','details','palette','format','lens','angle','grade','framing','side','place','fg','look','lookTouched','space','customPal','reqP','outfmt','customText','comp','compRef'];
function snap(){const o={};SNAP_KEYS.forEach(k=>o[k]=S[k]);o.cam=Object.assign({},S.cam);return JSON.parse(JSON.stringify(o));}
function restore(o){if(!o)return;SNAP_KEYS.forEach(k=>{if(k in o)S[k]=o[k];});if(o.cam)Object.assign(S.cam,o.cam);S.cam.vf=null;}
function withState(fn){const s=snap();try{return fn();}finally{restore(s);}}

const VARIANTS=[
 {n:'زي ما هي',d:'الإعدادات الحالية بالظبط',set:{}},
 {n:'سيلفي واسع من فوق',d:'عدسة 24mm، زاوية عالية، والإيد قريبة من العدسة',set:{angle:'selfie',lens:'24',framing:'close',side:'l34'}},
 {n:'بطولي من تحت',d:'زاوية منخفضة، نص جسم، وإضاءة درامية',set:{angle:'low',lens:'35',framing:'half',side:'r34',light:'درامية'}},
 {n:'تيليفوتو ناعم',d:'85mm، خلفية مضغوطة، وستايل فاتح',set:{angle:'eye',lens:'85',framing:'close',side:'front',look:'bright',light:'ستوديو نضيفة'}}
];
function variantSet(v){
  const st=Object.assign({},v.set);
  if(st.light)st.light=lab2(LIGHTS,st.light);
  Object.assign(S,st);camFromState();
}
const lab2=(list,l)=>(list.find(x=>x[0]===l)||list[0])[1];
function variantPrompts(){return VARIANTS.map(v=>withState(()=>{variantSet(v);return {v,p:makePrompt(S.outfmt),read:camReadHTML(),look:by(LOOKS,S.look).l};}));}

function campaignItems(pids){
  const used=new Set(),tpl=snap(),out=[];
  pids.forEach(pid=>{
    out.push(withState(()=>{
      S.purposes=[pid];S.page=0;S.aiIdeas=[];
      const list=offlineIdeas().filter(i=>i.world);
      const idea=list.find(i=>!used.has(i.world)&&(S.dir==='mix'||(i.dirs||[]).includes(S.dir)))||list.find(i=>!used.has(i.world))||list[0];
      used.add(idea.world);
      applyIdea(idea);
      ['palette','look','grade','light','format','space','fg','customPal'].forEach(k=>S[k]=tpl[k]);
      const titles=by(PURPOSES,pid).titles;
      return {pid,idea,title:idea.title||titles[0],state:snap(),p:makePrompt(S.outfmt)};
    }));
  });
  return out;
}

/* ---------- share link ---------- */
const b64e=s=>btoa(unescape(encodeURIComponent(s))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const b64d=s=>decodeURIComponent(escape(atob(s.replace(/-/g,'+').replace(/_/g,'/'))));
function shareURL(){const base=/^(https?|file):/.test(location.protocol)?location.href.split('#')[0]:'';return base+'#s='+b64e(JSON.stringify(snap()));}
function readShare(){const m=location.hash.match(/^#s=([\w-]+)/);if(!m)return null;try{return JSON.parse(b64d(m[1]));}catch(e){return null;}}

/* ---------- library ---------- */
const listGet=k=>{try{return JSON.parse(store.get(k,'[]'))||[];}catch(e){return [];}};
const listSet=(k,v)=>store.set(k,JSON.stringify(v));
function addHistory(){if(!S.idea)return;const h=listGet('history');h.unshift({t:S.idea.n,p:currentPrompt(),at:new Date().toLocaleString('ar-EG'),st:snap()});listSet('history',h.slice(0,30));}
function addSaved(){if(!S.idea)return;const h=listGet('saved');h.unshift({t:S.idea.n,p:currentPrompt(),at:new Date().toLocaleString('ar-EG'),st:snap()});listSet('saved',h.slice(0,60));}

