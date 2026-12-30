import { guideSource } from './weeks.mjs';

const comparisons = {
  4: [2, '', '🌱', 'Poppy seed', 'Маковое зёрнышко', 'Макова зернина'],
  5: [2, '', '🌱', 'Sesame seed', 'Кунжутное семечко', 'Кунжутна зернина'],
  6: [6, '', '🫛', 'Pea', 'Горошина', 'Горошина'],
  7: [10, 'bottom', '🍇', 'Grape', 'Виноградина', 'Виноградина'],
  8: [16, '', '🔴', 'Raspberry', 'Ягода малины', 'Ягода малини'],
  9: [22, 'bottom', '🍓', 'Strawberry', 'Клубника', 'Полуниця'],
  10: [30, 'bottom', '🍑', 'Small apricot', 'Небольшой абрикос', 'Невеликий абрикос'],
  11: [41, 'bottom', '🌿', 'Fig', 'Инжир', 'Інжир'],
  12: [54, 'bottom', '🟣', 'Plum', 'Слива', 'Слива'],
  13: [74, '', '🍑', 'Peach', 'Персик', 'Персик'],
  14: [85, 'bottom', '🥝', 'Kiwi', 'Киви', 'Ківі'],
  15: [101, 'bottom', '🍎', 'Apple', 'Яблоко', 'Яблуко'],
  16: [116, 'bottom', '🥑', 'Avocado', 'Авокадо', 'Авокадо'],
  17: [120, 'bottom', '🔴', 'Pomegranate', 'Гранат', 'Гранат'],
  18: [142, 'bottom', '🫑', 'Bell pepper', 'Сладкий перец', 'Солодкий перець'],
  19: [153, 'bottom', '🍅', 'Large tomato', 'Крупный помидор', 'Великий помідор'],
  20: [256, 'heel', '🍌', 'Banana', 'Банан', 'Банан'],
  21: [267, 'toe', '🥕', 'Carrot', 'Морковь', 'Морква'],
  22: [278, 'toe', '🍠', 'Sweet potato', 'Батат', 'Батат'],
  23: [289, 'heel', '🥭', 'Large mango', 'Крупное манго', 'Велике манго'],
  24: [300, 'heel', '🌽', 'Ear of corn', 'Початок кукурузы', 'Качан кукурудзи'],
  25: [346, 'heel', '🥒', 'Courgette', 'Кабачок', 'Кабачок'],
  26: [356, 'heel', '🥒', 'Cucumber', 'Огурец', 'Огірок'],
  27: [366, 'heel', '🌱', 'Head of cauliflower', 'Кочан цветной капусты', 'Головка цвітної капусти'],
  28: [376, 'heel', '🍆', 'Aubergine', 'Баклажан', 'Баклажан'],
  29: [386, 'heel', '🎃', 'Butternut squash', 'Мускатная тыква', 'Мускатний гарбуз'],
  30: [399, 'heel', '🥬', 'Cabbage', 'Кочан капусты', 'Головка капусти'],
  31: [411, 'heel', '🥥', 'Coconut', 'Кокос', 'Кокос'],
  32: [424, 'heel', '🌿', 'Bunch of celery', 'Пучок сельдерея', 'Пучок селери'],
  33: [437, 'heel', '🍍', 'Pineapple', 'Ананас', 'Ананас'],
  34: [450, 'heel', '🍈', 'Cantaloupe melon', 'Дыня канталупа', 'Диня канталупа'],
  35: [462, 'heel', '🍈', 'Honeydew melon', 'Медовая дыня', 'Медова диня'],
  36: [474, 'heel', '🥬', 'Romaine lettuce', 'Салат ромэн', 'Салат ромен'],
  37: [486, 'heel', '🌿', 'Leek', 'Лук-порей', 'Цибуля-порей'],
  38: [498, 'heel', '🌿', 'Stalk of rhubarb', 'Стебель ревеня', 'Стебло ревеню'],
  39: [507, 'heel', '🍉', 'Small watermelon', 'Небольшой арбуз', 'Невеликий кавун'],
  40: [512, 'heel', '🎃', 'Pumpkin', 'Тыква', 'Гарбуз'],
};

