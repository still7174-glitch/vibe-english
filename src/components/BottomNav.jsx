export default function BottomNav({ activeRoute, onNavigate, onOpenMenu, uiLang }) {
  const isEn = uiLang === 'en';
  const tabs = [
    { id: 'home', label: isEn ? 'Home' : 'Главная', icon: '✦' },
    { id: 'ex:vocab', label: isEn ? 'Practice' : 'Практика', icon: '🗂' },
    { id: 'ex:podcast', label: isEn ? 'Podcast' : 'Подкаст', icon: '📻' },
    { id: 'duel', label: isEn ? 'Duel' : 'Дуэль', icon: '⚔' },
  ];

  return (
    <nav className="ve-surface safe-bottom fixed inset-x-0 bottom-0 z-30 flex border-t backdrop-blur md:hidden">
      {tabs.map((t) => {
        const active = activeRoute === t.id;
        return (
          <button
            key={t.id}
            type="button"
            onClick={() => onNavigate(t.id)}
            className={`flex min-w-0 flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium ${
              active ? 've-accent-text' : 've-muted'
            }`}
          >
            <span
              className={`inline-flex h-5 w-5 items-center justify-center rounded-full border text-[10px] ${
                active ? 've-pill-active' : 've-pill'
              }`}
            >
              {t.icon}
            </span>
            <span className="truncate">{t.label}</span>
          </button>
        );
      })}

      {typeof onOpenMenu === 'function' && (
        <button
          type="button"
          onClick={onOpenMenu}
          className="ve-muted flex min-w-0 flex-1 flex-col items-center gap-0.5 py-2 text-[11px] font-medium"
        >
          <span className="ve-pill inline-flex h-5 w-5 items-center justify-center rounded-full border text-[10px]">
            ☰
          </span>
          <span className="truncate">{isEn ? 'More' : 'Ещё'}</span>
        </button>
      )}
    </nav>
  );
}
