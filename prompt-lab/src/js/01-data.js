/* =====================================================================
   DATA
   ===================================================================== */
const DIRS=[
 {id:'mix',l:'🎲 مكس',en:'a varied mix: every idea uses a different technique'},
 {id:'egypt',l:'😂 كوميدي مصري',en:'Egyptian comedy and pop-culture humor, everyday Egyptian life twisted with wit'},
 {id:'cinema',l:'🎬 سينمائي',en:'cinematic movie-poster drama (heist, mission, thriller, epic)'},
 {id:'retro',l:'📺 ريترو',en:'retro Egyptian nostalgia from the 60s to the 90s (homes, schools, radio, TV, ads)'},
 {id:'surreal',l:'🌀 سريالي واقعي',en:'grounded surrealism: impossible situations that still look like a real photo set'},
 {id:'lux',l:'✨ فاخر مينيمال',en:'premium minimal luxury, few elements, strong light and shadow'},
 {id:'action',l:'⚡ حماسي',en:'high-energy action and sports energy'}
];
const DIRLABEL={egypt:'كوميدي مصري',cinema:'سينمائي',retro:'ريترو',surreal:'سريالي واقعي',lux:'فاخر',action:'حماسي'};
const BOLD=[
 {id:'safe',l:'هادية',en:'safe: clear, elegant, instantly understood'},
 {id:'bold',l:'جريئة',en:'bold: surprising and memorable but tasteful'},
 {id:'crazy',l:'مجنونة',en:'crazy: absurd and very funny, yet still a believable photographed set'}
];

const SUBJECTS=[
 {id:'chem',l:'كيمياء',en:'chemistry teacher',kw:['كيمياء','كيميا'],prop:'a glass flask with softly glowing liquid',propAr:'دورق منوّر',cues:'lab glassware and a few periodic-table style tiles with no readable letters',worlds:[
  {ar:'محطة نووية في الصحرا',d:'أبراج تبريد ونخل وسور شبك',en:'a desert power plant with huge cooling towers and palm trees behind a chain-link fence under a deep blue sky',th:'lab',dir:'cinema',det:[['نخل وسور شبك','palm trees and a chain-link fence'],['سما زرقا صافية','a deep clear blue sky'],['بخار طالع من الأبراج','soft steam rising from the cooling towers']],out:['بدلة واقية صفرا','a yellow hazmat suit with blue gloves, a gas mask under the arm']},
  {ar:'أوضة سبعينات',d:'خشب وتلفزيون قديم وجرامافون',en:'a 1970s Egyptian living room with wood-panelled walls, an old TV, a radio and a gramophone',th:'retro',dir:'retro'},
  {ar:'محل عطارة في خان الخليلي',d:'رفوف قزايز عطور وموازين نحاس',en:'a traditional perfume and spice shop in Khan El-Khalili with walls of glass bottles and copper scales',th:'retro',dir:'egypt',det:[['قزايز عطور بتلمع','rows of colorful perfume bottles catching the light'],['بخور خفيف','a thin curl of incense smoke'],['موازين نحاس','copper scales on the wooden counter']]},
  {ar:'معمل مدرسة قديم',d:'ترابيزات خشب ودوارق ونور شباك',en:'an old school chemistry lab with wooden benches, glassware and dusty window light',th:'lab',dir:'lux'}]},
 {id:'physics',l:'فيزياء',en:'physics teacher',kw:['فيزياء','فيزيا'],prop:'a lit light bulb',propAr:'لمبة منورة',cues:'a pendulum, magnets, subtle electric arcs',worlds:[
  {ar:'غرفة تحكم فضاء',d:'صفوف شاشات وكونسولات',en:'a space-agency mission control room with rows of consoles and a large screen of abstract orbits',th:'tech',dir:'cinema'},
  {ar:'حلبة سباق',d:'عربية سباق في البيت لين',en:'a race-track pit lane with a race car and mechanics in motion blur',th:'stadium',dir:'action'},
  {ar:'ملاهي بالليل',d:'رولر كوستر وخطوط نور',en:'an amusement park at night with a roller-coaster loop and long-exposure light trails',th:'tech',dir:'surreal'},
  {ar:'محطة كهربا',d:'أبراج ضغط عالي وشرارة',en:'a high-voltage substation at dusk with insulators and faint electric arcs',th:'tech',dir:'action'}]},
 {id:'biology',l:'أحياء / علوم',en:'biology teacher',kw:['احياء','علوم','بيولوجي'],prop:'a small brass microscope',propAr:'ميكروسكوب صغير',cues:'plants, a skeleton model, magnified cells in the background',worlds:[
  {ar:'غابة استوائية',d:'شجر كثيف وضباب وفراشات',en:'a dense misty tropical jungle with giant leaves and butterflies',th:'mountain',dir:'cinema',det:[['فراشات ملونة','colorful butterflies'],['أوراق عملاقة','giant tropical leaves in the foreground'],['أشعة ضوء في الضباب','sun rays through the mist']],out:['قميص مستكشف','an explorer shirt with a canvas vest']},
  {ar:'غرفة عمليات',d:'لمبات جراحة وأجهزة',en:'a hospital operating room under bright surgical lamps',th:'lab',dir:'action',det:[['لمبات جراحة','round surgical lamps above'],['شاشات نبض','monitors with abstract heartbeat lines'],['أدوات معقمة','sterile instruments on a tray']],out:['سكراب جراحة','green surgical scrubs with a cap']},
  {ar:'متحف التاريخ الطبيعي',d:'هيكل ديناصور عملاق',en:'a grand natural-history museum hall with a giant dinosaur skeleton',th:'library',dir:'surreal',det:[['هيكل ديناصور','a giant dinosaur skeleton overhead'],['فتارين إزاز','glass display cases'],['نور من سقف عالي','light from a high skylight']]},
  {ar:'شعاب البحر الأحمر',d:'مرجان وميه فيروزي',en:'a Red Sea shoreline with coral reef visible through clear turquoise water',th:'beach',dir:'lux'}]},
 {id:'math',l:'رياضيات',en:'math teacher',kw:['رياضيات','رياضه','حساب','جبر','هندسه','تفاضل','تكامل','ماث'],prop:'a large brass compass',propAr:'فرجار نحاس',cues:'geometric solids, a ruler, abstract chalk diagrams with no numbers',worlds:[
  {ar:'خزنة بنك',d:'باب خزنة دايري عملاق',en:'a bank vault with a massive round steel door half open',th:'battle',dir:'cinema',det:[['باب خزنة دايري','the massive round vault door'],['أدراج أمانات','rows of safe-deposit boxes'],['شعاع ليزر خفيف','faint red security laser beams']]},
  {ar:'أهرامات الجيزة',d:'الأهرامات والضل الهندسي وقت الغروب',en:'the Giza pyramids at golden hour with long geometric shadows',th:'desert',dir:'egypt'},
  {ar:'شطرنج عملاق',d:'رقعة شطرنج كبيرة في جنينة',en:'a giant outdoor chessboard with knee-high pieces in a park',th:'default',dir:'lux'},
  {ar:'غرفة فك الشفرات',d:'أجهزة تشفير خشب وخرايط',en:'a 1940s code-breaking room with wooden cipher machines, maps and desk lamps',th:'battle',dir:'retro'}]},
 {id:'english',l:'إنجليزي',en:'English teacher',kw:['انجليزي','انجليزيه','english','انجلش'],prop:'a thick dictionary',propAr:'قاموس سميك',cues:'British details like a red phone booth',worlds:[
  {ar:'لندن في الصحرا',d:'بيج بن وأتوبيس أحمر مدفونين في الرمل',en:'Big Ben and a red double-decker bus half-buried in Egyptian desert dunes',th:'desert',dir:'surreal',det:[['غبار رمل طاير','sand dust blowing in the light'],['أتوبيس مدفون','a red bus half-buried in the dunes'],['سما زرقا','a clear blue sky']],out:['إيشارب على الدقن','a linen shirt with a light scarf pulled over the chin']},
  {ar:'مترو لندن',d:'رصيف مترو وقطر داخل',en:'a London underground platform with a train arriving in motion blur',th:'travel',dir:'cinema'},
  {ar:'بوابة المطار',d:'شبابيك طيارات وغروب',en:'an airport departure gate with planes outside the windows at sunset',th:'travel',dir:'lux'},
  {ar:'أتوبيس لندن في وسط البلد',d:'أتوبيس دورين أحمر في شارع قاهري',en:'a red London double-decker bus parked on a busy downtown Cairo street',th:'travel',dir:'egypt'}]},
 {id:'arabic',l:'عربي',en:'Arabic language teacher',kw:['عربي','عربيه','نحو','بلاغه'],prop:'an old leather-bound book',propAr:'كتاب جلد قديم',cues:'old books and ink pots',worlds:[
  {ar:'قهوة المثقفين',d:'قهوة قديمة وطاولة وصواني شاي',en:'an old Cairo cafe with backgammon tables, brass tea trays and hanging lamps',th:'retro',dir:'egypt',det:[['طاولة زهر','a backgammon board on the table'],['صواني شاي نحاس','brass tea trays'],['فوانيس معلقة','hanging lamps']]},
  {ar:'استوديو إذاعة الستينات',d:'مايك قديم وبكر شرايط',en:'a 1960s Egyptian radio studio with a big ribbon microphone and reel-to-reel tapes',th:'stage',dir:'retro'},
  {ar:'مكتبة قديمة',d:'رفوف جلد ونور أباجورة',en:'an old library with leather-bound books and warm lamp light',th:'library',dir:'lux'},
  {ar:'مسرح قديم',d:'ستارة مخمل وسبوت لايت',en:'a vintage theatre stage with red velvet curtains and a single spotlight',th:'stage',dir:'cinema'}]},
 {id:'history',l:'تاريخ',en:'history teacher',kw:['تاريخ'],prop:'an ancient papyrus scroll',propAr:'بردية قديمة',cues:'pyramids, old maps, stone columns',worlds:[
  {ar:'متحف بالليل',d:'تماثيل فرعونية ونور كشاف',en:'a museum at night with pharaonic statues lit by a single flashlight beam',th:'battle',dir:'cinema',det:[['شعاع كشاف','a single flashlight beam cutting the dark'],['تماثيل في الضل','statues half in shadow'],['أرضية رخام لامعة','polished marble floor reflections']]},
  {ar:'مقبرة فرعونية مكتشفة',d:'جدران ملونة وفانوس مستكشف',en:'a freshly discovered pharaonic tomb with painted walls and an explorer lantern',th:'desert',dir:'action'},
  {ar:'القاهرة الخمسينات',d:'ترام قديم وعربيات كلاسيك',en:'a 1950s Cairo street with a vintage tram and classic cars',th:'retro',dir:'retro',det:[['ترام ورا','a vintage tram passing behind'],['عربيات كلاسيك','classic cars parked along the street'],['ضوء عصاري','warm late-afternoon light']]},
  {ar:'خيمة القائد',d:'خرايط وفانوس ومكتب ميداني',en:'a field commander tent with maps, a lantern and a wooden campaign desk',th:'battle',dir:'cinema'}]},
 {id:'geo',l:'جغرافيا',en:'geography teacher',kw:['جغرافيا'],prop:'a vintage brass compass',propAr:'بوصلة قديمة',cues:'a globe and old maps',worlds:[
  {ar:'كابينة طيارة قديمة',d:'عدادات وسحاب من الشباك',en:'a vintage airplane cockpit flying above the clouds',th:'battle',dir:'cinema',det:[['عدادات نحاس','brass cockpit gauges'],['سحاب من الشباك','clouds through the windshield'],['شمس على الإزاز','sun flare on the glass']],out:['جاكيت طيار','a leather pilot jacket with a scarf']},
  {ar:'قمة سانت كاترين',d:'شروق وبحر سحاب تحت',en:'a Sinai mountain summit at sunrise with a sea of clouds below',th:'mountain',dir:'lux'},
  {ar:'سفينة مستكشف',d:'حبال وبوصلة ضخمة وبحر مفتوح',en:'the deck of an old explorer ship with ropes, a brass compass binnacle and open sea',th:'travel',dir:'action',det:[['حبال مشدودة','taut ropes and rigging'],['رذاذ موج','sea spray in the air'],['بوصلة ضخمة','a large brass compass binnacle']],out:['جاكيت قبطان','a navy captain coat']}]},
 {id:'religion',l:'دين / تربية إسلامية',en:'Islamic studies teacher',kw:['دين','اسلاميه','قران','ديني','تربيه اسلاميه'],prop:'a wooden Quran stand with a closed book',propAr:'حامل مصحف',cues:'lanterns and Islamic geometric patterns',worlds:[
  {ar:'حارة رمضان',d:'فوانيس وزينة في حارة قديمة',en:'a lantern-lit old Cairo alley decorated for Ramadan at suhoor time',th:'calm',dir:'egypt'},
  {ar:'ساحة مسجد قديم',d:'أقواس حجر وغروب',en:'an old mosque courtyard with stone arches at golden hour, no people depicted as holy figures',th:'calm',dir:'lux'},
  {ar:'صحرا وقافلة',d:'كثبان وجمال على مدى بعيد',en:'golden desert dunes with a distant camel caravan',th:'desert',dir:'cinema'}]},
 {id:'computer',l:'حاسب / برمجة',en:'computer science teacher',kw:['حاسب','برمجه','كمبيوتر','حاسوب','ict'],prop:'a laptop',propAr:'لابتوب',cues:'monitors with abstract shapes and no readable code',worlds:[
  {ar:'غرفة سيرفرات',d:'أضواء بتلمع وكابلات',en:'a server room with blinking lights and neat cable runs',th:'tech',dir:'cinema'},
  {ar:'أوضة كمبيوتر التسعينات',d:'شاشات CRT وفلوبي',en:'a retro 1990s computer room with beige CRT monitors and floppy disks',th:'retro',dir:'retro'},
  {ar:'ورشة روبوتات',d:'أذرع روبوت وأدوات',en:'a robotics workshop with robotic arms and tools on pegboards',th:'tech',dir:'action'}]},
 {id:'french',l:'فرنساوي / ألماني',en:'French language teacher',kw:['فرنساوي','فرنسي','ماني','فرنساويه'],prop:'a paperback book',propAr:'كتاب صغير',cues:'Parisian cafe details',worlds:[
  {ar:'مخبز باريسي',d:'كرواسون ودفا الصبح',en:'a Parisian bakery at dawn with racks of croissants and warm light',th:'travel',dir:'lux',det:[['رفوف كرواسون','racks of fresh croissants'],['دقيق في النور','flour dust in the light'],['فرن دافي','a warm glowing oven']],out:['مريلة خباز','a white baker apron over a striped shirt']},
  {ar:'عربية فرنساوي في الزمالك',d:'عربية فرنساوي قديمة في شارع شجر',en:'a vintage French car parked on a leafy Zamalek street in Cairo',th:'retro',dir:'egypt',det:[['شجر وظل','leafy trees casting dappled shade'],['بلكونات قديمة','old Cairo balconies'],['بوكيه ورد','a bouquet of flowers on the car hood']]}]},
 {id:'primary',l:'ابتدائي / حضانة',en:'primary school teacher',kw:['ابتدائي','حضانه','اطفال','كي جي'],prop:'colorful alphabet blocks',propAr:'مكعبات حروف',cues:'balloons and bright toys',worlds:[
  {ar:'فصل ملوّن',d:'مكعبات ضخمة وبالونات',en:'a bright playful classroom with giant toy blocks with no letters and balloons',th:'kids',dir:'surreal'},
  {ar:'ملاهي أطفال',d:'زحليقة ومراجيح ملونة',en:'a colorful kids playground with a slide and swings',th:'kids',dir:'action'}]},
 {id:'accounting',l:'محاسبة / تجارة',en:'accounting teacher',kw:['محاسبه','تجاره','اقتصاد'],prop:'a calculator',propAr:'آلة حاسبة',cues:'ledger books and coins',worlds:[
  {ar:'قاعة البورصة',d:'شاشات رسوم بيانية وزحمة',en:'a stock exchange trading floor with screens of abstract charts',th:'battle',dir:'cinema',det:[['شاشات رسوم مجردة','screens of abstract rising charts'],['ناس مغبّشين بيجروا','blurred traders rushing'],['ورق طاير','papers flying in the air']]},
  {ar:'سوق الخضار',d:'ميزان نحاس وفاكهة وبياعين',en:'a busy Egyptian vegetable market with old brass scales',th:'default',dir:'egypt',det:[['أقفاص فاكهة','crates of colorful fruit'],['ميزان نحاس','an old brass scale'],['بياعين مغبّشين','blurred vendors in the background']]}]},
 {id:'other',l:'مادة تانية',en:'teacher',kw:[],prop:'',propAr:'',cues:'',worlds:[]}
];
const OTHER_WORLDS=[
 {ar:'أوضة سبعينات',d:'خشب وتلفزيون قديم وراديو',en:'a 1970s Egyptian living room with wood panels, an old TV and warm lamps',th:'retro',dir:'retro'},
 {ar:'صحرا وأهرامات',d:'كثبان ذهبية وأهرامات في الضباب',en:'golden desert dunes with the pyramids in haze',th:'desert',dir:'cinema'},
 {ar:'ممر لوكرز',d:'لوكرز مدرسة بلون واحد',en:'a monochrome school locker corridor',th:'classroom',dir:'retro'},
 {ar:'ستوديو غامق',d:'إضاءة جانبية ودخان خفيف',en:'a dark studio with strong side light and subtle haze',th:'default',dir:'lux'}
];

