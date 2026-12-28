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
  onSaveToVocab,
  defaultSafeOnly = true,
}) {
  const [category, setCategory] = useState('all');
  const [safeOnly, setSafeOnly] = useState(defaultSafeOnly);
  const [showRu, setShowRu] = useState(true);
  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);

  const items = useMemo(
    () => getSlangByLevel(level, { category, safeOnly }),
    [level, category, safeOnly]
  );

  const current = items[activeIndex] || items[0] || null;

  const handleSelectLevelOrFilter = (fn) => (value) => {
    fn(value);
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
      term: current.term,
      ipa: current.ipa,
      meaningEn: current.meaningEn,
      meaningRu: current.meaningRu,
      level: current.level,
      source: 'slang',
    });
  };

  return (
    <section className="slang-section">
      <div className="slang-toolbar">
        <div className="slang-categories">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              className={category === cat.id ? 'is-active' : ''}
              onClick={() => handleSelectLevelOrFilter(setCategory)(cat.id)}
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="slang-toggles">
          <label>
            <input
              type="checkbox"
              checked={safeOnly}
              onChange={(e) => handleSelectLevelOrFilter(setSafeOnly)(e.target.checked)}
            />
            Safe only
          </label>
          <label>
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
        <div className="slang-empty">
          Для уровня {level} и выбранных фильтров карточек пока нет.
        </div>
      ) : (
        <article className="slang-card">
          <header className="slang-card-header">
            <div>
              <h2>{current.term}</h2>
              {current.ipa && <span className="slang-ipa">{current.ipa}</span>}
            </div>
            <div className="slang-meta">
              <span>{current.level}</span>
              <span>{current.register}</span>
              <span>
                {activeIndex + 1} / {items.length}
              </span>
            </div>
          </header>

          <p className="slang-meaning-en">{current.meaningEn}</p>
          {showRu && <p className="slang-meaning-ru">{current.meaningRu}</p>}

          <div className="slang-nuance">
            <strong>Нюанс:</strong> {showRu ? current.nuanceRu : current.nuanceEn}
          </div>

          <ul className="slang-examples">
            {(current.examples || []).map((ex, idx) => (
              <li key={idx}>
                <span className="ex-context">[{ex.context}]</span> {ex.en}
                {showRu && <div className="ex-ru">{ex.ru}</div>}
              </li>
            ))}
          </ul>

          {current.quiz && (
            <div className="slang-quiz">
              <p className="quiz-prompt">
                {showRu ? current.quiz.promptRu : current.quiz.promptEn}
              </p>
              <div className="quiz-options">
                {current.quiz.options.map((opt, idx) => {
                  const isPicked = selectedOption === idx;
                  const isRight = idx === current.quiz.answerIndex;
                  const statusClass =
                    selectedOption === null
                      ? ''
                      : isRight
                        ? 'is-correct'
                        : isPicked
                          ? 'is-wrong'
                          : '';
                  return (
                    <button
                      key={idx}
                      type="button"
                      className={statusClass}
                      onClick={() => setSelectedOption(idx)}
                    >
                      {opt}
                    </button>
                  );
                })}
              </div>
              {selectedOption !== null && (
                <p className="quiz-explanation">
                  {showRu ? current.quiz.explanationRu : current.quiz.explanationEn}
                </p>
              )}
            </div>
          )}

          <footer className="slang-card-footer">
            <button type="button" onClick={handlePrev}>
              Назад
            </button>
            <button type="button" onClick={handleSave}>
              + В словарь
            </button>
            <button type="button" onClick={handleNext}>
              Дальше
            </button>
          </footer>
        </article>
      )}
    </section>
  );
}
