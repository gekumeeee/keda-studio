/* =====================================================================
   موديلات الصور: لكل موديل صيغة برومبت + دليل استخدام
   (المعلومات عامة وممكن تتغير مع تحديثات الموديلات)
   ===================================================================== */
const nbObj=()=>JSON.parse(makePrompt('nb'));
const refNarr=who=>nbObj().prompt.replace('Use the person in image 1 as the exact subject','Use the person in '+who+' as the exact subject').replace(', using the person in image 2 as their exact identity','');
const MODELS=[
 {id:'nb',l:'Nano Banana',by:'Google Gemini',tag:'JSON',
  best:'الأحسن في الحفاظ على وش المدرس ودمجه في مشهد واقعي.',
  steps:['افتح Gemini (gemini.google.com) أو Google AI Studio واختار موديل الصور Nano Banana.','ارفق صورة المدرس كأول صورة، وصورة الشخص التاني (لو فيه) كتاني صورة.','الصق الـ JSON زي ما هو وابعت.','لو الوش اتغير اكتب له: «حافظ على وش الصورة الأولى بالظبط».'],
  tip:'بيفهم الوصف السردي كويس، والحقل prompt جوه الـ JSON هو أهم حاجة. لو المقاس طلع غلط، اكتب المقاس في رسالة لوحده.',
  build:()=>makePrompt('nb')},
 {id:'gpt',l:'ChatGPT Images',by:'OpenAI',tag:'نص',
  best:'سهل جداً، وممتاز في التعديل بالرسايل بعد أول صورة.',
  steps:['افتح ChatGPT واختار إنشاء صورة.','ارفق صورة المدرس.','الصق البرومبت واطلب مقاس طولي (portrait).','عدّل بالكلام: «خلّي الإضاءة أدفى»، «قرّب الكاميرا».'],
  tip:'ساعات بيغيّر الملامح شوية، فلو حصل قوله يرجّع وش الصورة المرفقة بالظبط.',
  build:()=>makePrompt('text')},
 {id:'mj',l:'Midjourney v7',by:'Midjourney',tag:'برامترات',
  best:'أحلى إضاءة وإحساس سينمائي، بس الحفاظ على الوش أضعف.',
  steps:['ارفع صورة المدرس على Midjourney وخد رابطها، أو اسحبها لخانة Omni Reference.','حط الرابط مكان [PHOTO_URL] في البرومبت.','زوّد --ow (من 100 لـ 400) لو عاوز شبه أقوى.','ابعت وجرّب Vary لو الوش مش مظبوط.'],
  tip:'مابيقراش JSON. الكلام القصير المركز أحسن، و--no بيمنع الكتابة.',
  build:()=>makePrompt('mj').replace(' --style raw',' --style raw --oref [PHOTO_URL] --ow 200')},
 {id:'flux',l:'FLUX Kontext',by:'Black Forest Labs',tag:'تعليمات',
  best:'ممتاز في التعديل على صورة موجودة مع الحفاظ على الشخص.',
  steps:['افتح أي موقع بيشغّل FLUX Kontext (زي Krea أو Freepik أو BFL Playground).','ارفع صورة المدرس كـ input.','الصق التعليمات وابعت.','لو عاوز تعديل، اكتب جملة أمر واحدة: «Change the background to…».'],
  tip:'بيحب الجمل الأمرية الواضحة، وابدأ دايماً بـ «Keep this exact person».',
  build:()=>'Keep this exact person from the input image: same face, identity, skin tone and hair. '+refNarr('the input image')},
 {id:'seedream',l:'Seedream',by:'ByteDance (Dreamina / CapCut)',tag:'نص',
  best:'سريع، وبيقبل أكتر من صورة مرجعية، وألوانه حلوة.',
  steps:['افتح Dreamina أو CapCut واختار Seedream.','ارفع صورة المدرس كمرجع (وصورة التاني لو موجود).','اختار المقاس 4:5 أو 9:16.','الصق البرومبت وابعت.'],
  tip:'سمّي الصور في البرومبت (image 1 / image 2) عشان يفرّق بينهم.',
  build:()=>refNarr('image 1')},
 {id:'ideogram',l:'Ideogram 3',by:'Ideogram',tag:'نص',
  best:'كويس في الستايلات الجرافيك والألوان الجريئة.',
  steps:['افتح ideogram.ai واختار Character Reference وارفع صورة المدرس.','اقفل Magic Prompt عشان مايغيّرش البرومبت.','اختار المقاس، والصق البرومبت.'],
  tip:'هو أصلاً شاطر في الكتابة، فخلي قاعدة «no text» موجودة دايماً.',
  build:()=>refNarr('the character reference')},
 {id:'leonardo',l:'Leonardo AI',by:'Leonardo',tag:'نص',
  best:'تحكم كويس في المرجع ودرجة الشبه.',
  steps:['افتح Leonardo واختار موديل Phoenix أو أحدث.','من Image Guidance اختار Character Reference وارفع صورة المدرس، وخلي القوة High.','الصق البرومبت واختار المقاس.'],
  tip:'لو الشبه ضعيف ارفع قوة الـ Character Reference.',
  build:()=>refNarr('the character reference')},
 {id:'sd',l:'Stable Diffusion / SDXL',by:'ComfyUI / A1111',tag:'تاجز + نيجاتيف',
  best:'تحكم كامل لو بتشتغل لوكال.',
  steps:['استخدم InstantID أو IP-Adapter FaceID بصورة المدرس.','الصق الـ Positive والـ Negative كل واحد في خانته.','المقاس: 896×1120 تقريباً لـ 4:5، وCFG من 4 لـ 6.'],
  tip:'التاجز القصيرة بتشتغل أحسن من الجمل الطويلة.',
  build:()=>'Positive:\n'+makePrompt('mj').split(' --')[0]+'\n\nNegative:\ntext, letters, watermark, logo, signature, distorted face, extra fingers, plastic skin, oversmoothed, cartoon, cgi, blurry face'},
 {id:'house',l:'KEDA عربي',by:'لـ Gemini / ChatGPT',tag:'JSON عربي',
  best:'قالب KEDA العربي القديم، لو بتحب تقرا البرومبت بالعربي.',
  steps:['ارفق صورة المدرس كـ @img1.','الصق البرومبت في Gemini أو ChatGPT.'],
  tip:'فيه سطر english_brief في الآخر عشان الموديل يفهم المشهد بدقة.',
  build:()=>makePrompt('house')}
];
const modelOf=id=>MODELS.find(m=>m.id===id)||MODELS[0];
function guideHTML(m,full){
  return `<div class="gcard${full?' full':''}"><div class="gh"><b>${esc(m.l)}</b><span class="gby">${esc(m.by)}</span><span class="gtag">${esc(m.tag)}</span></div>
    <p class="gbest">${esc(m.best)}</p><ol>${m.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><p class="gtip">💡 ${esc(m.tip)}</p></div>`;
}
