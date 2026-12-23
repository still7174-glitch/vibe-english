import { LEVELS } from '../data/mockData';

export default function TopBar({ level, uiLang, onLevelChange, onNavigate, activeRoute, stats }) {
  const isEn = uiLang === 'en';
  const pills = [
    { id: 'translator', label: isEn ? 'Translator' : 'Контекстный перевод' },
    { id: 'dictionary', label: isEn ? 'Dictionary' : 'Мой словарь', badge: `+${stats.dictionaryCount}` },
    { id: 'progress', label: isEn ? 'Progress' : 'Прогресс', badge: `${stats.levelProgress}%` },
    { id: 'word-of-day', label: isEn ? 'Word of day' : 'Слова дня', badge: `${stats.newWordsCount}` },
  ];

  return (
    <header className="ve-surface sticky top-0 z-30 border-b backdrop-blur">
      <div className="flex w-full items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        <button
          onClick={() => onNavigate('home')}
          className="flex shrink-0 items-center gap-2 text-left font-semibold"
        >
          <span className="ve-pill-active inline-flex h-6 w-6 items-center justify-center rounded-full border text-xs">
            ✦
          </span>
          <span>VibeEnglish</span>
        </button>

        <div className="hidden items-center gap-1.5 xl:flex">
          {pills.map((p) => (
            <button
              key={p.id}
              onClick={() => onNavigate(p.id)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                activeRoute === p.id ? 've-pill-active' : 've-pill hover:opacity-90'
              }`}
            >
              {p.label}
              {p.badge && <span className="ve-accent-text ml-1.5 font-medium">{p.badge}</span>}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <select
            aria-label="Level"
            value={level}
            onChange={(e) => onLevelChange(e.target.value)}
            className="ve-input rounded-full border px-3 py-1 text-xs outline-none"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl.value} value={lvl.value}>
                {lvl.label}
              </option>
            ))}
          </select>
          <button
            onClick={() => onNavigate('settings')}
            className={`rounded-full border px-3 py-1 text-xs transition ${
              activeRoute === 'settings' ? 've-pill-active' : 've-btn-ghost'
            }`}
          >
            {isEn ? 'Settings' : 'Настройки'}
          </button>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto border-t px-3 py-1.5 xl:hidden" style={{ borderColor: 'var(--border-hairline)' }}>
        {pills.map((p) => (
          <button
            key={p.id}
            onClick={() => onNavigate(p.id)}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] ${
              activeRoute === p.id ? 've-pill-active' : 've-pill'
            }`}
          >
            {p.label} {p.badge ? `· ${p.badge}` : ''}
          </button>
        ))}
      </div>
    </header>
  );
}
