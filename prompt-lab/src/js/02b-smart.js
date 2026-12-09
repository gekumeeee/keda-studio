/* =====================================================================
   SMART: كل فكرة بلبس وزاوية مختلفين · مين معاه · فهم أذكى للفكرة المكتوبة
   ===================================================================== */
S.comp='none';S.compRef=false;
const camPreset=id=>CAM_PRESETS.find(c=>c.id===id)||null;
const rotate=(a,n)=>a.length?a.map((_,i)=>a[(i+n)%a.length]):a;
function actOf(I){
  if(!I||!I.act)return null;
  for(const p of PURPOSES){const a=p.acts.find(x=>x.ar===I.act);if(a)return a;}
  return GENERIC_ACTS.find(x=>x.ar===I.act)||null;
}
function camCandidates(I){
  const out=[],push=x=>{if(x&&camPreset(x)&&!out.includes(x))out.push(x);};
  if(I.cam)push(I.cam);
  const a=actOf(I);if(a&&a.cam)push(a.cam);
  push({selfie:'selfie',low:'low',dutch:'dutch',top:'top'}[I.ang]);
  const txt=((I.action||'')+' '+(I.s||'')).toLowerCase();
  CAM_RULES.forEach(([re,ids])=>{if(re.test(txt))ids.forEach(push);});
  const d=(I.dirs&&(I.dirs[1]||I.dirs[0]))||'lux';
  rotate(CAM_BY_DIR[d]||[],hashStr(I.key||I.n||'')).forEach(push);
  ['hero','classic','tele','frame','profile','reach','low','selfie'].forEach(push);
  return out;
}
function outfitCandidates(I){
  const out=[],push=x=>{if(x&&x[1]&&!out.some(o=>o[1]===x[1]))out.push([x[0],x[1]]);};
  if(I.ai&&I.ai.outfits&&I.ai.outfits.length){I.ai.outfits.forEach(push);return out;}
  push(I.outfitHint);push(smartOutfit(I));
  const d=(I.dirs&&I.dirs[0])||'lux',r=hashStr(I.key||I.n||'');
  rotate(WARDROBE.filter(x=>x[2].includes(d)),r).concat(rotate(WARDROBE.filter(x=>!x[2].includes(d)),r)).forEach(push);
  return out;
}
function suggestComp(I){return COMP_SUGGEST[S.purposes[0]]||COMP_SUBJ[S.subject]||'students';}
/* تنوع الصفحة: كل فكرة بزاوية ولبس مختلفين عن اللي جنبها */
function assignVariety(list){
  const usedC=new Set(),usedO=new Set();
  list.forEach(I=>{
    if(!I)return;
    if(!I.camFixed){const cs=camCandidates(I);I.cam=cs.find(c=>!usedC.has(c))||cs[0];}
    usedC.add(I.cam);
    if(I.parsed&&I.parsed.outfit)I.fit=I.parsed.outfit;
    else{const os=outfitCandidates(I);I.fit=os.find(o=>!usedO.has(o[1]))||os[0]||null;}
    if(I.fit)usedO.add(I.fit[1]);
  });
  return list;
}
function applyCam(I){
  const c=camPreset(I.cam);
  if(c){S.angle=c.angle;S.side=c.side;S.framing=c.framing;S.lens=c.lens;S.fg=c.fg;S.place='center';}
  else S.angle=I.ang||'eye';
}

/* ---------- فهم الفكرة المكتوبة: مكان، أكشن، مين معاه، حاجتين في الإيد ---------- */
let WORLD_INDEX=null;
function worldIndex(){
  if(WORLD_INDEX)return WORLD_INDEX;
  const seen=new Map();
  SUBJECTS.forEach(s=>s.worlds.forEach(w=>{if(!seen.has(w.ar))seen.set(w.ar,w);}));
  OTHER_WORLDS.forEach(w=>{if(!seen.has(w.ar))seen.set(w.ar,w);});
  WORLD_INDEX=[...seen.values()].map(w=>({w,name:tokens(w.ar).filter(x=>x.length>=3),all:tokens(w.ar+' '+w.d).filter(x=>x.length>=3)}));
  return WORLD_INDEX;
}
const STOP=new Set(tokens('لابس لابسه ماسك ماسكه بيبص قدام ورا جنب الوان لون بالليل الليل ليل الصبح صبح نهار غروب عاوز تصميم بوستر مستر مس مدرس مدرسه الكاميرا عشان كده كدا واقف قاعد بيضحك حاجه وماسك وهو وهي الشخص معاه معاها فكره فيها عليها عليه رساله زاويه كوميدي سينمائي ليله ثانويه عامه اعدادي ابتدائي علي على اللي بتاع بتاعت ده دي كمان برضو اوي جدا'));
const isObjWord=x=>OBJECTS.some(o=>o.kw.some(k=>wordIs(x,k)))||GARMENTS.some(g=>g.kw.some(k=>wordIs(x,k)))
  ||SUBJECTS.some(s=>s.kw.some(k=>wordIs(x,k)))||PURPOSES.some(p=>p.kw.some(k=>wordIs(x,k)));
