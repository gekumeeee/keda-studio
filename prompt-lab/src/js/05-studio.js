/* =====================================================================
   CAMERA STUDIO: كاميرا 3D بتتحرك حوالين الشخص والموقع بيفهم المنظور
   المعاينة (camView) في كارت النتيجة، والخريطة والـ sliders في «الكاميرا»
   ===================================================================== */
S.cam={az:0,el:0,dist:0.65,focal:35,roll:0,shift:0};
const HEAD_M=0.24;
const FR_HF={xclose:.6,close:.38,half:.22,wide:.1};
const ANG_SPEC={eye:[0,0],low:[-20,0],high:[14,0],selfie:[42,0],dutch:[0,12],top:[80,0],worm:[-55,0]};
const SIDE_AZ={front:0,r34:-35,l34:35,side:80,over:140};
const PLACE_SH={center:0,right:.22,left:-.22};
const camClamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function camFrame(){
  const dims={'45':[4,5],'916':[9,16],'169':[16,9],'11':[1,1]}[S.format]||[4,5],w=dims[0],h=dims[1];
  const s=Math.min(400/w,460/h);
  return {W:Math.round(w*s),H:Math.round(h*s),k:Math.max(w,h)/h};
}
const camHF=(c,fr)=>HEAD_M*(c.focal*(fr||camFrame()).k/36)/c.dist;
const camDist=(hf,focal,fr)=>camClamp(HEAD_M*focal*(fr||camFrame()).k/(36*hf),.3,8);

/* من الاختيارات الجاهزة للكاميرا (مع حركة ناعمة) */
function camFromState(changed,animate){
  const c=S.cam,fr=camFrame(),t=Object.assign({},c);
  const hf=changed==='lens'?camHF(c,fr):(FR_HF[S.framing]||.38);
  t.focal=+S.lens||35;
  const a=ANG_SPEC[S.angle]||ANG_SPEC.eye;
  t.el=a[0];t.roll=a[1];
  t.az=SIDE_AZ[S.side]!=null?SIDE_AZ[S.side]:0;
  t.shift=PLACE_SH[S.place]||0;
  t.dist=camDist(hf,t.focal,fr);
  if(animate&&$('camView'))camTween(t);else{Object.assign(c,t);c.vf=null;}
}
let camAnim=null;
function camTween(t){
  const c=S.cam,from=Object.assign({},c),t0=performance.now(),D=520;
  from.vf=c.focal;
  cancelAnimationFrame(camAnim);
  const ease=x=>1-Math.pow(1-x,3);
  const step=now=>{
    const k=ease(Math.min(1,(now-t0)/D)),L=(a,b)=>a+(b-a)*k;
    c.az=L(from.az,t.az);c.el=L(from.el,t.el);c.dist=Math.exp(L(Math.log(from.dist),Math.log(t.dist)));
    c.roll=L(from.roll,t.roll);c.shift=L(from.shift,t.shift);c.vf=L(from.vf,t.focal);c.focal=t.focal;
    drawCam();drawMap();
    if(k<1)camAnim=requestAnimationFrame(step);else{c.vf=null;drawCam();drawMap();}
  };
  camAnim=requestAnimationFrame(step);
}
/* من الكاميرا نفسها للاختيارات (اللي بتتكتب في البرومبت) */
function camToChips(){
  const c=S.cam,fr=camFrame(),a=Math.abs(c.az);
  S.side=a<12?'front':a<62?(c.az>0?'l34':'r34'):a<110?'side':'over';
  S.angle=Math.abs(c.roll)>=8?'dutch':c.el<-40?'worm':c.el<-8?'low':c.el<8?'eye':c.el<24?'high':c.el<62?(c.focal<=35?'selfie':'high'):'top';
  const hf=camHF(c,fr);
  S.framing=hf>=.5?'xclose':hf>=.3?'close':hf>=.17?'half':'wide';
  S.place=c.shift>.1?'right':c.shift<-.1?'left':'center';
  S.lens=String(c.focal);
}
function camPersp(){
  const c=S.cam;
  if(c.focal<=28&&c.dist<1.3)return 'strong wide-angle distortion: whatever is nearest to the lens, such as the hand or the prop, looks oversized while the background stretches away';
  if(c.focal<=35)return 'wide-angle perspective with pronounced depth, near objects clearly larger than far ones';
  if(c.focal>=85)return 'compressed telephoto perspective, a flat creamy background and no distortion of the face';
  return 'natural perspective with a gentle sense of depth';
}
function camBasis(c){
  const el=camClamp(c.el,-85,85)*Math.PI/180,az=c.az*Math.PI/180,ty=1.5;
  const C=[c.dist*Math.cos(el)*Math.sin(az),ty+c.dist*Math.sin(el),c.dist*Math.cos(el)*Math.cos(az)];
  const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
  const cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const nz=a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l];};
  const f=nz(sub([0,ty,0],C)),r=nz(cr(f,[0,1,0])),u=cr(r,f);
  return {C,f,r,u,sub,dot,nz};
}
const grayHex=h=>{const [r,g,b]=hexRgb(h),v=Math.round(r*.3+g*.59+b*.11);return '#'+[v,v,v].map(x=>x.toString(16).padStart(2,'0')).join('');};

