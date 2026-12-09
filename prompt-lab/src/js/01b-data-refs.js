/* =====================================================================
   REFERENCES v3 (new/ — نوفمبر): أوض دافية، مكتب فخم، أتوبيس، شيش، من فوق،
   إيدين ماسكين حاجتين، موبايل وإشعار، ماسكوت على الكتف، شخص تاني في الصورة
   ===================================================================== */
const REF3_WORLDS=[
 {ar:'أوضة معيشة دافية',d:'مكتبة وبراويز ولمبة أباجورة وبين باج',en:'a warm cozy living room at golden hour with bookshelves, framed pictures, a reading lamp, plants and a big soft bean bag',th:'retro',dir:'lux',gen:true,out:['جاكيت زيب بيج على تيشيرت غامق','a beige zip-up knit jacket over a dark tee'],det:[['لمبة أباجورة دافية','a warm reading lamp glowing'],['رفوف كتب','bookshelves full of books'],['نور شمس من الشباك','golden sunlight through the window']]},
 {ar:'مكتب فخم ومدينة',d:'كرسي جلد ومكتب خشب وشبابيك على المدينة',en:'a classy executive office with a tufted leather chair, a wooden desk with a banker lamp and a globe, tall arched windows over a city skyline, papers floating',th:'library',dir:'cinema',gen:true,fit:['math','accounting','english','arabic','history','computer'],out:['بدلة زرقا وكرافتة برتقالي','a royal-blue suit with a white shirt and an orange tie'],det:[['لمبة بنكر خضرا','a green banker lamp'],['كرة أرضية','an antique globe'],['ورق طاير','papers floating in the air']]},
 {ar:'فصل وقت الغروب',d:'نور غروب من الشيش وترابيزات خشب',en:'a classic school classroom flooded with warm sunset light through the blinds, wooden desks and a whiteboard with abstract marks',th:'classroom',dir:'lux',gen:true,out:['بولو رجلان برتقالي وأبيض','an orange-and-white raglan polo shirt'],det:[['نور من الشيش','warm light stripes through the blinds'],['ترابيزات خشب','wooden school desks'],['غبار في النور','dust floating in the light']]},
 {ar:'جوه الأتوبيس',d:'طلبة بيهللوا وملاهي برا الشباك',en:'inside a school bus full of cheering students with yellow handrails, sunlight through the windows and a theme park outside, papers flying',th:'travel',dir:'egypt',gen:true,ang:'low',det:[['طلبة بيهللوا','students cheering in the seats'],['دركسيون قدام العدسة','the steering wheel in the foreground'],['كتب طايرة','books and papers flying']],out:['قميص منقط بكم مشمر على تيشيرت أبيض','a polka-dot burgundy shirt with rolled sleeves over a white tee']},
 {ar:'أوضة مذاكرة نيون',d:'لمبات ملونة وطلبة نايمين على المكاتب',en:'a dark study room lit by colorful neon desk lamps, two tired students dozing over their notebooks in the background',th:'night',dir:'surreal',gen:true,fit:['biology','chem','physics','math','english','arabic'],det:[['لمبات مكتب ملونة','colorful desk lamps'],['طلبة نايمين','students dozing at their desks'],['إضاءة نيون','pink and teal neon glow']],out:['قميص مقلم فوشيا على تيشيرت أبيض','a fuchsia-and-white striped shirt over a white tee']},
 {ar:'صالة حمرا ريترو',d:'حيطان حمرا وستاير طويلة وفلوس طايرة',en:'a retro Egyptian apartment with deep red walls, long cream curtains and warm sunlight, a few banknotes floating in the air',th:'retro',dir:'egypt',gen:true,det:[['فلوس طايرة','banknotes floating in the air'],['ستاير كريمي','long cream curtains'],['نور شمس دافي','warm sunlight flooding in']],out:['بومبر بني على تيشيرت أبيض','a dark brown bomber jacket over a plain white tee']},
 {ar:'مكتبة تيل وببغاء',d:'كرسي جلد ومكتبة وأباجورات',en:'a moody teal library with a tufted burgundy leather armchair, wall lamps and old books',th:'library',dir:'retro',gen:true,fit:['biology','arabic','history','english','religion','geo'],det:[['أباجورات حيطة','warm wall lamps'],['كرسي جلد','a tufted leather armchair'],['كتب قديمة','rows of old books']],out:['بليزر مخمل مقلم','a burgundy pinstripe velvet blazer over a black shirt']},
 {ar:'ستوديو أخضر من فوق',d:'خلفية لون واحد والكاميرا فوق دماغه',en:'a seamless saturated green studio floor seen from directly above, a soft spotlight pool around the person',th:'stage',dir:'lux',gen:true,ang:'top',det:[['بقعة نور','a soft spotlight pool on the floor'],['ضل ناعم','a soft shadow on the floor'],['لون واحد','one saturated backdrop color']],out:['تيشيرت مقلم ونضارة دايرية','a green-and-white striped tee with round amber glasses']},
 {ar:'ورا الشيش',d:'شيش أحمر مفتوح وسما زرقا وفلوس طايرة',en:'red window blinds pulled apart in the foreground, a bright blue sky and a bare tree branch behind with banknotes drifting',th:'stage',dir:'surreal',gen:true,fit:['english','math','computer','accounting','french'],det:[['شيش أحمر قدام العدسة','red blind slats in the foreground'],['فلوس طايرة','banknotes drifting'],['سما زرقا','a bright blue sky']],out:['بولو مقلم','a burgundy striped polo shirt']},
 {ar:'غيط قصب وسور شوك',d:'قصب طويل وسلك شائك وطاحونة',en:'a tall sugarcane field with barbed wire and an old windmill under a dramatic sunset sky',th:'desert',dir:'cinema',gen:true,fit:['english','geo','history','arabic','french'],det:[['سلك شائك','barbed wire in the foreground'],['طاحونة قديمة','an old windmill'],['سما غروب','a dramatic sunset sky']],out:['قميص مستكشف وشنطة ضهر','a khaki explorer shirt with a canvas backpack']},
 {ar:'ركن برمجة برتقالي',d:'بيجبورد وستيكي نوتس ولابتوب',en:'a warm orange tech workspace with a pegboard wall, sticky notes, a desk lamp and a laptop full of colorful abstract code-like lines',th:'tech',dir:'lux',gen:true,fit:['computer','math','physics'],det:[['ستيكي نوتس','sticky notes on a pegboard'],['لمبة مكتب','a warm desk lamp'],['لابتوب منور','a glowing laptop screen with abstract lines']],out:['قميص أبيض مفتوح على تيشيرت أحمر','an open white shirt over a red tee']}
];
SUBJECTS.forEach(s=>{if(s.id!=='other')s.worlds.push(...REF3_WORLDS.filter(w=>!w.fit||w.fit.includes(s.id)));});
OTHER_WORLDS.push(...REF3_WORLDS);