function matchWorld(text){
  const toks=tokens(text).filter(x=>x.length>=3&&!STOP.has(x)&&!colorAt(x)&&!isObjWord(x));
  let best=null,bs=0;
  worldIndex().forEach(e=>{
    const inName=e.name.filter(n=>toks.some(t=>wordIs(t,n)||wordIs(n,t))).length;
    const inAll=e.all.filter(n=>toks.some(t=>wordIs(t,n)||wordIs(n,t))).length;
    const sc=inName*2+inAll;
    if(sc>bs){bs=sc;best=e.w;}
  });
  return bs>=3?best:null;
}
function smartParse(P,text,t,toks){
  const pick=list=>list.find(it=>it.kw.some(k=>kwHit(t,toks,k)));
  let it;
  /* الشخص التاني: لازم يبان إنه «معاه/جنبه/وراه»، إلا لو طلبة (جمع) */
  const flat=toks.map(x=>Array.isArray(x)?x[0]:x),TRIG=['معاه','معاها','ومعاه','ومعاها','جنبه','جنبها','وجنبه','وراه','وراها','=مع','بيحضن','حواليه','حواليها','بيهللوا','بيسقفوا','الخلفيه'].map(norm);
  for(const c of COMP_KW){
    const idx=flat.findIndex(w=>c.kw.some(k=>!norm(k).includes(' ')&&wordIs(w,k)));
    const phrase=c.kw.some(k=>norm(k).includes(' ')&&t.includes(norm(k).replace(/^=/,'')));
    if(idx<0&&!phrase)continue;
    const near=idx>=0&&flat.slice(Math.max(0,idx-3),idx+3).some(w=>TRIG.some(g=>wordIs(w,g)));
    if(near||(phrase&&/معاه|معاها|جنب|ورا|(^|\s)مع\s/.test(t))){P.companion=c.v;break;}
  }
  if((it=pick(ACTION_KW)))P.action=it;
  const pl=pick(PLACE_KW),byName=n=>(worldIndex().find(e=>e.w.ar===n)||{}).w||null;
  P.world=(pl&&pl.world&&byName(pl.world))||matchWorld(text);
  if(!P.world&&pl)P.place=pl;
  /* لو اللي «معاه» اتقري كحاجة في الإيد، يتشال من الإيد */
  if(P.companion&&P.prop){const ck=by(COMP_KW.map(c=>({id:c.v,kw:c.kw})),P.companion).kw.map(k=>norm(k).replace(/^=/,''));if(ck.some(k=>norm(P.prop[0]).includes(k)))P.prop=null;}
  /* حاجتين في الإيد: «ماسك X و Y» */
  if(P.prop){
    const objs=OBJECTS.filter(o=>o.kw.some(k=>kwHit(t,toks,k))&&!P.prop[0].startsWith(o.ar));
    if(objs.length&&/(^|\s)و/.test(text))P.prop2=[objs[0].ar,objs[0].en];
  }
}
function customIdeaFrom(v,P){
  const I={key:'u:'+Date.now(),n:'فكرتك',d:v,custom:true,parsed:P,orig:v};
  if(P.world){const w=P.world;Object.assign(I,{s:w.en,sub:w.ar,wdet:w.det||null,th:w.th,outfitHint:w.out||null,ang:w.ang||null,dirs:[w.dir,w.dir],world:w.ar});}
  else if(P.place)Object.assign(I,{s:P.place.en,sub:P.place.ar});
  const hold=P.prop?', holding the main prop':'';
  if(P.prop2)I.action='holds the main prop in one hand and '+P.prop2[1]+' in the other, both pushed toward the camera with a big grin';
  else if(P.action)I.action=P.action.en+hold;
  else if(P.prop)I.action='holds the main prop toward the camera in strong forward perspective';
  if(P.action&&P.action.cam){I.cam=P.action.cam;I.camFixed=true;}
  else if(P.angle){I.cam={selfie:'selfie',low:'low',high:'selfie',dutch:'dutch'}[P.angle]||null;I.camFixed=!!I.cam;}
  if(P.companion)I.comp=P.companion;
  return I;
}

/* ---------- وصف عربي للبرومبت العربي ---------- */
function camPerspAr(){
  const c=S.cam;
  if(c.focal<=28&&c.dist<1.3)return 'تضخيم واسع: اللي قريب من العدسة (الإيد أو الحاجة) باين أكبر والخلفية بتبعد';
  if(c.focal<=35)return 'منظور واسع بعمق واضح، القريب أكبر من البعيد';
  if(c.focal>=85)return 'منظور تيليفوتو مضغوط وخلفية ناعمة من غير أي تشويه للوش';
  return 'منظور طبيعي بعمق خفيف';
}
function personaLinesAr(){
  const L=[];
  if(PROFILE.gender==='f')L.push('المدرّسة ست: نسخة حريمي شيك ومحتشمة من اللبس تناسب المشهد');
  if(PROFILE.gender==='f'&&PROFILE.hijab)L.push('محجبة: الحجاب زي الصورة بالظبط ومتنسق بلون مناسب للباليت، ممنوع يتشال أو يتغير');
  if(PROFILE.gender==='m')L.push('المدرس راجل');
  if(PROFILE.style==='casual')L.push('ستايل اللبس كاجوال شيك');
  if(PROFILE.style==='formal')L.push('ستايل اللبس رسمي ومتفصّل');
  if(PROFILE.notes&&PROFILE.notes.trim())L.push('ملاحظات ثابتة: '+PROFILE.notes.trim());
  return L;
}