/* acts = أكشن الشخص (مستقل عن المكان). "the main prop" بيتبدّل باللي في إيده */
const PURPOSES=[
 {id:'schedule',l:'مواعيد / حجز',kw:['مواعيد','ميعاد','حجز','مجموعه','مجموعات','جدول','فتح','سنتر'],titles:['الحق مكانك','فتحنا باب الحجز','الوقت بيجري'],acts:[
  {ar:'منبّه على ودنه',d:'بيكلّم المنبّه كأنه تليفون',en:'holds the main prop to one ear like a phone call, grinning at the camera',obj:['منبّه قديم ضخم','an oversized vintage alarm clock'],dir:'egypt'},
  {ar:'التذكرة الدهب',d:'ماددلك تذكرة دهب',en:'holds the main prop out toward the camera in strong forward perspective',obj:['تذكرة دهب من غير كلام','a shiny golden ticket with no text'],dir:'cinema'},
  {ar:'الباب اتفتح',d:'بيفتح باب تقيل والنور داخل',en:'pulls a heavy door open toward the camera with warm light spilling out, the main prop in the other hand',obj:['مفتاح نحاس كبير','a large brass key'],dir:'cinema'},
  {ar:'الوقت بيجري',d:'ساعة رملية قدامه والرمل نازل',en:'holds the main prop in the foreground with both hands, sand mid-fall',obj:['ساعة رملية خشب','a large wooden hourglass'],dir:'lux'},
  {ar:'كرسيك محجوز',d:'بيشاور على كرسي فاضي في الضوء',en:'gestures warmly toward a single empty chair lit by a spotlight in the foreground, the main prop under one arm',obj:['كراسة','a notebook'],dir:'lux'}],
  ideas:[
  {n:'ورق كالندر طاير',d:'ورقات كالندر فاضية بتطير حواليه',s:'blank calendar pages with no numbers flutter in the air around the person, who stands calmly holding {prop}; a deep, simple background'},
  {n:'محطة قطر',d:'واقف على رصيف محطة وساعة المحطة وراه',s:'a vintage train station platform with a large station clock behind, the person holds {prop} and a ticket, warm evening light'}]},
 {id:'exam',l:'امتحان / مراجعة',kw:['امتحان','امتحانات','شامل','اختبار','مراجعه','نهائي','ليله'],titles:['الامتحان على الأبواب','جاهز للمعركة','آخر لفة'],acts:[
  {ar:'مدرب في الكورنر',d:'منشفة على كتفه وبيجهّز البطل',en:'stands like a boxing coach in the corner with a towel over the shoulder, holding the main prop',obj:['جوانتي ملاكمة','a pair of red boxing gloves'],outfit:['تريننج وصافرة','a track jacket with a whistle around the neck'],dir:'action'},
  {ar:'طوق النجاة',d:'بيرمي طوق نجاة للكاميرا',en:'throws the main prop toward the camera, motion frozen mid-air',obj:['طوق نجاة أحمر','a red-and-white life ring'],dir:'egypt'},
  {ar:'العد التنازلي',d:'ستوب ووتش قدام الكاميرا ونظرة حاسمة',en:'clicks the main prop toward the camera with a determined look',obj:['ستوب ووتش','a chrome stopwatch'],dir:'action'},
  {ar:'خطة المعركة',d:'مايل على ترابيزة خرايط زي القائد',en:'leans over a table covered with maps and papers like a general, one hand on the main prop',obj:['ماركر أحمر','a red marker pen'],dir:'cinema'},
  {ar:'المطافي وصلت',d:'لابس زي مطافي وماسك طفاية',en:'stands like a firefighter ready to put out the exam fire, holding the main prop',obj:['طفاية حريق','a red fire extinguisher'],outfit:['جاكيت مطافي','a firefighter jacket with reflective stripes'],dir:'egypt'}],
  ideas:[
  {n:'ليلة الامتحان',d:'مكتب بالليل ولمبة ومج قهوة وهو هادي',s:'a desk at night with a green lamp, a stack of papers and a mug of coffee, the person sits calmly holding {prop} with a reassuring smile'},
  {n:'مقصورة الطيار',d:'جاهز للإقلاع قبل ما الطيارة تطير',s:'a cockpit with soft instrument lights, the person in a pilot-style jacket gives a ready-for-takeoff look, {prop} in hand'}]},
 {id:'results',l:'نتيجة / تهنئة',kw:['نتيجه','نتايج','متفوق','تهنئه','اوائل','مبروك','تفوق'],titles:['أبطالنا','رفعتوا راسنا','مبروك يا أبطال'],acts:[
  {ar:'رفع الكأس',d:'كأس دهب وكونفيتي نازل',en:'lifts the main prop high while gold confetti falls',obj:['كأس دهب','a golden trophy'],dir:'action'},
  {ar:'الميداليات',d:'ماسك صف ميداليات للكاميرا',en:'holds the main prop out toward the camera with a proud smile',obj:['ميداليات دهب بشرايط','a bunch of gold medals on ribbons'],dir:'lux'},
  {ar:'التورتة',d:'بيقدّم تورتة احتفال',en:'presents the main prop toward the camera, sparkler candles lit',obj:['تورتة بشمع','a celebration cake with sparkler candles'],dir:'egypt'}],
  ideas:[
  {n:'السجادة الحمرا',d:'سجادة حمرا وفلاشات كاميرات',s:'a red carpet with a velvet rope and photographers flashes bokeh, the person in a sharp outfit holds {prop}'},
  {n:'مدرج مشجعين',d:'مدرج كامل بيهتف وهو في المنتصف',s:'a packed stadium stand cheering in the blurred background, the person in the foreground proudly holding {prop}'}]},
 {id:'start',l:'بداية العام / الترم',kw:['بدايه','اول يوم','العام الدراسي','ترم','سنه جديده','رجعنا'],titles:['البداية من هنا','رجعنا','سنة جديدة'],acts:[
  {ar:'أول جرس',d:'بيرن جرس مدرسة نحاس',en:'rings the main prop with a big smile',obj:['جرس مدرسة نحاس','an old brass school hand-bell'],dir:'retro'},
  {ar:'شنطة جديدة',d:'ماسك شنطة مدرسة جديدة',en:'holds the main prop up toward the camera',obj:['شنطة ضهر جديدة','a brand-new school backpack'],dir:'egypt'},
  {ar:'صفارة البداية',d:'زي حكم بيبدأ الماتش',en:'blows the main prop like a referee starting the match',obj:['صفارة','a whistle'],outfit:['تيشيرت حكم','a black referee shirt'],dir:'action'}],
  ideas:[
  {n:'ورقة بيضا',d:'كراسة فاضية عملاقة وقلم جديد',s:'a giant blank notebook page in the foreground with a fresh pen, the person leans in with a smile, clean bright light'}]},
 {id:'holiday',l:'إجازة',kw:['اجازه','عطله','نصف السنه','صيف','فسحه'],titles:['إجازة خاصة','فصلة مستحقة'],acts:[
  {ar:'دراع اللعب',d:'رجليه على الترابيزة ودراع في إيده',en:'relaxes with feet up playing with the main prop, sunglasses pushed up on the head',obj:['دراع بلايستيشن','a game controller'],dir:'egypt'},
  {ar:'قاعد على الشنطة',d:'قاعد على شنطة سفر قديمة',en:'sits on a vintage suitcase with a relaxed smile, the main prop in hand',obj:['نظارة شمس','sunglasses'],dir:'lux'},
  {ar:'كرسي البحر',d:'شمسية وكرسي بحر وعصير',en:'leans back on a beach chair under an umbrella, holding the main prop',obj:['عصير مانجا','a glass of mango juice'],dir:'egypt'}],
  ideas:[
  {n:'لوكرز وكالندرات',d:'لوكر مدرسة بلون واحد وكالندرات طايرة',s:'a monochrome school locker room, blank calendar pages floating around, the person leans on a table with {prop} in front of them'}]},
 {id:'course',l:'كورس / مذكرة',kw:['كورس','مذكره','كتاب','ملزمه','ملخص','باقه'],titles:['كل اللي محتاجه','الخلاصة'],acts:[
  {ar:'الكتاب بيفتح',d:'بيفتح كتاب تقيل والنور طالع',en:'opens the main prop toward the camera with warm light rising from its pages',obj:['كتاب جلد تقيل','a heavy hardcover book'],dir:'cinema'},
  {ar:'صندوق الكنز',d:'صندوق خشب مليان كراريس',en:'opens the main prop toward the camera with golden light inside',obj:['صندوق خشب قديم','an old wooden chest packed with notebooks'],dir:'cinema'},
  {ar:'الشنطة كاملة',d:'بيفتح شنطة جلد زي أفلام السرقة',en:'opens the main prop like the briefcase reveal in a heist film',obj:['شنطة جلد','a leather briefcase full of neat notebooks'],dir:'cinema'}],
  ideas:[]},
 {id:'lesson',l:'شرح / حلقة',kw:['شرح','حلقه','درس','فيديو','يوتيوب','ثمبنيل','محاضره'],titles:['هنفهمها صح','من الصفر'],acts:[
  {ar:'العصاية',d:'بيشرح بعصاية الشرح',en:'explains mid-sentence pointing with the main prop',obj:['عصاية شرح','a teacher pointer stick'],dir:'retro'},
  {ar:'على الهوا',d:'بيتكلم في مايك قديم',en:'speaks into the main prop with an animated expression',obj:['مايك قديم','a vintage ribbon microphone'],dir:'retro'},
  {ar:'الطباشيرة',d:'بيشاور بطباشيرة وغبار في النور',en:'raises the main prop mid-gesture, chalk dust floating in the light',obj:['طباشيرة','a piece of chalk'],dir:'lux'}],
  ideas:[]},
 {id:'occasion',l:'مناسبة',kw:['رمضان','عيد','هجري','مولد','مناسبه'],titles:['كل سنة وانتم طيبين'],acts:[
  {ar:'الفانوس',d:'ماسك فانوس نحاس منوّر',en:'holds the main prop up beside the face, its warm glow on the skin',obj:['فانوس نحاس','a brass Ramadan lantern'],dir:'egypt'},
  {ar:'صينية الكحك',d:'بيقدم صينية كحك',en:'offers the main prop toward the camera',obj:['صينية كحك','a tray of Eid kahk cookies'],dir:'egypt'}],
  ideas:[
  {n:'قافلة جمال',d:'صورته شفافة فوق الصحرا وقافلة جمال',s:'double exposure: the large translucent portrait of the person blended into a golden desert with a camel caravan crossing the dunes, calm warm light'}]},
 {id:'motiv',l:'تحفيزي',kw:['تحفيز','تحفيزي','ثقه','حماس','مذاكره'],titles:['إنت قدها','كمّل'],acts:[
  {ar:'إيد للمساعدة',d:'مادد إيده كأنه بيشدّك لفوق',en:'reaches one open hand toward the camera as if pulling the viewer up, the main prop in the other hand',obj:['حبل تسلق','a climbing rope'],dir:'cinema'},
  {ar:'تحت المطر',d:'واقف ثابت تحت مطر ونور',en:'stands firm in the rain under a single strong light, holding the main prop',obj:['شمسية سودا','a black umbrella'],dir:'cinema'}],
  ideas:[]},
 {id:'intro',l:'تعريف بالمدرس',kw:['تعريف','اتعرف','بروفايل'],titles:['اتعرف عليّا','معاكم للآخر'],acts:[
  {ar:'المضيف',d:'بيرحّب بإيده ومبتسم',en:'opens one arm in a welcoming gesture, the main prop in the other hand',obj:['كوباية شاي','a cup of tea'],dir:'egypt'},
  {ar:'كابتن الفريق',d:'دراعاته متشبكة وواثق',en:'crosses the arms with a confident smile, the main prop tucked under one arm',obj:['كتاب','a book'],dir:'lux'}],
  ideas:[]}
];
const GENERIC_ACTS=[
 {ar:'في قلب المشهد',d:'ماسك حاجة من عالم المادة قدام الكاميرا',en:'holds the main prop toward the camera in strong forward perspective',obj:null,dir:'cinema'},
 {ar:'مسند ومبتسم',d:'مسند على حاجة في المكان',en:'leans casually on something in the scene, holding the main prop',obj:null,dir:'lux'},
 {ar:'لحظة اكتشاف',d:'بيبص على حاجة بانبهار وبعدين للكاميرا',en:'holds the main prop up and looks into the camera with a delighted discovery expression',obj:null,dir:'egypt'}
];
const GENERAL=[
 {n:'نسخة ليجو',d:'نسخة ليجو صغيرة منه واقفة جنبه',s:'a tidy desk where a tiny Lego-style minifigure of the person stands with arms crossed beside {prop}, the person leans in behind it'}
];

