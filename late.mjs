const mayo = 'https://www.mayoclinic.org/healthy-lifestyle/pregnancy-week-by-week/in-depth/fetal-development/art-20045997?pg=2';
const cleveland = 'https://my.clevelandclinic.org/health/diseases/7247-fetal-development-stages-of-growth';
const nhs = (week) => `https://www.nhs.uk/best-start-in-life/pregnancy/week-by-week-guide-to-pregnancy/3rd-trimester/week-${week}/`;
const healthdirect = (week) => `https://www.pregnancybirthbaby.org.au/pregnancy/pregnancy-stages/pregnancy-at-week-${week}`;

export const late = {
  29: {
    ru: ['Мозг быстро развивается, а под кожей накапливается жир.', 'Толчки малыша могут ощущаться как короткие тычки.'],
    en: ['The brain is growing quickly and fat is building up beneath the skin.', 'Your baby’s kicks may feel more like little nudges now.'],
    uk: ['Мозок швидко розвивається, а під шкірою накопичується жир.', 'Поштовхи малюка можуть відчуватися як короткі стусани.'],
    source: cleveland,
  },
  30: {
    ru: ['Костный мозг вырабатывает эритроциты.', 'Малыш уже может широко открывать глаза.'],
    en: ['Bone marrow is producing red blood cells.', 'Your baby can now open their eyes wide.'],
    uk: ['Кістковий мозок виробляє еритроцити.', 'Малюк уже може широко розплющувати очі.'],
    source: mayo,
  },
  31: {
    ru: ['Под кожей становится больше жира, поэтому она выглядит менее морщинистой.', 'Малыш может поднести пальцы ко рту и сосать их.'],
    en: ['As fat builds up, your baby’s skin looks less wrinkled.', 'Your baby may bring their fingers to their mouth and suck on them.'],
    uk: ['Під шкірою стає більше жиру, тому вона виглядає менш зморшкуватою.', 'Малюк може піднести пальці до рота й смоктати їх.'],
    source: nhs(31),
  },
  32: {
    ru: ['Вес малыша теперь обычно растёт быстрее, чем длина тела.', 'Многие малыши к этому сроку уже повернулись головкой вниз.'],
    en: ['From around this week, your baby typically gains weight faster than they grow in length.', 'Many babies have already turned head-down by now.'],
    uk: ['Від цього терміну вага малюка зазвичай зростає швидше, ніж довжина тіла.', 'Багато малюків до цього часу вже повернулися голівкою донизу.'],
    source: healthdirect(32),
  },
  33: {
    ru: ['Кости крепнут, а череп остаётся гибким.', 'Зрачки малыша могут менять размер в ответ на свет.'],
    en: ['The bones are getting firmer while the skull stays flexible.', 'Your baby’s pupils can adjust to changes in light.'],
    uk: ['Кістки міцнішають, а череп залишається гнучким.', 'Зіниці малюка можуть змінювати розмір у відповідь на світло.'],
    source: mayo,
  },
  34: {
    ru: ['Иммунная система продолжает развиваться, а между костями черепа пока остаются мягкие участки — роднички.', 'Подвижность костей черепа помогает головке менять форму при прохождении по родовым путям.'],
    en: ['The immune system is developing, and soft spots called fontanelles remain between the skull bones.', 'Those bones can shift slightly as the head moves through the birth canal.'],
    uk: ['Імунна система продовжує розвиватися, а між кістками черепа ще є м’які ділянки — тім’ячка.', 'Рухливість кісток черепа допомагає голівці змінювати форму під час проходження родовими шляхами.'],
    source: healthdirect(34),
  },
  35: {
    ru: ['Почки малыша уже достаточно зрелые, чтобы вырабатывать мочу.', 'Малыш глотает околоплодную жидкость, и часть жидкости возвращается с мочой.'],
    en: ['Your baby’s kidneys are mature enough to produce urine.', 'Your baby continues to swallow amniotic fluid and returns some of it as urine.'],
    uk: ['Нирки малюка вже достатньо зрілі, щоб утворювати сечу.', 'Малюк ковтає навколоплідну рідину, і частина рідини повертається із сечею.'],
    source: healthdirect(35),
  },
  36: {
    ru: ['Лёгкие уже близки к зрелости.', 'Малыш уже способен сосать и переваривать грудное молоко после рождения.'],
    en: ['Your baby’s lungs are approaching maturity.', 'By now, your baby can suck and digest breast milk after birth.'],
    uk: ['Легені малюка вже наближаються до зрілості.', 'Малюк уже може смоктати й перетравлювати грудне молоко після народження.'],
    source: nhs(36),
  },
  37: {
    ru: ['Головка малыша может опускаться ниже в таз в преддверии родов.', 'Хватательные движения кисти уже могут быть довольно сильными.'],
    en: ['Your baby’s head may settle lower into the pelvis as birth approaches.', 'Your baby can now grip quite firmly.'],
    uk: ['Напередодні пологів голівка малюка може опускатися нижче в таз.', 'Малюк уже може досить міцно стискати кисть.'],
    source: mayo,
  },
  38: {
    ru: ['Большая часть мягкого пушка на коже уже исчезла.', 'Малыш глотает околоплодную жидкость, а в его кишечнике накапливается меконий — первый стул.'],
    en: ['Most of the soft down that covered the skin has disappeared.', 'As your baby swallows amniotic fluid, meconium, the first stool, collects in the bowel.'],
    uk: ['Більша частина м’якого пушку на шкірі вже зникла.', 'Малюк ковтає навколоплідну рідину, а в його кишківнику накопичується меконій — перші випорожнення.'],
    source: nhs(38),
  },
  39: {
    ru: ['Наружный слой кожи становится плотнее и менее прозрачным.', 'Созревшая кожа помогает удерживать тепло после рождения.'],
    en: ['The outer layer of skin is becoming thicker and less translucent.', 'More mature skin helps your baby retain heat after birth.'],
    uk: ['Зовнішній шар шкіри стає щільнішим і менш прозорим.', 'Зріліша шкіра допомагає малюкові зберігати тепло після народження.'],
    source: nhs(39),
  },
  40: {
    ru: ['Кости черепа всё ещё немного подвижны, что помогает головке пройти по родовым путям.', 'Малыш продолжает двигаться в своём привычном ритме вплоть до родов.'],
    en: ['The skull bones remain flexible enough to help the head pass through the birth canal.', 'Your baby should keep moving in their usual pattern right up to labour.'],
    uk: ['Кістки черепа все ще дещо рухливі, що допомагає голівці пройти родовими шляхами.', 'Малюк продовжує рухатися у своєму звичному ритмі аж до пологів.'],
    source: healthdirect(40),
  },
  41: {
    ru: ['Рост замедляется. На коже малыша может оставаться всё меньше защитной первородной смазки.', 'Малыш продолжает шевелиться. Его движения ощущаются и во время родов.'],
    en: ['Growth slows and less of the protective coating called vernix may remain on the skin.', 'Your baby keeps moving. You should still feel movements during labour.'],
    uk: ['Ріст сповільнюється. На шкірі малюка може залишатися дедалі менше захисної первородної змазки.', 'Малюк продовжує ворушитися. Його рухи відчуваються і під час пологів.'],
    source: nhs(41),
    movementSource: 'https://www.nhs.uk/pregnancy/keeping-well/your-babys-movements/',
  },
  42: {
    ru: ['При рождении на этом сроке у малыша могут быть более длинные ногти и шелушащаяся кожа.', 'До рождения на УЗИ можно увидеть движения тела и дыхательные движения малыша.'],
    en: ['A baby born at this stage may have longer nails and skin that peels.', 'Before birth, an ultrasound can show body movements and breathing-like movements.'],
    uk: ['При народженні на цьому терміні в малюка можуть бути довші нігті та шкіра, що лущиться.', 'До народження на УЗД можна побачити рухи тіла й дихальні рухи малюка.'],
    source: 'https://www.msdmanuals.com/professional/gynecology-and-obstetrics/approach-to-the-pregnant-woman-and-prenatal-care/late-term-and-postterm-pregnancy',
  },
};
