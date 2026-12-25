import { useEffect, useMemo, useState } from 'react';
import { READING_ARTICLES_BY_LEVEL } from '../data/mockData';
import { READING_LIBRARY } from '../data/readingData';

const EXTRA_READINGS_BY_LEVEL = {
  A1: [
    {
      id: 'a1-fallback',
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
      questions: [
        {
          prompt: 'What does the narrator do before opening the laptop?',
          promptRu: 'Что автор делает до того, как открыть ноутбук?',
          options: ['Writes three short tasks', 'Goes to the store', 'Calls a friend'],
          correctIndex: 0,
        },
      ],
    },
  ],
};

function normalizeArticle(article, level, idx) {
  const questions = Array.isArray(article?.questions)
    ? article.questions
    : article?.question
      ? [article.question]
      : [];

  return {
    id: article?.id || `${level.toLowerCase()}-${idx + 1}`,
    title: article?.title || 'Untitled',
    titleRu: article?.titleRu || '',
    readTime: article?.readTime || '2 min',
    paragraphs: Array.isArray(article?.paragraphs) ? article.paragraphs : [],
    vocabulary: Array.isArray(article?.vocabulary) ? article.vocabulary : [],
    questions,
  };
}

export default function ReadingPage({
  level = 'B1',
  completedReadings = [],
  hideXp = false,
  uiLang = 'ru',
  onCompleteReading,
  onResetReading,
  onQuickAddWord,
}) {
  const isEn = uiLang === 'en';
  const [articleIndex, setArticleIndex] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [savedWords, setSavedWords] = useState({});
  const [clearedKeys, setClearedKeys] = useState({});

  const completedSet = useMemo(
    () => new Set(Array.isArray(completedReadings) ? completedReadings : []),
    [completedReadings]
  );

  const articles = useMemo(() => {
    const fromLibrary = READING_LIBRARY?.[level];
    if (Array.isArray(fromLibrary) && fromLibrary.length > 0) {
      return fromLibrary.map((item, idx) => normalizeArticle(item, level, idx));
    }
    const fallbackList = EXTRA_READINGS_BY_LEVEL[level] || EXTRA_READINGS_BY_LEVEL.A1 || [];
    return fallbackList.map((item, idx) => normalizeArticle(item, level, idx));
  }, [level]);

  const safeIndex = Math.min(articleIndex, Math.max(articles.length - 1, 0));
  const article = articles[safeIndex];
  const fallbackMeta = READING_ARTICLES_BY_LEVEL?.[level] || {};
  const completionKey = `${level}:${article?.id || safeIndex}`;
  const isCompleted = completedSet.has(completionKey) && !clearedKeys[completionKey];

  useEffect(() => {
    setArticleIndex(0);
    setShowTranslation(false);
    setSelectedAnswers({});
  }, [level]);

  useEffect(() => {
    setShowTranslation(false);
    setSelectedAnswers({});
  }, [safeIndex]);

  if (!article) {
    return (
      <section className="ve-surface rounded-2xl border p-5">
        <p className="ve-muted text-sm">
          {isEn ? 'No readings for this level yet.' : 'Для этого уровня пока нет текстов.'}
        </p>
      </section>
    );
  }

  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = article.questions.reduce((acc, q, qIdx) => {
    return selectedAnswers[qIdx] === q.correctIndex ? acc + 1 : acc;
  }, 0);

  const handleSelectOption = (qIdx, optIdx) => {
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleQuickSave = (item) => {
    const key = `${article.id}:${item.word}`;
    if (typeof onQuickAddWord === 'function') {
      onQuickAddWord({
        word: item.word,
        translation: item.translation,
        example: item.example,
        level,
      });
    }
    setSavedWords((prev) => ({ ...prev, [key]: true }));
  };

  const handleMarkCompleted = () => {
    setClearedKeys((prev) => {
      const next = { ...prev };
      delete next[completionKey];
      return next;
    });
    if (typeof onCompleteReading === 'function') {
      onCompleteReading(completionKey);
    }
  };

  const handleRetry = () => {
    setSelectedAnswers({});
    setShowTranslation(false);
    setClearedKeys((prev) => ({ ...prev, [completionKey]: true }));
    if (typeof onResetReading === 'function') {
      onResetReading(completionKey);
    }
  };

  return (
    <div className="space-y-4">
      <section className="ve-surface rounded-2xl border p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="ve-muted text-xs">
            {isEn ? 'Texts in level' : 'Тексты уровня'} {level}:{' '}
            <span className="font-medium">
              {safeIndex + 1} / {articles.length}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safeIndex === 0}
              onClick={() => setArticleIndex((i) => Math.max(0, i - 1))}
              className="ve-btn-ghost rounded-xl border px-3 py-1 text-xs disabled:opacity-50"
            >
              {isEn ? 'Prev' : 'Назад'}
            </button>
            <button
              type="button"
              disabled={safeIndex >= articles.length - 1}
              onClick={() => setArticleIndex((i) => Math.min(articles.length - 1, i + 1))}
              className="ve-btn-ghost rounded-xl border px-3 py-1 text-xs disabled:opacity-50"
            >
              {isEn ? 'Next' : 'Далее'}
            </button>
          </div>
        </div>

        <div className="mt-3 flex gap-1.5 overflow-x-auto pb-1">
          {articles.map((item, idx) => {
            const active = idx === safeIndex;
            const itemKey = `${level}:${item.id || idx}`;
            const itemDone = completedSet.has(itemKey) && !clearedKeys[itemKey];
            return (
              <button
                key={item.id || idx}
                type="button"
                onClick={() => setArticleIndex(idx)}
                className={`shrink-0 rounded-lg border px-2.5 py-1 text-xs ${
                  active ? 've-pill-active font-medium' : 've-card'
                }`}
              >
                {itemDone ? '✓ ' : ''}
                {idx + 1}. {item.title}
              </button>
            );
          })}
        </div>
      </section>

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
        {!isEn && article.titleRu && <p className="ve-muted text-sm">{article.titleRu}</p>}

        <div className="ve-card mt-4 rounded-xl border p-4 sm:p-6">
          <div className="space-y-4">
            {article.paragraphs.map((p, idx) => (
              <div key={idx} className="space-y-1.5">
                <p className="text-sm leading-7 sm:text-base sm:leading-8">{p.en}</p>
                {showTranslation && p.ru && (
                  <p className="ve-muted border-l-2 pl-3 text-xs leading-relaxed sm:text-sm">
                    {p.ru}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="ve-surface rounded-2xl border p-4 sm:p-5">
        <h2 className="text-sm font-semibold">{isEn ? 'Key words' : 'Слова из текста'}</h2>
        <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
          {article.vocabulary.map((item) => {
            const added = Boolean(savedWords[`${article.id}:${item.word}`]);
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
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold">
            {isEn ? 'Comprehension check' : 'Вопросы на понимание'}
          </h2>
          {article.questions.length > 0 && (
            <span className="ve-muted text-xs">
              {isEn ? 'Correct' : 'Верно'}: {correctCount} / {article.questions.length}
            </span>
          )}
        </div>

        <div className="mt-3 space-y-4">
          {article.questions.map((q, qIdx) => {
            const picked = selectedAnswers[qIdx];
            const hasPicked = picked !== undefined;
            const isRight = picked === q.correctIndex;

            return (
              <div key={qIdx} className="ve-card rounded-xl border p-3.5">
                <div className="text-sm font-medium">
                  {qIdx + 1}. {isEn ? q.prompt : q.promptRu || q.prompt}
                </div>
                <div className="mt-2.5 space-y-2">
                  {(q.options || []).map((opt, optIdx) => {
                    const isSelected = picked === optIdx;
                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => handleSelectOption(qIdx, optIdx)}
                        className={`w-full rounded-xl border px-3.5 py-2 text-left text-sm ${
                          isSelected ? 've-pill-active' : 've-surface'
                        }`}
                      >
                        {opt}
                      </button>
                    );
                  })}
                </div>
                {hasPicked && (
                  <p className="ve-muted mt-2 text-xs">
                    {isRight
                      ? isEn
                        ? 'Correct.'
                        : 'Верно.'
                      : isEn
                        ? 'Not quite — try another option.'
                        : 'Не совсем — попробуй другой вариант.'}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
          <span className="ve-muted text-xs">
            {!hideXp && (isEn ? '+15 XP on completion' : '+15 XP за прохождение')}
            {article.questions.length > 0 &&
              ` · ${isEn ? 'Answered' : 'Отвечено'}: ${answeredCount}/${article.questions.length}`}
          </span>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleRetry}
              className="ve-btn-ghost rounded-xl border px-3.5 py-2 text-sm"
            >
              {isEn ? 'Retry' : 'Пройти ещё раз'}
            </button>
            <button
              type="button"
              onClick={handleMarkCompleted}
              disabled={isCompleted}
              className={`ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium disabled:opacity-60 ${
                isCompleted ? 've-pill-active' : ''
              }`}
            >
              {isCompleted
                ? isEn
                  ? 'Completed'
                  : 'Пройдено'
                : isEn
                  ? 'Complete'
                  : 'Пройдено'}
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