const THEMES=[
 {id:'lab',kw:['معمل','تجربه','دورق','محطه','هازمات','نووي'],pal:'hazmat',
  outfits:[['بالطو معمل أبيض','a white lab coat over a shirt'],['بدلة واقية صفرا','a yellow protective suit with blue gloves'],['قميص ونضارة أمان','a plain shirt with blue lab gloves and safety glasses pushed up']],
  props:[['دورق منوّر','a flask with softly glowing liquid'],['نضارة أمان','safety goggles held in one hand'],['أنبوبة اختبار','a test tube raised toward the camera']],
  details:[['دخان ملون خفيف','a little colored smoke'],['زجاجيات','glassware on the bench'],['خطوط نيون تيل','faint teal neon strips']]},
 {id:'retro',kw:['سبعينات','قديم','ريترو','نوستالجيا','تلفزيون','زمان','راديو','طربوش'],pal:'burg',
  outfits:[['قميص مقلم بوردو','a burgundy-and-cream striped rugby shirt'],['طربوش وجاكيت وكرافتة','a red tarboosh with a brown jacket and tie'],['كارديجان على قميص أبيض','a knit cardigan over a white shirt']],
  props:[['كوباية شاي','a cup of tea'],['منبّه قديم','a vintage alarm clock'],['قلم رصاص وكراسة','a pencil behind the ear and a small notebook']],
  details:[['تلفزيون وراديو قديم','an old TV and radio on a wooden cabinet'],['أباجورة دافية','a warm table lamp'],['ورق طاير','papers floating in the air']]},
 {id:'desert',kw:['صحرا','رمل','اهرامات','جمل','جمال','كثبان','هجري','قافله'],pal:'desert',
  outfits:[['جلابية بيضا بكاب','a white linen hooded galabiya'],['قميص كتان وإيشارب','a linen shirt with a light scarf over the chin'],['جاكيت سفاري','a khaki safari jacket']],
  props:[['ساعة رملية','a wooden hourglass'],['بوصلة نحاس','a brass compass'],['خريطة ملفوفة','a rolled old map']],
  details:[['غبار رمل طاير','sand dust blowing in the light'],['أهرامات في الضباب','pyramids in haze'],['سماء ذهبية','a golden sky']]},
 {id:'stadium',kw:['ملعب','كوره','ملاكمه','سباق','ماراثون','بطل','رياضه','حلبه','مدرب'],pal:'stadium',
  outfits:[['تيشيرت رياضي','a sports jersey'],['جاكيت تريننج','a track jacket'],['هودي ومنشفة','a hoodie with a towel around the neck']],
  props:[['صافرة','a whistle'],['ستوب ووتش','a stopwatch'],['كورة','a football']],
  details:[['أضواء استاد','stadium floodlight bokeh'],['جمهور مغبّش','a blurred crowd'],['دخان خفيف','light haze in the beams']]},
 {id:'library',kw:['مكتبه','كتب','مخطوطات','تصحيح','ادب','متحف'],pal:'burg',
  outfits:[['بدلة كلاسيك غامقة','a classic dark suit'],['جاكيت وقميص أبيض','a jacket over a white shirt'],['كارديجان بني ونضارة دايرية','a brown cardigan and round glasses']],
  props:[['كتاب مفتوح','an open book held against the chest'],['قلم حبر','a fountain pen'],['كوباية شاي','a cup of tea']],
  details:[['رفوف عالية','tall shelves'],['ضوء أباجورة','warm lamp light'],['غبار في الضوء','dust floating in the light']]},
 {id:'night',kw:['مكتب','لمبه','سهر','مذاكره بالليل'],pal:'night',
  outfits:[['هودي','a hoodie'],['قميص بكم مشمر','a shirt with rolled sleeves'],['تيشيرت وساعة','a tee with a watch']],
  props:[['مج قهوة','a mug of coffee'],['كراسة وقلم','a notebook and pen'],['لابتوب','a laptop']],
  details:[['أباجورة خضرا','a green desk lamp'],['كوم ورق','a stack of papers'],['ضوء شباك ليلي','night window light']]},
 {id:'battle',kw:['عمليات','حرب','معركه','طياره','طيار','قائد','منقذ','بحر','نجاه','خزنه','شفره'],pal:'black',
  outfits:[['جاكيت جلد','a leather jacket'],['بدلة داكنة','a dark suit'],['جاكيت طيار','a pilot-style bomber jacket']],
  props:[['ستوب ووتش','a stopwatch'],['خريطة','a large map'],['كشاف','a flashlight']],
  details:[['إضاءة معلقة دافية','a low warm hanging lamp'],['ورق وخرايط','papers and maps on the table'],['ضباب خفيف','light haze']]},
 {id:'travel',kw:['مطار','سفر','قطر','لندن','باريس','تذكره','شنطه','رصيف','سفينه'],pal:'blue',
  outfits:[['معطف طويل','a long trench coat'],['بلوفر وإيشارب','a sweater with a scarf'],['جاكيت كاجوال','a casual jacket']],
  props:[['باسبور وتذكرة','a passport and a ticket with no text'],['شنطة سفر','a vintage suitcase'],['قهوة تيك أواي','a takeaway coffee cup']],
  details:[['ساعة محطة كبيرة','a large station clock'],['ضوء غروب','sunset light through windows'],['ناس مغبّشين بيتحركوا','blurred travellers in motion']]},
 {id:'stage',kw:['مسرح','بودكاست','ستوديو','مايك','شعر','اذاعه'],pal:'violet',
  outfits:[['بلازر','a tailored blazer'],['قميص أسود','a black shirt'],['سترة مخمل','a velvet jacket']],
  props:[['مايك','a vintage microphone'],['ديوان','a poetry book'],['سماعات','studio headphones']],
  details:[['سبوت لايت','a single spotlight'],['ستارة مخمل','a velvet curtain'],['إضاءة LED خلفية','warm LED strips in the back']]},
 {id:'mountain',kw:['جبل','قمه','سلم','سحاب','رحله','استكشاف','غابه'],pal:'green',
  outfits:[['جاكيت مطر','a rain jacket'],['قميص استكشاف','an explorer shirt with backpack straps'],['هودي دافي','a warm hoodie']],
  props:[['بوصلة','a brass compass'],['خريطة','a folded map'],['عصا تسلق','a hiking pole']],
  details:[['سحاب تحت','clouds below'],['شروق دافي','a warm sunrise'],['هوا خفيف في الهدوم','a light wind in hair and clothes']]},
 {id:'tech',kw:['فضاء','كهربا','نيون','تقنيه','روبوت','شاشات','ذكاء','كمبيوتر','ملاهي'],pal:'night',
  outfits:[['هودي أسود وسماعات','a black hoodie with headphones'],['جاكيت بومبر','a bomber jacket'],['تيشيرت ونضارة','a tee with glasses']],
  props:[['لابتوب','a laptop'],['لمبة منورة','a lit light bulb'],['تابلت','a tablet showing abstract graphics']],
  details:[['شاشات منوّرة','glowing screens in the background'],['أضواء سيان وبنفسجي','cyan and violet lights'],['دخان خفيف','light smoke']]},
 {id:'kids',kw:['اطفال','الوان','ليجو','العاب','بالونات','حضانه'],pal:'pastel',
  outfits:[['قميص ملون','a colorful shirt'],['كارديجان فاتح','a bright cardigan'],['بابيون وحمالات','a bow tie and suspenders']],
  props:[['مكعبات','colorful toy blocks'],['بالونات','a handful of balloons'],['مجسم ليجو','a Lego figure']],
  details:[['بالونات ونجوم','balloons and stars'],['ألوان باستيل','pastel tones throughout'],['لعب على الأرض','toys on the floor']]},
 {id:'celebration',kw:['كاس','تتويج','كونفيتي','سجاده','ميداليه','مبروك','تاج','منصه'],pal:'violet',
  outfits:[['بدلة شيك','a sharp suit'],['قميص أبيض وبابيون','a white shirt with a bow tie'],['جاكيت بلون الباليت','a jacket matching the palette']],
  props:[['كأس دهب','a golden trophy'],['ميدالية','a gold medal'],['تاج دهب','a golden crown held up']],
  details:[['كونفيتي دهبي','gold confetti in the air'],['فلاشات كاميرات','camera flash bokeh'],['أشعة ضوء من ورا','light beams from behind']]},
 {id:'calm',kw:['رمضان','فانوس','فوانيس','مسجد','مصحف'],pal:'ivory',
  outfits:[['جلابية بيضا','a white linen thobe'],['قميص أخضر داكن وجاكيت','a dark green shirt with a jacket'],['قميص أبيض','a white shirt']],
  props:[['فانوس','a brass lantern'],['مصحف على حامل','a Quran on a wooden stand'],['سبحة','prayer beads']],
  details:[['فوانيس معلقة','hanging lanterns'],['ضباب دافي','warm mist'],['ضوء دهبي ناعم','soft golden light']]},
 {id:'classroom',kw:['سبوره','فصل','مدرسه','طباشير','كالندر','بوابه','لوكر','منبه','كرسي'],pal:'blue',
  outfits:[['قميص مقلم','a striped polo shirt'],['قميص بكم مشمر','a shirt with rolled sleeves'],['بلوفر','a sweater']],
  props:[['طباشير','a piece of chalk'],['عصاية شرح','a teacher pointer stick'],['كراسة','a notebook']],
  details:[['سبورة برسومات تجريدية','a blackboard with abstract chalk doodles and no writing'],['ضوء شباك','window light'],['ورق طاير','papers floating in the air']]},
 {id:'beach',kw:['شاطي','صيف','شمسيه','بلايستيشن','دراع','مرجان'],pal:'burg',
  outfits:[['قميص صيفي مفتوح','an open summer shirt'],['تيشيرت ونظارة شمس','a tee with sunglasses'],['قميص كتان','a relaxed linen shirt']],
  props:[['دراع بلايستيشن','a game controller'],['نظارة شمس','sunglasses'],['عصير','a glass of juice']],
  details:[['غروب دافي','a warm sunset'],['ميه فيروزي','turquoise water'],['رمل ناعم','soft sand in the foreground']]},
 {id:'default',kw:[],pal:null,
  outfits:[['بلوفر على قميص','a knit sweater over a collared shirt'],['جاكيت كاجوال','a smart casual jacket'],['قميص بكم مشمر','a shirt with rolled sleeves']],
  props:[['كوباية شاي','a cup of tea'],['كراسة','a notebook'],['ساعة يد بارزة','a prominent wristwatch raised toward the camera']],
  details:[['ورق طاير','papers floating in the air'],['إضاءة دافية','warm lamp light'],['ضباب خفيف','soft haze']]}
];
const FLOAT=['عناصر طايرة','small floating elements (dust, paper, petals or sparks) catching the light and adding motion'];
const STYLE_REF='Style: premium Egyptian teacher key-art poster for social media, the level of a top campaign or movie poster. The FACE IS THE POSTER: a tight hero portrait, the face large and razor sharp, intense direct eye contact. ONE symbolic hero element carries the whole message and physically touches the scene (held beside the face, crossing the frame in the foreground, worn on the head, or reflected in a visor), lit so it throws its own light onto the face. The background is an atmospheric cinematic backdrop that echoes the concept (smoke, embers, sparks, nebula, fog, soft bokeh of a real place), never a busy literal set. The outfit belongs to the concept, styled like a film costume designer would. The grade fits the mood: relaxed ideas are soft, clean and airy; epic ideas get a bold two-tone or rich monochrome grade with deep blacks. One face, one element, one clear color contrast, so it reads in one second as a social-media thumbnail. High-end commercial retouching: dodge and burn, crisp micro-contrast, every pore and beard hair visible, sharp glossy eyes, real skin never plastic. ';
const LOOKS=[
 {id:'cine',l:'🌙 سينمائي غامق',en:'Look: cinematic movie-poster grade that follows the concept: either a bold split tone (warm light on one side of the face, cool light on the other) or a rich monochrome in the palette color, saturated color, deep blacks, glowing particles, a dark vignette sinking to near-black at the bottom.',mj:'movie poster split tone, warm orange key, cool purple rim, deep blacks, glowing particles, dark vignette'},
 {id:'bright',l:'☀️ رايق ونضيف',en:'Look: relaxed, clean and classy. Soft diffused light, a gentle gradient backdrop or a cozy real place melting into creamy bokeh in the palette colors, airy space around the face, soft natural shadows, a premium lifestyle-campaign feel; the lower quarter fades softly for the title.',mj:'relaxed clean premium lifestyle portrait, soft diffused light, gentle gradient backdrop, creamy bokeh, airy'},
 {id:'surreal',l:'🌀 عالم عملاق',en:'Look: oversized world. The set pieces are giant relative to the person (huge seats overgrown with plants, towering shelves, a giant prop) yet fully photoreal, dreamlike but physically believable.',mj:'oversized surreal set pieces, giant props, photoreal dreamlike scale'},
 {id:'mono',l:'⚫ أبيض وأسود + لون',en:'Look: monochrome hero. The person photographed in dramatic black and white on one huge solid-color shape behind (an orange or red circle), everything else in black, white and grey with a single accent color.',mj:'dramatic black and white portrait on a huge solid orange circle, single accent color'},
 {id:'duo',l:'👥 نسختين منه',en:'Look: two of the same person. Two copies of the person in different outfits and poses share the scene, one larger behind and one in front pointing at the camera, identical face, matched lighting and scale.',mj:'two copies of the same person in different outfits interacting in one scene, matched lighting'},
 {id:'panel',l:'🧩 كادرات متداخلة',en:'Look: tilted photo panels. The image is cut into slanted comic-style photo panels with thin white gaps, the person breaks out of one panel with a big close face and a smaller full figure.',mj:'slanted comic photo panels with thin white gaps, person breaking out of the frame'}
];
const LOOK_BY_DIR={cinema:'cine',action:'cine',egypt:'cine',retro:'cine',lux:'cine',surreal:'cine'};
const POSES=[['واقف واثق وإيد ممدودة','standing confident with one hand extended toward the camera'],['ميّل لقدام','leaning slightly forward toward the camera'],['دراعات متشبكة','arms crossed, relaxed'],['بيشاور بإيده','pointing at something just off-frame'],['قاعد ومسترخي','sitting relaxed with an elbow resting'],['بيجري','leaning hard toward the camera as if running at it, energetic'],['ماشي بثقة','stepping confidently toward the camera']];
const SOFT_LIGHT='soft, flattering portrait light: a large soft key from the front side, gentle fill, a subtle warm rim in the accent color, the hero element adding a soft glow, bright clean catchlights, smooth gentle shadows';
const EXPRS=[['ثقة وابتسامة خفيفة','a confident subtle half smile with intense direct eye contact'],['ضحكة واثقة','a big natural confident smile'],['ابتسامة هادية','a calm warm smile'],['نظرة جدية','a serious focused look'],['مفاجأة مضحكة','a playful surprised expression with raised eyebrows'],['غمزة','a cheeky wink with a half smile'],['مصدوم','a comically shocked expression with the mouth open'],['بيفكّر','a thoughtful look with a hand on the chin']];
const LIGHTS=[['سينمائية جانبية','cinematic portrait lighting: a sculpting key light from one side carving the cheekbones and the beard, a strong colored rim light from the opposite side separating the head from the background, the hero element casting its own glow onto the face, crisp catchlights in the eyes, deep rich shadows yet a clearly readable face'],['ستوديو نضيفة','clean soft studio light: a large soft key from the front-left at about 5000K, gentle fill so the face is evenly lit with no harsh shadows, and a thin rim light in the accent color separating the person from the background'],['جانبية دافية','warm side key light at about 3200K with a soft rim'],['درامية','dramatic high-contrast key with a strong rim'],['نهارية ناعمة','soft natural window daylight'],['غروب ذهبي','golden-hour sun behind the person, warm 3000K rim light, soft fill on the face'],['ليل','moody night lighting with warm practical lamps and deep shadows'],['نيون','colorful neon practical lights with reflections']];

