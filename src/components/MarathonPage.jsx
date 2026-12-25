import { useEffect, useMemo, useState } from 'react';
import { FLAT_STARTER_VOCAB, getVocabByLevel } from '../data/starterVocab';

function shuffleArray(list) {
  const arr = [...list];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function MarathonPage({ level, words, hideXp, uiLang, onCompleteSprint }) {
  const isEn = uiLang === 'en';
  const normalizedLevel = String(level || 'B2').trim().toUpperCase();

  const [seconds, setSeconds] = useState(60);
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const [poolMode, setPoolMode] = useState('level'); // 'level' | 'mix'
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [cardIdx, setCardIdx] = useState(0);
  const [showTranslation, setShowTranslation] = useState(false);

  const userLevelWords = useMemo(
    () =>
      (words || []).filter(
        (w) => String(w?.level || 'B2').trim().toUpperCase() === normalizedLevel
      ),
    [words, normalizedLevel]
  );

  const sprintPool = useMemo(() => {
    const base = poolMode === 'mix' ? FLAT_STARTER_VOCAB : getVocabByLevel(normalizedLevel);
    const byId = new Map();

    const sourceWords =
      poolMode === 'level' ? userLevelWords : [...(words || [])].reverse();

    for (const item of sourceWords) {
      if (item?.id) byId.set(item.id, item);
    }

    for (const item of base || []) {
      if (item?.id && !byId.has(item.id)) byId.set(item.id, item);
    }

    const pool = Array.from(byId.values());
    if (poolMode === 'mix') {
      // shuffleSeed принудительно перетасовывает пул при нажатии «Перемешать»
      void shuffleSeed;
      return shuffleArray(pool);
    }
    return pool;
  }, [poolMode, normalizedLevel, userLevelWords, words, shuffleSeed]);

  useEffect(() => {
    setCardIdx(0);
    setShowTranslation(false);
  }, [normalizedLevel, poolMode, shuffleSeed]);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setRunning(false);
          setFinished(true);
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
            {isEn ? 'Marathon' : 'Марафон'} · {normalizedLevel}
          </h2>
          <p className="ve-muted text-xs">
            {isEn
              ? `Your words at ${normalizedLevel}: ${userLevelWords.length} · Sprint pool: ${sprintPool.length}`
              : `Твоих слов уровня ${normalizedLevel}: ${userLevelWords.length} · В пуле спринта: ${sprintPool.length}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-full border p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPoolMode('level')}
              className={`rounded-full px-2.5 py-1 ${poolMode === 'level' ? 've-pill-active' : 've-pill'}`}
            >
              {normalizedLevel}
            </button>
            <button
              type="button"
              onClick={() => {
                setPoolMode('mix');
                setShuffleSeed((s) => s + 1);
              }}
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

      {currentCard ? (
        <div className="ve-card rounded-2xl border p-4">
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider">
            <span className="ve-accent-text">
              {currentCard.level || normalizedLevel} · {(cardIdx % sprintPool.length) + 1}/{sprintPool.length}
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
      ) : (
        <div className="ve-card ve-muted rounded-2xl border p-4 text-sm">
          {isEn ? 'No words available for this sprint.' : 'Для этого спринта пока нет слов.'}
        </div>
      )}

      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            setSeconds(60);
            setFinished(false);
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
          disabled={!currentCard}
          className="ve-btn-ghost rounded-xl border px-4 py-2 text-sm disabled:opacity-50"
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

        {poolMode === 'mix' && sprintPool.length > 1 && (
          <button
            type="button"
            onClick={() => setShuffleSeed((s) => s + 1)}
            className="ve-btn-ghost rounded-xl border px-3 py-2 text-xs"
          >
            {isEn ? 'Shuffle' : 'Перемешать'}
          </button>
        )}
      </div>

      <div className="ve-muted flex flex-wrap items-center justify-between gap-2 text-xs">
        <span>
          {isEn ? 'Logged' : 'Отмечено'}: {doneCount}
        </span>
        {finished && (
          <span className="ve-accent-text font-medium">
            {isEn
              ? `Sprint finished! Cards logged: ${doneCount}`
              : `Спринт завершён! Отмечено карточек: ${doneCount}`}
          </span>
        )}
      </div>
    </div>
  );
}