const REF3_ACTS={
 course:[{ar:'إيدين الاتنين',d:'ماسك حاجة في كل إيد وبيقدمهم للكاميرا',en:'holds the main prop in one hand and a second matching object in the other, both pushed toward the camera with a big grin',obj:['دهب وفلوس','a gold bar in one hand and a fan of banknotes in the other'],dir:'egypt',styl:true},
   {ar:'كلاكيت الحصة',d:'إيد داخلة بكلاكيت والمستر ماسك كتاب',en:'smiles at the camera holding the main prop open while a hand enters the frame from the side holding a film clapperboard',obj:['كتاب مفتوح','an open textbook'],dir:'cinema',styl:true}],
 exam:[{ar:'كنز الامتحان',d:'ماسك دهب وفلوس كأنه لقى الكنز',en:'holds the main prop in one hand and a second matching object in the other, both pushed toward the camera, delighted like finding treasure',obj:['دهب وفلوس','a gold bar in one hand and a fan of banknotes in the other'],dir:'egypt',styl:true},
   {ar:'همم',d:'بيفكر وبيبص لفوق والكاميرا فوق دماغه',en:'looks up into the lens from below with a thoughtful hand on the chin and one eyebrow raised, seen from directly above',obj:null,dir:'lux',cam:'top'}],
 schedule:[{ar:'الإشعار وصل',d:'موبايل في إيده عليه إشعار',en:'holds the main prop up to the camera, its screen showing a glowing chat bubble with only abstract lines',obj:['موبايل','a smartphone'],dir:'lux',styl:true,cam:'reach'},
   {ar:'من ورا الشيش',d:'بيفتح الشيش بإيده وبيوشوش',en:'pulls two blind slats apart with one hand and peeks through at the camera, the other hand cupped beside the mouth like sharing a secret',obj:null,dir:'surreal',fits:['stage'],cam:'frame'}],
 results:[{ar:'الإشعار المفرح',d:'موبايل عليه النتيجة وابتسامة كبيرة',en:'holds the main prop up to the camera, its screen showing a glowing notification with only abstract lines, beaming with pride',obj:['موبايل','a smartphone'],dir:'lux',styl:true,cam:'reach'}],
 holiday:[{ar:'سايق الأتوبيس',d:'ماسك الدركسيون ومبسوط على الآخر',en:'grips a big steering wheel with both hands, leaning toward the camera with a wild excited face, the main prop on the dashboard',obj:['شنطة رحلة','a small travel bag'],dir:'egypt',fits:['travel'],cam:'pov'}],
 motiv:[{ar:'شحن الطاقة',d:'بطارية منورة بين إيديه',en:'holds the main prop glowing between both hands like a power-up, calm confident smile',obj:['بطارية منورة','a glowing green battery'],dir:'surreal',styl:true},
   {ar:'المشجع',d:'قاعد على الكنبة ماسك الكورة',en:'sits on a sofa holding the main prop under one arm, smiling warmly at the camera',obj:['كورة','a football'],dir:'egypt',fits:['retro','stadium','travel'],cam:'seated'}],
 lesson:[{ar:'الكود والورقة',d:'ورقة في إيد ولابتوب في الإيد التانية',en:'holds a sheet of paper in one hand and the main prop open in the other, both angled toward the camera',obj:['لابتوب','a laptop with colorful abstract code-like lines'],dir:'lux',styl:true},
   {ar:'المايك للطلبة',d:'مايك قديم ممدود ناحية الكاميرا',en:'sits at a wooden desk stretching the main prop toward the lens as if asking the viewer a question',obj:['مايك قديم','a vintage silver microphone'],dir:'retro',cam:'reach'}],
 intro:[{ar:'رسالة لولي الأمر',d:'موبايل قدام الكاميرا وقاعد مرتاح',en:'sits relaxed on a bean bag holding the main prop toward the camera, its screen showing an abstract chat bubble',obj:['موبايل','a smartphone'],dir:'lux',styl:true,cam:'seated'}]
};
Object.entries(REF3_ACTS).forEach(([id,arr])=>{const p=PURPOSES.find(x=>x.id===id);if(p)p.acts.push(...arr);});

