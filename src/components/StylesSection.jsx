import { useEffect, useState } from 'react';
import { STYLE_LIST, getStylePack } from '../data/styles';

const TASK_TYPE_LABELS = {
  register_pick: { ru: 'Выбор регистра', en: 'Register pick' },
  rewrite: { ru: 'Перефразирование', en: 'Rewrite' },
  spot_mismatch: { ru: 'Лишний элемент', en: 'Spot mismatch' },
  hedging_gap: { ru: 'Связка / смягчитель', en: 'Hedging gap' },
  tone_audit: { ru: 'Оценка тона', en: 'Tone audit' },
};

function mapGlobalLevel(level) {
  return ['B2', 'C1'].includes(String(level || '').toUpperCase()) ? 'advanced' : 'core';
}

export default function StylesSection({ level = 'B2', defaultStyle = 'general', uiLang = 'ru', onSaveToVocab }) {
  const isEn = uiLang === 'en';
  const [selectedStyle, setSelectedStyle] = useState(
    STYLE_LIST.some((s) => s.key === defaultStyle) ? defaultStyle : 'general'
  );
  const [selectedLevel, setSelectedLevel] = useState(() => mapGlobalLevel(level));
  const [answers, setAnswers] = useState({});
  const [revealedRewrites, setRevealedRewrites] = useState({});
  const [rewriteDrafts, setRewriteDrafts] = useState({});

  useEffect(() => {
    setSelectedLevel(mapGlobalLevel(level));
  }, [level]);

  const pack = getStylePack(selectedStyle, selectedLevel);

  const handleSelectOption = (taskId, optionIndex) => {
    setAnswers((prev) => ({ ...prev, [taskId]: optionIndex }));
  };

  const toggleRevealRewrite = (taskId) => {
    setRevealedRewrites((prev) => ({ ...prev, [taskId]: !prev[taskId] }));
  };

  const resetProgress = () => {
    setAnswers({});
    setRevealedRewrites({});
    setRewriteDrafts({});
  };

  return (
    <div className="space-y-4">
      <div className="ve-surface rounded-2xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">
              {isEn ? 'Functional Styles' : 'Функциональные стили речи'}
            </h2>
            <p className="ve-muted mt-1 text-xs">
              {isEn ? pack.summaryEn : pack.summaryRu}
            </p>
          </div>
          <button
            type="button"
            onClick={resetProgress}
            className="ve-btn-ghost rounded-xl border px-3 py-1.5 text-xs"
          >
            {isEn ? 'Reset answers' : 'Сбросить ответы'}
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {STYLE_LIST.map((item) => {
            const active = selectedStyle === item.key;
            return (
              <button
                key={item.key}
                type="button"
                onClick={() => setSelectedStyle(item.key)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                  active ? 've-pill-active' : 've-card hover:opacity-85'
                }`}
              >
                {isEn ? item.labelEn : item.labelRu}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSelectedLevel('core')}
            className={`rounded-xl border px-3 py-1 text-xs font-medium transition ${
              selectedLevel === 'core' ? 've-pill-active' : 've-btn-ghost'
            }`}
          >
            {isEn ? 'Core' : 'Базовый'}
          </button>
          <button
            type="button"
            onClick={() => setSelectedLevel('advanced')}
            className={`rounded-xl border px-3 py-1 text-xs font-medium transition ${
              selectedLevel === 'advanced' ? 've-pill-active' : 've-btn-ghost'
            }`}
          >
            {isEn ? 'Advanced' : 'Продвинутый'}
          </button>
        </div>
      </div>

      {Array.isArray(pack.vocab) && pack.vocab.length > 0 && (
        <div className="ve-surface rounded-2xl border p-4 sm:p-5 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">
              {isEn ? 'High-Frequency Lexis' : 'Частые слова этого уровня'}
            </h3>
            <span className="ve-muted text-xs">{pack.vocab.length}</span>
          </div>
          <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
            {pack.vocab.map((item) => (
              <div key={item.term} className="ve-card rounded-xl border p-3 space-y-1.5 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="font-semibold text-sm">{item.term}</div>
                    <div className="ve-muted">{item.translationRu}</div>
                  </div>
                  {onSaveToVocab && (
                    <button
                      type="button"
                      onClick={() =>
                        onSaveToVocab({
                          word: item.term,
                          translation: item.translationRu,
                          example: item.exampleEn || '',
                          level,
                        })
                      }
                      className="ve-btn-ghost shrink-0 rounded-lg border px-2 py-1 text-[11px]"
                    >
                      + {level}
                    </button>
                  )}
                </div>
                {item.noteRu && <div className="ve-accent-text text-[11px]">{item.noteRu}</div>}
                {item.exampleEn && (
                  <div
                    className="ve-muted italic border-t pt-1.5"
                    style={{ borderColor: 'var(--border-hairline)' }}
                  >
                    {item.exampleEn}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {pack.patterns.length > 0 && (
        <div className="ve-surface rounded-2xl border p-4 sm:p-5 space-y-3">
          <h3 className="text-sm font-semibold">
            {isEn ? 'Key Patterns' : 'Опорные паттерны'}
          </h3>
          <div className="grid gap-3 sm:grid-cols-2">
            {pack.patterns.map((p) => (
              <div key={p.id} className="ve-card rounded-xl border p-3.5 space-y-2 text-sm">
                <div className="ve-accent-text text-xs font-medium">
                  {isEn ? p.goalEn : p.goalRu}
                </div>
                <div className="font-medium">{p.modelEn}</div>
                <div className="ve-muted text-xs">{p.modelRu}</div>
                {p.notesRu && (
                  <div className="ve-muted border-t pt-2 text-[11px]" style={{ borderColor: 'var(--border-hairline)' }}>
                    {p.notesRu}
                  </div>
                )}
                {onSaveToVocab && (
                  <button
                    type="button"
                    onClick={() =>
                      onSaveToVocab({
                        word: p.modelEn,
                        translation: p.modelRu,
                        example: p.notesRu || '',
                        level,
                      })
                    }
                    className="ve-btn-ghost rounded-lg border px-2.5 py-1 text-[11px]"
                  >
                    + {isEn ? `Add to ${level}` : `В ${level}`}
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="ve-surface rounded-2xl border p-4 sm:p-5 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-sm font-semibold">
            {isEn ? 'Practice Tasks' : 'Задания для практики'}
          </h3>
          <span className="ve-muted text-xs">{pack.tasks.length}</span>
        </div>

        {pack.tasks.length === 0 ? (
          <div className="ve-card rounded-xl border p-4 text-xs ve-muted">
            {isEn
              ? 'No tasks in this pack yet. Content coming soon.'
              : 'В этом наборе пока нет заданий — скоро добавим.'}
          </div>
        ) : (
          <div className="space-y-3">
            {pack.tasks.map((task, idx) => {
              const typeLabel = TASK_TYPE_LABELS[task.type] || { ru: task.type, en: task.type };
              const chosen = answers[task.id];
              const isAnswered = chosen !== undefined;
              const isCorrect = isAnswered && chosen === task.answerIndex;

              return (
                <div key={task.id} className="ve-card rounded-xl border p-4 space-y-2.5 text-sm">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="ve-pill rounded-full border px-2 py-0.5 text-[10px] font-medium">
                      {idx + 1}. {isEn ? typeLabel.en : typeLabel.ru}
                    </span>
                    {task.type !== 'rewrite' && isAnswered && (
                      <span
                        className={`text-xs font-medium ${
                          isCorrect ? 'text-emerald-600' : 'text-rose-500'
                        }`}
                      >
                        {isCorrect
                          ? isEn ? 'Correct' : 'Верно'
                          : isEn ? 'Try again' : 'Не совсем'}
                      </span>
                    )}
                  </div>

                  <div className="font-medium">
                    {isEn ? task.promptEn : task.promptRu}
                  </div>

                  {task.contextEn && (
                    <div className="ve-surface rounded-lg border p-2.5 text-xs italic">
                      {task.contextEn}
                    </div>
                  )}

                  {task.sentenceEn && (
                    <div className="ve-surface rounded-lg border p-2.5 text-xs">
                      {task.sentenceEn}
                    </div>
                  )}

                  {task.type === 'rewrite' ? (
                    <div className="space-y-2">
                      <div className="ve-surface rounded-lg border p-2.5 text-xs">
                        <span className="ve-muted">{isEn ? 'Source: ' : 'Исходник: '}</span>
                        <span className="font-medium">{task.sourceEn}</span>
                      </div>
                      <textarea
                        rows={2}
                        value={rewriteDrafts[task.id] || ''}
                        onChange={(e) =>
                          setRewriteDrafts((prev) => ({ ...prev, [task.id]: e.target.value }))
                        }
                        placeholder={
                          isEn ? 'Write your version here...' : 'Напиши свой вариант здесь...'
                        }
                        className="ve-surface w-full rounded-lg border p-2.5 text-xs outline-none"
                      />
                      <button
                        type="button"
                        onClick={() => toggleRevealRewrite(task.id)}
                        className="ve-btn-ghost rounded-lg border px-3 py-1.5 text-xs"
                      >
                        {revealedRewrites[task.id]
                          ? isEn ? 'Hide model answer' : 'Скрыть эталон'
                          : isEn ? 'Show model answer' : 'Показать эталон'}
                      </button>

                      {revealedRewrites[task.id] && (
                        <div className="ve-surface rounded-lg border p-3 space-y-1.5 text-xs">
                          <div className="font-semibold">{task.targetEn}</div>
                          {Array.isArray(task.keyShiftsRu) && task.keyShiftsRu.length > 0 && (
                            <ul className="ve-muted list-disc pl-4 space-y-0.5">
                              {task.keyShiftsRu.map((shift) => (
                                <li key={shift}>{shift}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="space-y-1.5">
                      {(task.options || []).map((opt, optIdx) => {
                        const isPicked = chosen === optIdx;
                        const showAsRight = isAnswered && optIdx === task.answerIndex;
                        const showAsWrong = isPicked && optIdx !== task.answerIndex;

                        let btnClass = 've-surface hover:opacity-90';
                        if (showAsRight) btnClass = 'border-emerald-500 bg-emerald-500/10';
                        else if (showAsWrong) btnClass = 'border-rose-500 bg-rose-500/10';

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => handleSelectOption(task.id, optIdx)}
                            className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition ${btnClass}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                      {isAnswered && task.explanationRu && (
                        <div className="ve-muted pt-1 text-xs">{task.explanationRu}</div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
