export const LEVELS = [
  { value: 'A1', label: 'A1 Beginner' },
  { value: 'A2', label: 'A2 Pre-Intermediate' },
  { value: 'B1', label: 'B1 Intermediate' },
  { value: 'B2', label: 'B2 Upper-Intermediate' },
  { value: 'C1', label: 'C1 Advanced' },
];

export const AVATAR_OPTIONS = ['✦', '🦊', '🦉', '☕', '⚡', '🎧'];

export const PODCAST_SPEEDS = [0.5, 0.75, 1, 1.25];

export const EXERCISE_ITEMS = [
  { id: 'speaking', labelRu: 'Говорение', labelEn: 'Speaking', icon: 'mic' },
  { id: 'listening', labelRu: 'Аудирование', labelEn: 'Listening', icon: 'ear' },
  { id: 'podcast', labelRu: 'Подкаст', labelEn: 'Podcast', icon: 'podcast' },
  { id: 'reading', labelRu: 'Чтение', labelEn: 'Reading', icon: 'book' },
  { id: 'vocab', labelRu: 'Словарный запас', labelEn: 'Vocabulary', icon: 'cards' },
  { id: 'marathon', labelRu: 'Марафон', labelEn: 'Marathon', icon: 'flame' },
];

export const KNOW_MORE_ITEMS = [
  { id: 'lexis', labelRu: 'Лексика', labelEn: 'Lexis', icon: 'tag' },
  { id: 'grammar', labelRu: 'Грамматика', labelEn: 'Grammar', icon: 'aa' },
  { id: 'syntax', labelRu: 'Синтаксис', labelEn: 'Syntax', icon: 'tree' },
  { id: 'idioms', labelRu: 'Идиомы', labelEn: 'Idioms', icon: 'spark' },
  { id: 'slang', labelRu: 'Сленг', labelEn: 'Slang', icon: 'chat' },
];

export const FUNCTIONAL_STYLES = [
  {
    id: 'general',
    titleRu: 'General (Базовый)',
    titleEn: 'General',
    descRu: 'Нейтральный повседневный английский для любых бытовых ситуаций.',
    descEn: 'Neutral everyday English for common daily situations.',
    example: 'I need to change the time of our meeting because of a delay.',
  },
  {
    id: 'casual',
    titleRu: 'Casual / Friends (Разговорный)',
    titleEn: 'Casual / Friends',
    descRu: 'Живая речь для переписок с друзьями, голосовых и сериалов.',
    descEn: 'Natural speech for chats with friends, voice notes, and shows.',
    example: 'Hey, can we push our call back a bit? Traffic is wild.',
  },
  {
    id: 'business',
    titleRu: 'Business (Деловой)',
    titleEn: 'Business',
    descRu: 'Устоявшийся рабочий стиль для писем, созвонов и статусов.',
    descEn: 'Standard workplace tone for emails, calls, and updates.',
    example: 'Could we reschedule the sync to accommodate a conflicting priority?',
  },
  {
    id: 'academic',
    titleRu: 'Academic (Академический)',
    titleEn: 'Academic',
    descRu: 'Формальный язык для эссе, обзоров, аргументации и экзаменов.',
    descEn: 'Formal register for essays, reviews, arguments, and exams.',
    example: 'A revised schedule is warranted given the upstream constraints.',
  },
];

