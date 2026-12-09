/* =====================================================================
   PROMPT BUILDER
   ===================================================================== */
const COLOR_ROLE=1;
const COLOR_WORDS=/\b(red|burgundy|navy|blue|teal|olive|green|lime|gold|golden|yellow|orange|purple|violet|pink|black|cream|white|grey|gray|silver|copper|brown|beige|khaki|maroon)\b/i;
const FIXED_OUTFIT=/hazmat|uniform|jersey|referee|surgical|scrubs|firefighter|tarboosh|galabiya|thobe|robe|tailcoat/i;
function toneOutfit(o,pal){
  if(!o||COLOR_WORDS.test(o)||FIXED_OUTFIT.test(o))return o;
  const m=(pal&&pal.en||'').match(/^([a-z][a-z -]*?) \(#/i);
  return m?`${o} in tones of ${m[1].trim()}`:o;
}
function parts(){
  const sb=subj(),I=S.idea;
  const propName=S.prop||sb.prop||'a relevant object';
  const fill=t=>String(t||'').replace(/\{prop\}/g,propName).replace(/the main prop/gi,propName);
  let scene=fill(I.s?I.s:`the client idea, written in Arabic: "${I.d}". Turn it into a clear, believable, photographable scene`).replace(/[.\s]+$/,'');
  if(I.orig)scene+=`. Stay faithful to the client's original idea (Arabic): "${I.orig}"`;
  const ideaPose=S.pose==='__idea__';
  const pose=(ideaPose?fill(I.action):S.pose).replace(/[.\s]+$/,'');
  const usesProp=/\{prop\}|the main prop/i.test(String(I.s||'')+' '+(ideaPose?String(I.action||''):''));
  const pal0=by(allPals(),S.palette);
  return {sb,I,scene,pose,outfit:toneOutfit(S.outfit,pal0),propLine:(!usesProp&&S.prop)?`holding ${S.prop}`:'',
    cues:(!I.ai&&!I.world&&!I.custom&&sb.cues)?sb.cues:'',det:S.details.join('; '),
    pal:by(allPals(),S.palette),fmt:by(FORMATS,S.format),lens:by(LENS,S.lens).l,ang:by(ANGLE,S.angle).en,
    gr:by(GRADE,S.grade).en,fr:by(FRAMING,S.framing).en,look:by(LOOKS,S.look),side:by(SIDE,S.side),place:by(PLACE,S.place),persp:camPersp(),comp:S.comp&&S.comp!=='none'?by(COMPANIONS,S.comp):null};
}
/* لمسات ملف المدرس: بتتضاف لكل الصيغ */
function personaLines(){
  const L=[];
  if(PROFILE.gender==='f')L.push('The person is a woman: keep a tasteful, modest women'+"'"+'s version of the outfit that fits the scene.');
  if(PROFILE.gender==='f'&&PROFILE.hijab)L.push('She wears a hijab exactly as in the reference photo, neatly styled in a color that suits the palette; never remove or change it.');
  if(PROFILE.gender==='m')L.push('The person is a man.');
  if(PROFILE.style==='casual')L.push('Outfit style preference: smart casual, relaxed and modern.');
  if(PROFILE.style==='formal')L.push('Outfit style preference: sharp and formal, well tailored.');
  if(PROFILE.notes&&PROFILE.notes.trim())L.push('Standing client notes (Arabic, always respect them): "'+PROFILE.notes.trim().replace(/"/g,"'")+'".');
  return L;
}
/* =====================================================================
   برومبت KEDA (النظام القديم بتاع القالب العربي، متحدّث)
   سطر فني + JSON عربي: design_type, main_subject, outfit, props, camera,
   background, lighting, retouch, overall_creative_direction
   ===================================================================== */
const MOOD_AR={cinema:'أجواء سينمائية درامية',egypt:'أجواء مصرية كوميدية خفيفة الدم',retro:'أجواء ريترو مصرية دافية',surreal:'أجواء سريالية بس شكلها واقعي',lux:'أجواء فخمة مينيمال هادية',action:'أجواء حماسية مليانة طاقة'};
const arLabel=(list,v)=>{const x=list.find(o=>(o[1]!=null?o[1]:o.id)===v);return x?String(x[0]!=null?x[0]:x.l).replace(/^✓ /,''):'';};
function makeHouse(p){
  const I=S.idea,o=options(),sb=p.sb,pur=S.purposes.length?by(PURPOSES,S.purposes[0]).l:'';
  const lens=by(LENS,S.lens).l,ang=AR_ANGLE[S.angle]||by(ANGLE,S.angle).l,shot=AR_FRAMING[S.framing]||by(FRAMING,S.framing).l,grade=AR_GRADE[S.grade]||'';
  const lightL=arLabel(LIGHTS,S.light),cp=camPreset(I.cam);
  const parts2=String(I.d||'').split(' — ');
  const placeAr=I.sub?(I.sub+(parts2.length>1?' — '+parts2[0]:'')):(I.custom?'حسب فكرة العميل: '+I.d:parts2[0]);
  const actAr=S.pose==='__idea__'?(I.act?I.n+': '+(parts2[1]||I.d):(I.custom?'حسب فكرة العميل':I.d)):arLabel(POSES,S.pose);
  const outfitAr=arLabel(o.outfits,S.outfit)||S.outfit,propAr=arLabel(o.props,S.prop)||S.prop;
  const detAr=S.details.map(d=>arLabel(o.details,d)||d);
  const comp=p.comp,dirKey=(I.dirs&&I.dirs[0])||S.dir;
  const tech='فتحة العدسة '+lens+' — المنظور '+ang+' — '+shot+' — الإضاءة على الشخص KEY + FILL + RIM LIGHT والإضاءة الأساسية متدرجة بالأبيض — '+grade+' — الجودة ULTRA REALISTIC 4K — تجنب تمامًا البشرة البلاستيكية وعيوب الوجه والجسم.';
  const PA=personaLinesAr();
  const J={
    design_type:'بوستر سوشيال ميديا - تصميم تعليمي احترافي'+(pur?' - '+pur:'')+(sb.id!=='other'?' - '+sb.l:''),
    format:p.fmt.l+' ('+p.fmt.px+')',
    idea:{name:I.n,concept:I.d+(I.hook?' — '+I.hook:'')},
    main_subject:{
      reference:'@img1 (صورة المدرس المرفقة) — حافظ على الملامح الحقيقية تمامًا والشعر والدقن لو موجودة',
      expression:AR_EXPR[S.expr]||arLabel(EXPRS,S.expr),
      pose_description:actAr+'، والإيدين والحاجة اللي في الإيد ظاهرين قدام وواضحين',
      persona:PA.length?PA.join('، '):undefined
    },
    companion:comp?{who:comp.ar,reference:S.compRef&&COMP_HUMAN.includes(S.comp)?'@img2 (صورة الشخص التاني المرفقة) — نفس الملامح بالظبط':'شخصية واقعية متولدة (مش شخص مشهور)',rule:'المدرس هو البطل وقدام، والشخص التاني بيخدم الفكرة ومايسرقش الكادر'}:undefined,
    outfit:{style:outfitAr,details:p.outfit||outfitAr,palette_match:'اللبس متنسق مع ألوان الباليت'},
    props:{
      main_element:{description:propAr,style:'خامة واقعية وإضاءة بتبرزها بوضوح'},
      hands_position:I.action&&/one hand .* the other/.test(I.action)?'كل إيد ماسكة حاجة وممدودين ناحية الكاميرا بمنظور قوي':'إيد ماسكة '+propAr+' بثبات وممدودة شوية ناحية الكاميرا بمنظور قوي، والإيد التانية طبيعية'
    },
    camera:{shot_type:shot,angle:ang,position:AR_SIDE[S.side],lens:lens+' — '+camPerspAr(),placement:AR_PLACE[S.place],focus:'فوكس حاد على الوش والإيدين، والخلفية بعمق ضبابي خفيف',foreground:S.fg?'حاجة مغبّشة قريبة جدًا من العدسة بتدّي عمق':undefined,preset:cp?cp.l:undefined},
    background:{location:placeAr,mood:MOOD_AR[dirKey]||'أجواء تعليمية احترافية بلمسة سينمائية دافية',elements:detAr.join('، ')},
    lighting:{style:'Relight احترافي بنظام Key + Fill + Rim Light — '+(AR_LIGHT[lightL]||lightL),highlights:'ريملايت خفيف على حواف الجسم والوش يفصل الشخصية عن الخلفية بشكل سينمائي، والوش أنور حاجة في الصورة'},
    color_palette:{name:p.pal.n,colors:p.pal.c,balance:'اللون الأول حوالي 60%، التاني حوالي 30%، والأكسنت 10% بس'},
    style:AR_LOOK[S.look],
    retouch:{skin:'ريتاتش طبيعي تمامًا، تجنب البشرة البلاستيكية والحفاظ على تفاصيل الوش الحقيقية بدون مبالغة',colors:grade+' متوازن بين الشخصية والخلفية',sharpness:'زيادة حدة خفيفة على العينين والإيدين والحاجة اللي في الإيد'},
    composition:S.space?'التلت اللي تحت هادي وأغمق شوية وفاضي عشان العنوان يتحط بعدين، والأركان اللي فوق هادية':'تكوين كامل من غير مساحة للعنوان',
    no_text:'ممنوع تمامًا أي كتابة أو حروف أو أرقام أو لوجوهات أو علامات مائية في الصورة. السبورة والشاشات والورق عليهم خطوط مجردة بس',
    english_brief:'Scene: '+p.scene+'. Action: '+p.pose+(p.propLine?', '+p.propLine:'')+'.'+(p.outfit?' Outfit: '+p.outfit+'.':'')+(comp?' Second character: '+comp.en+'.':'')+' Camera: '+p.lens+' lens, '+p.ang+', '+p.side.en+'. Perspective: '+p.persp+'.',
    overall_creative_direction:'تصميم تعليمي احترافي'+(PROFILE.name?' لـ'+PROFILE.name:'')+(sb.id!=='other'?' مدرس '+sb.l:'')+' بفكرة «'+I.n+'»: '+I.d+'. '+(AR_LOOK[S.look]||'')+'. بجودة Ultra Realistic 4K وإحساس سينمائي دافي يجمع بين الطابع التعليمي والبصري الجذاب، ومن غير أي كتابة في الصورة.'
  };
  return tech+'\n\n'+JSON.stringify(J,null,2);
}
/* =====================================================================
   NANO BANANA (Gemini 2.5 Flash Image): JSON + فقرة prompt سردية (أهم حاجة للموديل)
   ===================================================================== */
function makeNB(p){
  const I=S.idea,cap=s=>s?s.charAt(0).toUpperCase()+s.slice(1):s,PL=personaLines(),comp=p.comp,two=comp&&S.compRef&&COMP_HUMAN.includes(S.comp);
  const pose=cap(p.pose)+(p.propLine?', '+p.propLine:'');
  const narrative=[
    'A photorealistic '+p.fmt.l+' key art portrait for an Egyptian teacher\'s social media, shot and retouched like a premium campaign, clean and readable as a small thumbnail, not AI-looking.',
    'Use the person in image 1 as the exact subject: keep the same face, identity, skin tone, hair and facial hair; do not beautify or change the features.',
    p.fr+'. '+(S.side==='side'?'A strong side profile looking ahead into the distance, a calm determined expression. ':cap(S.expr)+', looking straight into the lens. ')+pose+'.',
    p.outfit?'Wearing '+p.outfit+', styled as part of the concept like a film costume designer would, real fabric and texture, toned to the palette.':'',
    PL.join(' '),
    comp?'With '+comp.en+(two?', using the person in image 2 as their exact identity':'')+'; the teacher stays the clear hero in front.':'',
    'Concept: '+p.scene+'. The hero element is sharp, physically believable and lit, and it throws its own light onto the face.',
    S.details.length?'Atmosphere: '+S.details.join('; ')+'.':'',
    'Shot on a '+p.lens+' lens at '+p.ang+', '+p.side.en+', '+p.persp+(S.fg?', one element blurred very close to the lens in the foreground':'')+', shallow depth of field, the background melting into '+(S.look==='bright'?'soft creamy bokeh':'smoke, haze and bokeh')+'.',
    'Lighting: '+S.light+'.',
    'Color: '+p.pal.en+', graded with '+p.gr+', one cohesive grade that fits the mood, natural skin tones.',
    p.look.en,
    'Finish: high-end commercial retouching with dodge and burn, crisp micro-contrast, visible pores and beard hair, sharp glossy eyes, subtle film grain.',
    S.space?'The lower quarter fades '+(S.look==='bright'?'softer and calmer':'darker and calmer')+' for a big title added later, and the top corners stay clean.':'',
    'Absolutely no text, letters, numbers, logos or watermarks anywhere in the image.'
  ].filter(Boolean).join(' ');
  const J={
    model:'Nano Banana (Gemini 2.5 Flash Image)',
    task:'Create a movie-poster key art portrait of the person from the reference image, built around the concept below.',
    reference_images:Object.assign({image_1:'the teacher: keep exact face, identity, skin tone, hair and facial hair'},two?{image_2:'the second person: keep exact face and identity'}:{}),
    output:{aspect_ratio:p.fmt.l,size:p.fmt.px,quality:'ultra realistic movie-poster key art, 4K detail, high-end retouch, natural skin texture with pores'},
    prompt:narrative,
    subject:{framing:p.fr,expression:S.expr,pose:pose,outfit:p.outfit||undefined,notes:PL.length?PL.join(' '):undefined},
    second_character:comp?{who:comp.en,reference:two?'image_2':'generated, believable, not a celebrity'}:undefined,
    scene:{setting:p.scene,details:S.details.length?S.details:undefined,mood:I.d},
    camera:{lens:p.lens,angle:p.ang,position:p.side.en,placement:p.place.en,perspective:p.persp,foreground_blur:S.fg,depth_of_field:'shallow'},
    lighting:{setup:S.light,rule:'sculpting side key + strong colored rim, the hero element lights the face, deep shadows but a readable face'},
    color:{palette:p.pal.en,hex:p.pal.c,balance:'60% / 30% / 10% accent',grading:p.gr},
    composition:S.space?'the face is the poster; the lower quarter darker and calm for a big title added later, top corners clean':'the face is the poster, full frame',
    constraints:['no text, letters, numbers, logos or watermarks','keep the real face exactly','natural hands with five fingers','no plastic skin','the outfit is part of the concept, stylish and believable, never a cheap costume'],
    negative:'text, typography, logo, watermark, distorted face, changed identity, wide-angle face distortion, extra fingers, plastic skin, over-smoothing, flat lighting, busy cluttered set, cheap party costume, generic outfit unrelated to the idea, cartoon, CGI look, blood, gore'
  };
  return JSON.stringify(J,null,2);
}
function makePrompt(fmt){
  if(!S.idea)return '';
  const p=parts(),PL=personaLines();
  let out;
  if(fmt==='house')return makeHouse(p);
  if(fmt==='nb')return makeNB(p);
  if(fmt==='json'){
    out=JSON.stringify({
      task:'Photorealistic social-media poster for an Egyptian '+p.sb.en+', no text at all',
      style_reference:STYLE_REF.replace(/^Style:\s*/,'')+' '+p.look.en,
      format:`${p.fmt.l} (${p.fmt.px})`,
      main_subject:{reference:'Use the attached photo as the exact face and identity reference, keep the real features',persona:PL.length?PL.join(' '):undefined,second_character:p.comp?p.comp.en+(S.compRef&&COMP_HUMAN.includes(S.comp)?' (use the second attached photo as the exact identity)':' (a believable photoreal person or character, not a celebrity)'):undefined,framing:p.fr,expression:S.expr,pose:p.pose,outfit:p.outfit||'as described in the scene idea',in_hand:p.propLine?S.prop:'as in the pose'},
      scene:{description:p.scene,subject_cues:p.cues||undefined,details:S.details,depth:'three depth layers, shallow depth of field'},
      camera:{lens:p.lens,angle:p.ang,position:p.side.en,placement:p.place.en,perspective:p.persp,foreground:S.fg?'one soft blurred object very close to the lens':'none'},
      lighting:{setup:S.light,face:'the face is the brightest area, clean exposure, no muddy shadows'},
      color:{palette:p.pal.en,balance:'first color about 60%, second about 30%, accent about 10%',outfit:'echoes the palette',grading:p.gr+', clean skin tones, no color cast'},
      composition:S.space?'keep a clean empty area in the lower third for a title added later':'full composition',
      realism:'real photo composite by a professional retoucher, natural skin texture with pores, real fabric, no plastic smoothing, no excessive glow',
      no_text_rule:'Absolutely no text, letters, numbers, logos, watermarks or signs anywhere. Screens, boards and papers show only abstract marks; clock faces use plain tick marks.',
      negative:'text, letters, numbers, logo, watermark, distorted face, extra fingers, plastic skin, over-glow, flat background, clutter'
    },null,2);
  }else if(fmt==='mj'){
    out=[`photorealistic premium Egyptian social-media poster key art, hero portrait with strong forward perspective, ${p.fr.split(',')[0].toLowerCase()} of a ${p.sb.en} with ${S.expr}`,PROFILE.gender==='f'?(PROFILE.hijab?'a woman wearing a hijab exactly as in the reference':'a woman, modest styling'):'',
      p.pose,p.comp?'with '+p.comp.en:'',p.outfit?`wearing ${p.outfit}`:'',p.propLine,p.scene,p.det,p.cues,S.light,p.gr+', clean skin tones',
      `color palette ${p.pal.en.replace(/\s*\(#\w+\)/g,'')}`,`${p.lens} lens, ${p.ang}, ${p.side.mj}, ${p.place.mj}, shallow depth of field`,
      'natural skin texture, cinematic retouching, real photo composite',p.look.mj,S.fg?'foreground object blurred close to the lens':'',S.space?'clean empty space in the lower third':'']
      .filter(Boolean).join(', ')+
      ` --ar ${p.fmt.l} --style raw --v 7 --no text, letters, words, numbers, logo, watermark, signage, typography`;
  }else{
    const roles=pal=>{const c=(pal.c||[]);return c.length>=3?'The first color dominates about 60% of the image, the second about 30%, and the accent only about 10%. ':'';};
    const detList=S.details.length?S.details.map(d=>'  • '+d).join('\n'):'';
    out=[
     'Create a photorealistic movie-poster key art portrait, '+p.fmt.l+' ('+p.fmt.px+'), for an Egyptian teacher: the face is the poster, one hero element carries the idea, an atmospheric cinematic background, retouched like a big-budget film campaign. Natural skin texture with pores, real fabric, believable light, no plastic smoothing.',
     'SUBJECT\n- Identity: use the attached photo as the exact face reference and keep the real features, hair and facial hair if any.\n- Framing: '+p.fr+(S.side==='side'?', a strong side profile looking ahead.':', looking into the lens.')+'\n- Expression: '+(S.side==='side'?'a calm determined expression, eyes looking ahead':S.expr)+'.\n- Pose and action: '+p.pose.charAt(0).toUpperCase()+p.pose.slice(1)+(p.propLine?', '+p.propLine:'')+'. The hero element stays sharp, lit and clearly readable.'+(p.outfit?'\n- Outfit: '+p.outfit+', styled as part of the concept, real fabric, toned to the palette.':'')+(PL.length?'\n- '+PL.join('\n- '):'')+(p.comp?'\n- Second character: '+p.comp.en+'.'+(S.compRef&&COMP_HUMAN.includes(S.comp)?' Use the second attached photo as the exact face and identity of this person.':' A believable photoreal person or character, not a celebrity.')+' The teacher stays the clear hero in front.':''),
     'SCENE\n- Concept: '+p.scene+'.'+(p.cues?'\n- Subtle cues of the subject: '+p.cues+'.':'')+(detList?'\n- Details:\n'+detList:'')+'\n- Depth: the face razor sharp, the background an atmosphere of smoke, haze, particles and bokeh, shallow depth of field.',
     'COLORS\n- Palette: '+p.pal.en+'. '+roles(p.pal)+'The outfit and the props echo the palette.\n- Grade: '+p.gr+', one cohesive grade, clean skin tones with no color cast.',
     'LIGHT\n- '+S.light+'.\n- The face is the brightest area, clean exposure, soft vignette toward the face, no muddy shadows.',
     'CAMERA\n- Lens: '+p.lens+'.\n- Angle: '+p.ang+'.\n- Camera position: '+p.side.en+'.\n- Placement in the frame: '+p.place.en+'.\n- Perspective: '+p.persp+'.'+(S.fg?'\n- Foreground: one soft blurred object very close to the lens, adding depth.':''),
     'STYLE\n- '+STYLE_REF.replace(/^Style:\s*/,'').trim()+' '+p.look.en,
     S.space?'LAYOUT\n- The lower quarter fades into a calm, darker area for a big 3D title added later, and the top corners stay clean for logos.':'',
     'STRICTLY NO TEXT: no letters, numbers, logos, watermarks, signs, captions or typography anywhere in the image. Screens, boards and papers show only abstract marks; clock faces use plain tick marks.',
     'AVOID: any text, distorted face, wide-angle face distortion, extra fingers, plastic skin, flat lighting, busy cluttered set, cheap party costumes, an outfit unrelated to the idea, muddy colors, blood or gore.'
    ].filter(Boolean).join('\n\n');
  }
  return out;
}
function build(){
  if(!S.idea)return;
  S.improved='';S.showOrig=false;
  S.draft=makePrompt(S.outfmt);
  if(typeof showPrompt==='function')showPrompt(true);
}

