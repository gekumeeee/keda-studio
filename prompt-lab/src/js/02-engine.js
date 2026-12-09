/* =====================================================================
   STATE + HELPERS
   ===================================================================== */
const S={q:'',subject:'other',purposes:[],dir:'mix',bold:'bold',page:0,aiIdeas:[],aiLoading:false,reqId:0,
 idea:null,customText:'',theme:'default',outfit:'',prop:'',pose:'',expr:'',light:'',details:[],palette:'burg',
 format:'45',lens:'35',angle:'eye',grade:'pal',framing:'close',side:'front',place:'center',fg:true,camOpen:true,look:'cine',lookTouched:false,space:true,outfmt:'nb',improved:'',queried:false,draft:'',showOrig:false,
 ui:{acc:{look:true,person:false,cam:false,place:false},tab:'prompt',lib:'saved'},caption:null};
const $=id=>document.getElementById(id);
const by=(a,id)=>a.find(x=>x.id===id)||a[0];
const esc=s=>String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
const norm=t=>t.replace(/[ً-ٟ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase();
const PUNCT=/[،,.!؟?:;"«»()\[\]\-–—/\\]+/g;
const tokens=t=>norm(t).replace(PUNCT,' ').trim().split(/\s+/).map(w=>w.length>4||!/^بال/.test(w)?w.replace(/^(وال|ال|لل|بال)/,''):w);
function hit(t,toks,k){k=norm(k);return k.includes(' ')?t.includes(k):toks.some(w=>w===k||w.startsWith(k));}
const subj=()=>by(SUBJECTS,S.subject);
function hashStr(s){let h=2166136261;for(const c of s){h^=c.charCodeAt(0);h=Math.imul(h,16777619);}return h>>>0;}
function rng(seed){return function(){seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
function shuffle(a,r){a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;}
const mem={};
const store={get(k,d){try{const v=localStorage.getItem(k);if(v)return v;}catch(e){}return mem[k]||d;},set(k,v){mem[k]=v;try{localStorage.setItem(k,v)}catch(e){}}};
/* ---------- teacher profile (brand kit) ---------- */
const PROFILE_DEF={name:'',subject:'',gender:'',hijab:false,style:'any',brandOn:false,colors:['#0B1F3A','#F2EFE6','#FF5C1A'],notes:''};
function loadProfile(){try{return Object.assign({},PROFILE_DEF,JSON.parse(store.get('profile','{}'))||{});}catch(e){return Object.assign({},PROFILE_DEF);}}
let PROFILE=loadProfile();
function saveProfile(p){PROFILE=Object.assign({},PROFILE_DEF,p);store.set('profile',JSON.stringify(PROFILE));}
const hexRgb=h=>{const n=parseInt(String(h).replace('#',''),16);return [n>>16&255,n>>8&255,n&255];};
function colorName(hex){
  const [r,g,b]=hexRgb(hex);let best=null,bd=1e9;
  (typeof COLORS!=='undefined'?COLORS:[]).forEach(c=>{const [R,G,B]=hexRgb(c.hex),d=(r-R)**2*.3+(g-G)**2*.59+(b-B)**2*.11;if(d<bd){bd=d;best=c;}});
  return best?best.en:'custom';
}
function brandPal(){
  if(!PROFILE.brandOn)return null;
  const c=PROFILE.colors.map(x=>String(x).toUpperCase());
  return {id:'brand',n:'ألوان البراند',c,f:[],en:colorName(c[0])+' ('+c[0]+') and '+colorName(c[1])+' ('+c[1]+') with '+colorName(c[2])+' ('+c[2]+') accents'};
}

/* =====================================================================
   DETECTION + OFFLINE CREATIVE ENGINE
   ===================================================================== */
function detect(text){
  const t=norm(text),toks=tokens(text);
  const sb=SUBJECTS.find(s=>s.kw.some(k=>hit(t,toks,k)));
  S.q=text.trim();S.subject=sb?sb.id:(PROFILE.subject||'other');
  S.purposes=PURPOSES.filter(p=>p.kw.some(k=>hit(t,toks,k))).map(p=>p.id);
  S.page=0;S.idea=null;S.customText='';S.aiIdeas=[];S.customPal=null;S.reqP=null;
  S.format=S.purposes[0]==='lesson'?'169':'45';
  S.palette=autoPalette();
}
function autoPalette(){
  if(brandPal())return 'brand';
  const keys=[S.subject,...S.purposes];
  return (PALS.find(p=>p.f.includes(S.subject))||PALS.find(p=>keys.some(k=>p.f.includes(k)))||PALS[0]).id;
}
function themeOf(text){
  const t=norm(text),toks=tokens(text);let best=null,bs=0;
  THEMES.forEach(th=>{const sc=th.kw.filter(k=>kwHit(t,toks,k)).length;if(sc>bs){bs=sc;best=th;}});
  return (best||by(THEMES,'default')).id;
}
function makeCombo(w,a){
  const sb=subj();
  const obj=a.obj||(sb.prop?[sb.propAr,sb.prop]:['كوباية شاي','a cup of tea']);
  const titles=S.purposes.length?by(PURPOSES,S.purposes[0]).titles:[];
  return {key:'c:'+w.ar+'|'+a.ar,n:a.ar,sub:w.ar,d:w.d+' — '+a.d,s:w.en,action:a.en,obj,outfitHint:a.outfit||w.out||null,wdet:w.det||null,ang:w.ang||a.ang||null,gen:!!w.gen,
    th:w.th,world:w.ar,act:a.ar,dirs:[w.dir,a.dir],angle:DIRLABEL[w.dir]||'',title:titles.length?titles[hashStr(w.ar+a.ar)%titles.length]:''};
}
/* كل صفحة 4 أفكار: مكان وأكشن مش متكررين جوه الصفحة، ومش نفس الصفحة اللي قبلها لو أمكن */
function diversify(arr){
  const out=[],rest=[...arr];let pw=new Set(),pa=new Set();
  while(rest.length){
    const uw=new Set(),ua=new Set(),page=[];
    for(const strict of [true,false]){
      for(let i=0;i<rest.length&&page.length<4;){
        const x=rest[i];
        if(!uw.has(x.world)&&!ua.has(x.act)&&(!strict||(!pw.has(x.world)&&!pa.has(x.act)))){page.push(x);uw.add(x.world);ua.add(x.act);rest.splice(i,1);}else i++;
      }
    }
    if(!page.length)page.push(rest.shift());
    out.push(...page);pw=new Set(page.map(x=>x.world));pa=new Set(page.map(x=>x.act));
  }
  return out;
}
function offlineIdeas(){
  const sb=subj(),worlds=sb.worlds.length?sb.worlds:OTHER_WORLDS;
  const acts=S.purposes.length?S.purposes.flatMap(id=>by(PURPOSES,id).acts):GENERIC_ACTS;
  const r=rng(hashStr(S.q+'|'+S.subject+'|'+S.purposes.join()+'|'+S.dir));
  let combos=[];worlds.forEach(w=>acts.forEach(a=>{if(a.styl&&!w.gen)return;if(a.fits&&!a.fits.includes(w.th))return;combos.push(makeCombo(w,a));}));
  combos=shuffle(combos,r);
  if(S.dir!=='mix'){
    const score=c=>(c.dirs[0]===S.dir?2:0)+(c.dirs[1]===S.dir?1:0);
    combos=combos.map((c,i)=>({c,i,s:score(c)})).sort((a,b)=>b.s-a.s||a.i-b.i).map(x=>x.c);
  }
  const spc=diversify(combos.filter(c=>!c.gen)),gnc=diversify(combos.filter(c=>c.gen));
  combos=[];let ia=0,ib=0;
  const gq=[...gnc];
  while(ia<spc.length||gq.length){
    const grp=[];for(let k=0;k<3&&ia<spc.length;k++)grp.push(spc[ia++]);
    if(gq.length){const acts=new Set(grp.map(x=>x.act)),j=gq.findIndex(x=>!acts.has(x.act));grp.push(gq.splice(j<0?0:j,1)[0]);}
    combos.push(...grp);
  }
  const setting=sb.id==='other'?'a fitting setting':sb.en.replace(' teacher','')+' themed setting';
  const hand=shuffle(S.purposes.flatMap(id=>by(PURPOSES,id).ideas),r).map(i=>({...i,key:'h:'+i.n,s:i.s.replace('{setting}',setting)}));
  const out=[];let h=0;
  combos.forEach((c,i)=>{out.push(c);if(i%4===3&&h<hand.length)out.push(hand[h++]);});
  while(h<hand.length)out.push(hand[h++]);
  return diversify(out).concat(GENERAL.map(i=>({...i,key:'g:'+i.n})));
}
function pool(){return S.aiIdeas.concat(offlineIdeas());}
function pageIdeas(){const a=pool(),o=[];if(!a.length)return o;for(let i=0;i<4;i++)o.push(a[(i+S.page*4)%a.length]);return assignVariety(o);}

/* =====================================================================
   IDEA → DETAIL OPTIONS
   ===================================================================== */
/* اللبس المناسب للمكان: أول قاعدة بتطابق وصف المكان بتكسب (من الأخص للأعم) */
const OUTFIT_RULES=[
 [/coffee bar|flask and beaker|barista/,'مريلة باريستا','a barista apron over a rolled-sleeve shirt'],
 [/rainy british football terrace/,'وشاح فريق وجاكيت مشمّع','a wool scarf in team colors over a waxed jacket'],
 [/tennis/,'بولو تنس وهيدباند','a white tennis polo with a sweatband and a visor'],
 [/football|soccer|stadium|scoreboard|pitch/,'تيشيرت منتخب','a plain football jersey with a team-colored scarf'],
 [/athletics track|running track|hurdle/,'جاكيت جري','a lightweight track jacket with a stopwatch lanyard'],
 [/reactor control|mission control|control room|server room/,'قميص مهندس وسماعة','a crisp technician shirt with a headset around the neck'],
 [/operating room|hospital/,'بالطو دكتور وسماعة طبية','a white doctor coat with a stethoscope around the neck'],
 [/chemistry lab|school lab|laboratory|microscope towering/,'بالطو معمل ونضارة أمان','a white lab coat over a shirt with safety glasses pushed up on the head'],
 [/race track|pit lane/,'جاكيت فريق سباق','a racing-team jacket with rolled sleeves and a pit-crew cap'],
 [/rocket launch|space-station|space station/,'بدلة طيران بيضا','a clean white flight suit with a soft collar and a crew cap under the arm'],
 [/amusement park|funfair|ferris|roller/,'جاكيت جامعة ريترو','a retro varsity jacket over a striped tee'],
 [/electrical supplies shop|hanging bulbs/,'قميص شغل وقلم ورا ودنه','a work shirt with rolled sleeves and a pencil behind the ear'],
 [/substation|high-voltage/,'ڤيست فسفوري وخوذة','a high-visibility orange work vest over a work shirt with a hard hat'],
 [/mechanic|hydraulic lift/,'أوفرول ميكانيكي','a blue mechanic coverall with grease smudges and rolled sleeves'],
 [/robotics|pegboard/,'قميص شغل رمادي ونضارة أمان','a grey work shirt with safety glasses on the head'],
 [/drone/,'جاكيت تقني أسود','a black tech jacket with a zip collar'],
 [/network cables|cables grow/,'هودي تقني أسود','a black tech hoodie'],
 [/mobile-repair|kiosk/,'هودي رمادي ومفك','a grey hoodie with a small screwdriver in the chest pocket'],
 [/1990s computer|crt/,'قميص فلانيل','a flannel shirt over a plain tee'],
 [/minimal desk|ultrawide|scandinavian/,'بلوفر ناعم','a plain soft knit sweater'],
 [/circus/,'فراك سيرك أحمر','a red ringmaster tailcoat with gold buttons'],
 [/bank vault/,'بدلة تلت قطع','a sharp dark three-piece suit with a loosened tie'],
 [/stock exchange|trading floor/,'قميص أبيض وكرافتة مفكوكة','a white shirt with a loosened tie and rolled sleeves'],
 [/accountant|ledger|typewriter/,'ستره وأساور كم ونضارة','a knit vest over a shirt with sleeve garters and round glasses'],
 [/coins/,'بدلة غامقة','a crisp dark suit with a gold pocket square'],
 [/skyscraper|boardroom/,'بدلة سليم وياقة مفتوحة','a sharp slim-fit suit with an open collar'],
 [/london underground|double-decker|phone booth/,'ترنش كوت ووشاح','a classic trench coat with a wool scarf'],
 [/tea room/,'جاكيت تويد وكرافتة','a tweed jacket with a knit tie'],
 [/west end|theatre|velvet curtains/,'جاكيت سهرة مخمل','a velvet dinner jacket with a bow tie'],
 [/university library|wooden ladders/,'بليزر تويد','a tweed blazer with elbow patches'],
 [/airport|departure gate/,'جاكيت سفر ووشاح','a smart travel jacket over a tee with a light neck scarf'],
 [/eiffel/,'ترنش كوت وبيريه','a trench coat with a light scarf and a beret'],
 [/paris|french|zamalek|baguette|flower shop/,'بلوزة مقلمة وبيريه','a navy-and-white striped breton top with a beret'],
 [/radio studio/,'قميص ستينات وسماعة','a 1960s wide-collar shirt with a slim tie and headphones around the neck'],
 [/pharaonic|tomb|archaeolog|excavat|dig\b/,'قميص مستكشف وبرنيطة','a khaki explorer shirt with a wide-brim hat'],
 [/natural-history|museum|dinosaur/,'بليزر تويد وبلوفر','a smart tweed blazer over a knit sweater'],
 [/sinai|summit/,'جاكيت جبال وطاقية','a mountaineering jacket with a wool beanie'],
 [/pyramids|desert|dunes|caravan/,'قميص كتان وإيشارب','a loose linen shirt with a cotton scarf around the neck and aviator sunglasses'],
 [/coral|reef|beach|felucca|nile/,'قميص كتان صيفي','a light linen shirt with rolled sleeves and sunglasses on the collar'],
 [/shoreline at sunrise|sunrise/,'بلوفر خفيف على قميص','a light knit sweater over a linen shirt'],
 [/farm|irrigation|buffalo/,'قميص قطن وقبعة قش','a loose cotton shirt with rolled sleeves and a straw hat'],
 [/zoo|jungle|safari/,'قميص سفاري','a khaki safari shirt with a utility vest'],
 [/aquarium/,'تيرتل نك تيل غامق','a dark teal turtleneck'],
 [/chess/,'ستره على قميص أبيض','a tailored waistcoat over a white shirt'],
 [/code-breaking|cipher|1940s/,'ستره صوف أربعينات','a 1940s wool waistcoat with rolled sleeves and a pocket-watch chain'],
 [/book market|second-hand/,'جاكيت كانفاس وكاب','a canvas work jacket with a flat cap'],
 [/souk|merchants|vegetable market|grain/,'قميص قطن مقلم وإيشارب','a striped cotton shirt with rolled sleeves and a loose cotton scarf'],
 [/printing press/,'مريلة حبر','an ink-stained work apron over a rolled-sleeve shirt'],
 [/hedge maze/,'جاكيت تويد وكاب','a tweed jacket with a flat cap'],
 [/exam hall/,'قميص وكرافتة وستره','a plain shirt with a slim tie and a knit vest'],
 [/pull-down wall map|wooden globe/,'جاكيت تويد ستينات','a 1960s tweed jacket with a slim tie'],
 [/kindergarten/,'ستره صوف على قميص','a knit vest over a shirt with a slim tie'],
 [/colorful classroom|toy blocks|playful classroom/,'كارديجان ملون','a colorful cardigan over a bright shirt'],
 [/playground|slide and swings/,'أفرول ملون','bright dungarees over a striped tee'],
 [/toy-like|corner grocery/,'مريلة ملونة','a bright apron over a tee'],
 [/pastel studio/,'بلوفر باستيل','a soft pastel knit sweater'],
 [/dark studio/,'تيرتل نك أسود وجاكيت','a black turtleneck under a dark jacket'],
 [/white studio|seamless studio|one bold color/,'تيشيرت مونوكروم وبليزر','a clean monochrome tee under a tailored blazer'],
 [/ink-splash|manuscript/,'معطف غامق مفتوح','a dark open coat over a black tee'],
 [/debate/,'بليزر كحلي','a navy blazer with an open collar'],
 [/ramadan/,'جلابية كريمي وكارديجان','a cream galabiya with a thin knit cardigan'],
 [/khan el-khalili alley|lanterns/,'قميص كتان وصديري','a loose linen shirt with a woven vest'],
 [/perfume boutique/,'بليزر غامق على قميص حرير','a tailored dark blazer over a silk shirt'],
 [/perfume and spice|spice shop|perfume shop/,'قميص كتان وصديري','a linen shirt with a woven vest'],
 [/pigment|paint/,'مريلة جينز ملطخة ألوان','a paint-splattered denim apron over a tee'],
 [/soap factory/,'مريلة شغل','a canvas work apron over a rolled-sleeve shirt'],
 [/kitchen|gas stove/,'قميص قطن ومريلة مطبخ','a casual cotton shirt with a kitchen apron'],
 [/palace|mashrabiya|baladi|coffeehouse|old cairo cafe|1950s cairo|tram/,'بدلة تلت قطع وطربوش','a vintage three-piece suit with a red tarboosh'],
 [/commander tent|campaign/,'معطف قائد ميداني','a vintage field-commander coat with a leather belt'],
 [/citadel|ramparts/,'معطف طويل ووشاح','a long dark coat with a wool scarf'],
 [/time machine/,'ستره ستيم بانك ونضارة نحاس','a steampunk waistcoat with brass goggles on the forehead'],
 [/floating continents/,'قميص باستيل وأوفرشيرت','a light pastel shirt with a soft overshirt'],
 [/mosque|prayer rug|grandparent|dome/,'جلابية بيضا وطاقية','a simple white galabiya with a knit cap'],
 [/locker/,'جاكيت جامعة','a varsity jacket over a tee'],
 [/downtown street at night|neon|wet asphalt/,'جاكيت جلد ووشاح','a dark leather jacket with a scarf'],
 [/rooftop of an old cairo|laundry/,'قميص مفتوح وكم مشمر','a casual open shirt with rolled sleeves'],
 [/1970s|wood panels|wood-panel/,'قميص ياقة عريضة وستره','a 1970s wide-collar shirt with a knit vest'],
 [/library|leather-bound/,'كارديجان على قميص','a knit cardigan over a collared shirt'],
 [/red carpet/,'بدلة شيك','a sharp tailored dark suit']
];
function smartOutfit(I){
  const t=((I&&I.s)||'')+' '+((I&&I.sub)||'');
  const low=t.toLowerCase();
  const r=OUTFIT_RULES.find(x=>x[0].test(low));
  return r?[r[1],r[2]]:null;
}
function options(){
  const th=by(THEMES,S.theme),sb=subj(),I=S.idea||{};
  let outfits,props,details;
  const ok=a=>Array.isArray(a)&&a.length;
  if(I.ai&&ok(I.ai.outfits)&&ok(I.ai.props)&&ok(I.ai.details)){outfits=[...I.ai.outfits];props=[...I.ai.props];details=[...I.ai.details];}
  else{
    outfits=[...th.outfits];props=[...th.props];details=I.wdet?[...I.wdet]:[...th.details];
    const so=smartOutfit(I);
    if(so)outfits=[so,...outfits.filter(o=>o[1]!==so[1]).slice(0,2)];
    if(I.outfitHint)outfits=[I.outfitHint,...outfits.filter(o=>o[1]!==I.outfitHint[1])];
    const sp=sb.prop?[sb.propAr+' (من المادة)',sb.prop]:null;
    if(I.obj){props.unshift(I.obj);if(sp&&sp[1]!==I.obj[1])props.push(sp);}
    else if(sp){if(th.id==='default'||th.id==='classroom')props.unshift(sp);else props.push(sp);}
  }
  if(I.fit&&I.fit[1]&&!(I.parsed&&I.parsed.outfit))outfits=[I.fit,...outfits.filter(o=>o[1]!==I.fit[1])];
  const P=I.parsed;
  if(P&&P.outfit)outfits.unshift(['✓ '+P.outfit[0],P.outfit[1]]);else if(I.custom&&!I.fit)outfits.unshift(['حسب فكرتك','']);
  if(P&&P.prop)props.unshift(['✓ '+P.prop[0],P.prop[1]]);else if(I.custom&&!I.s)props.unshift(['حسب فكرتك','']);
  if(P&&P.details.length)details=P.details.concat(details.filter(d=>!P.details.some(x=>x[1]===d[1])));
  if(!details.some(d=>d[1]===FLOAT[1]))details=details.concat([FLOAT]);
  const poses=I.action?[['زي ما في الفكرة','__idea__']].concat(POSES):POSES;
  return {outfits,props,details,poses,theme:th};
}
function allPals(){const bp=brandPal();return (S.customPal?[S.customPal]:[]).concat(bp?[bp]:[],PALS);}
function applyIdea(idea){
  if(!idea.cam||idea.fit===undefined)assignVariety([idea]);
  S.idea=idea;S.improved='';
  S.theme=idea.th||themeOf([idea.n,idea.d,idea.sub,idea.s,idea.orig].filter(Boolean).join(' '));
  const o=options();
  S.outfit=o.outfits[0][1];S.prop=o.props[0][1];S.pose=o.poses[0][1];
  applyCam(idea);
  S.comp=(idea.comp&&idea.comp!=='none')?idea.comp:'none';
  if(!S.lookTouched)S.look=idea.mood==='calm'?'bright':LOOK_BY_DIR[(idea.dirs&&idea.dirs[0])||idea.dir]||'cine';
  S.expr=idea.mood==='calm'?'a warm relaxed confident smile':EXPRS[0][1];S.light=idea.mood==='calm'?SOFT_LIGHT:LIGHTS[0][1];S.details=(idea.custom?[]:o.details.filter(d=>d[1]!==FLOAT[1]).slice(0,2)).map(x=>x[1]).concat([FLOAT[1]]);
  if(brandPal())S.palette='brand';
  else if(idea.pal&&allPals().some(p=>p.id===idea.pal))S.palette=idea.pal;
  else if(S.subject==='other'&&o.theme.pal)S.palette=o.theme.pal;
  const R=S.reqP;
  if(R){if(R.palette){S.customPal=R.palette;S.palette='custom';}if(R.format)S.format=R.format;if(R.light)S.light=R.light;}
  camFromState();
}
/* اللي المستخدم قاله صراحة بيكسب دايماً */
function applyParsed(P){
  if(!P)return;
  if(P.outfit)S.outfit=P.outfit[1];
  if(P.prop)S.prop=P.prop[1];
  if(P.expr)S.expr=P.expr;
  if(P.pose)S.pose=P.pose;
  if(P.light)S.light=P.light;
  if(P.format)S.format=P.format;
  if(P.framing)S.framing=P.framing;
  if(P.angle)S.angle=P.angle;
  if(P.companion)S.comp=P.companion;
  camFromState();
  if(P.details.length)S.details=[...new Set(P.details.map(d=>d[1]).concat(S.details))];
  if(P.palette){S.customPal=P.palette;S.palette='custom';}
}

/* =====================================================================
   IDEA UNDERSTANDING — بيفهم وصف الفكرة بالمصري
   ===================================================================== */
const COLORS=[
 {ar:'أحمر',en:'red',hex:'#C8102E',kw:['احمر','حمرا','red']},
 {ar:'بوردو',en:'burgundy',hex:'#5A1420',kw:['بوردو','نبيتي','burgundy','maroon']},
 {ar:'كحلي',en:'navy',hex:'#0B1F3A',kw:['كحلي','navy']},
 {ar:'لبني',en:'sky blue',hex:'#7CC6F2',kw:['لبني','سماوي']},
 {ar:'أزرق',en:'blue',hex:'#1E4FA3',kw:['ازرق','زرقا','blue']},
 {ar:'تركواز',en:'teal',hex:'#1BA5A0',kw:['تركواز','فيروزي','=تيل','teal','turquoise']},
 {ar:'زيتي',en:'olive',hex:'#556B2F',kw:['زيتي','olive']},
 {ar:'فسفوري',en:'neon green',hex:'#39FF14',kw:['فسفوري','فوسفوري']},
 {ar:'ليموني',en:'lime',hex:'#C8F04A',kw:['ليموني','lime']},
 {ar:'أخضر',en:'green',hex:'#1F7A3A',kw:['اخضر','خضرا','green']},
 {ar:'دهبي',en:'gold',hex:'#D4A017',kw:['دهبي','ذهبي','=دهب','gold','golden']},
 {ar:'أصفر',en:'yellow',hex:'#F2C230',kw:['اصفر','صفرا','yellow']},
 {ar:'برتقالي',en:'orange',hex:'#F7931E',kw:['برتقالي','اورنج','اورانج','orange']},
 {ar:'بنفسجي',en:'purple',hex:'#6B2FA0',kw:['بنفسجي','=موف','بربل','purple','violet']},
 {ar:'بينك',en:'pink',hex:'#FF5FA2',kw:['بينك','وردي','=روز','pink']},
 {ar:'أسود',en:'black',hex:'#111111',kw:['اسود','سودا','black']},
 {ar:'كريمي',en:'cream',hex:'#F2EBDD',kw:['كريمي','=بيج','cream','beige']},
 {ar:'أبيض',en:'white',hex:'#FFFFFF',kw:['ابيض','بيضا','white']},
 {ar:'رمادي',en:'grey',hex:'#8A8F98',kw:['رمادي','رصاصي','جراي','grey','gray']},
 {ar:'فضي',en:'silver',hex:'#C0C4CC',kw:['فضي','سيلفر','silver']},
 {ar:'نحاسي',en:'copper',hex:'#B87333',kw:['نحاسي','copper']},
 {ar:'بني',en:'brown',hex:'#6B3E1F',kw:['=بني','brown']}
];
const GARMENTS=[
 {kw:['بدله'],ar:'بدلة',en:'suit',main:1},{kw:['جلابيه'],ar:'جلابية',en:'galabiya',main:1},{kw:['بالطو'],ar:'بالطو',en:'lab coat',main:1},
 {kw:['هودي'],ar:'هودي',en:'hoodie',main:1},{kw:['قميص'],ar:'قميص',en:'shirt',main:1},{kw:['تيشيرت','تيشرت'],ar:'تيشيرت',en:'t-shirt',main:1},
 {kw:['جاكيت','جاكت'],ar:'جاكيت',en:'jacket',main:1},{kw:['بلوفر'],ar:'بلوفر',en:'sweater',main:1},{kw:['سويتشيرت'],ar:'سويتشيرت',en:'sweatshirt',main:1},
 {kw:['كارديجان'],ar:'كارديجان',en:'cardigan',main:1},{kw:['تريننج','ترينج'],ar:'تريننج',en:'tracksuit',main:1},{kw:['بيجامه'],ar:'بيجامة',en:'pajamas',main:1,plural:1},
 {kw:['عبايه'],ar:'عباية',en:'abaya',main:1},{kw:['فستان'],ar:'فستان',en:'dress',main:1},{kw:['فيست','صديري'],ar:'فيست',en:'vest'},
 {kw:['كرافته'],ar:'كرافتة',en:'tie'},{kw:['بابيون'],ar:'بابيون',en:'bow tie'},{kw:['طربوش'],ar:'طربوش',en:'tarboosh'},
 {kw:['=كاب','كاسكيت','برنيطه'],ar:'كاب',en:'cap'},{kw:['نضاره','نظاره'],ar:'نضارة',en:'glasses',plural:1},
 {kw:['ايشارب','=شال','كوفيه'],ar:'إيشارب',en:'scarf'},{kw:['حجاب','طرحه','محجبه','محجبة'],ar:'حجاب',en:'hijab'},{kw:['مريله'],ar:'مريلة',en:'apron'},
 {kw:['جوانتي'],ar:'جوانتي',en:'gloves',plural:1},{kw:['خوذه'],ar:'خوذة',en:'helmet'}
];
const ROLES=[
 {kw:['رائد فضاء'],ar:'بدلة رائد فضاء',en:'an astronaut suit'},
 {kw:['طيار','بايلوت'],ar:'زي طيار',en:'a pilot uniform with a captain hat'},
 {kw:['دكتور','طبيب','جراح'],ar:'زي دكتور',en:'a doctor white coat with a stethoscope'},
 {kw:['مطافي','اطفائي'],ar:'زي مطافي',en:'a firefighter suit with reflective stripes'},
 {kw:['ظابط','ضابط','عسكري','=جيش'],ar:'زي عسكري',en:'a vintage military uniform with a cap'},
 {kw:['شيف','طباخ'],ar:'زي شيف',en:'a chef jacket and toque'},
 {kw:['مهندس'],ar:'زي مهندس',en:'a hard hat and a safety vest'},
 {kw:['لاعب'],ar:'زي لاعب',en:'a football kit'},
 {kw:['فرعوني','=فرعون'],ar:'زي فرعوني',en:'an ancient Egyptian pharaonic costume'},
 {kw:['محقق','مخبر'],ar:'زي محقق',en:'a detective trench coat and fedora'},
 {kw:['=حكم'],ar:'زي حكم',en:'a black referee shirt'},
 {kw:['قبطان','بحار'],ar:'زي قبطان',en:'a navy captain uniform'},
 {kw:['مدرب'],ar:'زي مدرب',en:'a track jacket with a whistle around the neck'},
 {kw:['قاضي'],ar:'زي قاضي',en:'a black judge robe'},
 {kw:['هازمات','واقيه'],ar:'بدلة واقية',en:'a yellow hazmat suit with blue gloves'}
];
const OBJECTS=[
 {kw:['ساعه رمليه'],ar:'ساعة رملية',en:'a wooden hourglass'},{kw:['كوره ارضيه','جلوب'],ar:'كورة أرضية',en:'a vintage globe'},
 {kw:['اله حاسبه','حاسبه','كالكوليتر'],ar:'آلة حاسبة',en:'a calculator'},{kw:['منبه'],ar:'منبّه',en:'an oversized vintage alarm clock'},
 {kw:['ستوب'],ar:'ستوب ووتش',en:'a stopwatch'},{kw:['ساعه'],ar:'ساعة',en:'a vintage clock'},
 {kw:['كتاب','=كتب'],ar:'كتاب',en:'a book'},{kw:['كراسه','كشكول','دفتر'],ar:'كراسة',en:'a notebook'},
 {kw:['مذكره','ملزمه'],ar:'مذكرة',en:'a thick printed booklet with a blank cover'},{kw:['=شاي'],ar:'كوباية شاي',en:'a glass cup of tea'},
 {kw:['قهوه','نسكافيه'],ar:'قهوة',en:'a cup of coffee'},{kw:['كوبايه','=مج'],ar:'كوباية',en:'a mug'},
 {kw:['مايك','ميكروفون'],ar:'مايك',en:'a vintage microphone'},{kw:['لابتوب'],ar:'لابتوب',en:'a laptop'},
 {kw:['موبايل','تليفون'],ar:'موبايل',en:'a smartphone with a blank screen'},{kw:['تابلت','ايباد'],ar:'تابلت',en:'a tablet with a blank screen'},
 {kw:['كوره'],ar:'كورة',en:'a football'},{kw:['=كاس'],ar:'كأس',en:'a golden trophy'},{kw:['ميداليه'],ar:'ميدالية',en:'a gold medal'},
 {kw:['فانوس'],ar:'فانوس',en:'a brass lantern'},{kw:['دورق'],ar:'دورق',en:'a glass flask with glowing liquid'},
 {kw:['انبوبه'],ar:'أنبوبة اختبار',en:'a test tube'},{kw:['ميكروسكوب','مجهر'],ar:'ميكروسكوب',en:'a brass microscope'},
 {kw:['=قلم'],ar:'قلم',en:'a pen'},{kw:['طباشير'],ar:'طباشيرة',en:'a piece of chalk'},{kw:['=ورق','ورقه'],ar:'ورقة',en:'a sheet of paper with abstract marks'},
 {kw:['شنطه'],ar:'شنطة',en:'a bag'},{kw:['مفتاح'],ar:'مفتاح',en:'a large brass key'},{kw:['عصايه'],ar:'عصاية',en:'a teacher pointer stick'},
 {kw:['كاميرا'],ar:'كاميرا',en:'a vintage camera'},{kw:['خريطه'],ar:'خريطة',en:'an old map'},{kw:['بوصله'],ar:'بوصلة',en:'a brass compass'},
 {kw:['فرجار'],ar:'فرجار',en:'a drawing compass'},{kw:['مسطره'],ar:'مسطرة',en:'a wooden ruler'},{kw:['دراع','كنترولر','جويستك'],ar:'دراع',en:'a game controller'},
 {kw:['سماعه','هيدفون'],ar:'سماعة',en:'headphones'},{kw:['طوق'],ar:'طوق نجاة',en:'a red-and-white life ring'},{kw:['تورته','كيكه'],ar:'تورتة',en:'a celebration cake'},
 {kw:['=ورد','بوكيه'],ar:'ورد',en:'a bouquet of flowers'},{kw:['شمسيه'],ar:'شمسية',en:'an umbrella'},{kw:['ريموت'],ar:'ريموت',en:'a TV remote'},
 {kw:['فشار'],ar:'فشار',en:'a bucket of popcorn'},{kw:['جرس'],ar:'جرس',en:'a brass hand-bell'},{kw:['صفاره'],ar:'صفارة',en:'a whistle'},
 {kw:['مصحف'],ar:'مصحف',en:'a Quran'},{kw:['سبحه'],ar:'سبحة',en:'prayer beads'},{kw:['طفايه'],ar:'طفاية',en:'a red fire extinguisher'},
 {kw:['لمبه'],ar:'لمبة',en:'a glowing light bulb'},{kw:['مغناطيس'],ar:'مغناطيس',en:'a horseshoe magnet'},{kw:['ساندوتش','سندوتش'],ar:'ساندوتش',en:'a sandwich'}
];
const PROP_TRIG=['ماسك','ماسكه','مسك','شايل','شايله','حامل','ايده','ايديه','بيشرب','بيقرا','بيكتب','بيلعب','بيرفع','رافع','بيقدم','بيكلم','معاه'];
const PROP_STOP=['و','في','قدام','جنب','علي','ورا','مع','عشان','وهو','وهي','بس','لابس','واقف','قاعد'];
const EXPR_KW=[
 {kw:['بيضحك','ضاحك','ضحكه','مبتسم','بيبتسم','فرحان','مبسوط'],l:'ضحكة واثقة'},
 {kw:['=جاد','جدي','جديه','صارم','زعلان','متضايق','عصبي'],l:'نظرة جدية'},
 {kw:['مستغرب','متفاجئ','متفاجي','مفاجاه','مخضوض'],l:'مفاجأة مضحكة'},
 {kw:['مصدوم','صدمه','مذهول'],l:'مصدوم'},
 {kw:['بيغمز','غمزه','غامز'],l:'غمزة'},
 {kw:['بيفكر','تفكير','حاير','سرحان'],l:'بيفكّر'},
 {kw:['=رايق','بهدوء'],l:'ابتسامة هادية'}
];
const POSE_KW=[
 {kw:['قاعد','جالس'],l:'قاعد ومسترخي'},{kw:['بيشاور','بيشير','مشاور'],l:'بيشاور بإيده'},
 {kw:['متكتف','مكتف','دراعاته','ايديه متشبكه'],l:'دراعات متشبكة'},{kw:['بيجري','بيركض'],l:'بيجري'},
 {kw:['بيمشي','ماشي بثقه'],l:'ماشي بثقة'},{kw:['=مايل','مسنود','=ساند','متسند'],l:'ميّل لقدام'},{kw:['واقف'],l:'واقف واثق وإيد ممدودة'}
];
const LIGHT_KW=[
 {kw:['=ليل','ليلي','بليل'],l:'ليل'},{kw:['غروب','مغرب','عصاري','=عصر'],l:'غروب ذهبي'},
 {kw:['=صبح','نهار','=شمس'],l:'نهارية ناعمة'},{kw:['نيون'],l:'نيون'},{kw:['درامي','ضلمه','مظلم'],l:'درامية'}
];
const FORMAT_KW=[{kw:['ستوري','ريلز','=ريل','تيك توك','=story','=reels'],v:'916',l:'ستوري 9:16'},{kw:['يوتيوب','ثمبنيل','غلاف','=youtube'],v:'169',l:'يوتيوب 16:9'},{kw:['مربع','سكوير'],v:'11',l:'مربع 1:1'}];
const ANGLE_KW=[{kw:['سيلفي','زاويه واسعه'],v:'selfie',l:'سيلفي من فوق'},{kw:['من فوق','زاويه عاليه'],v:'high',l:'زاوية عالية'},{kw:['من تحت','زاويه منخفضه','زاويه واطيه'],v:'low',l:'من تحت'},{kw:['مايله','زاويه مايله'],v:'dutch',l:'زاوية مايلة'}];
const FRAMING_KW=[{kw:['كلوز','قريب'],v:'close',l:'كلوز أب'},{kw:['جسم كامل','=بعيد','لقطه واسعه'],v:'wide',l:'جسم كامل'}];
const WEATHER_KW=[
 {kw:['=مطر','بتمطر','امطار'],d:['مطر','rain falling through the light']},{kw:['ضباب','شبوره'],d:['ضباب','soft fog']},
 {kw:['دخان'],d:['دخان','light smoke']},{kw:['كونفيتي','قصاقيص'],d:['كونفيتي','confetti in the air']},
 {kw:['ورق طاير','ورق بيطير'],d:['ورق طاير','papers flying in the air']},{kw:['نجوم'],d:['نجوم','a starry sky']},
 {kw:['تلج','ثلج'],d:['تلج','falling snow']},{kw:['غبار','تراب'],d:['غبار','dust floating in the light']},
 {kw:['بالونات','بلالين'],d:['بالونات','balloons']},{kw:['شرار','شرر'],d:['شرار','flying sparks']},{kw:['فراشات'],d:['فراشات','butterflies']}
];
const THEME_AR={lab:'معمل',retro:'ريترو',desert:'صحرا',stadium:'رياضة',library:'مكتبة',night:'سهر ومكتب',battle:'مغامرة',travel:'سفر',stage:'مسرح/ستوديو',mountain:'طبيعة',tech:'تقنية',kids:'أطفال',celebration:'احتفال',calm:'روحاني',classroom:'مدرسة',beach:'بحر وصيف'};
[['beach',['بحر','=شط']],['lab',['مستشفي','عياده']],['retro',['كافيه','حاره','شارع','قهوه بلدي','=قهوه']],['travel',['محطه','اتوبيس','عربيه']],['stage',['=مايك']]]
  .forEach(([id,k])=>THEMES.find(t=>t.id===id).kw.push(...k));

function wv(w){if(Array.isArray(w))return [...new Set(w.flatMap(wv))];const v=[w];if(w.length>3&&/^[وبفكل]/.test(w))v.push(w.slice(1));return v;}
const SHADE_WORDS=['فسفوري','فوسفوري','زيتي','ليموني','كحلي','لبني','نبيتي','سماوي'];
function shade(hex,amt){const n=parseInt(hex.slice(1),16),f=x=>Math.max(0,Math.min(255,Math.round(amt>0?x+(255-x)*amt:x*(1+amt))));
  return '#'+[n>>16&255,n>>8&255,n&255].map(f).map(x=>x.toString(16).padStart(2,'0')).join('').toUpperCase();}
function wordIs(w,k){k=norm(k);const exact=k[0]==='=';if(exact)k=k.slice(1);if(k.includes(' '))return false;
  return wv(w).some(x=>x===k||x===k+'ه'||(!exact&&k.length>3&&x.startsWith(k)));}
function kwHit(t,toks,k){const n=norm(k).replace(/^=/,'');return n.includes(' ')?t.includes(n):toks.some(w=>wordIs(w,k));}
const colorAt=w=>COLORS.find(c=>c.kw.some(k=>wordIs(w,k)));
const anOrA=w=>/^[aeiou]/i.test(w)?'an ':'a ';
function withColor(en,c){return c?en.replace(/^(an?\s)?/,()=>anOrA(c.en)+c.en+' '):en;}
function makePal(cols){
  const lum=h=>{const n=parseInt(h.slice(1),16);return (0.299*(n>>16&255)+0.587*(n>>8&255)+0.114*(n&255))/255;};
  const N=cols.slice(0,3),c=N.map(x=>x.hex);
  const nm=h=>h==='#111111'?'near-black':h==='#FFFFFF'?'white':'warm cream';
  if(c.length===1)c.push(lum(c[0])>0.6?'#111111':'#F2EBDD');
  if(c.length===2)c.push(lum(c[0])>0.6&&lum(c[1])>0.6?'#111111':'#FFFFFF');
  const en=N.length===1?`${N[0].en} (${N[0].hex}) as the dominant color, with ${nm(c[1])} (${c[1]}) and ${nm(c[2])} (${c[2]}) accents`
    :`${N[0].en} (${N[0].hex}) and ${N[1].en} (${N[1].hex})`+(N[2]?` with ${N[2].en} (${N[2].hex}) accents`:` with ${nm(c[2])} (${c[2]}) accents`);
  return {id:'custom',n:'ألوانك: '+N.map(x=>x.ar).join(' + '),c,en,f:[]};
}
function parseIdea(text){
  text=text.replace(PUNCT,' ').replace(/\s+/g,' ').trim();
  const t=norm(text),raw=t.split(/\s+/),toks=tokens(text).map((w,i)=>[w,raw[i]||w]),orig=text.split(/\s+/),used=new Set();
  const first=w=>(w||[''])[0];
  const isRole=w=>ROLES.some(r=>r.kw.some(k=>wordIs(w,k)));
  /* لون + فاتح/غامق */
  const colorFull=i=>{let c=colorAt(toks[i]);if(!c)return null;const nx=first(toks[i+1]);
    if(/^فاتح/.test(nx)){used.add(i+1);c={...c,ar:c.ar+' فاتح',en:'light '+c.en,hex:shade(c.hex,.45)};}
    else if(/^غامق/.test(nx)){used.add(i+1);c={...c,ar:c.ar+' غامق',en:'dark '+c.en,hex:shade(c.hex,-.45)};}
    return c;};
  const P={palette:null,outfit:null,prop:null,expr:null,pose:null,light:null,format:null,framing:null,angle:null,details:[],theme:'default',chips:[],summaryEn:''};
  const lab=(list,l)=>(list.find(x=>x[0]===l)||[])[1];
  const pick=list=>list.find(it=>it.kw.some(k=>kwHit(t,toks,k)));
  /* اللبس */
  const pieces=[],piecesAr=[];
  const role=pick(ROLES);
  if(role){pieces.push(role.en);piecesAr.push(role.ar);}
  toks.forEach((w,i)=>{
    const g=GARMENTS.find(g=>g.kw.some(k=>wordIs(w,k)));if(!g||pieces.length>=3)return;
    let c=null;
    for(const j of [i+1,i+2]){if(j<toks.length&&!used.has(j)&&colorAt(toks[j])){c=colorFull(j);used.add(j);break;}if(!(/^لون/.test(first(toks[i+1]))||isRole(toks[i+1])))break;}
    if(role&&g.main){if(c){pieces[0]=withColor(pieces[0],c);piecesAr[0]+=' '+c.ar;}return;}
    pieces.push((g.plural?'':(c?anOrA(c.en):anOrA(g.en)))+(c?c.en+' ':'')+g.en);piecesAr.push(g.ar+(c?' '+c.ar:''));
  });
  if(pieces.length)P.outfit=[piecesAr.join(' + '),pieces.join(', ')];
  /* اللي في إيده */
  const trig=toks.findIndex(w=>wv(w).some(x=>PROP_TRIG.includes(x)));
  if(trig>=0){
    let obj=OBJECTS.find(o=>o.kw.some(k=>norm(k).includes(' ')&&t.includes(norm(k)))),oi=-1;
    if(!obj){for(let i=trig+1;i<Math.min(trig+5,toks.length)&&!obj;i++){const o=OBJECTS.find(o=>o.kw.some(k=>wordIs(toks[i],k)));if(o){obj=o;oi=i;}}}
    if(obj){
      let c=null;const j=oi+1;if(oi>=0&&j<toks.length&&!used.has(j)&&colorAt(toks[j])){c=colorFull(j);used.add(j);}
      let en=obj.en;if(obj.ar==='سماعة'&&role&&role.ar==='زي دكتور')en='a stethoscope';
      P.prop=[obj.ar+(c?' '+c.ar:''),withColor(en,c)];
    }else{
      const rw=[];for(let j=trig+1;j<orig.length&&rw.length<3;j++){if(wv(toks[j]).some(x=>PROP_STOP.includes(x))||(rw.length&&/^و/.test(orig[j])))break;rw.push(orig[j]);}
      if(rw.length)P.prop=[rw.join(' '),`the object the client described in Arabic as "${rw.join(' ')}"`];
    }
  }
  /* الألوان (لون + درجة زي «أخضر فسفوري» = لون واحد) */
  const cols=[];
  toks.forEach((w,i)=>{
    if(used.has(i))return;const c=colorFull(i);if(!c)return;
    if(i+1<toks.length&&!used.has(i+1)&&colorAt(toks[i+1])&&SHADE_WORDS.some(s=>wordIs(toks[i+1],s)))return;
    if(!cols.some(x=>x.hex===c.hex))cols.push(c);
  });
  if(t.includes('اوف وايت')&&!cols.some(c=>c.en==='cream'))cols.push(COLORS.find(c=>c.en==='cream'));
  if(cols.length)P.palette=makePal(cols);
  /* الباقي */
  let it;
  if((it=pick(EXPR_KW)))P.expr=lab(EXPRS,it.l);
  if((it=pick(POSE_KW)))P.pose=lab(POSES,it.l);
  if((it=pick(LIGHT_KW)))P.light=lab(LIGHTS,it.l);
  if((it=pick(FORMAT_KW)))P.format=it.v;
  if((it=pick(FRAMING_KW)))P.framing=it.v;
  if((it=pick(ANGLE_KW)))P.angle=it.v;
  WEATHER_KW.forEach(w=>{if(w.kw.some(k=>kwHit(t,toks,k)))P.details.push(w.d);});
  P.theme=themeOf(text);
  smartParse(P,text,t,toks);
  if(P.world&&P.world.th)P.theme=P.world.th;
  /* اللي فهمه (عشان يظهر للمستخدم) */
  const C=P.chips,E=[];
  if(P.palette){C.push({i:'🎨',l:P.palette.n.replace('ألوانك: ',''),tab:'look'});E.push('colors: '+cols.slice(0,3).map(c=>c.en).join(' and '));}
  if(P.outfit){C.push({i:'👔',l:P.outfit[0],tab:'person'});E.push('outfit: '+P.outfit[1]);}
  if(P.prop){C.push({i:'✋',l:'في إيده '+P.prop[0],tab:'person'});E.push('hand-held object: '+P.prop[1]);}
  if(P.expr){C.push({i:'😄',l:EXPRS.find(x=>x[1]===P.expr)[0],tab:'adv'});E.push('expression: '+P.expr);}
  if(P.pose){C.push({i:'🧍',l:POSES.find(x=>x[1]===P.pose)[0],tab:'adv'});E.push('pose: '+P.pose);}
  if(P.world)C.push({i:'📍',l:P.world.ar,tab:'adv'});
  else if(P.place)C.push({i:'📍',l:P.place.ar,tab:'adv'});
  else if(P.theme!=='default')C.push({i:'📍',l:'الجو: '+THEME_AR[P.theme],tab:'adv'});
  if(P.companion){C.push({i:'👥',l:'معاه: '+by(COMPANIONS,P.companion).l,tab:'person'});E.push('second character: '+by(COMPANIONS,P.companion).en);}
  if(P.prop2){C.push({i:'🤲',l:'وفي الإيد التانية '+P.prop2[0],tab:'person'});E.push('second hand-held object: '+P.prop2[1]);}
  if(P.action)E.push('action: '+P.action.en);
  if(P.light){C.push({i:'💡',l:'إضاءة '+LIGHTS.find(x=>x[1]===P.light)[0],tab:'adv'});E.push('lighting: '+P.light);}
  P.details.forEach(d=>{C.push({i:'🌫',l:d[0],tab:'adv'});});
  if(P.details.length)E.push('atmosphere: '+P.details.map(d=>d[1]).join(', '));
  if(P.format){C.push({i:'📐',l:FORMAT_KW.find(x=>x.v===P.format).l,tab:'look'});E.push('format: '+by(FORMATS,P.format).l);}
  if(P.framing){C.push({i:'🎥',l:FRAMING_KW.find(x=>x.v===P.framing).l,tab:'cam'});}
  if(P.angle){C.push({i:'📷',l:ANGLE_KW.find(x=>x.v===P.angle).l,tab:'cam'});E.push('camera angle: '+by(ANGLE,P.angle).en);}
  P.summaryEn=E.join('; ');
  P.personal=!!(P.outfit||P.prop||P.pose||P.expr||P.companion||P.action);
  return P;
}
function looksLikeIdea(text,P){return P.personal||(P.chips.length>=3&&text.trim().split(/\s+/).length>=6);}

