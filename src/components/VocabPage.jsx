import { useEffect, useMemo, useState } from 'react';
import { getVocabByLevel } from '../data/starterVocab';

export default function VocabPage({ level, words, hideXp, uiLang, onAddWord, onLoadStarter, onReviewWord, onDeleteWord }) {
  const isEn = uiLang === 'en';
  const [filter, setFilter] = useState('queue');
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [word, setWord] = useState('');
  const [translation, setTranslation] = useState('');
  const [example, setExample] = useState('');

  const today = new Date().toISOString().slice(0, 10);
  const levelWords = useMemo(() => words.filter((w) => (w.level || 'B2') === level), [words, level]);

  const queue = useMemo(() => {
    if (filter === 'queue') return levelWords.filter((w) => w.status !== 'known');
    if (filter === 'known') return levelWords.filter((w) => w.status === 'known');
    return levelWords;
  }, [levelWords, filter]);

  useEffect(() => {
    setIdx(0);
    setFlipped(false);
    setFeedback('');
  }, [filter, level, levelWords.length]);

  const current = queue.length > 0 ? queue[idx % queue.length] : null;
  const starterPack = useMemo(() => getVocabByLevel(level), [level]);

  const handleRate = (status, label, baseXp) => {
    if (!current) return;
    const alreadyEarnedToday = current.lastXpDate === today;
    const xp = alreadyEarnedToday ? 0 : baseXp;
    onReviewWord(current.id, status, xp, today);
    setFlipped(false);
    setFeedback(
      hideXp
        ? `${current.word} → ${label}`
        : alreadyEarnedToday
          ? `${current.word} → ${label} (${isEn ? 'XP already earned today' : 'XP уже начислен'})`
          : `${current.word} → ${label} (+${xp} XP)`
    );
    setIdx((prev) => (queue.length > 0 ? (prev + 1) % queue.length : 0));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!word.trim() || !translation.trim()) return;
    onAddWord({ word: word.trim(), translation: translation.trim(), example: example.trim(), level });
    setWord('');
    setTranslation('');
    setExample('');
    setFeedback(isEn ? `Added to ${level}` : `Добавлено в ${level}`);
  };

  const xpTag = (n) => (hideXp ? '' : ` (+${n} XP)`);

  return (
    <div className="space-y-4">
      <div className="ve-surface rounded-2xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">SRS · {level}</h2>
            <p className="ve-muted text-xs">
              {isEn ? 'Total' : 'Всего'}: {levelWords.length} · {isEn ? 'To review' : 'К повтору'}: {levelWords.filter((w) => w.status !== 'known').length} · {isEn ? 'Known' : 'Знаю'}: {levelWords.filter((w) => w.status === 'known').length}
            </p>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {[
              { id: 'queue', label: isEn ? 'Review' : 'К повтору' },
              { id: 'all', label: isEn ? 'All' : 'Все' },
              { id: 'known', label: isEn ? 'Known' : 'Знаю' },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setFilter(tab.id)}
                className={`rounded-full border px-3 py-1 text-xs ${filter === tab.id ? 've-pill-active' : 've-pill'}`}
              >
                {tab.label}
              </button>
            ))}
            {levelWords.length === 0 && (
              <button
                type="button"
                onClick={() => onLoadStarter(starterPack)}
                className="ve-btn-primary rounded-xl border px-3 py-1 text-xs font-medium"
              >
                {isEn ? `Load ${starterPack.length} words (${level})` : `Загрузить ${starterPack.length} слов (${level})`}
              </button>
            )}
          </div>
        </div>

        {feedback && (
          <div className="ve-pill-active mt-3 rounded-xl border px-3 py-1.5 text-xs">
            {feedback}
          </div>
        )}

        {current ? (
          <div className="mt-4">
            <button
              type="button"
              onClick={() => setFlipped((f) => !f)}
              className="ve-srs-card flex min-h-[160px] w-full flex-col items-center justify-center rounded-2xl border p-6 text-center"
            >
              <div className="ve-accent-text text-[11px] uppercase tracking-wider">
                {flipped ? (isEn ? 'Translation' : 'Перевод') : (isEn ? 'Word / Phrase' : 'Слово / фраза')} · {(idx % queue.length) + 1}/{queue.length}
              </div>
              <span className="mt-2 text-2xl font-semibold">
                {flipped ? current.translation : current.word}
              </span>
              {flipped && current.transcription && (
                <span className="ve-accent-text mt-1 text-xs">{current.transcription}</span>
              )}
              {flipped && current.example && (
                <span className="ve-muted mt-2 max-w-md text-xs">“{current.example}”</span>
              )}
            </button>

            <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-3">
              <button
                type="button"
                onClick={() => handleRate('new', isEn ? 'Again' : 'Не помню', 2)}
                className="rounded-xl border border-rose-300/60 bg-rose-500/15 py-2 text-xs font-medium text-rose-500"
              >
                {isEn ? 'Again' : 'Не помню'}{current.lastXpDate === today ? '' : xpTag(2)}
              </button>
              <button
                type="button"
                onClick={() => handleRate('learning', isEn ? 'Almost' : 'Почти', 5)}
                className="rounded-xl border border-purple-300/60 bg-purple-500/15 py-2 text-xs font-medium text-purple-400"
              >
                {isEn ? 'Almost' : 'Почти'}{current.lastXpDate === today ? '' : xpTag(5)}
              </button>
              <button
                type="button"
                onClick={() => handleRate('known', isEn ? 'Known' : 'Знаю', 10)}
                className="rounded-xl border border-emerald-300/60 bg-emerald-500/15 py-2 text-xs font-medium text-emerald-500"
              >
                {isEn ? 'Known' : 'Знаю'}{current.lastXpDate === today ? '' : xpTag(10)}
              </button>
            </div>
          </div>
        ) : (
          <div className="ve-card mt-4 rounded-xl border border-dashed p-6 text-center text-sm">
            {isEn ? 'No cards in this filter.' : 'В этом фильтре карточек нет.'}
          </div>
        )}
      </div>

      <div className="ve-surface rounded-2xl border p-5">
        <h3 className="text-sm font-semibold">{isEn ? `Add word (${level})` : `Добавить слово (${level})`}</h3>
        <form onSubmit={handleSubmit} className="mt-3 grid gap-2 sm:grid-cols-2">
          <input value={word} onChange={(e) => setWord(e.target.value)} placeholder={isEn ? 'Word (EN)' : 'Слово (EN)'} className="ve-input rounded-xl border px-3 py-2 text-sm" />
          <input value={translation} onChange={(e) => setTranslation(e.target.value)} placeholder={isEn ? 'Translation (RU)' : 'Перевод (RU)'} className="ve-input rounded-xl border px-3 py-2 text-sm" />
          <input value={example} onChange={(e) => setExample(e.target.value)} placeholder={isEn ? 'Example (optional)' : 'Пример (опционально)'} className="ve-input rounded-xl border px-3 py-2 text-sm sm:col-span-2" />
          <button className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium sm:col-span-2 sm:w-fit">
            {isEn ? 'Add' : 'Добавить'}
          </button>
        </form>

        {levelWords.length > 0 && (
          <div className="mt-4 space-y-1.5 border-t pt-3" style={{ borderColor: 'var(--border-hairline)' }}>
            {levelWords.map((w) => (
              <div key={w.id} className="ve-card flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-sm">
                <div className="min-w-0">
                  <span className="font-medium">{w.word}</span>
                  <span className="ve-muted mx-1.5">—</span>
                  <span className="ve-muted">{w.translation}</span>
                </div>
                <button onClick={() => onDeleteWord(w.id)} className="ve-muted text-xs hover:text-rose-500">
                  ✕
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
