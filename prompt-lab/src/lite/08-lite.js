/* =====================================================================
   LITE UI: اكتب ← اختار فكرة ← اختار الزاوية وانسخ
   ===================================================================== */
let statTarget=null;
const RM=matchMedia('(prefers-reduced-motion: reduce)');
const isMobile=()=>innerWidth<800;
function setStat(msg,kind,where,html){const id=where||statTarget||'aiStatus',s=$(id);if(!s)return;if(html)s.innerHTML=msg;else s.textContent=msg||'';s.className=(id==='aiStatus'?'banner':'stat')+(kind?' '+kind:'')+(msg?' show':'');}
function toast(m){const t=$('toast');t.textContent=m;t.classList.add('show');clearTimeout(toast.t);toast.t=setTimeout(()=>t.classList.remove('show'),1600);}
function copyText(t,btn){
  const done=()=>{toast('اتنسخ ✓');if(btn){const o=btn.innerHTML;btn.innerHTML='✓ اتنسخ';setTimeout(()=>btn.innerHTML=o,1400);}};
  const fb=()=>{const a=document.createElement('textarea');a.value=t;a.style.cssText='position:fixed;opacity:0';document.body.appendChild(a);a.select();try{document.execCommand('copy');done();}catch(e){toast('حدد النص وانسخه');}a.remove();};
  if(navigator.clipboard&&window.isSecureContext)navigator.clipboard.writeText(t).then(done).catch(fb);else fb();
}
function goTo(el){if(el)setTimeout(()=>el.scrollIntoView({behavior:RM.matches?'auto':'smooth',block:'start'}),80);}
function syncChips(){}
function hasKeyUI(){return hasKey();}
function step(n){document.querySelectorAll('#steps li').forEach(li=>{const s=+li.dataset.s;li.classList.toggle('on',s===n);li.classList.toggle('done',s<n);});}

/* ---------- أفكار ---------- */
function ideaCard(i,k){
  const on=S.idea&&S.idea.key===i.key,cp=camPreset(i.cam);
  return `<button type="button" class="idea ${on?'on':''}" data-act="pick" data-i="${k}" style="--i:${k}">
    <b>${esc(i.n)}</b>${i.sub?`<small class="where">📍 ${esc(i.sub)}</small>`:''}
    <span class="d">${esc(i.d)}</span>
    <span class="tags">${cp?`<span>📷 ${esc(cp.l)}</span>`:''}${i.fit?`<span>👔 ${esc(String(i.fit[0]).replace(/^✓ /,''))}</span>`:''}${i.comp&&i.comp!=='none'?`<span>👥 ${esc(by(COMPANIONS,i.comp).l)}</span>`:''}</span></button>`;
}
function renderIdeas(){
  $('ideasBox').hidden=!S.queried;if(!S.queried)return;
  const L=pageIdeas();
  if(S.aiLoading){
    // لسه بتتعمل: الجاهز يظهر كارت عليه «جاهزة»، والباقي مكانه محجوز ومكتوب إنه لسه
    const total=IDEAS_TOTAL,ready=Math.min(total,S.aiIdeas.filter(x=>x.orig).length+(S.aiGot||0));
    const slots=Array.from({length:total},(_,k)=>k<ready
      ?ideaCard(L[k],k).replace('class="idea','class="idea fresh')
      :`<div class="slot" style="--i:${k}"><span class="spin"></span><b>فكرة ${k+1}</b><small>لسه بتتعمل…</small></div>`);
    const dots=Array.from({length:total},(_,k)=>`<i class="${k<ready?'on':''}">${k<ready?'✓':k+1}</i>`).join('');
    $('ideas').innerHTML=`<div class="prog" role="status"><div class="prog-top"><b>${ready?`جهز ${ready} من ${total}`:'بنجهّز 4 أفكار…'}</b><span class="prog-dots">${dots}</span></div><div class="prog-bar"><span style="width:${(ready/total)*100}%"></span></div></div>`+slots.join('');
    return;
  }
  $('ideas').innerHTML=L.map(ideaCard).join('');
}
/* ---------- البرومبت والزاوية ---------- */
function renderDetails(){
  const R=$('resultBox');R.hidden=!S.idea;if(!S.idea)return;
  $('rTitle').textContent=S.idea.n;
  $('angles').innerHTML=CAM_PRESETS.map(c=>`<button type="button" class="chip ${S.idea.cam===c.id?'on':''}" data-act="cam" data-v="${c.id}">${esc(c.l)}</button>`).join('');
  $('models').innerHTML=MODELS.map(m=>`<button type="button" class="chip ${S.model===m.id?'on':''}" data-act="model" data-v="${m.id}">${esc(m.l)}</button>`).join('');
  $('guide').innerHTML=guideHTML(modelOf(S.model));
  $('prompt').className=S.model==='house'?'mixed':'';
  angDesc();build();step(3);
}
function angDesc(){$('angDesc').textContent=[AR_ANGLE[S.angle],AR_FRAMING[S.framing],'عدسة '+S.lens+'mm'].filter(Boolean).join(' · ');}
function showPrompt(){const p=$('prompt');if(!p)return;const imp=!!S.improved&&!S.showOrig;p.textContent=imp?S.improved:(S.draft||'');$('impTag').hidden=!imp;}
function renderImproved(){showPrompt();}
function currentPrompt(){return (S.improved&&!S.showOrig)?S.improved:S.draft;}
function autoImproveOn(){return store.get('gauto','1')==='1';}
function maybeAutoImprove(){if(hasKey()&&autoImproveOn()&&S.idea)runAI(improve,null,'rstat');}
function afterPick(skip){goTo($('resultBox'));if(!skip)maybeAutoImprove();}