const PALS=[
 {id:'burg',n:'بوردو وكريمي',c:['#5A1420','#E9D8BF','#F6C93B'],en:'deep burgundy (#5A1420) and warm cream (#E9D8BF) with golden-yellow (#F6C93B) accents',f:['arabic','history','chem','religion','accounting','holiday','course']},
 {id:'blue',n:'أزرق وذهبي',c:['#12507B','#F2B93A','#FFFFFF'],en:'royal blue (#12507B) and amber (#F2B93A) with white accents',f:['english','math','french','computer','schedule']},
 {id:'night',n:'أزرق ليلي وتيل',c:['#0B2A3F','#1BA5A0','#F7E27A'],en:'midnight navy (#0B2A3F) and teal (#1BA5A0) with soft yellow (#F7E27A) accents',f:['physics','computer','biology','exam']},
 {id:'desert',n:'رملي وبني',c:['#D9A15B','#8A4B1F','#FFF4D8'],en:'golden sand (#D9A15B) and warm brown (#8A4B1F) with ivory (#FFF4D8) accents',f:['history','geo','religion','occasion']},
 {id:'green',n:'أخضر وليموني',c:['#0F3D2E','#1F7A5C','#C8F04A'],en:'deep green (#0F3D2E) and emerald (#1F7A5C) with lime (#C8F04A) accents',f:['biology','geo','start']},
 {id:'black',n:'أسود وأصفر',c:['#111111','#2B2B2B','#FFD400'],en:'near-black (#111111) and charcoal (#2B2B2B) with vivid yellow (#FFD400) accents',f:['physics','math','exam','motiv']},
 {id:'hazmat',n:'أصفر وسماوي',c:['#F2D12E','#1E6A9C','#FFFFFF'],en:'safety yellow (#F2D12E) against sky blue (#1E6A9C) with white accents',f:['chem','schedule']},
 {id:'violet',n:'بنفسجي وبرتقالي',c:['#3B1B6B','#F7931E','#FFE9C2'],en:'deep violet (#3B1B6B) and orange (#F7931E) with cream (#FFE9C2) accents',f:['computer','french','results']},
 {id:'pastel',n:'باستيل',c:['#FFD6E0','#BEE3FF','#FFB703'],en:'soft pink (#FFD6E0) and baby blue (#BEE3FF) with sunny yellow (#FFB703) accents',f:['primary']},
 {id:'ivory',n:'أوف وايت وأخضر',c:['#FBF7EE','#0E3B33','#1F8A6A'],en:'off-white (#FBF7EE) and dark green (#0E3B33) with jade (#1F8A6A) accents',f:['religion','motiv','intro']},
 {id:'ember',n:'أسود وبرتقالي ناري',c:['#0B0B0F','#E8590C','#FFD8A8'],en:'near-black (#0B0B0F) and fiery orange (#E8590C) with pale apricot (#FFD8A8) accents',f:['exam','motiv','course']},
 {id:'dusk',n:'بنفسجي ووردي غروب',c:['#2B1B5A','#E5489B','#FF9E4A'],en:'twilight violet (#2B1B5A) and hot pink (#E5489B) with warm orange (#FF9E4A) accents',f:['history','occasion','results']},
 {id:'aurora',n:'تيل وأخضر شفق',c:['#06222B','#1FA58A','#9BFF9E'],en:'deep teal (#06222B) and aurora green (#1FA58A) with mint (#9BFF9E) accents',f:['geo','biology','lesson']},
 {id:'navyred',n:'كحلي وأحمر',c:['#0A1B3D','#D62839','#F5F1E8'],en:'deep navy (#0A1B3D) and signal red (#D62839) with warm white (#F5F1E8) accents',f:['english','schedule','intro']},
 {id:'peach',n:'خوخي وبرتقالي',c:['#FFD9B8','#F28C28','#FFFFFF'],en:'soft peach (#FFD9B8) and warm orange (#F28C28) with white accents',f:['start','math','course']},
 {id:'stadium',n:'أخضر ملعب وأحمر',c:['#14532D','#C8102E','#FFFFFF'],en:'stadium green (#14532D) and red (#C8102E) with white accents',f:['results']}
];
const FORMATS=[{id:'45',l:'4:5',px:'1080×1350'},{id:'916',l:'9:16',px:'1080×1920'},{id:'169',l:'16:9',px:'1920×1080'},{id:'11',l:'1:1',px:'1080×1080'}];
const LENS=[{id:'24',l:'24mm'},{id:'35',l:'35mm'},{id:'50',l:'50mm'},{id:'85',l:'85mm'}];
const ANGLE=[{id:'eye',l:'مستوى العين',en:'eye level'},{id:'low',l:'منخفضة',en:'a low heroic angle looking up at the person'},{id:'high',l:'عالية',en:'a slightly high angle'},{id:'selfie',l:'من فوق واسعة',en:'a high-angle ultra-wide view looking down at the person as if shot from a raised arm, the scene curving around them and one hand or prop pushing toward the lens'},{id:'dutch',l:'مايلة',en:'a dutch-tilted wide angle that adds tension'},{id:'top',l:'من فوق تماماً',en:'a top-down bird-eye view looking straight down at the person'},{id:'worm',l:'من الأرض',en:'a very low ground-level camera looking sharply up at the person'}];
const SIDE=[{id:'front',l:'من قدام',en:'the camera straight in front of the person, the body square to the lens',mj:'straight-on camera'},{id:'r34',l:'¾ يمين',en:'the body turned about 35 degrees toward the right of the frame while the face turns back to the lens',mj:'three-quarter view turned to the right, face to the lens'},{id:'l34',l:'¾ شمال',en:'the body turned about 35 degrees toward the left of the frame while the face turns back to the lens',mj:'three-quarter view turned to the left, face to the lens'},{id:'side',l:'من الجنب',en:'the camera at the side of the person, a clean side profile of the face',mj:'side view, glancing back at the lens'},{id:'over',l:'من ورا الكتف',en:'the camera behind and slightly above one shoulder, the person turning the head back to the lens',mj:'over-the-shoulder camera, head turned back to the lens'}];
const PLACE=[{id:'center',l:'في النص',en:'the person centered in the frame',mj:'person centered'},{id:'right',l:'يمين',en:'the person placed on the right third of the frame with calm space on the left',mj:'person on the right third, empty space on the left'},{id:'left',l:'شمال',en:'the person placed on the left third of the frame with calm space on the right',mj:'person on the left third, empty space on the right'}];
const GRADE=[{id:'gold',l:'ذهبي',en:'warm golden cinematic color grading'},{id:'ta',l:'Teal & Amber',en:'teal and amber cinematic color grading'},{id:'cool',l:'بارد',en:'cool color grading with warm skin tones'},{id:'pal',l:'حسب الباليت',en:'color grading that follows the palette'}];
const FRAMING=[{id:'close',l:'كلوز أب',en:'Tight head-and-shoulders portrait, the face filling about 50% of the frame height with the eyes in the upper third'},{id:'half',l:'نص جسم',en:'Half-body shot from the waist up, the face about 25% of the frame height'},{id:'wide',l:'جسم كامل',en:'Wide shot with the whole person large in frame'},{id:'xclose',l:'وش بس',en:'Extreme close-up: the face fills about 65% of the frame, cropped just above the hair and below the chin, the hero element entering the frame beside or in front of the face'}];
const OUTFMT=[{id:'nb',l:'Nano Banana (JSON)'},{id:'house',l:'برومبت KEDA (عربي)'},{id:'text',l:'English'},{id:'mj',l:'Midjourney'}];

