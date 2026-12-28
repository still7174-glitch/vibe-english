import React, { useMemo, useState } from 'react';
import { getSlangByLevel } from '../data/slang';

const CATEGORIES = [
  { id: 'all', label: 'Все' },
  { id: 'reactions', label: 'Реакции' },
  { id: 'evaluation', label: 'Оценка' },
  { id: 'communication', label: 'Общение' },
  { id: 'workplace', label: 'Работа' },
  { id: 'social', label: 'Соцсети' },
  { id: 'lifestyle', label: 'Лайфстайл' },
];

export default function SlangSection({
  level = 'B1',
  uiLang = 'ru',
  onSaveToVocab,
  defaultSafeOnly = true,
}) {
  const [category, setCategory] = useState('all');
  const [safeOnly, setSafeOnly] = useState(defaultSafeOnly);
  const [showRu, setShowRu] = useState(uiLang !== 'en');
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);

  const items = useMemo(
    () => getSlangByLevel(level, { category, safeOnly }),
    [level, category, safeOnly]
  );

  const current = items[activeIndex] || items[0] || null;

  const resetAndSet = (setter) => (value) => {
    setter(value);
    setActiveIndex(0);
    setSelectedOption(null);
  };

  const handleNext = () => {
    if (!items.length) return;
    setActiveIndex((prev) => (prev + 1) % items.length);
    setSelectedOption(null);
  };

  const handlePrev = () => {
    if (!items.length) return;
    setActiveIndex((prev) => (prev - 1 + items.length) % items.length);
    setSelectedOption(null);
  };

  const handleSave = () => {
    if (!current || typeof onSaveToVocab !== 'function') return;
    onSaveToVocab({
      id: current.id,
      word: current.term,
      translation: current.meaningRu,
      example: current.examples?.[0]?.en || '',
      level: current.level || level,
      source: 'slang',
    });
  };

  return (
    <section className="space-y-4">
      <div className="ve-surface flex flex-wrap items-center justify-between gap-3 rounded-2xl border p-3">
        <div className="flex flex-wrap gap-1.5">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => resetAndSet(setCategory)(cat.id)}
              className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                category === cat.id ? 've-pill-active' : 've-btn-ghost'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3 text-xs">
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={safeOnly}
              onChange={(e) => resetAndSet(setSafeOnly)(e.target.checked)}
            />
            Safe only
          </label>
          <label className="flex cursor-pointer items-center gap-1.5">
            <input
              type="checkbox"
              checked={showRu}
              onChange={(e) => setShowRu(e.target.checked)}
            />
            RU
          </label>
        </div>
      </div>

      {!current ? (
        <div className="ve-surface rounded-2xl border p-6 text-sm ve-muted">
          Для уровня {level} и выбранных фильтров карточек пока нет.
        </div>
      ) : (
        <article className="ve-surface space-y-4 rounded-2xl border p-5">
          <header className="flex flex-wrap items-start justify-between gap-3 border-b pb-3">
            <div>
              <h2 className="text-2xl font-bold tracking-tight">{current.term}</h2>
              {current.ipa && <div className="ve-muted text-sm">{current.ipa}</div>}
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="ve-card rounded-lg border px-2.5 py-1">{current.level || level}</span>
              {current.register && (
                <span className="ve-card rounded-lg border px-2.5 py-1">{current.register}</span>
              )}
              <span className="ve-muted px-1">
                {activeIndex + 1} / {items.length}
              </span>
            </div>
          </header>

          <div className="space-y-1">
            <p className="text-base font-medium">{current.meaningEn}</p>
            {showRu && <p className="ve-muted text-sm">{current.meaningRu}</p>}
          </div>

          {(current.nuanceRu || current.nuanceEn) && (
            <div className="ve-card rounded-xl border p-3 text-sm">
              <span className="font-semibold">{showRu ? 'Нюанс: ' : 'Nuance: '}</span>
              <span>{showRu ? current.nuanceRu : current.nuanceEn}</span>
            </div>
          )}

          <div className="space-y-2">
            {(current.examples || []).map((ex, idx) => (
              <div key={idx} className="ve-card rounded-xl border p-3 text-sm space-y-1">
                <div className="flex items-start gap-2">
                  {ex.context && (
                    <span className="ve-muted shrink-0 rounded border px-1.5 py-0.5 text-[11px]">
                      {ex.context}
                    </span>
                  )}
                  <span>{ex.en}</span>
                </div>
                {showRu && ex.ru && <div className="ve-muted text-xs">{ex.ru}</div>}
              </div>
            ))}
          </div>

          {current.quiz && (
            <div className="ve-card space-y-3 rounded-xl border p-4">
              <p className="text-sm font-medium">
                {showRu ? current.quiz.promptRu : current.quiz.promptEn}
              </p>
              <div className="grid gap-2 sm:grid-cols-2">
                {(current.quiz.options || []).map((opt, idx) => {
                  const isPicked = selectedOption === idx;
                  const isRight = idx === current.quiz.answerIndex;
                  let cls = 've-btn-ghost text-left';
                  if (selectedOption !== null) {
                    if (isRight) cls = 'border-emerald-500 bg-emerald-500/15 text-left';
                    else if (isPicked) cls = 'border-rose-500 bg-rose-500/15 text-left';
                  }
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setSelectedOption(idx)}
                      className={`rounded-xl border px-3 py-2 text-xs transition ${cls}`}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {selectedOption !== null && (
                <p className="ve-muted text-xs">
                  {showRu ? current.quiz.explanationRu : current.quiz.explanationEn}
                </p>
              )}
            </div>
          )}

          <footer className="flex flex-wrap items-center justify-between gap-2 pt-2">
            <button
              type="button"
              onClick={handlePrev}
              className="ve-btn-ghost rounded-xl border px-4 py-2 text-sm"
            >
              Назад
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="ve-pill-active rounded-xl border px-4 py-2 text-sm font-medium"
            >
              + В словарь
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="ve-btn-ghost rounded-xl border px-4 py-2 text-sm"
            >
              Дальше
            </button>
          </footer>
        </article>
      )}
    </section>
  );
}
