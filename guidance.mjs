// Partner guidance: https://www.nhs.uk/best-start-in-life/pregnancy/advice-for-partners/
// Common symptoms: https://www.nhsinform.scot/ready-steady-baby/pregnancy/health-problems-in-pregnancy/common-problems-in-pregnancy
// Warning signs: https://www.cdc.gov/hearher/maternal-warning-signs/index.html
// Bleeding: https://www.nhs.uk/pregnancy/common-symptoms/vaginal-bleeding/
// Movements: https://www.nhs.uk/pregnancy/keeping-well/your-babys-movements/
// Discharge: https://www.nhs.uk/pregnancy/common-symptoms/vaginal-discharge/
// Labour signs: https://www.nhs.uk/pregnancy/labour-and-birth/signs-that-labour-has-begun/

const guidance = {
  en: {
    dad: [
      'Ask what would make this week easier. Offer to take over a task such as shopping, cooking or cleaning.',
      'If your partner wants company at a visit, offer to go along. Make a note of her questions and give her time to speak for herself.',
      'Offer to take on a regular household task. Discuss what she wants on the birth plan and how you can help.',
      'Pack your own hospital essentials. Check the route and transport together, and save the maternity unit’s number.',
      'Keep the transport plan and care team’s number handy. Handle messages and visitors in the way your partner prefers.',
    ],
    typical: [
      'In the first weeks on the pregnancy calendar, you may feel as you usually do. Symptoms alone cannot confirm a pregnancy.',
      'Mild nausea, fatigue, tender breasts and bloating are common. Some people have few symptoms.',
      'As the uterus grows, mild back discomfort, constipation or heartburn can occur. First movements often feel like a flutter and usually become noticeable between 16 and 24 weeks.',
      'Back discomfort, heartburn, interrupted sleep and occasional mild, irregular tightenings can occur. Once you know the baby’s usual movement pattern, expect it to continue right up to labour.',
      'Pelvic pressure and occasional mild, irregular tightenings are common near birth. Labour contractions tend to get stronger and closer together.',
    ],
    urgent: 'Get medical help right away for vaginal bleeding, suspected leaking waters, severe or persistent abdominal pain, a severe or persistent headache, changes in vision, sudden swelling of the face or hands, a fever of 38°C or higher, or vomiting that prevents you from keeping fluids down.',
    emergency: 'Call local emergency services for heavy bleeding, fainting, chest pain, or serious difficulty breathing.',
    movements: 'If movements decrease, stop or change from the usual pattern, call your maternity unit immediately. If you have not felt any movements by 24 weeks, tell your care team.',
    preterm: 'If you think labour may have started before 37 weeks, call your maternity unit immediately.',
    term: 'If you think labour has started, call your maternity unit for advice.',
    discharge: 'During pregnancy, thin clear or milky white discharge without an unpleasant smell is common. Contact your midwife or doctor if it turns yellow or green, smells unusual, or comes with itching, soreness or painful urination. If you notice blood, a sudden gush or a persistent watery trickle that might be your waters, call your maternity unit or clinician immediately.',
    show: 'Near birth, a small amount of sticky pink mucus can be the mucus plug. If you see bleeding or are unsure what it is, call your maternity unit immediately.',
  },
  ru: {
    dad: [
      'Спроси, что облегчит эту неделю. Предложи взять на себя конкретное дело, например покупки, готовку или уборку.',
      'Предложи пойти на приём вместе, если партнёрша этого хочет. Помоги записать её вопросы и дай ей самой рассказать о своём самочувствии.',
      'Возьми на себя одно регулярное домашнее дело. Обсуди с партнёршей её пожелания к родам и то, как ты можешь помочь.',
      'Собери свои вещи для роддома. Вместе проверьте маршрут и транспорт, сохрани номер роддома.',
      'Держи под рукой контакты роддома и план поездки. Отвечай на сообщения и договаривайся о визитах так, как удобно партнёрше.',
    ],
    typical: [
      'В первые недели по календарю беременности самочувствие может быть привычным. По одним ощущениям подтвердить беременность нельзя.',
      'Лёгкая тошнота, усталость, чувствительность груди и вздутие встречаются часто. У некоторых симптомы почти незаметны.',
      'По мере роста матки возможны небольшой дискомфорт в спине, запор или изжога. Первые шевеления могут напоминать лёгкое трепетание и обычно ощущаются между 16-й и 24-й неделями.',
      'Возможны дискомфорт в спине, изжога, прерывистый сон и лёгкие нерегулярные сокращения матки. Когда вы узнаете привычный ритм шевелений, он сохраняется вплоть до родов.',
      'Перед родами возможны давление в тазу и лёгкие нерегулярные сокращения. Родовые схватки обычно усиливаются, а интервалы между ними сокращаются.',
    ],
    urgent: 'Сразу обратитесь за медицинской помощью при кровянистых выделениях, подозрении на подтекание вод, сильной или непрекращающейся боли в животе, сильной или непрекращающейся головной боли, нарушении зрения, внезапном отёке лица или рук, температуре 38 °C и выше или рвоте, при которой не удаётся пить.',
    emergency: 'Вызовите скорую при обильном кровотечении, обмороке, боли в груди или выраженной одышке.',
    movements: 'Если шевеления стали реже, прекратились или изменился их привычный характер, сразу позвоните в роддом. Если вы ещё ни разу не чувствовали шевелений к 24-й неделе, сообщите врачу или акушерке.',
    preterm: 'Если вам кажется, что роды начались до 37-й недели, сразу позвоните в роддом.',
    term: 'Если вам кажется, что роды начались, позвоните в роддом и уточните дальнейшие действия.',
    discharge: 'Во время беременности часто бывают негустые прозрачные или молочно-белые выделения без неприятного запаха. Если они стали жёлтыми или зелёными, появился необычный запах, зуд, болезненность или боль при мочеиспускании, свяжитесь с врачом или акушеркой. При крови или подозрении на отхождение вод, даже если водянистая жидкость подтекает понемногу, сразу позвоните в роддом или врачу.',
    show: 'Перед родами небольшое количество липкой розоватой слизи может быть частью слизистой пробки. При кровотечении или сомнениях сразу позвоните в роддом.',
  },
  uk: {
    dad: [
      'Запитай, що полегшить цей тиждень. Запропонуй узяти на себе конкретну справу, наприклад закупи, приготування їжі чи прибирання.',
      'Запропонуй піти на прийом разом, якщо партнерка цього хоче. Допоможи записати її запитання й дай їй самій розповісти про своє самопочуття.',
      'Візьми на себе одну регулярну домашню справу. Обговори з партнеркою її побажання щодо пологів і те, як можеш допомогти.',
      'Збери свої речі до пологового. Разом перевірте маршрут і транспорт, збережи номер пологового відділення.',
      'Тримай під рукою контакти пологового відділення та план поїздки. Відповідай на повідомлення й домовляйся про відвідини так, як зручно партнерці.',
    ],
    typical: [
      'У перші тижні за календарем вагітності самопочуття може бути звичним. За самими відчуттями підтвердити вагітність неможливо.',
      'Легка нудота, втома, чутливість грудей і здуття трапляються часто. У декого симптоми майже непомітні.',
      'У міру зростання матки можливі невеликий дискомфорт у спині, закреп або печія. Перші рухи можуть нагадувати легке тріпотіння й зазвичай відчуваються між 16-м і 24-м тижнями.',
      'Можливі дискомфорт у спині, печія, переривчастий сон і легкі нерегулярні скорочення матки. Коли ви впізнаєте звичний ритм рухів, він зберігається аж до пологів.',
      'Перед пологами можливі тиск у тазу й легкі нерегулярні скорочення. Пологові перейми зазвичай посилюються, а проміжки між ними скорочуються.',
    ],
    urgent: 'Негайно зверніться по медичну допомогу при кров’янистих виділеннях, підозрі на підтікання вод, сильному або тривалому болю в животі, сильному або тривалому головному болю, порушенні зору, раптовому набряку обличчя чи рук, температурі від 38 °C або блюванні, через яке не вдається пити.',
    emergency: 'Викличте швидку при сильній кровотечі, непритомності, болю в грудях або вираженій задишці.',
    movements: 'Якщо рухи стали рідшими, припинилися або змінився їхній звичний характер, одразу зателефонуйте до пологового відділення. Якщо до 24-го тижня ви ще жодного разу не відчували рухів, повідомте лікаря або акушерку.',
    preterm: 'Якщо здається, що пологи почалися до 37-го тижня, одразу зателефонуйте до пологового відділення.',
    term: 'Якщо здається, що пологи почалися, зателефонуйте до пологового відділення й уточніть подальші дії.',
    discharge: 'Під час вагітності часто бувають негусті прозорі або молочно-білі виділення без неприємного запаху. Якщо вони стали жовтими чи зеленими, з’явився незвичний запах, свербіж, болючість або біль під час сечовипускання, зв’яжіться з лікарем або акушеркою. Якщо з’явилася кров або здається, що води відійшли чи підтікають потроху, одразу зателефонуйте до пологового відділення або лікарю.',
    show: 'Перед пологами невелика кількість липкого рожевого слизу може бути частиною слизової пробки. При кровотечі або сумнівах одразу зателефонуйте до пологового відділення.',
  },
};

function getStage(week, boundaries) {
  return boundaries.findIndex(end => week <= end);
}

export function getGuidance(week, language) {
  const copy = guidance[language];
  const dadStage = getStage(week, [7, 17, 29, 36, Infinity]);
  const typicalStage = getStage(week, [3, 12, 27, 36, Infinity]);
  const attention = [copy.urgent, copy.emergency];
  if (week >= 16) attention.push(copy.movements);
  if (week >= 16 && week < 37) attention.push(copy.preterm);
  if (week >= 37) attention.push(copy.term);
  return {
    dad: copy.dad[dadStage],
    typical: copy.typical[typicalStage],
    attention: attention.join(' '),
    discharge: week >= 37 ? `${copy.discharge} ${copy.show}` : copy.discharge,
  };
}
