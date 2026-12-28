import { useMemo, useState } from 'react';
import { getAllIdioms, getIdiomsByLevel } from '../data/idioms';

function isBPlusLevel(level) {
  return /^B|C/i.test(String(level || ''));
}

export default function IdiomsSection({ level = 'A1', uiLang = 'ru', onSaveToVocab }) {
  const isEn = uiLang === 'en';
  const [scope, setScope] = useState('level'); // 'level' | 'all'
  const [mode, setMode] = useState('catalog'); // 'catalog' | 'quiz'
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState(null);
  const [quizIndex, setQuizIndex] = useState(0);
  const [pickedOption, setPickedOption] = useState(null);
  const [savedIds, setSavedIds] = useState(() => new Set());

  const items = useMemo(() => {
    const base = scope === 'all' ? getAllIdioms() : getIdiomsByLevel(level);
    const q = query.trim().toLowerCase();
    if (!q) return base;
    return base.filter((item) =>
      [
        item.idiom,
        item.meaningRu,
        item.meaningEn,
        item.literalRu,
        item.nuanceEn,
        item.nuanceRu,
        item.category,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [scope, level, query]);

  const activeItem = items.find((i) => i.id === selectedId) || items[0] || null;
  const quizItems = items.filter((i) => i.quiz && Array.isArray(i.quiz.options));
  const currentQuiz = quizItems[quizIndex % Math.max(quizItems.length, 1)] || null;

  const handleSave = (item) => {
    if (!item || !onSaveToVocab) return;
    const itemLevel = String(item.level || level || 'A1').toUpperCase();
    const bPlus = isBPlusLevel(itemLevel);
    const translation = bPlus
      ? item.meaningEn || item.meaningRu || ''
      : isEn
        ? item.meaningEn || item.meaningRu || ''
        : item.meaningRu || item.meaningEn || '';

    onSaveToVocab({
      word: item.idiom,
      translation,
      example: item.examples?.[0]?.en || '',
      level: itemLevel,
    });

    setSavedIds((prev) => {
      const next = new Set(prev);
      next.add(item.id);
      return next;
    });
  };

  const renderMeaning = (item) => {
    const lvl = String(item.level || level || 'A1').toUpperCase();
    if (isBPlusLevel(lvl)) {
      return <span>{item.meaningEn || item.meaningRu}</span>;
    }
    if (lvl === 'A2') {
      return (
        <span className="space-y-0.5 block">
          {item.meaningEn && <span className="block">{item.meaningEn}</span>}
          {item.meaningRu && <span className="ve-muted block text-xs">{item.meaningRu}</span>}
        </span>
      );
    }
    return <span>{isEn ? item.meaningEn || item.meaningRu : item.meaningRu || item.meaningEn}</span>;
  };

  const renderNuance = (item) => {
    const lvl = String(item.level || level || 'A1').toUpperCase();
    if (isBPlusLevel(lvl)) {
      return item.nuanceEn ? <p className="text-xs leading-relaxed">{item.nuanceEn}</p> : null;
    }
    if (lvl === 'A2') {
      return (
        <div className="space-y-1 text-xs leading-relaxed">
          {item.nuanceEn && <p>{item.nuanceEn}</p>}
          {item.nuanceRu && <p className="ve-muted">{item.nuanceRu}</p>}
        </div>
      );
    }
    const text = isEn ? item.nuanceEn || item.nuanceRu : item.nuanceRu || item.nuanceEn;
    return text ? <p className="text-xs leading-relaxed">{text}</p> : null;
  };

  const renderQuizPrompt = (item) => {
    const lvl = String(item.level || level || 'A1').toUpperCase();
    if (isBPlusLevel(lvl)) return item.quiz.promptEn || item.quiz.promptRu;
    if (lvl === 'A2') {
      return (
        <span className="space-y-0.5 block">
          {item.quiz.promptEn && <span className="block">{item.quiz.promptEn}</span>}
          {item.quiz.promptRu && <span className="ve-muted block text-xs">{item.quiz.promptRu}</span>}
        </span>
      );
    }
    return isEn ? item.quiz.promptEn || item.quiz.promptRu : item.quiz.promptRu || item.quiz.promptEn;
  };

  const renderQuizExplanation = (item) => {
    const lvl = String(item.level || level || 'A1').toUpperCase();
    if (isBPlusLevel(lvl)) return item.quiz.explanationEn || item.quiz.explanationRu;
    if (lvl === 'A2') {
      return (
        <div className="space-y-0.5">
          {item.quiz.explanationEn && <p>{item.quiz.explanationEn}</p>}
          {item.quiz.explanationRu && <p className="ve-muted">{item.quiz.explanationRu}</p>}
        </div>
      );
    }
    return isEn ? item.quiz.explanationEn || item.quiz.explanationRu : item.quiz.explanationRu || item.quiz.explanationEn;
  };

  return (
    <div className="space-y-4">
      <div className="ve-card flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3.5">
        <div>
          <h2 className="text-base font-semibold">
            {isEn ? 'Idioms' : 'Идиомы'} · {scope === 'all' ? (isEn ? 'All' : 'Все') : level}
          </h2>
          <p className="ve-muted text-xs">
            {isEn ? `Loaded: ${items.length} expressions` : `Загружено выражений: ${items.length}`}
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
          <div className="flex items-center justify-between gap-2">
            <span className="ve-muted text-xs">
              {quizIndex + 1} / {quizItems.length} · {currentQuiz.level} · {currentQuiz.idiom}
            </span>
            {onSaveToVocab && (
              <button
                type="button"
                onClick={() => handleSave(currentQuiz)}
                className="ve-btn-ghost rounded-xl border px-2.5 py-1 text-xs"
              >
                {savedIds.has(currentQuiz.id)
                  ? isEn ? 'Saved ✓' : 'В словаре ✓'
                  : isEn ? '+ Vocab' : '+ В словарь'}
              </button>
            )}
          </div>

          <div className="text-sm font-medium">{renderQuizPrompt(currentQuiz)}</div>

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
              <div className="ve-muted">{renderQuizExplanation(currentQuiz)}</div>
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
              const isSaved = savedIds.has(item.id);
              return (
                <div
                  key={item.id}
                  className={`flex items-start justify-between gap-2 rounded-2xl border p-3 transition ${
                    active ? 've-pill-active' : 've-card hover:opacity-95'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedId(item.id)}
                    className="flex-1 text-left"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-semibold">{item.idiom}</span>
                      <span className="ve-muted text-[11px]">{item.level}</span>
                    </div>
                    <div className="mt-0.5 text-xs opacity-90">{renderMeaning(item)}</div>
                  </button>

                  {onSaveToVocab && (
                    <button
                      type="button"
                      title={isEn ? 'Add to vocabulary' : 'Добавить в словарь'}
                      onClick={() => handleSave(item)}
                      className="ve-btn-ghost shrink-0 rounded-lg border px-2 py-1 text-xs font-medium"
                    >
                      {isSaved ? '✓' : '+'}
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {activeItem && (
            <div className="ve-card h-fit space-y-3 rounded-2xl border p-4">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="text-lg font-semibold">{activeItem.idiom}</div>
                  {activeItem.ipa && <div className="ve-muted text-xs">{activeItem.ipa}</div>}
                </div>
                {onSaveToVocab && (
                  <button
                    type="button"
                    onClick={() => handleSave(activeItem)}
                    className="ve-btn-primary rounded-xl border px-3 py-1.5 text-xs font-medium"
                  >
                    {savedIds.has(activeItem.id)
                      ? isEn ? 'In vocab ✓' : 'В словаре ✓'
                      : isEn ? '+ Add to vocab' : '+ В словарь'}
                  </button>
                )}
              </div>

              <div className="text-sm font-medium">{renderMeaning(activeItem)}</div>

              {activeItem.literalRu && !isBPlusLevel(activeItem.level || level) && (
                <div className="ve-muted text-xs">
                  {isEn ? 'Literally' : 'Буквально'}: {activeItem.literalRu}
                </div>
              )}

              {renderNuance(activeItem)}

              {Array.isArray(activeItem.examples) && activeItem.examples.length > 0 && (
                <div
                  className="space-y-2 border-t pt-2.5"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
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
