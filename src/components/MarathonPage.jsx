import { FLAT_STARTER_VOCAB, getVocabByLevel } from '../data/starterVocab';
import { useEffect, useState } from 'react';

export default function MarathonPage({ level, words, hideXp, uiLang, onCompleteSprint }) {
  const isEn = uiLang === 'en';
  const [seconds, setSeconds] = useState(60);
  const [running, setRunning] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const levelWords = words.filter((w) => (w.level || 'B2') === level);

  useEffect(() => {
    if (!running) return;
    const id = setInterval(() => {
      setSeconds((s) => {
        if (s <= 1) {
          setRunning(false);
          return 0;
        }
        return s - 1;
      });
    }, 1000);
    return () => clearInterval(id);
  }, [running]);

  return (
    <div className="ve-surface rounded-2xl border p-5 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-semibold">{isEn ? 'Marathon' : 'Марафон'} · {level}</h2>
          <p className="ve-muted text-xs">{isEn ? `Words at ${level}: ${levelWords.length}` : `Слов уровня ${level}: ${levelWords.length}`}</p>
        </div>
        <div className="ve-pill-active rounded-full border px-3.5 py-1 text-sm font-semibold">{seconds}s</div>
      </div>
      <div className="flex flex-wrap gap-2">
        <button onClick={() => { setSeconds(60); setRunning(true); }} className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium">
          {running ? (isEn ? 'Sprint running...' : 'Идёт спринт...') : (isEn ? 'Start sprint' : 'Старт спринта')}
        </button>
        <button onClick={() => { setDoneCount((c) => c + 1); onCompleteSprint(5); }} className="ve-btn-ghost rounded-xl border px-4 py-2 text-sm">
          {isEn ? '+1 card' : '+1 карточка'}{hideXp ? '' : ' (+5 XP)'}
        </button>
      </div>
      <div className="ve-muted text-xs">{isEn ? 'Logged' : 'Отмечено'}: {doneCount}</div>
    </div>
  );
}
