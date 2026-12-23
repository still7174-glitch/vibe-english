import { useEffect, useState } from 'react';
import { READING_ARTICLES_BY_LEVEL } from '../data/mockData';

export default function ReadingPage({ level, completedReadings, hideXp, uiLang, onCompleteReading, onQuickAddWord }) {
  const isEn = uiLang === 'en';
  const article = READING_ARTICLES_BY_LEVEL[level] || READING_ARTICLES_BY_LEVEL.B2;
  const [selected, setSelected] = useState(null);
  const done = completedReadings.includes(level);

  useEffect(() => {
    setSelected(null);
  }, [level]);

  const handleCheck = (idx) => {
    setSelected(idx);
    if (idx === article.answer && !done) onCompleteReading(level);
  };

  return (
    <div className="ve-surface rounded-2xl border p-5 space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{isEn ? 'Reading' : 'Чтение'} · {article.title}</h2>
        <span className="ve-pill-active rounded-full border px-2.5 py-0.5 text-xs">{level}</span>
      </div>
      <p className="ve-card rounded-xl border p-4 text-sm">{article.text}</p>
      <div className="space-y-2">
        <div className="text-sm font-medium">{article.question}</div>
        <div className="grid gap-2 sm:grid-cols-3">
          {article.options.map((opt, i) => (
            <button
              key={opt}
              onClick={() => handleCheck(i)}
              className={`rounded-xl border px-3 py-2 text-left text-xs ${
                selected === i
                  ? i === article.answer
                    ? 'border-emerald-300/60 bg-emerald-500/15 text-emerald-500'
                    : 'border-rose-300/60 bg-rose-500/15 text-rose-500'
                  : 've-card'
              }`}
            >
              {opt}
            </button>
          ))}
        </div>
      </div>
      <div className="flex flex-wrap items-center gap-2 border-t pt-3" style={{ borderColor: 'var(--border-hairline)' }}>
        <button
          onClick={() => onQuickAddWord({ word: 'calibration', translation: 'тонкая настройка', example: article.text, level })}
          className="ve-pill-active rounded-xl border px-3 py-1.5 text-xs"
        >
          {isEn ? `+ Save “calibration” to ${level}` : `+ Сохранить «calibration» в ${level}`}
        </button>
        {done && <span className="text-xs text-emerald-500">{isEn ? '✓ Completed' : '✓ Засчитан'}{hideXp ? '' : ' (+15 XP)'}</span>}
      </div>
    </div>
  );
}
