import { useMemo, useState } from 'react';
import { getAllIdioms, getIdiomsByLevel } from '../data/idioms';

export default function IdiomsSection({ level = 'A1', uiLang = 'ru' }) {
  const isEn = uiLang === 'en';
  const [scope, setScope] = useState('level'); // 'level' | 'all'
  const [mode, setMode] = useState('catalog'); // 'catalog' | 'quiz'
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState(null);

  const items = useMemo(() => {
    const base = scope === 'all' ? getAllIdioms() : getIdiomsByLevel(level);
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter((item) =>
      [item.idiom, item.meaningRu, item.meaningEn, item.literalRu, item.category]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [scope, level, query]);

  const activeItem = items.find((i) => i.id === selectedId) || items[0] || null;
  const quizItems = items.filter((i) => i.quiz && Array.isArray(i.quiz.options));
  const currentQuiz = quizItems[quizIndex % Math.max(quizItems.length, 1)] || null;

  return (
    <div className="space-y-4">
      <div className="ve-card flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3.5">
        <div>
          <h2 className="text-base font-semibold">
            {isEn ? 'Idioms' : 'Идиомы'} · {scope === 'all' ? (isEn ? 'All' : 'Все') : level}
          </h2>
          <p className="ve-muted text-xs">
            {isEn
              ? `Loaded: ${items.length} expressions`
              : `Загружено выражений: ${items.length}`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setScope(scope === 'level' ? 'all' : 'level')}
            className="ve-pill rounded-full border px-3 py-1 text-xs"
          >
            {scope === 'all'
              ? isEn ? `Only ${level}` : `Только ${level}`
              : isEn ? 'All levels' : 'Все уровни'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode(mode === 'catalog' ? 'quiz' : 'catalog');
              setPickedOption(null);
            }}
            className={`rounded-full border px-3 py-1 text-xs ${
              mode === 'quiz' ? 've-pill-active' : 've-pill'
            }`}
          >
            {mode === 'quiz'
              ? isEn ? 'Catalog' : 'Каталог'
              : isEn ? 'Practice' : 'Практика'}
          </button>
        </div>
      </div>

      <input
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={isEn ? 'Search idiom or meaning...' : 'Поиск по идиоме или переводу...'}
        className="ve-input w-full rounded-xl border px-3 py-2 text-sm outline-none"
      />

      {items.length === 0 ? (
        <div className="ve-card rounded-2xl border p-6 text-center text-sm">
          {isEn
            ? 'No idioms for this level yet. Switch to A1 or All levels.'
            : 'Для этого уровня идиом пока нет. Переключись на A1 или «Все уровни».'}
        </div>
      ) : mode === 'quiz' && currentQuiz ? (
        <div className="ve-card space-y-3 rounded-2xl border p-4">
          <div className="ve-muted text-xs">
            {quizIndex + 1} / {quizItems.length} · {currentQuiz.level}
          </div>
          <div className="text-sm font-medium">
            {isEn ? currentQuiz.quiz.promptEn : currentQuiz.quiz.promptRu}
          </div>
          <div className="grid gap-2 sm:grid-cols-2">
            {currentQuiz.quiz.options.map((opt, idx) => {
              const isPicked = pickedOption === idx;
              const isRight = idx === currentQuiz.quiz.answerIndex;
              let cls = 've-pill';
              if (pickedOption !== null) {
                if (isRight) cls = 've-pill-active font-medium';
                else if (isPicked) cls = 'border-rose-400 bg-rose-500/10 text-rose-500';
              }
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPickedOption(idx)}
                  className={`rounded-xl border px-3 py-2 text-left text-sm ${cls}`}
                >
                  {opt}
                </button>
              );
            })}
          </div>
          {pickedOption !== null && (
            <div className="space-y-2 pt-1 text-xs">
              <p className="ve-muted">{currentQuiz.quiz.explanationRu}</p>
              <button
                type="button"
                onClick={() => {
                  setPickedOption(null);
                  setQuizIndex((prev) => prev + 1);
                }}
                className="ve-btn-primary rounded-xl border px-3 py-1.5 font-medium"
              >
                {isEn ? 'Next' : 'Дальше'}
              </button>
            </div>
          )}
        </div>
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          <div className="space-y-2">
            {items.map((item) => {
              const active = activeItem?.id === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  className={`w-full rounded-2xl border p-3 text-left transition ${
                    active ? 've-pill-active' : 've-card hover:opacity-95'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold">{item.idiom}</span>
                    <span className="ve-muted text-[11px]">{item.level}</span>
                  </div>
                  <div className="mt-0.5 text-xs opacity-90">
                    {isEn ? item.meaningEn : item.meaningRu}
                  </div>
                </button>
              );
            })}
          </div>

          {activeItem && (
            <div className="ve-card h-fit space-y-3 rounded-2xl border p-4">
              <div>
                <div className="text-lg font-semibold">{activeItem.idiom}</div>
                {activeItem.ipa && <div className="ve-muted text-xs">{activeItem.ipa}</div>}
              </div>
              <div className="text-sm font-medium">
                {isEn ? activeItem.meaningEn : activeItem.meaningRu}
              </div>
              {activeItem.literalRu && (
                <div className="ve-muted text-xs">
                  {isEn ? 'Literally' : 'Буквально'}: {activeItem.literalRu}
                </div>
              )}
              {(activeItem.nuanceRu || activeItem.nuanceEn) && (
                <p className="text-xs leading-relaxed">
                  {isEn ? activeItem.nuanceEn : activeItem.nuanceRu}
                </p>
              )}
              {Array.isArray(activeItem.examples) && activeItem.examples.length > 0 && (
                <div className="space-y-2 border-t pt-2.5" style={{ borderColor: 'var(--border-hairline)' }}>
                  {activeItem.examples.map((ex, i) => (
                    <div key={i} className="text-xs">
                      <div className="font-medium">{ex.en}</div>
                      <div className="ve-muted">{ex.ru}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