/* ---------- زوايا الكاميرا: كل فكرة بتاخد واحدة مختلفة ---------- */
const CAM_PRESETS=[
 {id:'classic',l:'Medium بمستوى العين',angle:'eye',side:'front',framing:'half',lens:'50',fg:false},
 {id:'hero',l:'كلوز قريب',angle:'eye',side:'front',framing:'close',lens:'35',fg:true},
 {id:'reach',l:'إيد ناحية العدسة',angle:'eye',side:'front',framing:'close',lens:'24',fg:false},
 {id:'selfie',l:'سيلفي من فوق',angle:'selfie',side:'l34',framing:'close',lens:'24',fg:false},
 {id:'low',l:'بطولي من تحت',angle:'low',side:'r34',framing:'half',lens:'35',fg:true},
 {id:'tele',l:'¾ تيليفوتو',angle:'eye',side:'l34',framing:'close',lens:'85',fg:true},
 {id:'top',l:'من فوق دماغه',angle:'top',side:'front',framing:'half',lens:'24',fg:false},
 {id:'frame',l:'من ورا حاجة قدام العدسة',angle:'eye',side:'front',framing:'close',lens:'50',fg:true},
 {id:'dutch',l:'مايلة سينمائي',angle:'dutch',side:'r34',framing:'half',lens:'35',fg:true},
 {id:'seated',l:'قاعد Medium',angle:'eye',side:'front',framing:'half',lens:'50',fg:false},
 {id:'pov',l:'POV قريب من تحت',angle:'low',side:'front',framing:'close',lens:'24',fg:true}
];
const CAM_RULES=[
 [/selfie/,['selfie']],
 [/steering wheel|drives/,['pov','low']],
 [/seen from directly above|from directly above/,['top']],
 [/blind|cage wire|through blurred|peeks/,['frame']],
 [/sits|seated|sofa|armchair|bean bag|lounges|behind a news desk|at a wooden desk/,['seated','tele']],
 [/magnif|inspect|peers|thoughtful|chin/,['tele','top']],
 [/runs|leaps|hurdle|bursts|jump|throws/,['low','pov']],
 [/toward the lens|toward the camera|offers|hands out|stretches|points a finger|reaches/,['reach','selfie','hero']],
 [/seen from high above|from high above/,['selfie','top']],
 [/looking up from inside|hole in the ground/,['low']],
 [/podium|trophy|crown|salute|lifts .* high|raises .* high/,['low','hero']]
];
const CAM_BY_DIR={cinema:['low','tele','dutch','frame'],egypt:['reach','selfie','classic','pov'],retro:['classic','tele','seated'],surreal:['top','selfie','dutch'],lux:['tele','classic','hero','seated'],action:['low','pov','dutch','reach']};

