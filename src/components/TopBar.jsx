import { useState } from 'react';
import { LEVELS } from '../data/mockData';

export default function TopBar({
  level,
  uiLang,
  onLevelChange,
  onNavigate,
  onOpenMenu,
  activeRoute,
  stats = {},
}) {
  const isEn = uiLang === 'en';
  const [iconBroken, setIconBroken] = useState(false);

  const pills = [
    {
      id: 'translator',
      desktopLabel: isEn ? 'Translator' : 'Контекстный перевод',
      mobileLabel: isEn ? 'Context' : 'Перевод',
      badge: '',
    },
    {
      id: 'dictionary',
      desktopLabel: isEn ? 'Dictionary' : 'Мой словарь',
      mobileLabel: isEn ? 'Dict' : 'Словарь',
      badge: `+${stats.dictionaryCount ?? 0}`,
    },
    {
      id: 'progress',
      desktopLabel: isEn ? 'Progress' : 'Прогресс',
      mobileLabel: isEn ? 'Progress' : 'Прогресс',
      badge: `${stats.levelProgress ?? 0}%`,
    },
    {
      id: 'word-of-day',
      desktopLabel: isEn ? 'Word of day' : 'Слова дня',
      mobileLabel: isEn ? 'Words' : 'Слова дня',
      badge: `${stats.newWordsCount ?? 0}`,
    },
  ];

  return (
    <header className="ve-surface sticky top-0 z-30 border-b backdrop-blur">
      <div className="flex w-full min-w-0 items-center justify-between gap-2 px-3 py-2.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2">
          {typeof onOpenMenu === 'function' && (
            <button
              type="button"
              onClick={onOpenMenu}
              aria-label={isEn ? 'Open sections menu' : 'Открыть меню разделов'}
              className="ve-btn-ghost inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border text-sm md:hidden"
            >
              ☰
            </button>
          )}

          <button
            type="button"
            onClick={() => onNavigate('home')}
            className="flex min-w-0 items-center gap-2 text-left font-semibold"
          >
            {iconBroken ? (
              <span className="ve-pill-active inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs">
                ✦
              </span>
            ) : (
              <img
                src="/favicon-32x32.png"
                alt="VibeEnglish"
                onError={() => setIconBroken(true)}
                className="h-6 w-6 shrink-0 rounded-lg object-cover"
              />
            )}
            <span className="truncate">VibeEnglish</span>
          </button>
        </div>

        <div className="hidden items-center gap-1.5 xl:flex">
          {pills.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => onNavigate(p.id)}
              className={`shrink-0 rounded-full border px-3 py-1 text-xs transition ${
                activeRoute === p.id ? 've-pill-active' : 've-pill hover:opacity-90'
              }`}
            >
              {p.desktopLabel}
              {p.badge && <span className="ve-accent-text ml-1.5 font-medium">{p.badge}</span>}
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <select
            aria-label="Level"
            value={level}
            onChange={(e) => onLevelChange(e.target.value)}
            className="ve-input max-w-[120px] rounded-full border px-2.5 py-1 text-xs outline-none sm:max-w-none sm:px-3"
          >
            {LEVELS.map((lvl) => (
              <option key={lvl.value} value={lvl.value}>
                {lvl.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => onNavigate('settings')}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-xs transition sm:px-3 ${
              activeRoute === 'settings' ? 've-pill-active' : 've-btn-ghost'
            }`}
          >
            {isEn ? 'Settings' : 'Настройки'}
          </button>
        </div>
      </div>

      <div
        className="no-scrollbar flex gap-1.5 overflow-x-auto border-t px-3 py-1.5 xl:hidden"
        style={{ borderColor: 'var(--border-hairline)' }}
      >
        {pills.map((p) => (
          <button
            key={p.id}
            type="button"
            onClick={() => onNavigate(p.id)}
            className={`shrink-0 rounded-full border px-2.5 py-1 text-[11px] ${
              activeRoute === p.id ? 've-pill-active' : 've-pill'
            }`}
          >
            {p.mobileLabel} {p.badge ? `· ${p.badge}` : ''}
          </button>
        ))}
      </div>
    </header>
  );
}