/* =====================================================================
   BANK EXPANSION: أماكن وأكشنات إضافية (اتجاهات متنوعة)
   ===================================================================== */
const MORE_WORLDS={
 chem:[
  {ar:'مطبخ بيت مصري',d:'بوتاجاز وحلل وبرطمانات توابل',en:'a cozy Egyptian home kitchen with a gas stove, steaming pots and glass jars of spices, everyday chemistry',th:'retro',dir:'egypt'},
  {ar:'كافيه بدوارق',d:'كاونتر قهوة كله دوارق وقطارات',en:'a specialty coffee bar where every cup is a laboratory flask and beaker, with steam and drip towers',th:'lab',dir:'surreal'},
  {ar:'مفاعل بيسخن',d:'غرفة تحكم وأضواء إنذار حمرا',en:'a reactor control room with a wall of dials and red warning lights pulsing',th:'battle',dir:'action'},
  {ar:'بوتيك عطور',d:'رفوف زجاج ونحاس وإضاءة دافية',en:'a minimalist luxury perfume boutique with glass shelves, brass details and warm spot lighting',th:'library',dir:'lux'},
  {ar:'محل ألوان',d:'أكوام بودرة ملونة وبراميل',en:'a paint-pigment shop with mounds of vividly colored powder and open drums',th:'lab',dir:'surreal'},
  {ar:'مصنع صابون قديم',d:'قوالب وبخار وعمال',en:'an old soap factory with copper vats, steam and stacked blocks, warm industrial light',th:'retro',dir:'retro'}],
 physics:[
  {ar:'ورشة ميكانيكي',d:'عربية مرفوعة على ونش وعدد',en:'a classic Egyptian mechanic workshop with a car on a hydraulic lift, tools on the walls and warm tungsten light',th:'retro',dir:'egypt'},
  {ar:'منصة إطلاق صاروخ',d:'صاروخ بيتجهز والبخار حواليه',en:'a rocket launch pad at dawn with venting steam and gantry towers',th:'tech',dir:'cinema'},
  {ar:'سيرك قديم',d:'خيمة سيرك وأحبال توازن',en:'a vintage circus tent interior with tightropes, balance props and warm spotlights',th:'stage',dir:'surreal'},
  {ar:'سطح برج',d:'القاهرة تحت والهوا في الهدوم',en:'the open roof of a skyscraper at blue hour with the Cairo skyline far below and wind in the clothes',th:'mountain',dir:'lux'},
  {ar:'محل أدوات كهربا',d:'لمبات معلقة وكابلات نحاس',en:'a crowded old electrical supplies shop with hanging bulbs, copper cables and boxes to the ceiling',th:'retro',dir:'retro'},
  {ar:'ملعب كورة بالليل',d:'كورة متعلّقة في الهوا',en:'an empty football pitch under floodlights with a ball frozen mid-air above the penalty spot',th:'stadium',dir:'action'}],
 biology:[
  {ar:'غيط وجاموسة',d:'ترعة ونخل وغروب',en:'an Egyptian farm field at golden hour with irrigation canals, palms and a water buffalo',th:'mountain',dir:'egypt'},
  {ar:'حديقة الحيوان',d:'زرافة بتميل ناحيته',en:'a zoo enclosure with a giraffe leaning over the fence beside the person, warm sun',th:'mountain',dir:'surreal'},
  {ar:'ممر مستشفى قديم',d:'أرضية كاروهات وسراير',en:'a vintage hospital corridor with a checkered floor, long perspective and mixed cold and warm light',th:'retro',dir:'retro'},
  {ar:'ميكروسكوب عملاق',d:'ميكروسكوب بحجم تمثال',en:'a giant brass microscope towering over the person like a monument in a dark minimalist studio',th:'lab',dir:'surreal'},
  {ar:'نفق أكواريوم',d:'سمك وشفنين فوق الراس',en:'a huge aquarium tunnel with fish and rays swimming overhead, blue caustic light on the face',th:'beach',dir:'lux'},
  {ar:'صوبة فضاء',d:'نباتات في كبسولات منوّرة',en:'a space-station greenhouse with plants growing in glowing capsules',th:'tech',dir:'cinema'}],
 math:[
  {ar:'سوق وميزان',d:'تجار وأكياس غلة',en:'a busy Egyptian souk with merchants, brass scales and sacks of grain, everyday math',th:'default',dir:'egypt'},
  {ar:'استاد بالليل',d:'لوحة نتايج عملاقة فاضية',en:'a stadium at night with a giant blank scoreboard glowing behind the person',th:'stadium',dir:'action'},
  {ar:'مطبعة قديمة',d:'ماكينات حديد وورق بيتنشف',en:'an old printing press room with cast-iron machines and drying sheets of paper',th:'retro',dir:'retro'},
  {ar:'متاهة سور شجر',d:'متاهة من فوق وكأس في النص',en:'a tall hedge maze with a golden trophy at its center, the person at the entrance',th:'mountain',dir:'surreal'},
  {ar:'ستوديو أبيض',d:'مجسمات هندسية بتطفو',en:'a minimal white studio with floating geometric solids casting hard shadows',th:'default',dir:'lux'}],
 english:[
  {ar:'تي روم إنجليزي',d:'كراسي مخمل وشاي وسكونز',en:'an English tea room with velvet chairs, scones and floral teapots',th:'retro',dir:'retro'},
  {ar:'مسرح ويست إند',d:'مقاعد مخمل وسبوت لايت',en:'a West End theatre stage with red velvet seats and a single spotlight',th:'stage',dir:'cinema'},
  {ar:'مدرج كورة إنجليزي',d:'مطر وأضواء وهتاف',en:'a rainy British football terrace with scarves, floodlights and roaring energy',th:'stadium',dir:'action'},
  {ar:'كابينة لندن جنب كشري',d:'كابينة حمرا جنب عربية كشري',en:'a red British phone booth standing in a busy Egyptian street next to a koshari cart',th:'retro',dir:'egypt'},
  {ar:'مكتبة جامعة عريقة',d:'سلالم خشب وأباجورات خضرا',en:'a grand old university library with wooden ladders and green banker lamps',th:'library',dir:'lux'}],
 arabic:[
  {ar:'سوق الكتب القديمة',d:'أكشاك كتب وشمسيات قماش',en:'an old Cairo second-hand book market with stacks of books and canvas awnings',th:'library',dir:'egypt'},
  {ar:'قاعة قصر قديم',d:'مشربيات وأباجورات نحاس',en:'a historic Cairo palace hall with carved wooden mashrabiya, brass lamps and arches',th:'calm',dir:'lux'},
  {ar:'قاعة امتحان قديمة',d:'ديسكات خشب في صفوف',en:'an old school exam hall with long wooden desks in perfect rows and dust in the window light',th:'classroom',dir:'retro'},
  {ar:'موج حبر',d:'موج حبر وورق مخطوطات طاير',en:'a dramatic hall where giant ink-splash waves and flying manuscript pages swirl around a calm person',th:'library',dir:'surreal'},
  {ar:'حلبة مناظرة',d:'منصتين وأضواء ملعب',en:'a debate stage with two podiums, bright arena lights and a blurred crowd',th:'stage',dir:'action'}],
 history:[
  {ar:'خان الخليلي بالليل',d:'فوانيس نحاس وزحمة',en:'Khan El-Khalili alley at night with hanging brass lanterns and crowded shop fronts',th:'retro',dir:'egypt'},
  {ar:'قلعة صلاح الدين',d:'أسوار حجر وضل طويل',en:'the ramparts of the Citadel of Saladin at sunset with stone walls and long shadows',th:'desert',dir:'lux'},
  {ar:'حفرية آثار',d:'فراشي وخيوط وتماثيل نص مدفونة',en:'an archaeological dig in the desert with brushes, string grids and half-uncovered statues',th:'desert',dir:'action'},
  {ar:'آلة الزمن',d:'تروس نحاس وساعة عملاقة',en:'a vintage workshop with a hand-built time machine of brass gears and a giant clock face, steam in the air',th:'retro',dir:'surreal'}],
 geo:[
  {ar:'فلوكة على النيل',d:'غروب وسيلويت نخل',en:'a felucca sailing on the Nile at sunset with palm silhouettes',th:'travel',dir:'egypt'},
  {ar:'فصل جغرافيا قديم',d:'خريطة جدارية عملاقة',en:'a vintage classroom with a huge pull-down wall map and wooden globe stands',th:'classroom',dir:'retro'},
  {ar:'قارات طايرة',d:'جزر قارات في سما باستيل',en:'floating continents like islands in a pastel sky above a calm sea',th:'mountain',dir:'surreal'}],
 religion:[
  {ar:'بيت الجد',d:'سجادة صلاة وساعة خشب',en:'an old grandparent living room with a woven prayer rug, a wooden wall clock and a warm lamp',th:'retro',dir:'retro'},
  {ar:'نور من القبة',d:'شعاع دهبي من فتحة السقف',en:'a quiet domed mosque interior with a single beam of golden light falling from the dome',th:'calm',dir:'cinema'}],
 computer:[
  {ar:'كشك موبايلات',d:'موبايلات مفتوحة ولحام',en:'a crowded Egyptian mobile-repair kiosk with open phones, soldering irons and glowing blank neon shapes',th:'tech',dir:'egypt'},
  {ar:'مكتب مينيمال',d:'شاشة واحدة ونبات',en:'a minimal desk setup with one ultrawide monitor and a plant in a Scandinavian-style room',th:'night',dir:'lux'},
  {ar:'غابة كابلات',d:'كابلات زي اللبلاب',en:'a concrete room where thick network cables grow like vines',th:'tech',dir:'surreal'},
  {ar:'سباق درونز',d:'بوابات LED وطيارات',en:'a drone racing arena with LED gates and drones in motion blur',th:'tech',dir:'action'}],
 french:[
  {ar:'مترو باريس',d:'بلاط قديم وقطر داخل',en:'an Art Nouveau Paris metro station with tiled walls and a train arriving',th:'travel',dir:'cinema'},
  {ar:'محل ورد باريسي',d:'جرادل ورد وضوء الصبح',en:'a Parisian flower shop with buckets of blooms and soft morning light',th:'default',dir:'lux'},
  {ar:'سوق فرنساوي',d:'جبنة وخبز وشمسيات مقلمة',en:'a French open-air market with cheese, baguettes and striped awnings',th:'travel',dir:'retro'},
  {ar:'ملعب رولان جاروس',d:'أرضية طين أحمر وغبار',en:'a red clay tennis court with chalk lines and dust kicking up under floodlights',th:'stadium',dir:'action'},
  {ar:'برج إيفل في الصحرا',d:'البرج جنب الأهرامات',en:'the Eiffel Tower standing in the Giza desert beside the pyramids at golden hour',th:'desert',dir:'surreal'}],
 primary:[
  {ar:'سوبر ماركت لعبة',d:'رفوف ألوان وفاكهة',en:'a toy-like colorful corner grocery with fruit crates and a playful soft look',th:'kids',dir:'egypt'},
  {ar:'فصل الستينات',d:'ديسكات خشب ولعب',en:'a 1960s kindergarten classroom with wooden toys and painted murals with no text',th:'kids',dir:'retro'},
  {ar:'ستوديو باستيل',d:'مجسمات ناعمة وبالونات',en:'a clean pastel studio with soft 3D shapes and balloon arches',th:'kids',dir:'lux'},
  {ar:'مدينة ملاهي',d:'عجلة دوارة ودوارات',en:'a sunny funfair with a ferris wheel and carousel at golden hour',th:'kids',dir:'cinema'}],
 accounting:[
  {ar:'مكتب محاسب قديم',d:'دفاتر ضخمة وآلة كاتبة',en:'a vintage accountant office with giant ledgers, a typewriter and a green banker lamp',th:'library',dir:'retro'},
  {ar:'قاعة اجتماعات زجاج',d:'برج ومنظر مدينة',en:'a glass skyscraper boardroom at dusk with a city view and a long table',th:'night',dir:'lux'},
  {ar:'صحرا عملات',d:'كثبان عملات دهب',en:'a surreal desert where the dunes are made of golden coins, stretching to the horizon',th:'desert',dir:'surreal'},
  {ar:'أرضية بورصة مجنونة',d:'شاشات حمرا وخضرا وورق طاير',en:'a frantic trading floor with abstract red and green screens and flying papers',th:'battle',dir:'action'}]
};
Object.entries(MORE_WORLDS).forEach(([id,arr])=>{const s=SUBJECTS.find(x=>x.id===id);if(s)s.worlds.push(...arr);});
OTHER_WORLDS.push(
 {ar:'قهوة بلدي',d:'كراسي خشب وشيشة وطاولة زهر',en:'an old Egyptian baladi coffeehouse with wooden chairs, backgammon tables and brass tea trays',th:'retro',dir:'egypt'},
 {ar:'شارع قاهري بالليل',d:'نيون ومحلات وزحمة',en:'a Cairo downtown street at night with glowing blank neon shapes, wet asphalt reflections and passing taxis in motion blur',th:'tech',dir:'cinema'},
 {ar:'سطح بيت',d:'غسيل وخزانات ودش وسما',en:'the rooftop of an old Cairo building at golden hour with laundry lines, water tanks and satellite dishes',th:'retro',dir:'egypt'},
 {ar:'استوديو لون واحد',d:'خلفية لون واحد وضل حاد',en:'a seamless studio backdrop in one bold color with dramatic hard shadows',th:'default',dir:'surreal'},
 {ar:'شروق على البحر',d:'بحر هادي وشروق دافي',en:'a calm shoreline at sunrise with soft waves and warm haze',th:'beach',dir:'lux'},
 {ar:'مضمار جري',d:'مضمار وإضاءة ملعب',en:'an athletics track under floodlights with lane lines converging toward the horizon',th:'stadium',dir:'action'});