/* ---------- لبس شيك متنوع (من الريفرنسات) لما الفكرة مالهاش لبس خاص ---------- */
const WARDROBE=[
 ['بومبر بني على تيشيرت أبيض','a dark brown bomber jacket over a plain white tee',['egypt','retro','lux']],
 ['أوفرشيرت برتقالي','an orange corduroy overshirt over a white tee',['lux','egypt','surreal']],
 ['قميص مقلم فوشيا','a fuchsia-and-white striped shirt over a white tee, sleeves rolled',['surreal','lux','egypt']],
 ['بليزر مخمل مقلم','a burgundy pinstripe velvet blazer over a black shirt',['retro','cinema']],
 ['بدلة زرقا وكرافتة برتقالي','a royal-blue suit with a white shirt and an orange tie',['cinema','lux']],
 ['بولو رجلان برتقالي وأبيض','an orange-and-white raglan polo shirt',['egypt','action']],
 ['جاكيت زيب بيج','a beige zip-up knit jacket over a dark tee',['lux','retro']],
 ['جاكيت جلد بني','a brown leather jacket over a dark tee',['cinema','surreal']],
 ['جاكيت جينز فاتح','a light denim jacket over a white tee',['egypt','action']],
 ['قميص أبيض مفتوح على تيشيرت أحمر','an open white shirt over a red tee',['action','egypt']],
 ['تيرتل نك كريمي وبالطو جملي','a cream turtleneck under a camel coat',['cinema','lux']],
 ['قميص كتان زيتي','an olive linen shirt with rolled sleeves',['retro','surreal']],
 ['جاكيت كحلي بياقة صوف','a navy jacket with a shearling collar over a black tee',['cinema','action']],
 ['قميص ملون ونضارة دايرية','a bright patterned shirt with round glasses',['egypt','surreal']]
];

