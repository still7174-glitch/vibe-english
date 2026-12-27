import { useEffect, useState } from 'react';
import { GRAMMAR_LIBRARY } from '../data/grammarData';

const pickText = (showRu, ruVal, enVal) => {
  if (showRu) return ruVal || enVal || '';
  return enVal || ruVal || '';
};

const normalizeRules = (raw) => {
  if (Array.isArray(raw)) return raw;
  if (Array.isArray(raw?.topics)) return raw.topics;
  return [];
};

export default function GrammarPage({
  level = 'A1',
  uiLang = 'ru',
  hideXp = false,
  completedGrammar = [],
  onCompleteGrammar,
  onResetGrammar,
}) {
  const isEn = uiLang === 'en';
  const rules = normalizeRules(GRAMMAR_LIBRARY?.[level]);
  const completedList = Array.isArray(completedGrammar) ? completedGrammar : [];

  const [activeIndex, setActiveIndex] = useState(0);
  const [showRu, setShowRu] = useState(true);
  const [answers, setAnswers] = useState({});
  const [revealedAnswers, setRevealedAnswers] = useState({});

  useEffect(() => {
    setActiveIndex(0);
    setAnswers({});
    setRevealedAnswers({});
  }, [level]);

  const rule = rules[activeIndex] || null;

  const handleSelectRule = (idx) => {
    setActiveIndex(idx);
    setAnswers({});
    setRevealedAnswers({});
  };

  if (!rule) {
    return (
      <div className="ve-surface rounded-2xl border p-4 sm:p-5">
        <div className="ve-card rounded-xl border p-4">
          <h2 className="text-lg font-semibold">
            {isEn ? 'Grammar' : 'Грамматика'} · {level}
          </h2>
          <p className="ve-muted mt-2 text-sm">
            {isEn
              ? 'No rules have been added for this level yet.'
              : 'Для этого уровня правила ещё не добавлены.'}
          </p>
        </div>
      </div>
    );
  }

  const ruleKey = rule.id ?? `rule-${activeIndex}`;
  const isCompleted = completedList.includes(rule.id);
  const doneCount = rules.filter((r) => completedList.includes(r.id)).length;

  const practiceItems = Array.isArray(rule.practice) ? rule.practice : [];
  const selectablePractice = practiceItems.filter(
    (q) => Array.isArray(q?.options) && q.options.length > 0
  );
  const openPractice = practiceItems.filter(
    (q) => !(Array.isArray(q?.options) && q.options.length > 0) && (q?.question || q?.prompt)
  );

  const practiceTotal = selectablePractice.length;
  const practiceCorrect = selectablePractice.filter((q, i) => {
    const qKey = q.id ?? `q-${i}`;
    return answers[qKey] === q.correctIndex;
  }).length;

  const formulaText = pickText(showRu, rule.formulaRu, rule.formula);
  const summaryText = pickText(showRu, rule.summaryRu, rule.summary) || rule.rule || '';
  const examplesList = Array.isArray(rule.examples) ? rule.examples : [];

  return (
    <div className="ve-surface space-y-4 rounded-2xl border p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="text-sm font-medium">
          {isEn ? 'Grammar' : 'Грамматика'} · {level}{' '}
          <span className="ve-muted ml-2 text-xs">
            {isEn ? 'Completed' : 'Пройдено'}: {doneCount}/{rules.length}
          </span>
        </div>
        {!hideXp && (
          <span className="ve-pill rounded-full border px-2.5 py-1 text-xs">+10 XP</span>
        )}
      </div>

      <div className="flex flex-wrap gap-2">
        {rules.map((item, idx) => {
          const itemDone = completedList.includes(item.id);
          return (
            <button
              key={item.id ?? idx}
              type="button"
              onClick={() => handleSelectRule(idx)}
              className={`${idx === activeIndex ? 've-pill-active' : 've-pill'} rounded-xl border px-3 py-1.5 text-xs font-medium`}
            >
              {item.title} {itemDone ? '✓' : ''}
            </button>
          );
        })}
      </div>

      {/* Теория */}
      <div className="ve-card space-y-3 rounded-xl border p-4">
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 className="text-xl font-semibold">{rule.title}</h2>
            {showRu && rule.titleRu && <p className="text-sm opacity-80">{rule.titleRu}</p>}
          </div>
          <button
            type="button"
            onClick={() => setShowRu((v) => !v)}
            className="ve-btn rounded-xl border px-3 py-1.5 text-xs"
          >
            {showRu ? 'Hide RU' : 'Show RU'}
          </button>
        </div>

        {formulaText && (
          <div className="rounded-lg border bg-black/5 p-3 font-mono text-sm">
            {formulaText}
          </div>
        )}

        {summaryText && <p className="whitespace-pre-line leading-7">{summaryText}</p>}

        {Array.isArray(rule.notes) && rule.notes.length > 0 && (
          <ul className="list-disc space-y-1 pl-5 text-sm">
            {rule.notes.map((note, i) => {
              const text =
                typeof note === 'string'
                  ? note
                  : pickText(showRu, note?.ru, note?.en);
              return <li key={i}>{text}</li>;
            })}
          </ul>
        )}
      </div>

      {/* Примеры */}
      <div className="ve-card space-y-3 rounded-xl border p-4">
        <h3 className="text-lg font-semibold">
          {showRu ? 'Примеры' : 'Examples'} ({examplesList.length})
        </h3>
        <div className="space-y-2">
          {examplesList.map((ex, i) => {
            const focusText = pickText(showRu, ex?.highlightRu, ex?.highlight);
            const noteText = pickText(showRu, ex?.noteRu, ex?.note);
            return (
              <div key={i} className="border-b pb-2 last:border-b-0 last:pb-0">
                <div className="font-medium">{ex?.en}</div>
                {showRu && ex?.ru && <div className="text-sm opacity-80">{ex.ru}</div>}
                {(focusText || noteText) && (
                  <div className="text-xs opacity-70">
                    {focusText ? `${showRu ? 'Фокус' : 'Focus'}: ${focusText}` : ''}
                    {focusText && noteText ? ' · ' : ''}
                    {noteText || ''}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Практика: тестовые задания + открытые карточки */}
      {(practiceTotal > 0 || openPractice.length > 0) && (
        <div className="ve-card space-y-4 rounded-xl border p-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-lg font-semibold">
              {showRu ? 'Практика' : 'Practice'}
            </h3>
            {practiceTotal > 0 && (
              <span className="ve-muted text-xs">
                {practiceCorrect}/{practiceTotal}
              </span>
            )}
          </div>

          {selectablePractice.map((q, i) => {
            const qKey = q.id ?? `q-${i}`;
            const picked = answers[qKey];
            const isChecked = picked !== undefined;
            const isCorrect = picked === q.correctIndex;
            const explanationText = pickText(showRu, q.explanationRu, q.explanation);

            return (
              <div key={qKey} className="space-y-2 border-b pb-3 last:border-b-0 last:pb-0">
                <div className="font-medium">{q.prompt || q.question}</div>
                {showRu && q.promptRu && (
                  <div className="text-sm opacity-75">{q.promptRu}</div>
                )}
                <div className="flex flex-wrap gap-2">
                  {q.options.map((opt, optIdx) => (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() => setAnswers((prev) => ({ ...prev, [qKey]: optIdx }))}
                      className={`${picked === optIdx ? 've-pill-active' : 've-pill'} rounded-xl border px-3 py-1.5 text-xs`}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
                {isChecked && (
                  <div className="text-sm">
                    {isCorrect
                      ? showRu ? 'Верно.' : 'Correct.'
                      : showRu ? 'Есть ошибка.' : 'Not quite.'}{' '}
                    {explanationText && <span className="opacity-80">{explanationText}</span>}
                  </div>
                )}
              </div>
            );
          })}

          {openPractice.map((q, i) => {
            const qKey = q.id ?? `open-${i}`;
            const isOpen = Boolean(revealedAnswers[qKey]);
            const explanationText = pickText(showRu, q.explanationRu, q.explanation);

            return (
              <div key={qKey} className="space-y-2 border-b pb-3 last:border-b-0 last:pb-0">
                <div className="font-medium">{q.question || q.prompt}</div>
                <button
                  type="button"
                  onClick={() =>
                    setRevealedAnswers((prev) => ({ ...prev, [qKey]: !prev[qKey] }))
                  }
                  className="ve-btn rounded-xl border px-3 py-1.5 text-xs"
                >
                  {isOpen
                    ? showRu ? 'Скрыть ответ' : 'Hide answer'
                    : showRu ? 'Показать ответ' : 'Show answer'}
                </button>
                {isOpen && (
                  <div className="space-y-1 text-sm">
                    {q.answer && (
                      <div className="font-medium">
                        {showRu ? 'Ответ' : 'Answer'}: {q.answer}
                      </div>
                    )}
                    {explanationText && <div className="opacity-80">{explanationText}</div>}
                  </div>
                )}
              </div>
            );
          })}

          <div className="flex flex-wrap items-center gap-2 pt-1">
            {!isCompleted ? (
              <button
                type="button"
                onClick={() => onCompleteGrammar?.(rule.id ?? ruleKey)}
                className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium"
              >
                {showRu ? 'Отметить пройденным' : 'Mark as completed'}
              </button>
            ) : (
              <>
                <span className="ve-pill-active rounded-xl border px-3 py-1.5 text-xs font-medium">
                  ✓ {showRu ? 'Пройдено' : 'Completed'}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setAnswers({});
                    setRevealedAnswers({});
                    onResetGrammar?.(rule.id ?? ruleKey);
                  }}
                  className="ve-btn rounded-xl border px-3 py-1.5 text-xs"
                >
                  {showRu ? 'Пройти ещё раз' : 'Try again'}
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
