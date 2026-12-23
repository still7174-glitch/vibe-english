import { useState } from 'react';
import { SPEAKING_PROMPTS_BY_LEVEL } from '../data/mockData';

export default function SpeakingPage({ level, notes, hideXp, uiLang, onAddNote, onDeleteNote }) {
  const isEn = uiLang === 'en';
  const prompt = SPEAKING_PROMPTS_BY_LEVEL[level] || SPEAKING_PROMPTS_BY_LEVEL.B2;
  const [draft, setDraft] = useState('');
  const levelNotes = notes.filter((n) => (n.level || 'B2') === level);

  const handleSave = (e) => {
    e.preventDefault();
    if (!draft.trim()) return;
    onAddNote({ prompt, text: draft.trim(), level });
    setDraft('');
  };

  return (
    <div className="ve-surface rounded-2xl border p-5 space-y-4">
      <h2 className="text-lg font-semibold">{isEn ? 'Speaking' : 'Говорение'} · {level}</h2>
      <div className="ve-pill-active rounded-xl border p-3.5 text-sm font-medium">{prompt}</div>
      <form onSubmit={handleSave} className="space-y-2">
        <textarea
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          rows={3}
          placeholder={isEn ? 'Notes after speaking out loud...' : 'Тезисы после ответа вслух...'}
          className="ve-input w-full rounded-xl border p-3 text-sm"
        />
        <button className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium">
          {isEn ? 'Save' : 'Сохранить'}{hideXp ? '' : ' (+10 XP)'}
        </button>
      </form>
      <div className="space-y-2">
        {levelNotes.map((n) => (
          <div key={n.id} className="ve-card flex items-start justify-between gap-2 rounded-xl border p-3 text-sm">
            <p>{n.text}</p>
            <button onClick={() => onDeleteNote(n.id)} className="ve-muted text-xs hover:text-rose-500">✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}
