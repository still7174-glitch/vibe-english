const GLYPHS = {
  mic: '🎙',
  ear: '🎧',
  podcast: '📻',
  book: '📖',
  cards: '🗂',
  flame: '🔥',
  tag: '🏷',
  aa: 'Aa',
  tree: 'T',
  spark: '✦',
  chat: '💬',
  style: '🎨',
  duel: '⚔',
};

export default function IconBadge({ name, active = false }) {
  return (
    <span
      className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-[11px] font-medium transition ${
        active ? 've-pill-active' : 've-pill'
      }`}
    >
      {GLYPHS[name] || '•'}
    </span>
  );
}
