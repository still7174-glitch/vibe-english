import { useEffect, useState } from 'react';
import { READING_ARTICLES_BY_LEVEL } from '../data/mockData';

const EXTRA_READINGS_BY_LEVEL = {
  A1: {
    title: 'A Quiet Morning at Home',
    titleRu: 'Тихое утро дома',
    readTime: '2 min',
    paragraphs: [
      {
        en: 'I wake up at seven and make a cup of tea. The kitchen is quiet, and the street outside is still empty.',
        ru: 'Я просыпаюсь в семь и завариваю чай. На кухне тихо, а улица за окном ещё пустая.',
      },
      {
        en: 'Before I open my laptop, I write three short tasks on paper. It helps me start the day without stress.',
        ru: 'Перед тем как открыть ноутбук, я записываю три короткие задачи на бумаге. Это помогает начать день без стресса.',
      },
    ],
    vocabulary: [
      { word: 'quiet', translation: 'тихий', example: 'The kitchen is quiet in the morning.' },
      { word: 'empty', translation: 'пустой', example: 'The street is still empty.' },
    ],
    question: {
      prompt: 'What does the narrator do before opening the laptop?',
      promptRu: 'Что автор делает до того, как открыть ноутбук?',
      options: ['Writes three short tasks', 'Goes to the store', 'Calls a friend'],
      correctIndex: 0,
    },
  },
  A2: {
    title: 'Missing the Early Train',
    titleRu: 'Опоздание на утренний поезд',
    readTime: '3 min',
    paragraphs: [
      {
        en: 'Liam left his umbrella at home and ran back for it. Because of that, he missed the 8:15 train by two minutes.',
        ru: 'Лиам оставил дома зонт и вернулся за ним. Из-за этого он опоздал на поезд в 8:15 на две минуты.',
      },
      {
        en: 'Instead of panicking, he took the bus and used the ride to review his notes for the meeting.',
        ru: 'Вместо паники он поехал на автобусе и потратил дорогу на повторение заметок ко встрече.',
      },
    ],
    vocabulary: [
      { word: 'instead of', translation: 'вместо', example: 'He took the bus instead of waiting.' },
      { word: 'review', translation: 'повторять, проверять', example: 'I review my notes before a call.' },
    ],
    question: {
      prompt: 'How did Liam use his extra time on the bus?',
      promptRu: 'Как Лиам использовал время в автобусе?',
      options: ['He slept', 'He reviewed meeting notes', 'He ordered food'],
      correctIndex: 1,
    },
  },
  B1: {
    title: 'Why Boring Habits Win',
    titleRu: 'Почему скучные привычки выигрывают',
    readTime: '4 min',
    paragraphs: [
      {
        en: 'Most people plan big changes for Monday, yet they quit by Wednesday. Small, repeatable routines survive busy weeks much better than bursts of motivation.',
        ru: 'Большинство планирует большие перемены с понедельника, но бросает к среде. Небольшие повторяемые привычки переживают загруженные недели лучше, чем вспышки мотивации.',
      },
      {
        en: 'When a habit is easy to start, you do not need to negotiate with yourself every single time.',
        ru: 'Когда привычку легко начать, тебе не нужно каждый раз торговаться с самим собой.',
      },
    ],
    vocabulary: [
      { word: 'repeatable', translation: 'повторяемый', example: 'Build a repeatable study loop.' },
      { word: 'survive', translation: 'переживать, выдерживать', example: 'Good notes survive busy weeks.' },
    ],
    question: {
      prompt: 'What makes a routine last through busy weeks?',
      promptRu: 'Что помогает привычке сохраняться в загруженные недели?',
      options: ['High initial excitement', 'Being small and easy to start', 'Strict punishments'],
      correctIndex: 1,
    },
  },
  B2: {
    title: 'The Cost of Always-On Tools',
    titleRu: 'Цена постоянной доступности',
    readTime: '4 min',
    paragraphs: [
      {
        en: 'Instant notifications create an illusion of urgency. Teams often mistake fast replies for meaningful progress, fragmenting deep work into ten-minute scraps.',
        ru: 'Мгновенные уведомления создают иллюзию срочности. Команды часто путают быстрые ответы с реальным прогрессом, дробя глубокую работу на десятиминутные обрывки.',
      },
      {
        en: 'Async updates restore context without forcing everyone into synchronous interruptions.',
        ru: 'Асинхронные апдейты возвращают контекст, не заставляя всех постоянно отвлекаться.',
      },
    ],
    vocabulary: [
      { word: 'urgency', translation: 'срочность', example: 'Notifications manufacture urgency.' },
      { word: 'fragment', translation: 'дробить, разбивать', example: 'Meetings can fragment deep work.' },
    ],
    question: {
      prompt: 'What problem does the text highlight?',
      promptRu: 'Какую проблему выделяет текст?',
      options: [
        'Lack of communication tools',
        'Confusing speed with real progress',
        'Too few status updates',
      ],
      correctIndex: 1,
    },
  },
  C1: {
    title: 'Designing for Deliberate Friction',
    titleRu: 'Зачем интерфейсам осознанное трение',
    readTime: '5 min',
    paragraphs: [
      {
        en: 'Friction is not inherently a flaw; removing it indiscriminately can turn reflection into reflex. In learning software, a brief pause before revealing an answer often strengthens retrieval.',
        ru: 'Трение само по себе не ошибка: если убирать его без разбора, рефлексия превращается в рефлекс. В учебных приложениях короткая пауза перед ответом часто усиливает вспоминание.',
      },
      {
        en: 'The craft lies in automating mechanical overhead while preserving moments of judgment.',
        ru: 'Мастерство в том, чтобы автоматизировать рутину, сохраняя точки для осознанного выбора.',
      },
    ],
    vocabulary: [
      { word: 'indiscriminately', translation: 'без разбора', example: 'Do not cut features indiscriminately.' },
      { word: 'retrieval', translation: 'извлечение из памяти', example: 'Active retrieval beats passive rereading.' },
    ],
    question: {
      prompt: 'According to the passage, when is friction helpful?',
      promptRu: 'Когда, согласно тексту, трение полезно?',
      options: [
        'When it slows down memory retrieval',
        'When it replaces mechanical tasks',
        'When it encourages brief reflection before answering',
      ],
      correctIndex: 2,
    },
  },
};