const locales = {
  en: {
    comparisonIndex: 0,
    locale: 'en-GB',
    about: 'About',
    mm: 'mm',
    cm: 'cm',
    bottom: 'from head to bottom',
    heel: 'from head to heel',
    toe: 'from head to toe',
  },
  ru: {
    comparisonIndex: 1,
    locale: 'ru-RU',
    about: 'Около',
    mm: 'мм',
    cm: 'см',
    bottom: 'от макушки до копчика',
    heel: 'от макушки до пяток',
    toe: 'от макушки до пальцев ног',
  },
  uk: {
    comparisonIndex: 2,
    locale: 'uk-UA',
    about: 'Близько',
    mm: 'мм',
    cm: 'см',
    bottom: 'від маківки до куприка',
    heel: 'від маківки до п’ят',
    toe: 'від маківки до пальців ніг',
  },
};

const tips = {
  4: [
    'Write down when and where to arrange your first antenatal appointment.',
    'Запишите, когда и куда обратиться для записи на первый приём по беременности.',
    'Запишіть, коли й куди звернутися, щоб записатися на перший прийом щодо вагітності.',
  ],
  8: [
    'At your first appointment, ask how the dating scan is arranged and what to bring.',
    'На первом приёме уточните, как записаться на УЗИ для уточнения срока и что нужно взять с собой.',
    'На першому прийомі уточніть, як записатися на УЗД для уточнення терміну та що взяти із собою.',
  ],
  12: [
    'Start a list of questions about where you might want to give birth.',
    'Начните список вопросов о роддомах, которые рассматриваете.',
    'Почніть список запитань про пологові, які розглядаєте.',
  ],
  16: [
    'Ask your care team about antenatal classes and check which dates fit your schedule.',
    'Уточните у врача, какие есть занятия по подготовке к родам и какие даты вам подходят.',
    'Запитайте лікаря про заняття з підготовки до пологів і перевірте, які дати вам підходять.',
  ],
  20: [
    'Ask your care team what they mean by your baby’s usual movement pattern.',
    'Уточните у врача, что значит «привычный ритм шевелений» малыша.',
    'Уточніть у лікаря, що означає «звичний ритм рухів» малюка.',
  ],
  24: [
    'Write down your birth preferences and bring them to an appointment to discuss.',
    'Запишите пожелания к родам и возьмите список на приём, чтобы обсудить его с врачом.',
    'Запишіть побажання щодо пологів і візьміть список на прийом, щоб обговорити його з лікарем.',
  ],
  28: [
    'Decide where the baby will sleep and make a list of the items you still need.',
    'Решите, где малыш будет спать, и запишите, что ещё нужно подготовить.',
    'Вирішіть, де спатиме малюк, і запишіть, що ще потрібно підготувати.',
  ],
  32: [
    'If you are choosing a pushchair, write down the features that suit your home and usual routes.',
    'Если выбираете коляску, запишите, какие характеристики важны для вашего дома и привычных маршрутов.',
    'Якщо вибираєте візочок, запишіть, які характеристики важливі для вашого дому та звичних маршрутів.',
  ],
  36: [
    'Check your hospital bag and keep important contact numbers where you can reach them quickly.',
    'Проверьте сумку в роддом и сохраните важные номера там, где их легко найти.',
    'Перевірте сумку до пологового й збережіть важливі номери там, де їх легко знайти.',
  ],
  40: [
    'Keep the maternity unit’s number handy and note your next appointment if one is arranged.',
    'Держите номер роддома под рукой и запишите дату следующего приёма, если он назначен.',
    'Тримайте номер пологового під рукою й запишіть дату наступного прийому, якщо його призначили.',
  ],
};

function getWeekSource(week) {
  const trimester = week < 13 ? '1st' : week < 28 ? '2nd' : '3rd';
  return `${guideSource}${trimester}-trimester/week-${week}/`;
}

export function getMilestone(selectedWeek, language) {
  if (!Number.isFinite(selectedWeek) || selectedWeek < 4) return null;

  const week = Math.min(40, Math.floor(selectedWeek));
  const tipWeek = week - week % 4;
  const words = locales[language];
  const [millimetres, measure, emoji, ...names] = comparisons[week];
  const comparison = names[words.comparisonIndex];
  const shortLength = millimetres < 20;
  const size = shortLength ? millimetres : millimetres / 10;
  const unit = shortLength ? words.mm : words.cm;
  const measurement = measure ? ` · ${words[measure]}` : '';
  const length = `${words.about} ${size.toLocaleString(words.locale)} ${unit}${measurement}`;
  const tip = tips[tipWeek][words.comparisonIndex];
  const source = getWeekSource(week);
  const tipSource = getWeekSource(tipWeek);
  return { week, source, emoji, comparison, length, tip, tipSource };
}
