import { useEffect } from 'react';
import { SidebarContent } from './Sidebar';

export default function MobileMenuDrawer({
  open,
  onClose,
  activeRoute,
  onNavigate,
  streakDays,
  activeProfile,
  uiLang,
}) {
  const isEn = uiLang === 'en';

  useEffect(() => {
    if (!open) return;

    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 md:hidden" role="dialog" aria-modal="true">
      <button
        type="button"
        aria-label={isEn ? 'Close menu' : 'Закрыть меню'}
        onClick={onClose}
        className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
      />

      <aside className="ve-surface relative z-10 flex h-full w-72 max-w-[85vw] flex-col justify-between overflow-y-auto border-r p-3.5 shadow-xl">
        <div>
          <div
            className="mb-3 flex items-center justify-between border-b pb-2.5"
            style={{ borderColor: 'var(--border-hairline)' }}
          >
            <span className="text-sm font-semibold">
              {isEn ? 'Sections' : 'Разделы'}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label={isEn ? 'Close menu' : 'Закрыть меню'}
              className="ve-btn-ghost inline-flex h-7 w-7 items-center justify-center rounded-lg border text-xs"
            >
              ✕
            </button>
          </div>

          <SidebarContent
            activeRoute={activeRoute}
            onNavigate={onNavigate}
            streakDays={streakDays}
            activeProfile={activeProfile}
            uiLang={uiLang}
            onAfterNavigate={onClose}
          />
        </div>
      </aside>
    </div>
  );
}