export const STARTER_PACK_BY_LEVEL = {
  A1: [
    { word: 'wake up', translation: 'просыпаться', example: 'I wake up at seven every day.', level: 'A1' },
    { word: 'grocery store', translation: 'продуктовый магазин', example: 'We buy bread at the grocery store.', level: 'A1' },
    { word: 'tired', translation: 'уставший', example: 'I am tired after work.', level: 'A1' },
    { word: 'repeat', translation: 'повторить', example: 'Can you repeat that slowly?', level: 'A1' },
  ],
  A2: [
    { word: 'book a table', translation: 'забронировать столик', example: 'Let us book a table for two.', level: 'A2' },
    { word: 'miss the bus', translation: 'опоздать на автобус', example: 'I missed the bus this morning.', level: 'A2' },
    { word: 'in advance', translation: 'заранее', example: 'Please let me know in advance.', level: 'A2' },
    { word: 'helpful', translation: 'полезный, готовый помочь', example: 'Her notes were really helpful.', level: 'A2' },
  ],
  B1: [
    { word: 'call it a day', translation: 'закругляться на сегодня', example: "Let's call it a day and continue tomorrow.", level: 'B1' },
    { word: 'figure out', translation: 'разобраться, понять', example: "I'll figure out how this layout works.", level: 'B1' },
    { word: 'run out of', translation: 'закончиться (о запасах)', example: 'We ran out of coffee before noon.', level: 'B1' },
    { word: 'bring up', translation: 'поднять тему', example: 'She brought up a good point.', level: 'B1' },
  ],
  B2: [
    { word: 'cut corners', translation: 'халтурить, экономить в ущерб качеству', example: "We shouldn't cut corners on the prototype.", level: 'B2' },
    { word: 'ambiguous', translation: 'двусмысленный, неоднозначный', example: 'The task description was a bit ambiguous.', level: 'B2' },
    { word: 'trade-off', translation: 'компромисс, плата за выбор', example: 'Speed vs polish is a classic trade-off.', level: 'B2' },
    { word: 'follow through', translation: 'довести до конца', example: 'Make sure we follow through on the fix.', level: 'B2' },
  ],
  C1: [
    { word: 'warranted', translation: 'оправданный, обоснованный', example: 'A full rewrite is hardly warranted here.', level: 'C1' },
    { word: 'nuance', translation: 'тонкий оттенок смысла', example: 'Machine translation often flattens nuance.', level: 'C1' },
    { word: 'mitigate', translation: 'смягчить, снизить риск', example: 'Caching mitigates bursty traffic.', level: 'C1' },
    { word: 'caveat', translation: 'оговорка, важное условие', example: 'That works offline, with one caveat.', level: 'C1' },
  ],
};

export const SPEAKING_PROMPTS_BY_LEVEL = {
  A1: 'Describe your morning in 3 simple sentences.',
  A2: 'Tell a friend about a movie or game you liked this week.',
  B1: 'Explain why you prefer short daily study sessions over long cramming.',
  B2: 'Explain why you chose a distraction-free tool for daily English.',
  C1: 'Argue when a rough prototype is more valuable than a polished UI.',
};

export const SHADOWING_CLIPS_BY_LEVEL = {
  A1: [
    { id: 'a1-1', phrase: 'I need a cup of coffee before work.', translation: 'Мне нужен кофе перед работой.' },
    { id: 'a1-2', phrase: 'Can you help me with this word?', translation: 'Можешь помочь мне с этим словом?' },
  ],
  A2: [
    { id: 'a2-1', phrase: 'I was late because the train was delayed.', translation: 'Я опоздал, потому что поезд задержали.' },
    { id: 'a2-2', phrase: 'Let us check the plan together tonight.', translation: 'Давай вечером вместе проверим план.' },
  ],
  B1: [
    { id: 'b1-1', phrase: 'Could you walk me through what happened in the last sprint?', translation: 'Можешь кратко провести меня по тому, что было в прошлом спринте?' },
    { id: 'b1-2', phrase: 'I still need to double-check the wording.', translation: 'Мне ещё нужно перепроверить формулировку.' },
  ],
  B2: [
    { id: 'b2-1', phrase: 'Apparently, we need to adjust our approach before the launch.', translation: 'Похоже, нам нужно скорректировать подход до запуска.' },
    { id: 'b2-2', phrase: 'Let us test the core loop before adding extra chrome.', translation: 'Давай проверим базовый цикл до добавления лишнего декора.' },
  ],
  C1: [
    { id: 'c1-1', phrase: 'That sounds plausible in theory, yet it falls apart under edge cases.', translation: 'В теории это звучит правдоподобно, но рассыпается на граничных случаях.' },
    { id: 'c1-2', phrase: 'We should separate UI polish from state-machine regressions.', translation: 'Нам стоит отделить полировку интерфейса от регрессий в состоянии.' },
  ],
};

