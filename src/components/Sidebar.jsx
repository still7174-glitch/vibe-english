import { EXERCISE_ITEMS, KNOW_MORE_ITEMS } from '../data/mockData';
import IconBadge from './IconBadge';

export default function Sidebar({ activeRoute, onNavigate, streakDays, activeProfile, uiLang }) {
  const isEn = uiLang === 'en';
  return (
    <aside className="ve-surface hidden w-64 shrink-0 border-r p-3.5 md:flex md:flex-col md:justify-between">
      <div className="space-y-5">
        <div>
          <div className="ve-accent-text px-2 py-1 text-[11px] font-semibold uppercase tracking-wider">
            {isEn ? 'Exercises' : 'Упражнения'}
          </div>
          <div className="mt-1 space-y-1">
            {EXERCISE_ITEMS.map((item) => {
              const active = activeRoute === `ex:${item.id}`;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(`ex:${item.id}`)}
                  className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-1.5 text-left text-sm transition ${
                    active ? 've-pill-active font-medium' : 'border-transparent hover:opacity-85'
                  }`}
                >
                  <IconBadge name={item.icon} active={active} />
                  <span>{isEn ? item.labelEn : item.labelRu}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div>
          <div className="ve-accent-text px-2 py-1 text-[11px] font-semibold uppercase tracking-wider">
            Know more
          </div>
          <div className="mt-1 space-y-1">
            {KNOW_MORE_ITEMS.map((item) => {
              const active = activeRoute === `know:${item.id}`;
              return (
                <button
                  key={item.id}
                  onClick={() => onNavigate(`know:${item.id}`)}
                  className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-1.5 text-left text-sm transition ${
                    active ? 've-pill-active font-medium' : 'border-transparent ve-muted hover:opacity-85'
                  }`}
                >
                  <IconBadge name={item.icon} active={active} />
                  <span>{isEn ? item.labelEn : item.labelRu}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-1 border-t pt-3" style={{ borderColor: 'var(--border-hairline)' }}>
          <button
            onClick={() => onNavigate('styles')}
            className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-1.5 text-left text-sm ${
              activeRoute === 'styles' ? 've-pill-active font-medium' : 'border-transparent hover:opacity-85'
            }`}
          >
            <IconBadge name="style" active={activeRoute === 'styles'} />
            <span>{isEn ? 'Styles' : 'Функциональные стили'}</span>
          </button>
          <button
            onClick={() => onNavigate('duel')}
            className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-1.5 text-left text-sm font-medium ${
              activeRoute === 'duel' ? 've-pill-active' : 'border-transparent hover:opacity-85'
            }`}
          >
            <IconBadge name="duel" active={activeRoute === 'duel'} />
            <span>{isEn ? 'Friend Duel' : 'Дуэль с другом'}</span>
          </button>
        </div>
      </div>

      <button
        onClick={() => onNavigate('settings')}
        className="ve-card mt-6 flex items-center justify-between rounded-xl border px-3 py-2 text-xs hover:opacity-90"
      >
        <span className="truncate font-medium">
          {activeProfile?.avatar || '✦'} {activeProfile?.name || 'User'}{' '}
          <span className="ve-muted text-[10px]">{activeProfile?.handle || ''}</span>
        </span>
        <span className="ve-pill-active shrink-0 rounded-full border px-2 py-0.5 text-[11px]">
          {streakDays} {isEn ? 'd' : 'дн.'}
        </span>
      </button>
    </aside>
  );
}