const MORE_ACTS={
 schedule:[
  {ar:'بيخبط على الباب',d:'بيخبط على باب خشب وبيبص للكاميرا',en:'knocks on a heavy wooden door in the foreground, smiling back at the camera, the main prop in the other hand',obj:['مفتاح نحاس','a large brass key'],dir:'egypt'},
  {ar:'الحكم بيشاور',d:'صفارة وإيد بتشاور على الكاميرا',en:'blows the main prop like a referee starting a match, one arm pointing at the camera',obj:['صفارة','a silver whistle'],outfit:['تيشيرت حكم','a black referee shirt'],dir:'action'},
  {ar:'مضيف الطيران',d:'بيرحّب بالركاب',en:'greets the camera like an airline host welcoming boarding, one arm sweeping toward the viewer, the main prop in hand',obj:['كارت صعود','a boarding pass with no text'],outfit:['زي طيران','a navy airline uniform with a neck scarf'],dir:'lux'},
  {ar:'المحل فتح',d:'بيرفع سلك المحل والنور جوه',en:'rolls up the shutter of a small shop with golden light inside, holding the main prop',obj:['حلقة مفاتيح','a ring of keys'],dir:'egypt'},
  {ar:'الحجز ده سر',d:'بيهمس وصباعه على بقه',en:'leans in conspiratorially with a finger to the lips, the main prop held close',obj:['مظروف مقفول','a sealed envelope with no text'],dir:'cinema'},
  {ar:'بيبص على ساعته',d:'ساعة كبيرة على المعصم وحاجب مرفوع',en:'checks the main prop on the wrist with one raised eyebrow, then looks at the camera',obj:['ساعة يد كبيرة','a big wristwatch'],dir:'lux'},
  {ar:'البوابة الدايرية',d:'بيدخل من بوابة منوّرة',en:'steps through a glowing circular gate toward the camera, the main prop in hand',obj:['خريطة ملفوفة','a rolled map'],dir:'surreal'}],
 exam:[
  {ar:'بيجري ورا الأتوبيس',d:'بيجري والكراسة في إيده',en:'runs toward the camera mid-stride with motion blur behind, the main prop clutched in hand',obj:['كراسة','a notebook'],dir:'egypt'},
  {ar:'قبطان المركب',d:'ماسك الدفة في عاصفة وهو هادي',en:'grips a ship wheel steady in a storm with a calm face, the main prop on the wheel',obj:['بوصلة نحاس','a brass compass'],outfit:['زي قبطان','a navy captain coat and cap'],dir:'cinema'},
  {ar:'الجراح قبل العملية',d:'إيدين مرفوعة بجوانتي',en:'stands like a surgeon before an operation with raised gloved hands, the main prop on a tray',obj:['قلم أحمر','a red pen on a surgical tray'],outfit:['سكراب جراحة','green surgical scrubs with a mask pulled down'],dir:'cinema'},
  {ar:'لاعب النهائي',d:'ماسك الكورة قبل ضربة الجزاء',en:'holds the main prop under one arm in a football final tunnel with an intense calm look',obj:['كورة','a football'],outfit:['تيشيرت منتخب','a plain red football jersey'],dir:'action'},
  {ar:'الدرع',d:'درع كبير والورق بيخبط فيه',en:'holds up the main prop facing the camera as papers slam into it, protective stance',obj:['درع معدن','a battered round metal shield'],dir:'surreal'},
  {ar:'مفتاح النجاح',d:'بيدوّر مفتاح في قفل عملاق',en:'turns the main prop in an oversized padlock toward the camera',obj:['مفتاح ضخم','a giant brass key'],dir:'lux'}],
 results:[
  {ar:'الفلاشات',d:'فلاشات كاميرات وإبهام لفوق',en:'poses confidently as a flurry of camera flashes bursts, one hand giving a thumbs-up, the main prop in the other',obj:['ميدالية','a gold medal'],dir:'cinema'},
  {ar:'الكارت الدهبي',d:'بيرفع كارت دهبي زي الحكم',en:'raises the main prop high like a referee showing a card of honor',obj:['كارت دهبي','a golden card with no text'],outfit:['تيشيرت حكم','a black referee shirt'],dir:'action'},
  {ar:'بيتوّج نفسه',d:'بيحط التاج على راسه',en:'carefully places the main prop on their own head, regal and amused',obj:['تاج دهب','a golden crown'],dir:'surreal'},
  {ar:'رشة المنصة',d:'بيرش عصير فوّار زي البطل',en:'sprays sparkling juice like a champion on a podium, laughing, the main prop in the other hand',obj:['كأس','a golden trophy'],dir:'action'},
  {ar:'قبعات التخرج',d:'قبعات متجمدة في الهوا',en:'tosses graduation caps into the air around them with caps frozen mid-air, the main prop in hand',obj:['شهادة بشريط','a rolled diploma tied with a ribbon'],dir:'lux'},
  {ar:'موزّع الورد',d:'بيوزّع بوكيهات للكاميرا',en:'hands out the main prop toward the camera with a warm grin',obj:['ورد','a bouquet of flowers'],dir:'egypt'}],
 start:[
  {ar:'طابور الصبح',d:'واقف زي الطابور وإيده بالتحية',en:'stands upright like at morning assembly with one hand raised in salute, the main prop in the other',obj:['علم','a plain Egyptian flag'],dir:'retro'},
  {ar:'مسح السبورة',d:'بيمسح السبورة وغبار الطباشير طاير',en:'wipes a blackboard clean with one sweep of an eraser, chalk dust bursting, the main prop in the other hand',obj:['ممسحة سبورة','a felt blackboard eraser'],dir:'egypt'},
  {ar:'زرار الإقلاع',d:'صباعه على زرار أحمر كبير',en:'holds the main prop with a finger over a big red launch button, intense grin',obj:['زرار أحمر','a big red push button'],dir:'cinema'},
  {ar:'مراية الأول',d:'بيظبط الكرافتة في المراية',en:'adjusts the main prop at the collar in front of a mirror, looking at the camera through the reflection',obj:['كرافتة','a tie'],dir:'lux'},
  {ar:'شمعة السنة',d:'بيطفي شمعة جنب تورتة',en:'holds the main prop up beside a cake with a single sparkler',obj:['شمعة','a sparkler candle'],dir:'surreal'}],
 holiday:[
  {ar:'نايم على الكراسات',d:'نايم على كوم كراسات وعين واحدة مفتوحة',en:'dozes happily on a big pile of notebooks with the main prop pushed up on the forehead, one eye open toward the camera',obj:['كمامة نوم','a sleep mask'],dir:'surreal'},
  {ar:'على المرجيحة',d:'مرجيحة بتجي ناحيته',en:'swings on a rope swing toward the camera, laughing, the main prop in hand',obj:['كوباية عصير','a glass of juice'],dir:'action'},
  {ar:'سلة الرحلة',d:'بيفتح سلة بيكنيك',en:'unpacks the main prop toward the camera with a big smile',obj:['سلة بيكنيك','a picnic basket'],dir:'retro'},
  {ar:'غطس',d:'نضارة غطس على جبينه',en:'wears a snorkel mask pushed up on the forehead, water droplets on the skin, the main prop in hand',obj:['نضارة غطس','a diving mask'],outfit:['قميص صيفي','a bright summer shirt'],dir:'lux'},
  {ar:'الراديو',d:'بيلف مؤشر راديو قديم ويرقص',en:'turns the dial of the main prop with a joyful dance pose',obj:['راديو قديم','a vintage radio'],dir:'egypt'}],
 course:[
  {ar:'الشنطة السودا',d:'بيفتح شنطة زي أفلام المخابرات',en:'opens the main prop slightly toward the camera with a spy-film smirk, golden light inside',obj:['شنطة معدن','a metal briefcase'],dir:'cinema'},
  {ar:'ورق في الهوا',d:'بيرمي ورق مطبوع في الهوا',en:'tosses printed pages into the air, the main prop held in one hand',obj:['ملزمة سميكة','a thick printed booklet with a blank cover'],dir:'egypt'},
  {ar:'فوق جبل الكتب',d:'واقف على جبل كتب',en:'stands atop a mountain of books holding the main prop like a flag',obj:['علم','a plain flag'],dir:'surreal'},
  {ar:'الفرن',d:'بيطلع الكتاب سخن من الفرن',en:'pulls the main prop out of a bakery oven with a peel, steam rising',obj:['كتاب سخن','a book fresh from the oven'],outfit:['مريلة خباز','a white baker apron'],dir:'egypt'},
  {ar:'الخزنة',d:'بيفتح خزنة صغيرة وبيطلع المذكرة',en:'unlocks a small safe and takes out the main prop with a satisfied grin',obj:['ملزمة','a booklet'],dir:'lux'}],
 lesson:[
  {ar:'مذيع النشرة',d:'قاعد ورا مكتب أخبار',en:'sits behind a news desk like an anchor, one hand gesturing, the main prop beside them',obj:['ورق نشرة','a stack of papers'],outfit:['بدلة وكرافتة','a navy suit and tie'],dir:'cinema'},
  {ar:'بيصور نفسه',d:'موبايل وإضاءة رينج على وشه',en:'holds the main prop up filming themselves with a ring-light glow on the face',obj:['موبايل','a smartphone with a blank screen'],dir:'egypt'},
  {ar:'معلق ماتش',d:'ميك وسماعة زي المعلق',en:'speaks into the main prop with an animated commentator expression',obj:['مايك','a handheld microphone'],outfit:['بليزر وسماعة','a blazer with a headset'],dir:'action'},
  {ar:'الأستاذ العجوز',d:'نضارة على طرف أنفه',en:'peers over glasses perched on their nose, pointing the main prop at the viewer',obj:['مؤشر خشب','a wooden pointer'],dir:'retro'},
  {ar:'قائد الأوركسترا',d:'بيقود أوركسترا وهمية',en:'conducts an invisible orchestra with the main prop, eyes closed, dramatic light',obj:['عصاية قائد','a conductor baton'],outfit:['فراك','a black tailcoat'],dir:'surreal'},
  {ar:'كوتش بحماس',d:'إيدين في الهوا وبيشرح',en:'explains with both hands in the air like a motivational coach, the main prop tucked under the arm',obj:['كراسة','a notebook'],dir:'lux'}],
 occasion:[
  {ar:'مدفع الإفطار',d:'واقف جنب مدفع قديم والغروب',en:'stands beside an old Ramadan cannon at sunset, smiling, the main prop in hand',obj:['تمر','a bowl of dates'],dir:'retro'},
  {ar:'المسحراتي',d:'بيدق على الطبلة في حارة فوانيس',en:'plays the main prop like a Ramadan drummer in a lantern-lit alley',obj:['طبلة المسحراتي','a small traditional drum'],outfit:['جلابية وطاقية','a striped galabiya with a cap'],dir:'egypt'},
  {ar:'هلال في إيده',d:'هلال منوّر فوق كف إيده',en:'holds the main prop in an open palm with soft wonder on the face',obj:['هلال','a small crescent moon prop'],dir:'surreal'},
  {ar:'بالونات العيد',d:'بالونات وضحك وشارع زينة',en:'holds the main prop, laughing, a festive street behind',obj:['بالونات','a bunch of balloons'],dir:'egypt'},
  {ar:'ضيافة',d:'بيقدم صينية شاي للكاميرا',en:'offers the main prop toward the camera with a welcoming smile',obj:['صينية شاي','a brass tray of tea glasses'],dir:'lux'}],
 motiv:[
  {ar:'شارة الكابتن',d:'واقف في نفق الملعب وشارة كابتن',en:'stands tall in a locker-room tunnel wearing the main prop on the upper arm, steady eyes',obj:['شارة كابتن','a captain armband'],outfit:['تيشيرت منتخب','a plain football jersey'],dir:'action'},
  {ar:'تسلّق',d:'متعلق في صخرة وبيبص ورا',en:'grips a rock face mid-climb with the main prop slung over the shoulder, looking back at the camera with determination',obj:['حبل','a climbing rope'],outfit:['هارنس تسلق','a climbing harness over a grey tee'],dir:'cinema'},
  {ar:'الشمس بتطلع',d:'واقف قدام شروق على سطح',en:'stands facing sunrise on a rooftop, edge-lit, chin raised, the main prop in hand',obj:['كوباية شاي','a glass of tea'],dir:'lux'},
  {ar:'فوق الحاجز',d:'بيعدي حاجز متجمد في الهوا',en:'leaps over a hurdle frozen mid-air toward the camera, the main prop in hand',obj:['ستوب ووتش','a stopwatch'],outfit:['تيشيرت رياضي','a sports tee'],dir:'action'}],
 intro:[
  {ar:'من على الرف',d:'بيسحب كتاب من الرف',en:'pulls the main prop off a shelf and smiles toward the camera',obj:['كتاب','a book'],dir:'lux'},
  {ar:'الصبح بدري',d:'قهوة ومكتب جنب شباك',en:'holds the main prop at a sunlit window desk with a friendly morning mood',obj:['قهوة','a cup of coffee'],dir:'retro'},
  {ar:'قدام الفصل',d:'فصل طلبة مغبّشين وإيد مفتوحة',en:'stands at the front of a classroom of out-of-focus students with a welcoming open arm, the main prop in the other hand',obj:['طباشيرة','a piece of chalk'],dir:'cinema'},
  {ar:'جوه برواز',d:'برواز فاضي حوالين وشه',en:'holds the main prop around the face, playful',obj:['برواز فاضي','an empty ornate picture frame'],dir:'surreal'}]
};
Object.entries(MORE_ACTS).forEach(([id,arr])=>{const p=PURPOSES.find(x=>x.id===id);if(p)p.acts.push(...arr);});
GENERIC_ACTS.push(
 {ar:'نظرة تحدّي',d:'إيديه في وسطه وابتسامة تحدّي',en:'stands with hands on hips and a challenging smirk, the main prop at their feet',obj:null,dir:'action'},
 {ar:'بيقدّم',d:'كف مفتوحة بتقدم حاجة للكاميرا',en:'offers the main prop toward the camera with an open palm',obj:null,dir:'lux'},
 {ar:'سيلفي',d:'بيتصور سيلفي والمشهد وراه',en:'takes a selfie with the scene behind them, the main prop in hand',obj:null,dir:'egypt'},
 {ar:'خارج من المشهد',d:'نص جسمه بيطلع من المشهد ناحية الكاميرا',en:'bursts through the scene toward the camera with the main prop raised',obj:null,dir:'surreal'});