/* ---------- Gemini ---------- */
function renderTop(){const on=hasKey();$('gpill').innerHTML=`<span class="dot ${on?'on':''}"></span><span>${on?'Gemini متصل':'اربط Gemini (اختياري)'}</span>`;}
function openSettings(msg){$('gkey').value=store.get('gk','');$('gauto').checked=autoImproveOn();const m=$('gmsg');m.className='stat'+(msg?' err':'');m.textContent=msg||'';if(!$('gdlg').open)$('gdlg').showModal();}
function needKey(){openSettings('الخاصية دي محتاجة ربط Gemini.');}
$('gauto').onchange=()=>store.set('gauto',$('gauto').checked?'1':'0');
$('gsave').onclick=async()=>{const k=$('gkey').value.trim(),m=$('gmsg');if(!k){m.className='stat err';m.textContent='الصق المفتاح الأول';return;}
  store.set('gk',k);store.set('gm','');modelCache=null;renderTop();m.className='stat busy';m.textContent='بختبر الاتصال…';
  try{await gemini('Reply with the single word OK.','ping',null);m.className='stat ok';m.textContent='شغال ✓';setTimeout(()=>$('gdlg').close(),1000);}catch(e){m.className='stat err';m.textContent=String(e.message||e);}};
$('gclear').onclick=()=>{store.set('gk','');modelCache=null;$('gkey').value='';renderTop();$('gmsg').textContent='اتلغى الربط';};

/* ---------- events ---------- */
$('ask').addEventListener('submit',async e=>{
  e.preventDefault();const v=$('q').value.trim();if(!v){$('q').focus();return;}
  const g=$('goBtn');g.classList.add('busy');g.innerHTML='<span class="spin"></span> بفكّر…';
  await new Promise(r=>setTimeout(r,250));
  detect(v);S.queried=true;S.reqId++;S.aiLoading=false;S.outfmt=S.outfmt||'nb';
  const P=parseIdea(v);S.reqP={palette:P.palette,format:P.format,light:P.light};
  if(P.palette){S.customPal=P.palette;S.palette='custom';}
  setStat('','','aiStatus');renderIdeas();renderDetails();step(2);
  g.classList.remove('busy');g.textContent='ENTER ↵';
  if(looksLikeIdea(v,P)){useCustom(v);toast('فهمت فكرتك ✓');if(hasKey())autoIdeas(false);}
  else{if(hasKey())autoIdeas(false);goTo($('ideasBox'));}
});
document.addEventListener('click',e=>{
  const b=e.target.closest('button');if(!b)return;const a=b.dataset.act,v=b.dataset.v;
  if(a==='pick'){const i=pageIdeas()[+b.dataset.i];if(!i)return;applyIdea(i);renderIdeas();renderDetails();afterPick();}
  else if(a==='more'){if(hasKey()&&S.q)autoIdeas(true);else{S.page++;renderIdeas();}}
  else if(a==='cam'&&S.idea){S.idea.cam=v;S.idea.camFixed=true;applyCam(S.idea);camFromState();renderDetails();}
  else if(a==='model'){S.model=v;store.set('model',v);renderDetails();}
  else if(a==='guides'){$('gall').innerHTML=MODELS.map(m=>guideHTML(m,true)).join('');$('mdlg').showModal();}
  else if(a==='closeg')$('mdlg').close();
  else if(a==='copy'){const t=currentPrompt();if(t)copyText(t,b);}
  else if(a==='openG')openSettings();
});
const PHL=['امتحان شامل كيمياء تالتة ثانوي','إعلان مواعيد مجموعات إنجليزي','نتيجة وتهنئة المتفوقين','ماسك منبه في مطار ومعاه طالب'];
(function(){const el=$('ph');let i=0;el.textContent=PHL[0];setInterval(()=>{if($('q').value)return;i=(i+1)%PHL.length;el.textContent=PHL[i];},3000);})();
S.outfmt='nb';S.model=store.get('model','nb');
build=function(){if(!S.idea)return;S.improved='';S.showOrig=false;S.draft=modelOf(S.model).build();showPrompt();};
renderTop();step(1);