/* ---------- مين معاه في الصورة ---------- */
const COMPANIONS=[
 {id:'none',l:'لوحده',ar:'',en:''},
 {id:'students',l:'طلبة في الخلفية',ar:'طلبة في الخلفية بفوكس ناعم، بيتفاعلوا مع الموقف',en:'two or three students in the background, softly out of focus, reacting to the moment the way the idea needs (cheering, studying or surprised)'},
 {id:'student',l:'طالب جنبه',ar:'طالب واقف جنب المدرس وورا شوية، رد فعله طبيعي ومناسب للفكرة',en:'one student standing beside the teacher, slightly behind, with a natural reaction that serves the idea'},
 {id:'parent',l:'ولي أمر',ar:'ولي أمر (أم أو أب) جنب المدرس، بثقة ودفا',en:'a parent (mother or father) beside the teacher, warm and trusting'},
 {id:'elder',l:'راجل كبير / جد',ar:'راجل مصري كبير في السن جنب المدرس، دمه خفيف وتعبيراته واضحة',en:'a charismatic elderly Egyptian man beside the teacher, playful and expressive'},
 {id:'kid',l:'طفل صغير',ar:'طفل صغير جنب المدرس، فضولي ومبسوط',en:'a small child beside the teacher, curious and joyful'},
 {id:'colleague',l:'زميل',ar:'زميل جنب المدرس، الاتنين واثقين زي ثنائي',en:'a colleague standing beside the teacher, both confident like a duo'},
 {id:'mascot',l:'ماسكوت 3D',ar:'ماسكوت كرتوني 3D صغير ولامع (روبوت أو ديناصور لطيف) قاعد على كتف المدرس أو على المكتب، بألوان الباليت',en:'a small cute glossy 3D cartoon mascot character (a friendly robot or a tiny dinosaur) sitting on the teacher’s shoulder or desk, in the palette colors, premium toy-like finish'},
 {id:'pet',l:'ببغاء / حيوان',ar:'ببغاء ملون واقف على كتف المدرس (أو حيوان مناسب للفكرة)، واقعي',en:'a colorful macaw parrot perched on the teacher’s shoulder (or another animal that fits the idea), photoreal'},
 {id:'skeleton',l:'هيكل عظمي كوميدي',ar:'هيكل عظمي تعليمي قاعد جنب المدرس في وضع إنساني مضحك ولابس قميص',en:'a classroom anatomy skeleton sitting beside the teacher in a funny human pose, wearing a casual shirt'},
 {id:'scientist',l:'عالم من زمان',ar:'شخصية عالم عجوز بشعر أبيض منكوش وجاكيت تويد (مش شخص حقيقي) بيتفاعل مع المدرس',en:'a classic old scientist character with wild white hair and a tweed jacket (not a real person), reacting to the teacher'},
 {id:'twin',l:'نسخة تانية منه',ar:'نسخة تانية من نفس المدرس بلبس ووضعية مختلفين وبيتفاعلوا مع بعض',en:'a second copy of the same person in a different outfit and pose, interacting with the first'},
 {id:'hand',l:'إيد داخلة الكادر',ar:'إيد داخلة الكادر من الجنب ماسكة حاجة ناحية المدرس',en:'a hand entering the frame from the edge, holding an object toward the teacher'}
];
const COMP_KW=[
 {kw:['طلبه','طلاب','تلاميذ','=الطلبه'],v:'students'},{kw:['طالب','تلميذ'],v:'student'},
 {kw:['ولي امر','اولياء','مامته','باباه','=ام','=اب'],v:'parent'},{kw:['جده','جدو','راجل كبير','عجوز'],v:'elder'},
 {kw:['طفل','=عيل','بيبي','ابنه','بنته'],v:'kid'},{kw:['زميله','زميل','صاحبه','مدرس تاني'],v:'colleague'},
 {kw:['روبوت','ماسكوت','ديناصور','كرتون'],v:'mascot'},{kw:['ببغاء','ببغان','قطه','=كلب','حيوان'],v:'pet'},
 {kw:['هيكل عظمي','=هيكل','جمجمه'],v:'skeleton'},{kw:['عالم عجوز','اينشتاين','عالم مجنون'],v:'scientist'},
 {kw:['نسختين','نسخه منه','توام'],v:'twin'},{kw:['ايد داخله','كلاكيت'],v:'hand'}
];
const COMP_HUMAN=['student','parent','elder','kid','colleague'];
const COMP_SUGGEST={results:'students',exam:'students',intro:'parent',lesson:'mascot',occasion:'kid',schedule:'student',motiv:'students'};
const COMP_SUBJ={biology:'skeleton',computer:'mascot',primary:'kid',history:'elder',physics:'scientist',chem:'scientist'};

