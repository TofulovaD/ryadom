import { guideSource } from './weeks.mjs';

function nhsWeek(week) {
  const trimester = week < 13 ? '1st' : '2nd';
  return `${guideSource}${trimester}-trimester/week-${week}/`;
}

export const early = {
  3: {
    ru: ['После оплодотворения образуется одна клетка — зигота.', 'Зигота движется к матке по маточной трубе и начинает делиться.'],
    en: ['Fertilisation forms a single cell called a zygote.', 'The zygote starts dividing as it travels towards the uterus.'],
    uk: ['Після запліднення утворюється одна клітина — зигота.', 'Зигота рухається матковою трубою до матки й починає ділитися.'],
    source: 'https://www.mayoclinic.org/healthy-lifestyle/pregnancy-week-by-week/in-depth/prenatal-care/art-20045302',
  },
  4: {
    ru: ['Эмбрион быстро растёт, и вокруг него формируется околоплодный мешок.', 'Пока питательные вещества поступают из желточного мешка.'],
    en: ['The embryo grows quickly as the amniotic sac forms around it.', 'For now, the yolk sac provides nutrients to the embryo.'],
    uk: ['Ембріон швидко росте, а навколо нього формується амніотичний мішок.', 'Поживні речовини поки що надходять із жовткового мішка.'],
    source: nhsWeek(4),
  },
  5: {
    ru: ['Начинают формироваться головной и спинной мозг.', 'У эмбриона появляются первые собственные кровеносные сосуды.'],
    en: ['The brain and spinal cord are taking shape.', 'The embryo starts developing its own blood vessels.'],
    uk: ['Починають формуватися головний і спинний мозок.', 'В ембріона з’являються перші власні кровоносні судини.'],
    source: nhsWeek(5),
  },
  6: {
    ru: ['Становятся заметны зачатки рук и ног.', 'Иногда сердечную активность уже можно увидеть на УЗИ.'],
    en: ['Small buds that will become arms and legs are visible.', 'Cardiac activity can sometimes be seen on an ultrasound scan.'],
    uk: ['Стають помітними зачатки рук і ніг.', 'Іноді серцеву активність уже можна побачити на УЗД.'],
    source: nhsWeek(6),
  },
  7: {
    ru: ['Быстро развивается головной мозг, начинают формироваться веки.', 'В зачатках рук и ног образуется хрящ, из которого позже разовьются кости.'],
    en: ['The brain is growing quickly and the eyelids are taking shape.', 'Cartilage develops in the limb buds and will later give rise to bone.'],
    uk: ['Головний мозок швидко росте, починають формуватися повіки.', 'У зачатках рук і ніг утворюється хрящ, з якого згодом розвинуться кістки.'],
    source: nhsWeek(7),
  },
  8: {
    ru: ['Руки и ноги становятся длиннее, причём руки пока опережают ноги в росте.', 'Положение головы постепенно меняется по мере того, как она немного распрямляется.'],
    en: ['The arms and legs are lengthening, with the arms growing faster for now.', 'The head is gradually straightening from its earlier curled position.'],
    uk: ['Руки й ноги подовжуються, причому руки поки ростуть швидше.', 'Голова поступово випрямляється з попереднього зігнутого положення.'],
    source: nhsWeek(8),
  },
  9: {
    ru: ['На лице уже различимы веки и рот, на кистях и стопах намечаются пальцы.', 'Внутренние органы продолжают развиваться, начинают формироваться кости.'],
    en: ['The eyelids and mouth are more distinct, and grooves mark where the fingers and toes will form.', 'The internal organs keep developing and bones are beginning to form.'],
    uk: ['На обличчі вже можна розрізнити повіки й рот, а на кистях і стопах намічаються пальці.', 'Внутрішні органи далі розвиваються, починають формуватися кістки.'],
    source: nhsWeek(9),
  },
  10: {
    ru: ['Формируются ушные раковины и зачатки молочных зубов.', 'На УЗИ иногда заметны короткие отрывистые движения.'],
    en: ['The outer ears and the buds of the first teeth are taking shape.', 'Short, jerky movements may be visible on a scan.'],
    uk: ['Формуються вушні раковини й зачатки молочних зубів.', 'На УЗД іноді видно короткі різкі рухи.'],
    source: nhsWeek(10),
  },
  11: {
    ru: ['Пальцы рук и ног отделяются друг от друга, появляются крошечные ногти.', 'Малыш уже двигает ногами, хотя эти движения обычно ещё не ощущаются.'],
    en: ['The fingers and toes are separating, and tiny nails are forming.', 'The baby is already moving their legs, though these movements usually cannot be felt yet.'],
    uk: ['Пальці рук і ніг відокремлюються один від одного, з’являються крихітні нігті.', 'Малюк уже рухає ногами, хоча ці рухи зазвичай ще не відчуваються.'],
    source: nhsWeek(11),
  },
  12: {
    ru: ['Мышцы и внутренние органы растут, скелет постепенно становится плотнее.', 'На УЗИ можно увидеть сердцебиение.'],
    en: ['Muscles and internal organs are growing as the skeleton gradually becomes firmer.', 'An ultrasound scan can pick up the heartbeat.'],
    uk: ['М’язи й внутрішні органи ростуть, а скелет поступово стає міцнішим.', 'На УЗД можна побачити серцебиття.'],
    source: nhsWeek(12),
  },
  13: {
    ru: ['Продолжают формироваться наружные половые органы.', 'Движения постепенно становятся менее резкими. Некоторые малыши уже сосут большой палец.'],
    en: ['The external genitals are still taking shape.', 'Movements are becoming less jerky. Some babies already suck their thumb.'],
    uk: ['Зовнішні статеві органи далі формуються.', 'Рухи поступово стають менш різкими. Деякі малюки вже смокчуть великий палець.'],
    source: nhsWeek(13),
  },
  14: {
    ru: ['Голова становится более округлой, меняются пропорции тела.', 'Малыш глотает немного околоплодной жидкости, а почки уже вырабатывают мочу.'],
    en: ['The head is rounding out and the body proportions are changing.', 'The baby swallows small amounts of amniotic fluid and the kidneys are already making urine.'],
    uk: ['Голова стає округлішою, змінюються пропорції тіла.', 'Малюк ковтає трохи навколоплідної рідини, а нирки вже виробляють сечу.'],
    source: nhsWeek(14),
  },
  15: {
    ru: ['Формируются брови и ресницы, на теле появляется мягкий пушок — лануго.', 'Глаза начинают реагировать на свет.'],
    en: ['Eyebrows and eyelashes are forming, and fine hair called lanugo grows on the body.', 'The eyes are becoming sensitive to light.'],
    uk: ['Формуються брови й вії, а на тілі з’являється м’який пушок — лануго.', 'Очі стають чутливими до світла.'],
    source: nhsWeek(15),
  },
};
