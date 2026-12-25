import { useEffect, useMemo, useState } from 'react';
import { FLAT_STARTER_VOCAB, getVocabByLevel } from '../data/starterVocab';

export default function MarathonPage({ level, words, hideXp, uiLang, onCompleteSprint }) {
  const isEn = uiLang === 'en';
  const [seconds, setSeconds] = useState(60);
  const [running, setRunning] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [poolMode, setPoolMode] = useState('level'); // 'level' | 'mix'
  const [cardIdx, setCardIdx] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);

  const userLevelWords = useMemo(
    () => (words || []).filter((w) => (w.level || 'B2') === level),
    [words, level]
  );

  const sprintPool = useMemo(() => {
    const base = poolMode === 'mix' ? FLAT_STARTER_VOCAB : getVocabByLevel(level);
    const byId = new Map();

    if (poolMode === 'level') {
      for (const item of userLevelWords) {
        if (item?.id) byId.set(item.id, item);
      }
    } else {
      for (const item of words || []) {
        if (item?.id) byId.set(item.id, item);
      }
    }

    for (const item of base || []) {
      if (item?.id && !byId.has(item.id)) byId.set(item.id, item);
    }

    return Array.from(byId.values());
  }, [poolMode, level, userLevelWords, words]);

  useEffect(() => {
    setCardIdx(0);
    setShowTranslation(false);
  }, [level, poolMode]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  const currentCard = sprintPool.length > 0 ? sprintPool[cardIdx % sprintPool.length] : null;

  const handleNextCard = (awardXp = false) => {
    setDoneCount((c) => c + 1);
    if (awardXp && typeof onCompleteSprint === 'function') {
      onCompleteSprint(5);
    }
    setShowTranslation(false);
    setCardIdx((prev) => (sprintPool.length > 0 ? (prev + 1) % sprintPool.length : 0));
  };

  return (
    <div className="ve-surface space-y-4 rounded-2xl border p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg font-semibold">
            {isEn ? 'Marathon' : 'Марафон'} · {level}
          </h2>
          <p className="ve-muted text-xs">
            {isEn
              ? `Your words at ${level}: ${userLevelWords.length} · Sprint pool: ${sprintPool.length}`
              : `Твоих слов уровня ${level}: ${userLevelWords.length} · В пуле спринта: ${sprintPool.length}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full border p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPoolMode('level')}
              className={`rounded-full px-2.5 py-1 ${poolMode === 'level' ? 've-pill-active' : 've-pill'}`}
            >
              {level}
            </button>
            <button
              type="button"
              onClick={() => setPoolMode('mix')}
              className={`rounded-full px-2.5 py-1 ${poolMode === 'mix' ? 've-pill-active' : 've-pill'}`}
            >
              {isEn ? 'Mix' : 'Микс'}
            </button>
          </div>
          <div className="ve-pill-active rounded-full border px-3.5 py-1 text-sm font-semibold">
            {seconds}s
          </div>
        </div>
      </div>

      {currentCard && (
        <div className="ve-card rounded-2xl border p-4">
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider">
            <span className="ve-accent-text">
              {currentCard.level || level} · {(cardIdx % sprintPool.length) + 1}/{sprintPool.length}
            </span>
            {currentCard.transcription && (
              <span className="ve-muted normal-case">{currentCard.transcription}</span>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowTranslation((v) => !v)}
            className="mt-2 w-full text-left"
          >
            <div className="text-xl font-semibold">{currentCard.word}</div>
            <div className="ve-muted mt-1 text-sm">
              {showTranslation
                ? currentCard.translation
                : isEn
                  ? 'Tap to reveal translation'
                  : 'Нажми, чтобы показать перевод'}
            </div>
          </button>
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setSeconds(60);
            setRunning(true);
          }}
          className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium"
        >
          {running
            ? isEn
              ? 'Sprint running...'
              : 'Идёт спринт...'
            : isEn
              ? 'Start sprint'
              : 'Старт спринта'}
        </button>

        <button
          type="button"
          onClick={() => handleNextCard(true)}
          className="ve-btn-ghost rounded-xl border px-4 py-2 text-sm"
        >
          {isEn ? '+1 card' : '+1 карточка'}
          {hideXp ? '' : ' (+5 XP)'}
        </button>

        {sprintPool.length > 1 && (
          <button
            type="button"
            onClick={() => {
              setShowTranslation(false);
              setCardIdx((prev) => (prev + 1) % sprintPool.length);
            }}
            className="ve-btn-ghost rounded-xl border px-3 py-2 text-xs"
          >
            {isEn ? 'Skip' : 'Пропустить'}
          </button>
        )}
      </div>

      <div className="ve-muted text-xs">
        {isEn ? 'Logged' : 'Отмечено'}: {doneCount}
      </div>
    </div>
  );
}