/* ---------- الأماكن من كلامك (لما الفكرة مكتوبة بإيدك) ---------- */
const PLACE_KW=[
 {kw:['مطار'],world:'بوابة المطار',ar:'مطار',en:'an airport departure hall with big glass windows and planes outside'},
 {kw:['استاد','ملعب','=ستاد'],ar:'استاد',en:'a floodlit football stadium with a blurred crowd'},
 {kw:['صحرا','صحراء'],ar:'صحرا',en:'golden desert dunes under a deep sky'},
 {kw:['=بحر','=شط','شاطئ','بلاج'],ar:'شط البحر',en:'a sunny beach with palm trees and soft waves'},
 {kw:['معمل'],ar:'معمل',en:'a school laboratory with glassware and soft window light'},
 {kw:['=فصل','سبوره','=سبوره'],world:'فصل وقت الغروب',ar:'فصل',en:'a classroom with wooden desks and a board covered in abstract chalk marks'},
 {kw:['مكتبه'],ar:'مكتبة',en:'a grand library with tall wooden shelves and warm lamps'},
 {kw:['مستشفي','عياده'],ar:'مستشفى',en:'a clean hospital corridor with soft light'},
 {kw:['مطبخ'],ar:'مطبخ',en:'a warm home kitchen with steam rising from pots'},
 {kw:['كافيه','=قهوه','كوفي'],ar:'كافيه',en:'a cozy coffee shop with warm pendant lights'},
 {kw:['كنبه','=صاله','=بيت','اوضه','=الاوضه','بين باج'],world:'أوضة معيشة دافية',ar:'أوضة دافية',en:'a warm cozy living room with bookshelves, framed pictures and soft lamps'},
 {kw:['=سطح'],ar:'سطح',en:'a Cairo rooftop at golden hour with the city behind'},
 {kw:['شارع'],ar:'شارع',en:'a lively Cairo street with warm shop lights'},
 {kw:['محكمه'],ar:'محكمة',en:'a sunlit old courtroom with wooden benches'},
 {kw:['سينما'],world:'سينما زرقا والفشار',ar:'سينما',en:'a cinema hall with velvet seats and a soft projector beam'},
 {kw:['مسرح'],ar:'مسرح',en:'a theatre stage with red curtains and a spotlight'},
 {kw:['اتوبيس','باص'],world:'جوه الأتوبيس',ar:'أتوبيس',en:'inside a bus with yellow handrails and sunlight through the windows'},
 {kw:['=عربيه'],ar:'عربية',en:'inside a car behind the steering wheel'},
 {kw:['=مكتب','مكتبه الشغل'],world:'مكتب فخم ومدينة',ar:'مكتب',en:'a classy office with a leather chair, a wooden desk and a city window'},
 {kw:['=جبل','جبال'],ar:'جبل',en:'a mountain summit above the clouds'},
 {kw:['غابه'],ar:'غابة',en:'a misty green forest with sun rays'},
 {kw:['فضاء','صاروخ'],ar:'فضاء',en:'a spaceship window with Earth glowing outside'},
 {kw:['=قطر','محطه'],ar:'محطة قطر',en:'a vintage train station platform with a train arriving'},
 {kw:['=حاره','حواري'],ar:'حارة',en:'an old Cairo alley with hanging lanterns'},
 {kw:['جامع','مسجد'],ar:'جامع',en:'an old mosque courtyard with stone arches at golden hour'},
 {kw:['=سوق'],ar:'سوق',en:'a busy Egyptian market with brass scales and colorful stalls'},
 {kw:['جيم'],ar:'جيم',en:'a gym with weights and dramatic side light'},
 {kw:['ستوديو'],ar:'ستوديو',en:'a seamless studio backdrop in one bold color'},
 {kw:['اهرامات','=الهرم'],ar:'الأهرامات',en:'the Giza pyramids at golden hour'},
 {kw:['ملاهي'],ar:'ملاهي',en:'a sunny funfair with a ferris wheel'}
];
const ACTION_KW=[
 {kw:['بيسوق','سايق','دركسيون'],cam:'pov',en:'grips a steering wheel with both hands, leaning toward the camera with an excited face'},
 {kw:['سيلفي','بيتصور'],cam:'selfie',en:'takes a selfie with one arm extended toward the lens, the scene behind'},
 {kw:['بيشاورلك','بيشاور علي الكاميرا','صباعه'],cam:'reach',en:'points a finger straight at the camera with a confident grin'},
 {kw:['بيقرا'],cam:'tele',en:'holds an open book, looking up from it toward the camera'},
 {kw:['بيكتب'],cam:'seated',en:'writes at a desk, looking up at the camera mid-sentence'},
 {kw:['بيرقص'],cam:'low',en:'dances with joyful energy toward the camera'},
 {kw:['بينط','بيقفز'],cam:'low',en:'jumps toward the camera frozen mid-air'},
 {kw:['بيبص من ورا','من ورا الشيش','شيش'],cam:'frame',en:'peeks through window blinds pulled apart by one hand'},
 {kw:['قاعد','=كنبه'],cam:'seated',en:'sits relaxed and leans slightly toward the camera'}
];
/* وصف عربي واضح لكل اختيار (للبرومبت العربي) */
const AR_EXPR={'a big natural confident smile':'ضحكة طبيعية وواثقة ونظرة مباشرة للكاميرا','a calm warm smile':'ابتسامة هادية ودافية ونظرة مريحة للكاميرا','a serious focused look':'نظرة جدية مركّزة فيها ثقة',
 'a playful surprised expression with raised eyebrows':'تعبير مفاجأة مضحك وحواجب مرفوعة','a cheeky wink with a half smile':'غمزة شقية مع نص ابتسامة','a comically shocked expression with the mouth open':'صدمة كوميدية والبُق مفتوح','a thoughtful look with a hand on the chin':'نظرة تفكير والإيد على الدقن'};
