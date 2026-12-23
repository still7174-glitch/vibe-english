import { useEffect, useMemo, useState } from 'react';

export function DuelPage({ profiles, activeProfileId, duels, sharedWords, uiLang, onCreateDuel, onSendWord }) {
  const isEn = uiLang === 'en';
  const opponents = useMemo(
    () => profiles.filter((p) => p.id !== activeProfileId),
    [profiles, activeProfileId]
  );
  const [opponentId, setOpponentId] = useState(opponents[0]?.id || '');
  const [topic, setTopic] = useState('');
  const [sharedWord, setSharedWord] = useState('');

  useEffect(() => {
    if (!opponents.some((p) => p.id === opponentId)) {
      setOpponentId(opponents[0]?.id || '');
    }
  }, [opponents, opponentId]);

  const byId = Object.fromEntries(profiles.map((p) => [p.id, p]));
  const currentActor = byId[activeProfileId];

  const handleCreate = (e) => {
    e.preventDefault();
    const targetId = opponentId || opponents[0]?.id;
    if (!topic.trim() || !targetId) return;
    onCreateDuel({
      challengerId: activeProfileId,
      opponentId: targetId,
      topic: topic.trim(),
    });
    setTopic('');
  };

  const handleSend = (e) => {
    e.preventDefault();
    const targetId = opponentId || opponents[0]?.id;
    if (!sharedWord.trim() || !targetId) return;
    onSendWord({ fromId: activeProfileId, toId: targetId, text: sharedWord.trim() });
    setSharedWord('');
  };

  return (
    <div className="space-y-4">
      <div className="ve-surface rounded-2xl border p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">{isEn ? 'Friend Duel (by ID)' : 'Дуэль с другом (по ID)'}</h2>
            <p className="ve-muted text-xs">
              {isEn ? 'Playing as' : 'Вы играете как'} <b>{currentActor?.name}</b> ({currentActor?.handle} · <code>{activeProfileId}</code>).
            </p>
          </div>
          {opponents.length > 0 && (
            <select
              aria-label="Opponent"
              value={opponentId}
              onChange={(e) => setOpponentId(e.target.value)}
              className="ve-input rounded-full border px-3 py-1.5 text-xs"
            >
              {opponents.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.avatar} {p.name} ({p.handle} · {p.id})
                </option>
              ))}
            </select>
          )}
        </div>

        <form onSubmit={handleCreate} className="mt-3 flex flex-col gap-2 sm:flex-row">
          <input
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder={isEn ? 'Duel topic (e.g., Phrasal Verbs)' : 'Тема дуэли (например, Phrasal Verbs)'}
            className="ve-input flex-1 rounded-xl border px-3 py-2 text-sm outline-none"
          />
          <button className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium">
            {isEn ? 'Create challenge' : 'Создать вызов'}
          </button>
        </form>

        {duels.length === 0 ? (
          <div className="ve-card mt-4 rounded-xl border border-dashed p-5 text-center text-sm">
            {isEn ? 'No active duels yet.' : 'Активных дуэлей пока нет — 0 ходов.'}
          </div>
        ) : (
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {duels.map((d) => {
              const left = byId[d.challengerId];
              const right = byId[d.opponentId];
              return (
                <div key={d.id} className="ve-card rounded-xl border p-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium">
                      {left?.avatar} {left?.name} ({left?.handle}) vs {right?.avatar} {right?.name} ({right?.handle})
                    </span>
                    <span className="ve-pill-active rounded-full border px-2 py-0.5 text-[11px]">
                      {isEn ? 'Your turn' : d.status}
                    </span>
                  </div>
                  <div className="mt-1 text-sm">{isEn ? 'Topic' : 'Тема'}: {d.topic}</div>
                  <div className="ve-muted mt-1 text-[11px]">
                    ID: {d.challengerId} ↔ {d.opponentId} · {d.createdAt}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <div className="ve-surface rounded-2xl border p-5">
        <h3 className="text-sm font-semibold">{isEn ? 'Send a word to friend' : 'Подкинуть слово выбранному другу'}</h3>
        <form onSubmit={handleSend} className="mt-2.5 flex gap-2">
          <input
            value={sharedWord}
            onChange={(e) => setSharedWord(e.target.value)}
            placeholder={isEn ? 'Word or phrase...' : 'Добавь слово или фразу для обмена...'}
            className="ve-input flex-1 rounded-xl border px-3 py-2 text-sm outline-none"
          />
          <button className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium">
            {isEn ? 'Send' : 'Отправить'}
          </button>
        </form>
        {sharedWords.length === 0 ? (
          <p className="ve-muted mt-3 text-xs">{isEn ? 'Sent so far: 0' : 'Пока отправлено: 0 слов.'}</p>
        ) : (
          <ul className="mt-3 space-y-1.5 text-sm">
            {sharedWords.map((w) => {
              const from = byId[w.fromId];
              const to = byId[w.toId];
              return (
                <li key={w.id} className="ve-card rounded-lg border px-3 py-1.5">
                  <span className="ve-muted text-xs">
                    {from?.name} → {to?.name} ({to?.handle}):
                  </span>{' '}
                  {w.text}
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