export const DEFAULT_PODCASTS = [
  {
    id: 'pod-sample-b2',
    title: 'Small Daily Loops (Sample)',
    sourceType: 'sample',
    mediaType: 'audio',
    url: '',
    level: 'B2',
    notes: `00:00 — Why 10 minutes beat weekend cramming.
00:35 — Keep a manual transcript next to the audio so your ear maps sounds to spelling.`,
    transcript: `[00:00] Welcome back to VibeEnglish.
[00:08] Today we talk about listening without paid AI APIs.
[00:18] Load an MP3/OGG file or paste a direct audio URL, pick 0.75x if the speaker rushes, and paste your transcript on the right.
[00:36] Pause whenever a phrase feels blurry, shadow it out loud, and save the tough words to SRS.`,
    tasks: [
      {
        id: 't1',
        type: 'mcq',
        prompt: 'Why is 10 minutes a day recommended over weekend cramming?',
        options: [
          'It builds steadier ear-to-spelling habits',
          'It requires paid transcription APIs',
          'It lets you skip playback speed controls',
        ],
        answer: 0,
      },
      {
        id: 't2',
        type: 'cloze',
        prompt: 'Fill in the missing phrase from the episode:',
        before: 'Pause whenever a phrase feels blurry, ',
        after: ' it out loud, and save the tough words to SRS.',
        accepted: ['shadow', 'repeat'],
        hint: '1 word — echoing the speaker',
      },
      {
        id: 't3',
        type: 'recall',
        prompt: 'Brain check: name two actions to take when a segment sounds fast.',
        checklist: [
          'Slow down playback (e.g. 0.75x)',
          'Open the transcript only after trying to catch it',
          'Save unfamiliar chunks to SRS',
        ],
      },
    ],
  },
];

export const READING_ARTICLES_BY_LEVEL = {
  A1: {
    title: 'Small Steps Every Day',
    text: 'Tom studies English for ten minutes. He writes two new words in his notebook. Then he sleeps.',
    question: 'How many words does Tom write?',
    options: ['Two new words', 'Ten words', 'No words'],
    answer: 0,
  },
  A2: {
    title: 'A Quiet Morning Routine',
    text: 'I usually make coffee at seven. Then I check my notes and read two short articles before work.',
    question: 'What does the narrator do right after coffee?',
    options: ['Checks notes and reads', 'Goes back to sleep', 'Calls a friend'],
    answer: 0,
  },
  B1: {
    title: 'Shipping a Rough Prototype',
    text: 'Shipping a rough prototype early helps you spot real friction. Polishing colors before testing often wastes energy.',
    question: 'Why ship a rough prototype early?',
    options: ['To spot real friction', 'To skip testing', 'To avoid feedback'],
    answer: 0,
  },
  B2: {
    title: 'Why Distraction-Free Tools Stick',
    text: 'People return to small personal tools when they respect attention. Clear feedback loops matter more than loud chrome.',
    question: 'What matters more than loud chrome according to the text?',
    options: ['Clear feedback loops', 'Extra notifications', 'Complex menus'],
    answer: 0,
  },
  C1: {
    title: 'Nuance Over Novelty',
    text: 'A persuasive speaker rarely relies on rare vocabulary alone; they calibrate register, hedging, and cadence to the room.',
    question: 'How does a persuasive speaker create impact?',
    options: ['By calibrating register and cadence', 'By memorizing dictionaries', 'By speaking faster'],
    answer: 0,
  },
};

