import { useState } from 'react';

export default function MistakesPage({ mistakes, uiLang, onAdd, onToggle, onDelete }) {
  const isEn = uiLang === 'en';
  const [text, setText] = useState('');
  const [note, setNote] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    onAdd({ text: text.trim(), note: note.trim() });
    setText('');
    setNote('');
  };

  return (
    <div className="ve-surface rounded-2xl border p-5 space-y-4">
      <h2 className="text-lg font-semibold">{isEn ? 'Mistakes Log' : 'Тетрадь ошибок'}</h2>
      <form onSubmit={handleSubmit} className="grid gap-2">
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder={isEn ? 'Mistake (e.g. I am agree → I agree)' : 'Ошибка (например: I am agree → I agree)'} className="ve-input rounded-xl border px-3 py-2 text-sm" />
        <input value={note} onChange={(e) => setNote(e.target.value)} placeholder={isEn ? 'Note' : 'Заметка'} className="ve-input rounded-xl border px-3 py-2 text-sm" />
        <button className="ve-btn-primary w-fit rounded-xl border px-4 py-2 text-sm font-medium">{isEn ? 'Save' : 'Записать'}</button>
      </form>
      <div className="space-y-2">
        {mistakes.map((m) => (
          <div key={m.id} className={`flex items-start justify-between gap-2 rounded-xl border px-3 py-2.5 text-sm ${m.resolved ? 'border-emerald-300/40 bg-emerald-500/10 opacity-60 line-through' : 've-card'}`}>
            <button onClick={() => onToggle(m.id)} className="text-left">
              <div className="font-medium">{m.text}</div>
              {m.note && <div className="ve-muted text-xs">{m.note}</div>}
            </button>
            <button onClick={() => onDelete(m.id)} className="ve-muted text-xs hover:text-rose-500">✕</button>
          </div>
        ))}
      </div>
    </div>
  );
}