/* =====================================================================
   NEW REFERENCE STYLE: عالم غريب/مقلوب + كاميرا واسعة + لون واحد وأكسنت
   ===================================================================== */
const STYLE_WORLDS=[
 {ar:'باغودة يابانية بالليل',gen:true,fit:['math','history','computer'],d:'قمر كبير وأوراق قيقب حمرا وفوانيس',en:'a Japanese pagoda beside a still lake at night under a huge full moon, red maple leaves falling and glowing stone lanterns along the shore',th:'mountain',dir:'surreal',det:[['أوراق قيقب حمرا طايرة','red maple leaves drifting through the air'],['فوانيس حجر منورة','glowing stone lanterns'],['قمر كبير','a huge full moon']],out:['بولو كحلي','a fitted navy polo shirt']},
 {ar:'مقابر وقمر عملاق',gen:true,fit:['history','biology','arabic'],d:'قمر ضخم وبيت مسكون وضباب',en:'a moonlit old graveyard with an enormous full moon right behind the person, a haunted Victorian house with lit windows and low mist on the ground',th:'night',dir:'cinema',det:[['ضباب على الأرض','low mist rolling over the ground'],['بيت بشبابيك منورة','a Victorian house with warm lit windows'],['أغصان عارية','bare tree branches framing the corners']],out:['جاكيت زيب غامق على بلوفر كريمي','a dark zip jacket over a cream knit sweater']},
 {ar:'سفينة محاصرة في القطب',gen:true,fit:['geo','physics','chem','biology'],d:'جليد وشفق أخضر وسفينة صدية',en:'a rusty icebreaker ship stuck in Arctic ice under green aurora lights with a distant fire glowing on the horizon',th:'mountain',dir:'cinema',det:[['شفق أخضر','green aurora lights across the sky'],['سلسلة صدية','a heavy rusty chain in the foreground'],['ثلج بيتطاير','fine snow blowing in the air']],out:['جاكيت زيب كحلي على بلوفر كريمي','a navy zip jacket over a cream sweater']},
 {ar:'سينما مهجورة والزرع طالع',gen:true,fit:['biology','math','english','arabic'],d:'كراسي برتقالي عملاقة وزرع وورد',en:'an empty cinema hall where giant orange seats are overgrown with lush green plants and flowers, soft projector light from behind',th:'default',dir:'surreal',det:[['ورد أبيض وأحمر','white and red tropical flowers between the seats'],['نباتات خضرا كثيفة','dense green plants growing everywhere'],['شعاع بروجكتر','a soft beam of projector light']],out:['جاكيت جلد بني على تيشيرت غامق','a brown leather jacket over a dark tee']},
 {ar:'سينما زرقا والفشار',gen:true,fit:['english','math','physics','computer','french'],d:'كراسي مخمل زرقا عملاقة على الجنبين',en:'a dark blue cinema auditorium with huge velvet seats rising on both sides and a single soft beam of light from behind',th:'stage',dir:'lux',ang:'selfie',det:[['كراسي مخمل عملاقة','huge velvet cinema seats on both sides'],['ضوء من ورا','a soft backlight beam'],['فشار طاير','a few popcorn pieces floating']],out:['جاكيت كاجوال بيج على بلوفر كريمي','a camel casual jacket over a cream knit sweater']},
 {ar:'حلبة ملاكمة من ورا السلك',gen:true,fit:['math','physics','chem','accounting','computer'],d:'سلك قفص مغبّش قدام العدسة',en:'a dark boxing arena seen through blurred cage wire in the foreground, teal and red lights and the ring ropes behind',th:'stadium',dir:'action',det:[['سلك القفص مغبّش','blurred cage wire crossing the foreground'],['أضوية تيل وأحمر','teal and red arena lights'],['حبال الحلبة','boxing ring ropes in the distance']],out:['جاكيت كحلي بياقة صوف','a navy jacket with a shearling collar']},
 {ar:'سجادة حمرا من فوق',gen:true,fit:['english','french','accounting','computer','primary'],d:'مصورين بالفلاشات حواليه ولندن بالليل',en:'a red carpet seen from high above with a ring of photographers crowding both sides and flashing cameras, a blank color-block backdrop wall, and a night city skyline at the edge',th:'celebration',dir:'cinema',ang:'selfie',det:[['فلاشات كاميرات','dozens of camera flashes'],['حبال مخمل','velvet ropes and brass posts'],['مدينة بالليل','a glowing night skyline in the corner']],out:['بدلة كحلي وكرافتة','a sharp navy suit with a tie']},
 {ar:'سفينة قراصنة من فوق',gen:true,fit:['geo','english','history','french','primary'],d:'أشرعة ضخمة وبحر فيروزي وببغاء',en:'the deck of a wooden pirate ship seen from high above with huge cream sails, ropes and a turquoise sea, a colorful parrot on a beam',th:'beach',dir:'surreal',ang:'selfie',det:[['ببغاء ملون','a colorful parrot on the mast'],['حبال سميكة','thick ropes crossing the frame'],['طوق نجاة','a life ring on the deck']],out:['بولو سماوي وبنطلون أبيض','a light-blue polo shirt with white trousers']},
 {ar:'بار دارتس',gen:true,fit:['math','physics','accounting','computer'],d:'سهام طايرة ناحية الكاميرا وإضاءة حمرا',en:'a dim pub with a wall of dartboards and a red neon glow, blurred bottles behind, darts flying toward the lens in motion blur',th:'night',dir:'action',det:[['سهام مغبّشة قدام العدسة','darts blurred in the foreground'],['نيون أحمر','a red neon glow'],['إزايز مغبّشة','blurred bottles on shelves']],out:['بولو أحمر','a fitted red polo shirt']},
 {ar:'غروب شاطئ ونخل',gen:true,fit:['geo','biology','english','french','religion','primary'],d:'نخل طويل وبطانية بنفسجي وعمارة بينك',en:'a beach at sunset with tall palm trees, a purple beach towel on the sand and a retro pink-and-teal apartment block behind',th:'beach',dir:'lux',det:[['نخل بسيلويت','palm tree silhouettes against the sunset'],['كوباية شاي وإبريق','a tea glass and a small silver teapot'],['رمل ناعم','soft sand in the foreground']],out:['جاكيت فليس رمادي على تيشيرت أبيض','an oversized grey fleece jacket over a white tee with black wide trousers']},
 {ar:'صحرا صبّار بنفسجي',gen:true,fit:['history','geo','physics'],d:'سما بنفسجي وبرتقالي وصبّار منوّر',en:'a desert at twilight with tall glowing cacti, purple and orange clouds and dark mountains',th:'desert',dir:'cinema',det:[['صبّار طويل','tall cacti lit from behind'],['غيوم بنفسجي وبرتقالي','purple and orange clouds'],['نجوم صغيرة','a few faint stars']],out:['جاكيت كلاسيك غامق على قميص أبيض مفتوح','a dark suit jacket over an open white shirt']},
 {ar:'من جوه حفرة',gen:true,fit:['physics','chem','computer','biology'],d:'جذور وتراب وسما زرقا فوق',en:'a view looking up from inside a hole in the ground framed by tree roots and soil with a bright blue sky above, tangled wires and a small buried drone in the dirt',th:'mountain',dir:'surreal',ang:'low',det:[['جذور شجر','tangled tree roots framing the opening'],['أسلاك مدفونة','buried cables in the soil'],['سما زرقا وغيم','a bright blue sky with clouds']],out:['تيشيرت مقلم أزرق وأبيض','a blue-and-white striped tee']},
 {ar:'ستاد القاهرة والأهرامات',gen:true,d:'جمهور أحمر ونخل وبرج القاهرة',en:'a packed Egyptian football stadium with a red crowd, palm trees, the Cairo Tower and the pyramids behind, the green pitch curving at the bottom',th:'stadium',dir:'action',ang:'selfie',det:[['جمهور أحمر','a sea of red fans'],['نخل وأهرامات','palms and the pyramids in the distance'],['كورة في الهوا','a football in mid-air']],out:['تيشيرت منتخب','a plain football jersey']},
 {ar:'محكمة من عدسة',gen:true,fit:['arabic','history','religion','english','accounting'],d:'شبابيك عالية ونور شمس وحلقة عدسة',en:'a sunlit old courtroom with tall windows, wooden benches and a potted plant on the sill, seen through a round glass lens ring in the foreground',th:'classroom',dir:'lux',det:[['حلقة العدسة','a curved glass lens ring around the frame'],['نور شمس من الشباك','sun rays through tall windows'],['نبتة على الشباك','a potted plant on the sill']],out:['جاكيت رمادي بياقة سويد بني','a taupe zip jacket with a brown suede collar']},
 {ar:'فاترينة متحف مايلة',gen:true,fit:['history','arabic','biology','geo','religion'],d:'كتب جلد وكرة أرضية في إزاز مايل',en:'a tilted glass display case in a dark teal museum hall filled with old leather-bound books and a small globe',th:'library',dir:'surreal',ang:'dutch',det:[['إزاز مايل','tilted glass panes with reflections'],['كتب جلد قديمة','old leather-bound books'],['كرة أرضية','a small antique globe']],out:['جاكيت رمادي بياقة سويد بني','a taupe zip jacket with a brown suede collar']},
 {ar:'سما باستيل وبحر',gen:true,fit:['primary','french','english','religion','geo'],d:'سما وردي وأزرق وبحر هادي',en:'a clear pastel sky of pink and baby blue above a calm sea with a hint of rocky shore',th:'beach',dir:'lux',det:[['غيوم وردي','soft pink clouds'],['بحر هادي','a calm dark-blue sea at the horizon'],['خطوط تدرج ناعمة','a smooth sky gradient']],out:['جاكيت كريمي بياقة عالية','a cream mandarin-collar jacket']},
 {ar:'مختبر أخضر نيون',gen:true,fit:['chem','physics','biology','computer'],d:'أنابيب خضرا ضخمة وماكينات حمرا',en:'a futuristic lab with huge glowing green tubes on both sides, blue steel walls and a large red circular machine behind',th:'lab',dir:'cinema',det:[['أنابيب خضرا منورة','giant glowing green tubes framing the person'],['ماكينة دايرية حمرا','a large red round machine glowing behind'],['بخار خفيف','a thin drift of steam']],out:['أوفرشيرت برتقالي على تيشيرت أبيض','an orange overshirt over a white tee']},
 {ar:'قبة ستاد بنفسجي',gen:true,d:'قبة زجاج ملمعة وسما وردي',en:'a giant glass stadium dome glowing in blue and violet under a purple-pink dusk sky with soft clouds below',th:'stadium',dir:'lux',det:[['قبة زجاج','a ribbed glass dome lit from inside'],['سحاب تحت','clouds below the dome'],['سما بنفسجي','a violet and pink sky']],out:['جاكيت أزرق ملكي على قميص أبيض','a royal-blue jacket over a white shirt']},
 {ar:'أوضة سهر وليل',gen:true,fit:['math','physics','computer','accounting'],d:'مكتب ولابتوب ولمبة وورق مكرمش',en:'a dim bedroom desk at night with a desk lamp, a laptop glowing blue, crumpled paper balls and a cobweb in the corner, deep navy and violet shadows',th:'night',dir:'surreal',det:[['لمبة مكتب','a desk lamp with a soft glow'],['ورق مكرمش','crumpled paper balls on the floor'],['نسيج عنكبوت','a faint cobweb in the corner']],out:['بدلة كحلي على قميص أبيض','a navy suit over a white open-collar shirt']},
 {ar:'استوديو أسود وقرص برتقالي',gen:true,d:'خلفية سودا وقرص برتقالي ضخم وكرسي',en:'a black studio with a huge solid orange circle glowing behind the person and a plain armchair, the person in black and white tones',th:'stage',dir:'lux',det:[['قرص برتقالي ضخم','a huge flat orange circle behind'],['كرسي بسيط','a simple armchair'],['إضاءة من فوق','a single overhead spotlight']],out:['بدلة سودا وقميص أسود','an all-black suit with a black shirt']},
 {ar:'سما خوخي وبرتقالي',gen:true,d:'شروق ناعم وطيور صغيرة',en:'a soft peach and orange sunrise sky with a few tiny birds and a clean white fade at the bottom',th:'calm',dir:'lux',det:[['طيور صغيرة','a few tiny birds in the sky'],['تدرج خوخي','a peach-to-orange sky gradient'],['ضوء ناعم','soft warm glow']],out:['قميص برتقالي مفتوح على تيشيرت أبيض','an open orange shirt over a white tee']},
 {ar:'فطر نووي في الصحرا',gen:true,fit:['chem','physics','history'],d:'سحابة فطر وخطوط خريطة في السما',en:'a distant mushroom-cloud explosion glowing orange over a dark desert horizon with faint map lines across the sky',th:'desert',dir:'cinema',det:[['سحابة فطر','a glowing orange mushroom cloud'],['خطوط خريطة','faint topographic map lines in the sky'],['شرر وغبار','sparks and dust in the air']],out:['جاكيت أسود وقميص أسود','a black jacket over a black shirt']},
 {ar:'سطح مكتبات فوق الغيم',gen:true,fit:['religion','arabic','english','history','primary'],d:'رفوف كتب ومئذنة وغيم',en:'a bright terrace of floating library shelves among clouds with a small mosque minaret and a sunny teal sky',th:'calm',dir:'surreal',det:[['رفوف كتب عالية','tall shelves full of books'],['مئذنة بيضا','a small stone minaret'],['غيم تحت','a layer of clouds below']],out:['كارديجان زيتي على تيشيرت أبيض','an olive knit cardigan over a white tee']},
 {ar:'مسرح الستارة البرتقالي',gen:true,fit:['arabic','english','french','math'],d:'ستارة برتقالي وسماعات ودرامز',en:'a stage with warm orange curtains, stacked loudspeakers on one side and a drum kit on the other, a single spotlight on the floor',th:'stage',dir:'egypt',ang:'selfie',det:[['ستارة برتقالي','warm orange theatre curtains'],['سماعات مكدسة','stacked loudspeakers'],['دائرة ضوء','a pool of spotlight on the floor']],out:['بدلة تلت قطع كحلي وكرافتة برتقالي','a navy three-piece suit with an orange tie']},
 {ar:'مكتب تحقيق',gen:true,fit:['math','history','arabic','accounting','chem','physics'],d:'لوح فلين بخيوط حمرا ومكتبة ولمبة',en:'a detective office with a corkboard of red strings and pinned notes, bookshelves and a warm desk lamp, loose papers floating in the air',th:'night',dir:'cinema',det:[['خيوط حمرا على اللوحة','red strings across a corkboard'],['ورق طاير','loose papers floating'],['لمبة مكتب','a warm desk lamp glowing']],out:['معطف بيج وكرافتة','a beige trench coat with a dark tie']},
 {ar:'ميدان معركة غروب بنفسجي',gen:true,fit:['history','geo'],d:'دبابات ودخان وطيارات وألعاب نارية',en:'a dramatic pink-and-purple sunset battlefield with tanks, rising smoke and biplanes, fireworks bursting high above',th:'battle',dir:'cinema',det:[['طيارات قديمة','vintage biplanes in the sky'],['ألعاب نارية','fireworks high above'],['دخان وغبار','smoke and dust on the ground']],out:['بدلة كحلي وقميص أبيض','a dark navy suit over a white open-collar shirt']}
];
SUBJECTS.forEach(s=>{if(s.id!=='other')s.worlds.push(...STYLE_WORLDS.filter(w=>!w.fit||w.fit.includes(s.id)));});
OTHER_WORLDS.push(...STYLE_WORLDS);