export const KNOW_MORE_BY_LEVEL = {
  A1: {
    lexis: [{ en: 'have breakfast', ru: 'завтракать' }, { en: 'on time', ru: 'вовремя' }],
    grammar: [{ en: 'am / is / are', ru: 'формы глагола to be' }, { en: 'do / does', ru: 'вопросы в Present Simple' }],
    syntax: [{ en: 'Subject + Verb + Object', ru: 'базовый прямой порядок слов' }],
    idioms: [{ en: 'piece of cake', ru: 'проще простого' }],
    slang: [{ en: 'cool', ru: 'круто, норм' }],
  },
  A2: {
    lexis: [{ en: 'get ready', ru: 'собираться' }, { en: 'make a mistake', ru: 'допустить ошибку' }],
    grammar: [{ en: 'Past Simple vs Present Perfect', ru: 'факт в прошлом vs результат сейчас' }],
    syntax: [{ en: 'because / so', ru: 'причина и следствие' }],
    idioms: [{ en: 'hang out', ru: 'тусоваться, проводить время' }],
    slang: [{ en: 'my bad', ru: 'мой косяк' }],
  },
  B1: {
    lexis: [{ en: 'take notes', ru: 'делать заметки' }, { en: 'keep in mind', ru: 'иметь в виду' }],
    grammar: [{ en: 'I agree (без am)', ru: 'глагол действия, не связка' }, { en: 'used to + V1', ru: 'прошлая привычка' }],
    syntax: [{ en: 'Indirect questions', ru: 'Can you tell me where it is?' }],
    idioms: [{ en: 'on the same page', ru: 'на одной волне' }],
    slang: [{ en: 'low-key', ru: 'слегка, без лишнего шума' }],
  },
  B2: {
    lexis: [{ en: 'raise a concern', ru: 'обозначить опасение' }, { en: 'take ownership', ru: 'взять ответственность' }],
    grammar: [{ en: 'used to vs be used to', ru: 'прошлое vs привычка сейчас' }, { en: 'unless', ru: 'если не (без второго отрицания)' }],
    syntax: [{ en: 'Fronted contrast', ru: 'What matters most is consistency.' }],
    idioms: [{ en: 'bite the bullet', ru: 'стиснуть зубы и сделать' }],
    slang: [{ en: 'no-brainer', ru: 'очевидное решение' }],
  },
  C1: {
    lexis: [{ en: 'viable workaround', ru: 'рабочий обходной путь' }, { en: 'diminishing returns', ru: 'убывающая отдача' }],
    grammar: [{ en: 'Inversion after negative adverbs', ru: 'Rarely do we see...' }],
    syntax: [{ en: 'Participle clauses', ru: 'Having tested the build, we shipped it.' }],
    idioms: [{ en: 'cut both ways', ru: 'иметь обратную сторону' }],
    slang: [{ en: 'ship it', ru: 'выкатываем в прод' }],
  },
};

export const DEFAULT_PROFILES = [
  { id: 'usr_misha', name: 'Миша', handle: '@misha', avatar: '✦', level: 'B2' },
  { id: 'usr_friend_1', name: 'Саша', handle: '@sasha_1', avatar: '🦊', level: 'B1' },
  { id: 'usr_friend_2', name: 'Саша', handle: '@sasha_2', avatar: '🦉', level: 'B2' },
];

export const EMPTY_PROFILE_DATA = () => ({
  words: [],
  mistakes: [],
  speakingNotes: [],
  completedClips: [],
  completedReadings: [],
  podcasts: DEFAULT_PODCASTS,
  activity: {
    dailyDone: 0,
    xpToday: 0,
    streakDays: 0,
    lastActiveDate: null,
  },
});

export const INITIAL_STATE = {
  activeProfileId: 'usr_misha',
  profiles: DEFAULT_PROFILES,
  preferences: {
    theme: 'light',
    uiLang: 'ru',
    fontSize: 'normal',
    dailyGoal: 8,
    hideXp: false,
    defaultStyle: 'general',
  },
  profileData: {
    usr_misha: EMPTY_PROFILE_DATA(),
    usr_friend_1: EMPTY_PROFILE_DATA(),
    usr_friend_2: EMPTY_PROFILE_DATA(),
  },
  duels: [],
  sharedWords: [],
  translationCache: {},
};
