import { useEffect, useState } from 'react';
import { GRAMMAR_LIBRARY } from '../data/grammarData';

export default function GrammarPage({ level = 'A1' }) {
  const rules = GRAMMAR_LIBRARY[level] || [];
  const [activeIndex, setActiveIndex] = useState(0);
  const [showRu, setShowRu] = useState(true);
  const [answers, setAnswers] = useState({});

  useEffect(() => {
    setActiveIndex(0);
    setAnswers({});
  }, [level]);

  const rule = rules[activeIndex] || null;

  const handleSelectRule = (idx) => {
    setActiveIndex(idx);
    setAnswers({});
  };

  if (!rule) {
    return (
      <div className="ve-surface">
        <div className="ve-card">
          <h2>Грамматика · {level}</h2>
          <p>Для этого уровня правила ещё не добавлены.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="ve-surface space-y-4">
      {/* Переключатель правил внутри уровня */}
      <div className="flex flex-wrap gap-2">
        {rules.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => handleSelectRule(idx)}
            className={idx === activeIndex ? 've-pill-active' : 've-pill'}
          >
            {item.title}
          </button>
        ))}
      </div>

      {/* Теория */}
      <div className="ve-card space-y-3">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">{rule.title}</h2>
            {rule.titleRu && <p className="text-sm opacity-80">{rule.titleRu}</p>}
          </div>
          <button
            type="button"
            onClick={() => setShowRu((v) => !v)}
            className="ve-btn"
          >
            {showRu ? 'Скрыть перевод' : 'Показать перевод'}
          </button>
        </div>

        {rule.formula && (
          <div className="rounded-lg p-3 font-mono text-sm bg-black/5">
            {rule.formula}
          </div>
        )}

        <p className="leading-7">{showRu && rule.summaryRu ? rule.summaryRu : rule.summary}</p>

        {rule.notes.length > 0 && (
          <ul className="list-disc pl-5 space-y-1 text-sm">
            {rule.notes.map((note, i) => (
              <li key={i}>{note}</li>
            ))}
          </ul>
        )}
      </div>

      {/* Примеры (7–10+ на правило) */}
      <div className="ve-card space-y-3">
        <h3 className="text-lg font-semibold">Примеры ({rule.examples.length})</h3>
        <div className="space-y-2">
          {rule.examples.map((ex, i) => (
            <div key={i} className="border-b last:border-b-0 pb-2">
              <div className="font-medium">{ex.en}</div>
              {showRu && ex.ru && <div className="text-sm opacity-80">{ex.ru}</div>}
              {(ex.highlight || ex.note) && (
                <div className="text-xs opacity-70">
                  {ex.highlight ? `Фокус: ${ex.highlight}` : ''}
                  {ex.highlight && ex.note ? ' · ' : ''}
                  {ex.note || ''}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Практика */}
      {rule.practice.length > 0 && (
        <div className="ve-card space-y-4">
          <h3 className="text-lg font-semibold">Практика</h3>
          {rule.practice.map((q) => {
            const picked = answers[q.id];
            const isChecked = picked !== undefined;
            const isCorrect = picked === q.correctIndex;

            return (
              <div key={q.id} className="space-y-2 border-b last:border-b-0 pb-3">
                <div className="font-medium">{q.prompt}</div>
                {showRu && q.promptRu && (
                  <div className="text-sm opacity-75">{q.promptRu}</div>
                )}
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt, optIdx) => (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [q.id]: optIdx }))}
                      className={picked === optIdx ? 've-pill-active' : 've-pill'}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {isChecked && (
                  <div className="text-sm">
                    {isCorrect ? 'Верно.' : 'Есть ошибка.'}{' '}
                    {q.explanation && <span className="opacity-80">{q.explanation}</span>}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