const AR_ANGLE={eye:'مستوى العين (Eye Level)',low:'زاوية منخفضة بطولية (Low Angle) بتبص لفوق على الشخص',high:'زاوية عالية خفيفة (High Angle)',selfie:'زاوية عالية واسعة زي السيلفي، والإيد أو الحاجة قريبة جداً من العدسة',dutch:'زاوية مايلة سينمائي (Dutch Angle)',top:'من فوق دماغه تماماً (Top-Down) والشخص باصص لفوق للعدسة',worm:'من الأرض تماماً بتبص لفوق (Worm’s Eye)'};
const AR_SIDE={front:'الكاميرا من قدام والجسم مواجه للعدسة',r34:'الجسم لافف ناحية يمين الكادر والوش راجع للعدسة',l34:'الجسم لافف ناحية شمال الكادر والوش راجع للعدسة',side:'الكاميرا من الجنب والشخص باصص للعدسة',over:'الكاميرا من ورا الكتف والشخص لافف راسه للعدسة'};
const AR_FRAMING={close:'Close-up من الراس للصدر، الوش حوالي 40% من ارتفاع الكادر',half:'Medium Shot من الوسط لفوق',wide:'لقطة واسعة والشخص كبير في الكادر',xclose:'Extreme Close-up على الوش، والإيدين داخلين الكادر قدام'};
const AR_PLACE={center:'الشخص في نص الكادر',right:'الشخص في التلت اليمين وفيه مساحة هادية على الشمال',left:'الشخص في التلت الشمال وفيه مساحة هادية على اليمين'};
const AR_LIGHT={'ستوديو نضيفة':'Key ناعم من قدام يسار ودرجة 5000K، Fill خفيف يخلي الوش منوّر بالتساوي، وRim رفيع بلون الأكسنت','جانبية دافية':'Key جانبي دافي 3200K مع Rim ناعم','درامية':'Key درامي بتباين عالي وRim قوي','نهارية ناعمة':'نور نهار طبيعي ناعم من شباك','غروب ذهبي':'شمس الغروب ورا الشخص، Rim دهبي دافي، وFill ناعم على الوش','ليل':'إضاءة ليلية بلمبات دافية في المكان وضلال عميقة','نيون':'لمبات نيون ملونة وانعكاسات'};
const AR_GRADE={gold:'Color Grading ذهبي فخم بشكل سينمائي',ta:'Color Grading سينمائي Teal & Amber متوازن',cool:'Color Grading بارد مع الحفاظ على دفا البشرة',pal:'Color Grading ماشي مع ألوان الباليت'};
const AR_LOOK={cine:'سينمائي غامق: ضلال كحلي وتيل وأكسنت برتقالي أو أحمر دافي، Rim قوي، وفينييت غامق تحت',bright:'فاتح ومبهج: سما غروب أو شروق بتدرج خوخي ووردي وسماوي، ونور دافي على البشرة',surreal:'عالم عملاق: حاجات المكان أكبر من الشخص بكتير بس كله واقعي',mono:'أبيض وأسود درامي للشخص قدام دايرة لون واحد كبيرة، ولون أكسنت واحد بس',duo:'نسختين من نفس الشخص بلبس ووضعية مختلفين في نفس المشهد',panel:'كادرات صور مايلة زي الكوميكس بفواصل بيضا رفيعة والشخص طالع من كادر'};