function drawCam(){
  const cv=$('camView');if(!cv||!S.idea)return;
  const fr=camFrame(),W=fr.W,H=fr.H,dpr=Math.min(2,window.devicePixelRatio||1);
  if(cv.width!==Math.round(W*dpr)||cv.height!==Math.round(H*dpr)){cv.width=Math.round(W*dpr);cv.height=Math.round(H*dpr);cv.style.aspectRatio=W+'/'+H;}
  const g=cv.getContext('2d');g.setTransform(dpr,0,0,dpr,0,0);
  const c=S.cam,focal=c.vf||c.focal,B=camBasis(c),Fp=Math.max(W,H)*focal/36,look=S.look;
  const pal=by(allPals(),S.palette),pc=(pal&&pal.c&&pal.c.length>=3)?pal.c:['#222222','#888888','#FFCC00'];
  const mono=look==='mono',col=h=>mono?grayHex(h):h;
  const proj=p=>{const d=B.sub(p,B.C),x=B.dot(d,B.r),y=B.dot(d,B.u),z=B.dot(d,B.f);if(z<0.05)return null;const s=Fp/z;return {x:W/2+c.shift*W+x*s,y:H/2-y*s,z:z,s:s};};
  g.clearRect(0,0,W,H);g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
  g.translate(W/2,H/2);g.rotate(-c.roll*Math.PI/180);g.translate(-W/2,-H/2);
  /* الخلفية حسب الستايل، والأفق بيتحرك مع ارتفاع الكاميرا */
  const hp=B.nz([B.f[0],0,B.f[2]]),far=proj([B.C[0]+hp[0]*300,B.C[1],B.C[2]+hp[2]*300]),hy=far?far.y:H/2;
  let skyA,skyB,gA,gB;
  if(look==='bright'){skyA=shade(pc[2],.55);skyB=shade(pc[1],.35);gA=shade(pc[1],.1);gB=shade(pc[0],-.1);}
  else if(mono){skyA='#0a0a0a';skyB='#1a1a1a';gA='#111';gB='#050505';}
  else{skyA=shade(pc[0],-.62);skyB=shade(pc[0],.04);gA=shade(pc[0],-.35);gB=shade(pc[0],-.78);}
  const sky=g.createLinearGradient(0,hy-H*.9,0,hy);sky.addColorStop(0,skyA);sky.addColorStop(1,skyB);
  g.fillStyle=sky;g.fillRect(-W*2,-H*12,W*5,H*24);
  const gnd=g.createLinearGradient(0,hy,0,hy+H);gnd.addColorStop(0,gA);gnd.addColorStop(1,gB);
  g.fillStyle=gnd;g.fillRect(-W*2,hy,W*5,H*12);
  if(look==='cine'){const gl=g.createRadialGradient(W*.78,H*.28,10,W*.78,H*.28,W*.7);gl.addColorStop(0,'rgba('+hexRgb(pc[2]).join(',')+',.38)');gl.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gl;g.fillRect(0,0,W,H);}
  if(mono||look==='surreal'){const q=proj([0,1.55,-2.6]);if(q){g.fillStyle=mono?pc[2]:shade(pc[2],-.05);g.globalAlpha=mono?1:.85;g.beginPath();g.arc(q.x,q.y,(mono?1.25:1.6)*q.s,0,7);g.fill();g.globalAlpha=1;}}
  g.strokeStyle='rgba(255,255,255,.28)';g.setLineDash([6,5]);g.beginPath();g.moveTo(-W,hy);g.lineTo(W*2,hy);g.stroke();g.setLineDash([]);
  /* أرضية */
  const ring=(r,cx,cz)=>{const pts=[];for(let i=0;i<=48;i++){const a=i/48*Math.PI*2,q=proj([(cx||0)+Math.sin(a)*r,0,(cz||0)+Math.cos(a)*r]);if(q)pts.push(q);}return pts;};
  const stroke=(pts,cl)=>{if(pts.length<2)return;g.strokeStyle=cl;g.lineWidth=1;g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.stroke();};
  const lineCol=look==='bright'?'rgba(0,0,0,.12)':'rgba(255,255,255,.14)';
  [.6,1.2,2.2].forEach(r=>stroke(ring(r),lineCol));
  for(let i=0;i<8;i++){const a=i/8*Math.PI*2,p1=proj([0,0,0]),p2=proj([Math.sin(a)*2.2,0,Math.cos(a)*2.2]);if(p1&&p2)stroke([p1,p2],look==='bright'?'rgba(0,0,0,.07)':'rgba(255,255,255,.08)');}
  /* المانيكان */
  const items=[];
  const add=(p,fn)=>{const q=proj(p);if(q)items.push({z:q.z,fn:()=>fn(q)});};
  const sph=(p,r,hex)=>add(p,q=>{hex=col(hex);const rad=r*q.s,gr=g.createRadialGradient(q.x-rad*.35,q.y-rad*.35,rad*.1,q.x,q.y,rad);gr.addColorStop(0,shade(hex,.25));gr.addColorStop(1,shade(hex,-.45));g.fillStyle=gr;g.beginPath();g.arc(q.x,q.y,Math.max(.5,rad),0,7);g.fill();});
  const cap=(a,b,r,hex)=>{hex=col(hex);const m=[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2],qa=proj(a),qb=proj(b),qm=proj(m);if(!qa||!qb||!qm)return;
    items.push({z:qm.z,fn:()=>{g.lineCap='round';g.strokeStyle=shade(hex,-.3);g.lineWidth=Math.max(1,2*r*qm.s);g.beginPath();g.moveTo(qa.x,qa.y);g.lineTo(qb.x,qb.y);g.stroke();
      g.strokeStyle=shade(hex,.1);g.lineWidth=Math.max(1,1.15*r*qm.s);g.beginPath();g.moveTo(qa.x-r*qm.s*.28,qa.y-r*qm.s*.28);g.lineTo(qb.x-r*qm.s*.28,qb.y-r*qm.s*.28);g.stroke();}});};
  const cube=(c0,h,hex)=>{hex=col(hex);const q=proj(c0);if(!q)return;const F=[[[1,0,0],[[1,-1,-1],[1,1,-1],[1,1,1],[1,-1,1]]],[[-1,0,0],[[-1,-1,-1],[-1,1,-1],[-1,1,1],[-1,-1,1]]],[[0,1,0],[[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]]],[[0,-1,0],[[-1,-1,-1],[1,-1,-1],[1,-1,1],[-1,-1,1]]],[[0,0,1],[[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]]],[[0,0,-1],[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1]]]];
    const lam=n=>{const x=B.dot(n,B.r),y=B.dot(n,B.u),z=B.dot(n,B.f);return Math.max(0,-.35*x+.55*y-.75*z);};
    items.push({z:q.z,fn:()=>{F.forEach(fc=>{const n=fc[0];if(B.dot(n,B.f)>0)return;const pts=fc[1].map(v=>proj([c0[0]+v[0]*h[0],c0[1]+v[1]*h[1],c0[2]+v[2]*h[2]]));if(pts.some(p=>!p))return;
      g.fillStyle=shade(hex,lam(n)-.55);g.beginPath();pts.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();g.fill();});}});};
  const OUT=pc[1],PROP=pc[2],SKIN='#D9A37F',HAIR='#2B221D',PANTS='#2C3140';
  const person=(ox,oz,outfit,scale)=>{
    const P=(x,y,z)=>[ox+x*scale,y*scale,oz+z*scale],R=r=>r*scale;
    const sh=ring(R(.38),ox,oz);if(sh.length>3){items.push({z:1e6,fn:()=>{g.fillStyle='rgba(0,0,0,.38)';g.beginPath();sh.forEach((p,i)=>i?g.lineTo(p.x,p.y):g.moveTo(p.x,p.y));g.closePath();g.fill();}});}
    cap(P(-.09,.92,0),P(-.1,.06,0),R(.075),PANTS);cap(P(.09,.92,0),P(.1,.06,0),R(.075),PANTS);
    cap(P(0,1.32,0),P(0,.98,0),R(.17),outfit);cap(P(-.2,1.39,0),P(.2,1.39,0),R(.08),outfit);
    cap(P(.25,1.36,0),P(.29,.96,.03),R(.05),outfit);sph(P(.29,.92,.03),R(.05),SKIN);
    cap(P(-.25,1.36,0),P(-.31,1.12,.2),R(.05),outfit);cap(P(-.31,1.12,.2),P(-.2,1.3,.56),R(.045),outfit);sph(P(-.2,1.3,.58),R(.06),SKIN);
    cube(P(-.2,1.37,.68),[R(.07),R(.07),R(.07)],PROP);
    cap(P(0,1.5,0),P(0,1.43,0),R(.058),SKIN);
    sph(P(0,1.668,-.02),R(.126),PROFILE.hijab&&PROFILE.gender==='f'?shade(pc[1],-.15):HAIR);
    sph(P(0,1.62,0),R(.115),SKIN);
    const feat=(p,fn)=>{const q=proj(p);if(!q)return;if(B.dot([0,0,1],B.sub(B.C,p))<=.02)return;items.push({z:q.z-.001,fn:()=>fn(q)});};
    feat(P(0,1.6,.125),q=>{g.fillStyle=shade(col(SKIN),-.2);g.beginPath();g.arc(q.x,q.y,R(.02)*q.s,0,7);g.fill();});
    [-.045,.045].forEach(x=>feat(P(x,1.64,.108),q=>{g.fillStyle='rgba(40,26,20,.75)';g.beginPath();g.arc(q.x,q.y,R(.011)*q.s,0,7);g.fill();}));
    feat(P(0,1.565,.107),q=>{g.strokeStyle='rgba(122,59,46,.55)';g.lineWidth=Math.max(1,R(.008)*q.s);g.beginPath();g.arc(q.x,q.y-R(.012)*q.s,R(.03)*q.s,.15*Math.PI,.85*Math.PI);g.stroke();});
  };
  person(0,0,OUT,1);
  if(look==='duo'||S.comp==='twin')person(.55,-.9,shade(pc[2],-.1),1);
  /* مين معاه */
  const cp=S.comp;
  if(['student','parent','elder','colleague','scientist','skeleton'].includes(cp))person(.62,-.55,cp==='skeleton'?'#E8E4D8':cp==='scientist'?'#8A6F4E':shade(pc[0],.3),cp==='elder'?.95:1);
  if(cp==='kid')person(.45,.18,shade(pc[2],.15),.6);
  if(cp==='students'){person(-.8,-1.7,shade(pc[0],.25),.97);person(.9,-1.9,shade(pc[2],-.2),.97);}
  if(cp==='mascot'||cp==='pet'){sph([.24,1.5,.02],.075,cp==='pet'?'#1BA5A0':pc[2]);sph([.24,1.62,.03],.055,cp==='pet'?'#C8102E':'#F2EFE6');}
  if(cp==='hand'){cap([-.95,1.2,.5],[-.36,1.25,.46],.045,SKIN);cube([-.3,1.27,.46],[.09,.06,.012],'#151515');}
  items.sort((a,b)=>b.z-a.z).forEach(it=>it.fn());
  if(look==='panel'){g.fillStyle=look==='panel'?'#f5f1e8':'#fff';[[.34,.06],[.7,.05]].forEach(([x,w])=>{g.beginPath();g.moveTo(W*x-H*.25,0);g.lineTo(W*(x+w)-H*.25,0);g.lineTo(W*(x+w)+H*.25,H);g.lineTo(W*x+H*.25,H);g.closePath();g.globalAlpha=.9;g.fill();g.globalAlpha=1;});}
  /* فينييت */
  const vg=g.createRadialGradient(W/2,H*.42,Math.min(W,H)*.35,W/2,H*.5,Math.max(W,H)*.75);vg.addColorStop(0,'rgba(0,0,0,0)');vg.addColorStop(1,look==='bright'?'rgba(0,0,0,.12)':'rgba(0,0,0,.55)');g.fillStyle=vg;g.fillRect(-W,-H,W*3,H*3);
  g.restore();
  /* خطوط التكوين + مكان العنوان */
  g.strokeStyle='rgba(255,255,255,.2)';g.lineWidth=1;
  [1/3,2/3].forEach(t=>{g.beginPath();g.moveTo(W*t,0);g.lineTo(W*t,H);g.stroke();g.beginPath();g.moveTo(0,H*t);g.lineTo(W,H*t);g.stroke();});
  if(S.space){const tg=g.createLinearGradient(0,H*.62,0,H);tg.addColorStop(0,'rgba(0,0,0,0)');tg.addColorStop(1,look==='bright'?'rgba(255,255,255,.55)':'rgba(0,0,0,.65)');g.fillStyle=tg;g.fillRect(0,H*.62,W,H*.38);
    g.setLineDash([5,4]);g.strokeStyle='rgba(214,255,61,.75)';g.strokeRect(10,H*2/3,W-20,H/3-12);g.setLineDash([]);
    g.fillStyle='rgba(214,255,61,.95)';g.font='800 12px Cairo,sans-serif';g.direction='rtl';g.textAlign='center';g.fillText('مكان العنوان',W/2,H*5/6+4);}
  const hf=camHF(c,fr);g.fillStyle='rgba(0,0,0,.6)';g.beginPath();g.roundRect?g.roundRect(10,10,86,24,12):g.rect(10,10,86,24);g.fill();g.fillStyle='#fff';g.font='700 12px Cairo,sans-serif';g.direction='rtl';g.textAlign='center';g.fillText('الوش ~'+Math.round(hf*100)+'%',53,27);
}
function drawMap(){
  const cv=$('camMap');if(!cv)return;
  const g=cv.getContext('2d'),W=cv.width,H=cv.height,cx=W/2,cy=H/2,R=W/2-16,c=S.cam,fr=camFrame(),focal=c.vf||c.focal;
  g.clearRect(0,0,W,H);g.fillStyle='#111';g.fillRect(0,0,W,H);
  g.lineWidth=1;[1,2,4,8].forEach(d=>{g.strokeStyle='rgba(255,255,255,.12)';g.beginPath();g.arc(cx,cy,Math.sqrt(d/8)*R,0,7);g.stroke();});
  g.fillStyle='rgba(255,255,255,.4)';g.font='11px Cairo,sans-serif';g.textAlign='center';g.direction='rtl';g.fillText('قدام',cx,H-5);g.fillText('ورا',cx,13);
  const az=c.az*Math.PI/180,r=Math.sqrt(c.dist/8)*R,px=cx+Math.sin(az)*r,py=cy+Math.cos(az)*r;
  const half=Math.atan((36*Math.min(fr.W,fr.H)/Math.max(fr.W,fr.H)/2)/focal),ang=Math.atan2(cy-py,cx-px);
  const cone=g.createRadialGradient(px,py,4,px,py,R*1.5);cone.addColorStop(0,'rgba(214,255,61,.3)');cone.addColorStop(1,'rgba(214,255,61,0)');
  g.fillStyle=cone;g.beginPath();g.moveTo(px,py);g.lineTo(px+Math.cos(ang-half)*R*1.5,py+Math.sin(ang-half)*R*1.5);g.lineTo(px+Math.cos(ang+half)*R*1.5,py+Math.sin(ang+half)*R*1.5);g.closePath();g.fill();
  g.fillStyle='#e9e5d8';g.beginPath();g.arc(cx,cy,8,0,7);g.fill();
  g.fillStyle='#ff2e88';g.beginPath();g.moveTo(cx-5,cy+8);g.lineTo(cx+5,cy+8);g.lineTo(cx,cy+17);g.closePath();g.fill();
  g.save();g.translate(px,py);g.rotate(ang);g.fillStyle='#d6ff3d';g.beginPath();g.rect(-9,-6,12,12);g.fill();g.beginPath();g.moveTo(3,-6);g.lineTo(11,-10);g.lineTo(11,10);g.lineTo(3,6);g.closePath();g.fill();g.restore();
}
function camReadHTML(){
  return '<b>'+esc(by(SIDE,S.side).l)+'</b> · '+esc(by(ANGLE,S.angle).l)+' · '+esc(by(FRAMING,S.framing).l)+' · '+esc(by(LENS,S.lens).l)+' · الشخص '+esc(by(PLACE,S.place).l);
}
function syncCam(){
  ['angle','side','framing','place','lens'].forEach(f=>syncChips(f));
  const c=S.cam;
  const set=(id,val)=>{const e=$(id);if(e&&document.activeElement!==e)e.value=val;};
  set('camAz',Math.round(c.az));set('camEl',Math.round(c.el));set('camRoll',Math.round(c.roll));
  set('camDist',Math.round(Math.log(c.dist/.3)/Math.log(8/.3)*100));set('camLens',LENS.findIndex(l=>l.id===S.lens));
  const ro=$('camRead');if(ro)ro.innerHTML='📷 '+camReadHTML();
  const ac=document.querySelector('[data-acc="cam"] .acc-h small');if(ac)ac.textContent=$('camRead')?$('camRead').textContent.replace('📷 ',''):'';
}
function camChanged(){camToChips();syncCam();drawCam();drawMap();build();const pv=$('preview');if(pv)pv.classList.add('used');}
function camReset(){S.angle='eye';S.side='front';S.framing='close';S.place='center';S.lens='35';camFromState(null,true);syncCam();build();}
function bindView(){
  const v=$('camView');if(!v||v._b)return;v._b=1;
  let drag=null;
  v.addEventListener('pointerdown',e=>{drag={x:e.clientX,y:e.clientY};try{v.setPointerCapture(e.pointerId);}catch(x){}cancelAnimationFrame(camAnim);S.cam.vf=null;});
  v.addEventListener('pointermove',e=>{if(!drag)return;const c=S.cam;
    c.az=camClamp(c.az-(e.clientX-drag.x)*.5,-150,150);c.el=camClamp(c.el+(e.clientY-drag.y)*.35,-60,85);
    drag={x:e.clientX,y:e.clientY};camChanged();});
  ['pointerup','pointercancel'].forEach(t=>v.addEventListener(t,()=>{drag=null;}));
  v.addEventListener('wheel',e=>{if(!(e.shiftKey||e.ctrlKey))return;e.preventDefault();const c=S.cam;c.dist=camClamp(c.dist*Math.exp(e.deltaY*.0012),.3,8);camChanged();},{passive:false});
}
function bindMap(){
  const m=$('camMap');if(!m||m._b)return;m._b=1;
  const mp=e=>{const r=m.getBoundingClientRect(),x=(e.clientX-r.left)/r.width*m.width-m.width/2,y=(e.clientY-r.top)/r.height*m.height-m.height/2,R=m.width/2-16,c=S.cam;
    c.az=camClamp(Math.atan2(x,y)*180/Math.PI,-150,150);c.dist=camClamp(Math.pow(Math.min(Math.hypot(x,y)/R,1),2)*8,.3,8);camChanged();};
  m.addEventListener('pointerdown',e=>{try{m.setPointerCapture(e.pointerId);}catch(x){}cancelAnimationFrame(camAnim);S.cam.vf=null;m._d=true;mp(e);});
  m.addEventListener('pointermove',e=>{if(m._d)mp(e);});
  ['pointerup','pointercancel'].forEach(t=>m.addEventListener(t,()=>{m._d=false;}));
}
function initCam(){bindView();bindMap();syncCam();drawCam();drawMap();}
document.addEventListener('input',e=>{
  const id=e.target.id,c=S.cam,v=+e.target.value;
  if(id==='camAz')c.az=v;
  else if(id==='camEl')c.el=v;
  else if(id==='camRoll')c.roll=v;
  else if(id==='camDist')c.dist=.3*Math.pow(8/.3,v/100);
  else if(id==='camLens'){const hf=camHF(c,camFrame());c.focal=+LENS[v].id;c.dist=camDist(hf,c.focal);}
  else return;
  cancelAnimationFrame(camAnim);c.vf=null;camChanged();
});