export default function ReadingPage({
  level = 'B1',
  completedReadings = [],
  hideXp = false,
  uiLang = 'ru',
  onCompleteReading,
  onQuickAddWord,
}) {
  const isEn = uiLang === 'en';
  const [showTranslation, setShowTranslation] = useState(false);
  const [selectedOption, setSelectedOption] = useState(null);
  const [savedWords, setSavedWords] = useState({});

  const fallbackMeta = READING_ARTICLES_BY_LEVEL?.[level] || {};
  const article = EXTRA_READINGS_BY_LEVEL[level] || EXTRA_READINGS_BY_LEVEL.B1;
  const isCompleted = completedReadings.includes(level);

  useEffect(() => {
    setSelectedOption(null);
    setShowTranslation(false);
  }, [level]);

  const isAnswerCorrect = selectedOption === article.question.correctIndex;

  const handleQuickSave = (item) => {
    if (typeof onQuickAddWord === 'function') {
      onQuickAddWord({
        word: item.word,
        translation: item.translation,
        example: item.example,
        level,
      });
    }
    setSavedWords((prev) => ({ ...prev, [item.word]: true }));
  };

  const handleFinish = () => {
    if (typeof onCompleteReading === 'function') {
      onCompleteReading(level);
    }
  };

  return (
    <div className="space-y-4">
      <section className="ve-surface rounded-2xl border p-4 sm:p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="ve-muted text-xs">
            {level} · {article.readTime}
            {fallbackMeta.title ? ` · ${fallbackMeta.title}` : ''}
          </div>
          <div className="flex items-center gap-2">
            {isCompleted && (
              <span className="ve-pill-active rounded-lg border px-2.5 py-1 text-xs">
                {isEn ? 'Completed' : 'Пройдено'}
              </span>
            )}
            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              className="ve-btn-ghost rounded-xl border px-3 py-1.5 text-xs"
            >
              {showTranslation
                ? isEn
                  ? 'Hide RU'
                  : 'Скрыть перевод'
                : isEn
                  ? 'Show RU'
                  : 'Перевод'}
            </button>
          </div>
        </div>

        <h1 className="mt-2 text-xl font-semibold sm:text-2xl">{article.title}</h1>
        {!isEn && <p className="ve-muted text-sm">{article.titleRu}</p>}

        <div className="mt-4 space-y-3">
          {article.paragraphs.map((p, idx) => (
            <div key={idx} className="ve-card rounded-xl border p-3.5">
              <p className="text-sm leading-relaxed sm:text-base">{p.en}</p>
              {showTranslation && <p className="ve-muted mt-2 text-xs sm:text-sm">{p.ru}</p>}
            </div>
          ))}
        </div>
      </section>

      <section className="ve-surface rounded-2xl border p-4 sm:p-5">
        <h2 className="text-sm font-semibold">{isEn ? 'Key words' : 'Слова из текста'}</h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {article.vocabulary.map((item) => {
            const added = Boolean(savedWords[item.word]);
            return (
              <div
                key={item.word}
                className="ve-card flex items-center justify-between gap-3 rounded-xl border p-3"
              >
                <div>
                  <div className="text-sm font-medium">{item.word}</div>
                  <div className="ve-muted text-xs">{item.translation}</div>
                </div>
                <button
                  type="button"
                  disabled={added}
                  onClick={() => handleQuickSave(item)}
                  className="ve-btn-ghost rounded-xl border px-3 py-1.5 text-xs disabled:opacity-60"
                >
                  {added ? (isEn ? 'Saved' : 'В словаре') : isEn ? '+ Vocab' : '+ В словарь'}
                </button>
              </div>
            );
          })}
        </div>
      </section>

      <section className="ve-surface rounded-2xl border p-4 sm:p-5">
        <h2 className="text-sm font-semibold">
          {isEn ? article.question.prompt : article.question.promptRu}
        </h2>
        <div className="mt-3 space-y-2">
          {article.question.options.map((opt, idx) => {
            const picked = selectedOption === idx;
            return (
              <button
                key={opt}
                type="button"
                onClick={() => setSelectedOption(idx)}
                className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-sm ${
                  picked ? 've-pill-active' : 've-card'
                }`}
              >
                {opt}
              </button>
            );
          })}
        </div>

        {selectedOption !== null && (
          <p className="ve-muted mt-3 text-xs">
            {isAnswerCorrect
              ? isEn
                ? 'Spot on — ready to mark the reading complete.'
                : 'Точно — можно засчитывать чтение.'
              : isEn
                ? 'Not quite — re-read the second paragraph and try again.'
                : 'Не совсем — перечитай второй абзац и попробуй ещё раз.'}
          </p>
        )}

        <div className="mt-4 flex items-center justify-between gap-3">
          <span className="ve-muted text-xs">
            {!hideXp && (isEn ? '+15 XP on completion' : '+15 XP за прохождение')}
          </span>
          <button
            type="button"
            onClick={handleFinish}
            disabled={isCompleted}
            className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium disabled:opacity-60"
          >
            {isCompleted
              ? isEn
                ? 'Completed'
                : 'Засчитано'
              : isEn
                ? 'Complete reading'
                : 'Завершить чтение'}
          </button>
        </div>
      </section>
    </div>
  );
}
