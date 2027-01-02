export const languages = [['en', 'English'], ['ru', 'Русский'], ['uk', 'Українська']];
const storageKey = 'ryadom-language';
const locales = { en: 'en-GB', ru: 'ru-RU', uk: 'uk-UA' };
let language = null;
try {
  const savedLanguage = localStorage.getItem(storageKey);
  if (languages.some(([code]) => savedLanguage === code)) language = savedLanguage;
} catch {
  // Language selection will still work for this session.
}

export function getLanguage() {
  return language || 'ru';
}

export function hasLanguage() {
  return language !== null;
}

export function getLocale() {
  return locales[getLanguage()];
}

export function setLanguage(code) {
  if (!languages.some(([option]) => option === code)) throw new Error('Unsupported language');
  language = code;
  try {
    localStorage.setItem(storageKey, code);
    return true;
  } catch {
    return false;
  }
}

const translations = {
  'Напоминания': ['Reminders', 'Нагадування'],
  'Без времени — в 09:00. Для уведомлений вне приложения после сохранения добавьте запись в Календарь iPhone.': ['Defaults to 09:00. For alerts outside the app, add the saved entry to iPhone Calendar.', 'Без часу — о 09:00. Для сповіщень поза застосунком додайте збережений запис до Календаря iPhone.'],
  'В Календарь iPhone': ['Add to iPhone Calendar', 'До Календаря iPhone'],
  'Отметки за день': ['Daily log', 'Позначки за день'],
  'Секс': ['Sex', 'Секс'],
  'С защитой': ['Protected', 'Із захистом'],
  'Без защиты': ['Unprotected', 'Без захисту'],
  'Оргазм': ['Orgasm', 'Оргазм'],
  'Сон': ['Sleep', 'Сон'],
  'Прогулка': ['Walk', 'Прогулянка'],
  'Совет для папы': ['Tip for dad', 'Порада для тата'],
  'Что бывает на этом сроке': ['What you may notice', 'Що буває на цьому терміні'],
  'Выделения': ['Vaginal discharge', 'Виділення'],
  'Когда обращаться за помощью': ['When to seek help', 'Коли звертатися по допомогу'],
  'Размер примерно как': ['About the size of', 'Розмір приблизно як'],
  'Не удалось открыть фотоальбом.': ['Could not open photo album.', 'Не вдалося відкрити фотоальбом.'],
  'Дневник беременности': ['Pregnancy journal', 'Щоденник вагітності'],
  'К содержанию': ['Skip to content', 'До вмісту'],
  'Основное меню': ['Main navigation', 'Головне меню'],
  'Настройки': ['Settings', 'Налаштування'],
  'Сегодня': ['Today', 'Сьогодні'],
  'Календарь': ['Calendar', 'Календар'],
  'Дневник': ['Journal', 'Щоденник'],
  'Инструменты': ['Tools', 'Інструменти'],
  '← Инструменты': ['← Tools', '← Інструменти'],
  'Шевеления': ['Baby movements', 'Рухи малюка'],
  'Записать движения малыша': ['Log your baby’s movements', 'Записати рухи малюка'],
  'Схватки': ['Contractions', 'Перейми'],
  'Длительность и интервалы': ['Duration and intervals', 'Тривалість та інтервали'],
  'Список дел': ['Checklist', 'Список справ'],
  'Подготовка к рождению': ['Getting ready for birth', 'Підготовка до народження'],
  'Добавить на iPhone': ['Add to iPhone', 'Додати на iPhone'],
  'Добавить «Рядом» на iPhone': ['Add Ryadom to your iPhone', 'Додати «Рядом» на iPhone'],
  'Откройте приложение в Safari по HTTPS.': ['Open the app in Safari over HTTPS.', 'Відкрийте застосунок у Safari через HTTPS.'],
  'Нажмите «Поделиться» и «На экран „Домой“».': ['Tap Share, then Add to Home Screen.', 'Натисніть «Поділитися», а потім «На початковий екран».'],
  'Включите «Открывать как веб-приложение» и нажмите «Добавить».': ['Turn on Open as Web App and tap Add.', 'Увімкніть «Відкривати як вебпрограму» й натисніть «Додати».'],
  'Откройте «Рядом» с новой иконки. Если записи уже внесены в Safari, перенесите их через резервную копию в настройках.': ['Open Ryadom from its new icon. If you already have entries in Safari, use a backup in Settings to transfer them.', 'Відкрийте «Рядом» з нової іконки. Якщо записи вже є в Safari, перенесіть їх за допомогою резервної копії в налаштуваннях.'],
  'Закрыть': ['Close', 'Закрити'],
  'Не удалось прочитать данные на устройстве.': ['Could not read the data on this device.', 'Не вдалося прочитати дані на пристрої.'],
  'Не удалось сохранить данные. Сделайте резервную копию в настройках.': ['Could not save your data. Create a backup in Settings.', 'Не вдалося зберегти дані. Створіть резервну копію в налаштуваннях.'],
  'Не удалось сохранить выбор языка.': ['Could not save your language preference.', 'Не вдалося зберегти вибір мови.'],
  'Ваше пространство ожидания': ['Your pregnancy journal', 'Ваш простір очікування'],
  'Привет, {name}!': ['Hi, {name}!', 'Привіт, {name}!'],
  'Срок до ПДР': ['Progress towards due date', 'Термін до дати пологів'],
  'До ПДР · {days} дн.': ['Until due date · {days} d', 'До ПДП · {days} дн.'],
  'ПДР сегодня': ['Due date today', 'ПДП сьогодні'],
  'После ПДР · {days} дн.': ['Past due date · {days} d', 'Після ПДП · {days} дн.'],
  'По неделям': ['Week by week', 'За тижнями'],
  'Размер малыша и советы': ['Baby size and tips', 'Розмір малюка й поради'],
  'Развитие малыша': ['Baby’s development', 'Розвиток малюка'],
  'Что развивается': ['What’s developing', 'Що розвивається'],
  'Что уже умеет малыш': ['What your baby can do', 'Що вже вміє малюк'],
  'Что уже происходит': ['What’s happening now', 'Що вже відбувається'],
  'Развитие по неделям': ['Explore each week', 'Розвиток за тижнями'],
  'Подготовка к встрече': ['Getting ready', 'Підготовка до зустрічі'],
  'Все инструменты': ['All tools', 'Усі інструменти'],
  'Неделя {week}': ['Week {week}', 'Тиждень {week}'],
  'Смотреть рост': ['Watch growth', 'Як росте малюк'],
  'Пауза': ['Pause', 'Пауза'],
  'Я не знаю': ['I don’t know', 'Я не знаю'],
  'Другое': ['Other', 'Інше'],
  'Свой ответ': ['Your answer', 'Ваша відповідь'],
  'Данные сохранены.': ['Details saved.', 'Дані збережено.'],
  'Длина': ['Length', 'Довжина'],
  'Вес': ['Weight', 'Вага'],
  'Самочувствие': ['Wellbeing', 'Самопочуття'],
  'Совет': ['Tip', 'Порада'],
  'Что происходит с мамой': ['How you may feel', 'Що відбувається з мамою'],
  'Иллюстрация развития на сроке {week} нед.': ['Development illustration at {week} weeks', 'Ілюстрація розвитку на терміні {week} тиж.'],
  'Иллюстрация без масштаба': ['Illustration, not to scale', 'Ілюстрація без масштабу'],
  'Рассмотреть ближе': ['View larger', 'Роздивитися ближче'],
  'Увеличить': ['Zoom in', 'Збільшити'],
  'Уменьшить': ['Zoom out', 'Зменшити'],
  'Пока нет данных': ['Not available yet', 'Поки немає даних'],
  'Срок отсчитывают от первого дня последних месячных. Первые две недели обычно приходятся на время до зачатия.': ['Pregnancy is dated from the first day of your last period. The first two weeks usually come before conception.', 'Термін відраховують від першого дня останньої менструації. Перші два тижні зазвичай передують зачаттю.'],
  'Неделя {week} · ориентировочно': ['Week {week} · estimated', 'Тиждень {week} · орієнтовно'],
  'Подготовка и заметки': ['Planning and notes', 'Підготовка й нотатки'],
  'Совет на этот срок': ['A tip for this stage', 'Порада для цього терміну'],
  'Размер · NHS ↗': ['Size · NHS ↗', 'Розмір · NHS ↗'],
  'Совет · NHS ↗': ['Tip · NHS ↗', 'Порада · NHS ↗'],
  'История веса': ['Weight history', 'Історія ваги'],
  'График по записям дневника': ['Chart from journal entries', 'Графік за записами щоденника'],
  'Фотоальбом': ['Photo journal', 'Фотоальбом'],
  'Фотографии по датам': ['Photos by date', 'Фотографії за датами'],
  'Сумка в роддом': ['Hospital bag', 'Сумка до пологового'],
  'Списки вещей по разделам': ['Packing lists by category', 'Списки речей за розділами'],
  'План родов': ['Birth plan', 'План пологів'],
  'Пожелания и контакты': ['Preferences and contacts', 'Побажання й контакти'],
  'Маленькие шаги к большой встрече': ['Little steps towards a big day', 'Маленькі кроки до великої зустрічі'],
  'Укажите предполагаемую дату родов или дату последних месячных, чтобы видеть свой срок.': ['Enter your due date or last period to see how far along you are.', 'Вкажіть передбачувану дату пологів або дату останньої менструації, щоб бачити свій термін.'],
  'Указать срок': ['Set my due date', 'Вказати термін'],
  'Календарь, заметки и подготовка к рождению.': ['Your calendar, notes and plans for birth.', 'Календар, нотатки й підготовка до народження.'],
  '{number}-й триместр · ПДР {date}': ['Trimester {number} · Due {date}', '{number}-й триместр · ПДП {date}'],
  'нед.': ['wk', 'тиж.'],
  'дн.': ['d', 'дн.'],
  'Быстрые действия': ['Quick actions', 'Швидкі дії'],
  'Запись в дневник': ['Journal entry', 'Запис у щоденник'],
  'Самочувствие и заметки': ['Wellbeing and notes', 'Самопочуття й нотатки'],
  'Ближайшая запись': ['Next appointment', 'Найближча подія'],
  'В календарь': ['Open calendar', 'До календаря'],
  'Записей пока нет': ['No upcoming events', 'Записів поки немає'],
  'Добавьте приём, обследование или другое событие.': ['Add an appointment, a checkup or another event.', 'Додайте прийом, обстеження чи іншу подію.'],
  ', есть событие': [', has an event', ', є подія'],
  'Изменить': ['Edit', 'Змінити'],
  'Приёмы, обследования и личные планы.': ['Appointments, checkups and personal plans.', 'Прийоми, обстеження й особисті плани.'],
  'Предыдущий месяц': ['Previous month', 'Попередній місяць'],
  'Следующий месяц': ['Next month', 'Наступний місяць'],
  'К сегодняшнему дню': ['Go to today', 'До сьогоднішнього дня'],
  'Предполагаемая дата родов': ['Estimated due date', 'Передбачувана дата пологів'],
  'На этот день записей нет.': ['No events that day.', 'На цей день записів немає.'],
  'Изменить запись': ['Edit event', 'Змінити запис'],
  'Добавить событие': ['Add an event', 'Додати подію'],
  'Название': ['Title', 'Назва'],
  'Например, приём у врача': ['For example, midwife appointment', 'Наприклад, прийом у лікаря'],
  'Время': ['Time', 'Час'],
  'Заметка': ['Note', 'Нотатка'],
  'Сохранить': ['Save', 'Зберегти'],
  'Отмена': ['Cancel', 'Скасувати'],
  'Удалить': ['Delete', 'Видалити'],
  'Идеи для заметок и вопросы для подготовки.': ['Journal prompts and things to prepare.', 'Ідеї для нотаток і питання для підготовки.'],
  'Предыдущая неделя': ['Previous week', 'Попередній тиждень'],
  'Следующая неделя': ['Next week', 'Наступний тиждень'],
  'Выбрать неделю': ['Choose a week', 'Обрати тиждень'],
  'полн. нед.': ['full wk', 'повн. тиж.'],
  ' · сейчас': [' · current', ' · зараз'],
  'Открыть дневник': ['Open journal', 'Відкрити щоденник'],
  'Развитие беременности по неделям · NHS ↗': ['Week-by-week pregnancy guide · NHS ↗', 'Перебіг вагітності за тижнями · NHS ↗'],
  'Срок беременности и ваши данные.': ['Your pregnancy dates and data.', 'Термін вагітності й ваші дані.'],
  'Моя беременность': ['My pregnancy', 'Моя вагітність'],
  'Как к вам обращаться': ['What should we call you?', 'Як до вас звертатися'],
  'Имя, по желанию': ['Name, optional', 'Ім’я, за бажанням'],
  'Способ расчёта': ['Calculation method', 'Спосіб розрахунку'],
  'ПДР определил врач': ['Due date from my care team', 'ПДП визначив лікар'],
  'По последним месячным': ['From my last period', 'За останньою менструацією'],
  'Первый день последних месячных': ['First day of my last period', 'Перший день останньої менструації'],
  'Длина цикла в днях': ['Cycle length in days', 'Тривалість циклу в днях'],
  'Если врач уже определил ПДР, укажите её.': ['If your care team gave you a due date, use that date.', 'Якщо лікар уже визначив ПДП, вкажіть її.'],
  'Как рассчитывается ПДР ↗': ['How due dates are calculated ↗', 'Як розраховують ПДП ↗'],
  'Сохранить срок': ['Save my due date', 'Зберегти термін'],
  'Данные на устройстве': ['Data on this device', 'Дані на пристрої'],
  'Записи хранятся в этом приложении. Сохраните копию для переноса или восстановления.': ['Your entries are stored in this app. Save a backup to transfer or restore them.', 'Записи зберігаються в цьому застосунку. Збережіть копію, щоб перенести або відновити їх.'],
  'Скачать копию': ['Download backup', 'Завантажити копію'],
  'Загрузить копию': ['Import backup', 'Імпортувати копію'],
  'Удалить все данные': ['Delete all data', 'Видалити всі дані'],
  'Язык приложения': ['App language', 'Мова застосунку'],
  'Пройти знакомство заново': ['Replay the welcome slides', 'Переглянути знайомство ще раз'],
  'Введите название события.': ['Enter an event title.', 'Введіть назву події.'],
  'Событие сохранено.': ['Event saved.', 'Подію збережено.'],
  'Удалить событие?': ['Delete this event?', 'Видалити подію?'],
  'Событие удалено.': ['Event deleted.', 'Подію видалено.'],
  'Введите дату.': ['Enter a date.', 'Введіть дату.'],
  'Укажите длину цикла от 20 до 45 дней.': ['Enter a cycle length from 20 to 45 days.', 'Вкажіть тривалість циклу від 20 до 45 днів.'],
  'Проверьте указанную дату.': ['Check the date you entered.', 'Перевірте вказану дату.'],
  'Срок сохранён.': ['Due date saved.', 'Термін збережено.'],
  'Заменить текущие данные записями из резервной копии?': ['Replace current data with the entries from this backup?', 'Замінити поточні дані записами з резервної копії?'],
  'Копия восстановлена.': ['Backup restored.', 'Копію відновлено.'],
  'Не удалось загрузить копию. Выберите JSON-файл, экспортированный из «Рядом».': ['Could not import the backup. Choose a JSON file exported from Ryadom.', 'Не вдалося імпортувати копію. Виберіть JSON-файл, експортований з «Рядом».'],
  'Удалить все записи и настройки с этого устройства?': ['Delete all entries and pregnancy settings from this device?', 'Видалити всі записи й налаштування вагітності з цього пристрою?'],
  'Данные удалены.': ['Data deleted.', 'Дані видалено.'],
  'Офлайн-режим пока недоступен.': ['Offline mode is unavailable for now.', 'Офлайн-режим поки недоступний.'],
};

export function t(source, variables = {}) {
  const index = getLanguage() === 'en' ? 0 : getLanguage() === 'uk' ? 1 : -1;
  const translated = translations[source]?.[index] ?? source;
  return translated.replace(/\{(\w+)\}/g, (match, key) => variables[key] ?? match);
}

export function appName() {
  return getLanguage() === 'en' ? 'Ryadom' : 'Рядом';
}