const STYLE_ACTS={
 exam:[
  {ar:'محقق بالعدسة',d:'عدسة مكبرة على عينه وهو بيبص للكاميرا',en:'holds the main prop up to one eye like a detective inspecting the viewer, a papers-covered desk close to the camera',obj:['عدسة مكبرة','a brass magnifying glass'],dir:'cinema'},
  {ar:'قفازات الحلبة',d:'قفازات ملاكمة قدام الكاميرا',en:'faces the camera in a boxer stance with the main prop raised toward the lens, a confident half-smile',obj:['قفازات ملاكمة','a pair of red boxing gloves'],dir:'action'},
  {ar:'دارتس في الهدف',d:'لوح دارتس تحت دراعه وسهم في إيده',en:'holds the main prop under one arm and a dart in the other hand, ready to throw it at the camera',obj:['لوح دارتس','a dartboard'],dir:'action'}],
 results:[
  {ar:'سلام عسكري',d:'إيد على جبينه بسلام عسكري',en:'gives a proud military salute toward the viewer, the main prop held in the other hand',obj:['علم صغير','a small plain red-white-black flag'],dir:'cinema'},
  {ar:'وردة للكاميرا',d:'وردة حمرا ممدودة ناحية العدسة',en:'offers the main prop toward the lens with a warm smile, the hand large in the foreground',obj:['وردة حمرا','a single red rose'],dir:'lux'},
  {ar:'إبهام لفوق',d:'إبهام لفوق ناحية الكاميرا',en:'gives a big thumbs-up to the camera with the main prop in the other hand',obj:null,dir:'egypt'}],
 schedule:[
  {ar:'تليفون أحمر',d:'سماعة تليفون أحمر على ودنه',en:'holds the main prop to the ear like a phone call, leaning toward the camera with a friendly smirk',obj:['تليفون أحمر قديم','a red retro telephone handset'],dir:'retro'},
  {ar:'صباع ناحيتك',d:'بيشاور بصباعه على العدسة',en:'points a finger straight at the camera with a confident grin, the main prop on the shoulder',obj:null,dir:'action'}],
 start:[
  {ar:'إبهام ومشوار',d:'إبهام لفوق وهو بيمشي',en:'steps toward the camera giving a thumbs-up, the main prop in the other hand',obj:null,dir:'egypt'},
  {ar:'وردة البداية',d:'وردة حمرا للكاميرا في أول السنة',en:'offers the main prop toward the lens with a warm smile, the hand large in the foreground',obj:['وردة حمرا','a single red rose'],dir:'lux'}],
 holiday:[
  {ar:'مرتاح بالشاي',d:'قاعد على الرمل وكوباية شاي',en:'lounges on the ground leaning back, holding the main prop in one hand and a small silver teapot in the other, relaxed and smiling',obj:['كوباية شاي','a small glass of tea'],dir:'lux'}],
 motiv:[
  {ar:'إيدين مرفوعة',d:'إيدين مفتوحة مرفوعة بابتسامة',en:'raises both open hands in a happy "what can I do" gesture, the main prop resting nearby',obj:null,dir:'egypt'},
  {ar:'دارتس للهدف',d:'لوح دارتس وسهم برتقالي',en:'holds the main prop against the chest and a dart raised in the other hand, a big smile',obj:['لوح دارتس','a dartboard'],dir:'action'},
  {ar:'صباع ناحيتك',d:'بيشاور بصباعه على العدسة',en:'points a finger straight at the camera with a confident grin, the main prop on the shoulder',obj:null,dir:'action'}],
 course:[
  {ar:'مايك للكاميرا',d:'مايك ممدود ناحية المشاهد',en:'stretches the main prop toward the lens like asking the viewer a question, the other hand holding a rope or railing',obj:['مايك','a black handheld microphone'],dir:'egypt'},
  {ar:'صباع ناحيتك',d:'بيشاور بصباعه على العدسة',en:'points a finger straight at the camera with a confident grin, the main prop on the shoulder',obj:null,dir:'action'}],
 lesson:[
  {ar:'عدسة ودفتر',d:'عدسة مكبرة جنب وشه ودفتر',en:'holds the main prop beside the face like inspecting a clue, a notebook tucked under the other arm',obj:['عدسة مكبرة','a brass magnifying glass'],dir:'cinema'},
  {ar:'فشار والمشهد',d:'قاعد ومعاه فشار وبيتفرج',en:'sits back with the main prop on the lap, a few kernels floating, looking at the camera with amused eyes',obj:['كوب فشار','a striped popcorn bucket'],dir:'lux'}],
 intro:[
  {ar:'صباع ناحيتك',d:'بيشاور بصباعه على العدسة',en:'points a finger straight at the camera with a confident grin, the main prop on the shoulder',obj:null,dir:'action'},
  {ar:'ابتسامة وكتاب',d:'كتاب مفتوح في إيده',en:'holds the main prop open in both hands, leaning toward the camera',obj:['كتاب مفتوح','an open leather-bound book'],dir:'lux'}],
 occasion:[
  {ar:'سلام وعلم',d:'سلام عسكري وعلم بيرفرف',en:'gives a proud salute toward the viewer, the main prop waving beside',obj:['علم','a plain tricolor flag with no emblem'],dir:'cinema'}]
};
Object.entries(STYLE_ACTS).forEach(([id,arr])=>{const p=PURPOSES.find(x=>x.id===id);if(p)p.acts.push(...arr);});
/* أكشنات مربوطة بحاجة معيّنة (ملاكمة، دارتس، عدسة…) بتتركّب بس مع الأماكن الجديدة اللي بتناسبها */
const STYL_ACTS=new Set(['محقق بالعدسة','قفازات الحلبة','دارتس في الهدف','دارتس للهدف','تليفون أحمر','مرتاح بالشاي','مايك للكاميرا','عدسة ودفتر','فشار والمشهد','سلام عسكري','سلام وعلم']);
Object.values(STYLE_ACTS).flat().forEach(a=>{if(STYL_ACTS.has(a.ar))a.styl=true;});
GENERIC_ACTS.push(
 {ar:'صباع ناحيتك',d:'بيشاور بصباعه على العدسة',en:'points a finger straight at the camera with a confident grin, the main prop on the shoulder',obj:null,dir:'action'},
 {ar:'محقق بالعدسة',d:'عدسة مكبرة على عينه',en:'holds the main prop up to one eye like a detective inspecting the viewer',obj:['عدسة مكبرة','a brass magnifying glass'],dir:'cinema',styl:true});

/* أكشنات ليها مكانها الخاص: بتتركّب بس مع أماكن من نفس النوع عشان الفكرة تفضل منطقية */
const ACT_FITS={
 'قبطان المركب':['beach','battle','mountain','travel'],'لاعب النهائي':['stadium'],'شارة الكابتن':['stadium'],'مدرب في الكورنر':['stadium','battle','night'],
 'مذيع النشرة':['stage','tech','night'],'تسلّق':['mountain','desert'],'فوق الحاجز':['stadium','desert','mountain'],'الشمس بتطلع':['mountain','desert','beach','calm'],
 'المسحراتي':['retro','calm'],'مدفع الإفطار':['retro','calm','desert'],'قدام الفصل':['classroom','library','retro'],'كرسي البحر':['beach'],
 'الفرن':['retro'],'على المرجيحة':['beach','mountain','kids','calm'],'الحكم بيشاور':['stadium'],'صفارة البداية':['stadium','classroom'],'رشة المنصة':['stadium','celebration']
};
PURPOSES.forEach(p=>p.acts.forEach(a=>{if(ACT_FITS[a.ar])a.fits=ACT_FITS[a.ar];}));
