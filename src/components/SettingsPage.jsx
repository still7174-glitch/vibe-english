import { useEffect, useRef, useState } from 'react';
import { AVATAR_OPTIONS, FUNCTIONAL_STYLES, LEVELS } from '../data/mockData';

export default function SettingsPage({
  state,
  activeProfile,
  activeData,
  levelProgress,
  uiLang,
  onUpdatePreferences,
  onSwitchProfile,
  onUpdateProfile,
  onAddProfile,
  onImportState,
  onClearTranslationCache,
  onReset,
  onExport,
  syncStatus = 'local',
  lastSyncedAt = '',
  groupCode = 'vibe-friends',
  onOpenAuthGate,
  onSyncNow,
}) {
  const isEn = uiLang === 'en';
  const fileRef = useRef(null);

  const [name, setName] = useState(activeProfile?.name || '');
  const [handle, setHandle] = useState(activeProfile?.handle || '');
  const [avatar, setAvatar] = useState(activeProfile?.avatar || '✦');
  const [newName, setNewName] = useState('');
  const [newHandle, setNewHandle] = useState('');
  const [msg, setMsg] = useState('');

  useEffect(() => {
    if (!activeProfile) return;
    setName(activeProfile.name);
    setHandle(activeProfile.handle);
    setAvatar(activeProfile.avatar || '✦');
  }, [activeProfile?.id, activeProfile?.name, activeProfile?.handle, activeProfile?.avatar]);

  const handleSaveProfile = (e) => {
    e.preventDefault();
    if (!activeProfile || !name.trim()) return;
    const cleanHandle = handle.trim().startsWith('@')
      ? handle.trim()
      : `@${handle.trim() || activeProfile.id}`;
    onUpdateProfile(activeProfile.id, {
      name: name.trim(),
      handle: cleanHandle,
      avatar,
    });
    setMsg(isEn ? `Profile updated (${activeProfile.id})` : `Профиль обновлён (${activeProfile.id})`);
  };

  const handleCreateProfile = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    const created = onAddProfile({
      name: newName.trim(),
      handle: newHandle.trim(),
      avatar: '⚡',
      level: activeProfile?.level || 'B1',
    });
    setNewName('');
    setNewHandle('');
    setMsg(isEn ? `Created profile ${created?.id}` : `Создан профиль ${created?.id}`);
  };

  const handleFileImport = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || '{}'));
        const ok = onImportState(parsed);
        setMsg(ok ? (isEn ? 'Backup imported' : 'Бэкап импортирован') : (isEn ? 'Invalid backup schema' : 'Неверный формат JSON'));
      } catch {
        setMsg(isEn ? 'Failed to parse JSON' : 'Ошибка чтения JSON-файла');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-4">
      <div className="ve-surface rounded-2xl border p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">{isEn ? 'Settings & Personalization' : 'Настройки и персонализация'}</h2>
            <p className="ve-muted text-xs">
              {isEn ? 'Level' : 'Уровень'}: <b>{activeProfile?.level}</b> · {isEn ? 'Progress' : 'Прогресс'}: <b>{levelProgress}%</b> · {isEn ? 'Words' : 'Слов'}: <b>{activeData?.words?.length || 0}</b>
            </p>
          </div>
          {msg && (
            <span className="rounded-full border border-emerald-300/60 bg-emerald-500/15 px-3 py-1 text-xs text-emerald-500">
              {msg}
            </span>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="ve-muted space-y-1 text-xs">
            <span>{isEn ? 'Theme' : 'Тема интерфейса'}</span>
            <select
              value={state.preferences.theme}
              onChange={(e) => onUpdatePreferences({ theme: e.target.value })}
              className="ve-input w-full rounded-xl border px-3 py-2 text-sm"
            >
              <option value="light">{isEn ? 'Light (pastel)' : 'Светлая (пастель)'}</option>
              <option value="dark">{isEn ? 'Dark (graphite)' : 'Тёмная (графит)'}</option>
            </select>
          </label>

          <label className="ve-muted space-y-1 text-xs">
            <span>{isEn ? 'UI Language' : 'Язык интерфейса'}</span>
            <select
              value={state.preferences.uiLang}
              onChange={(e) => onUpdatePreferences({ uiLang: e.target.value })}
              className="ve-input w-full rounded-xl border px-3 py-2 text-sm"
            >
              <option value="ru">Русский</option>
              <option value="en">English</option>
            </select>
          </label>

          <label className="ve-muted space-y-1 text-xs">
            <span>{isEn ? 'Text size' : 'Размер текста'}</span>
            <select
              value={state.preferences.fontSize}
              onChange={(e) => onUpdatePreferences({ fontSize: e.target.value })}
              className="ve-input w-full rounded-xl border px-3 py-2 text-sm"
            >
              <option value="normal">{isEn ? 'Normal' : 'Обычный'}</option>
              <option value="large">{isEn ? 'Large (mobile friendly)' : 'Крупный (удобно с телефона)'}</option>
            </select>
          </label>
        </div>

        <div className="grid gap-3 sm:grid-cols-3">
          <label className="ve-muted space-y-1 text-xs">
            <span>{isEn ? 'Daily goal' : 'Дневная цель (карточек)'}</span>
            <select
              value={state.preferences.dailyGoal}
              onChange={(e) => onUpdatePreferences({ dailyGoal: Number(e.target.value) })}
              className="ve-input w-full rounded-xl border px-3 py-2 text-sm"
            >
              {[5, 8, 12, 20].map((n) => (
                <option key={n} value={n}>
                  {n} {isEn ? '/ day' : 'в день'}
                </option>
              ))}
            </select>
          </label>

          <label className="ve-muted space-y-1 text-xs">
            <span>{isEn ? 'Default style' : 'Стиль по умолчанию'}</span>
            <select
              value={state.preferences.defaultStyle}
              onChange={(e) => onUpdatePreferences({ defaultStyle: e.target.value })}
              className="ve-input w-full rounded-xl border px-3 py-2 text-sm"
            >
              {FUNCTIONAL_STYLES.map((s) => (
                <option key={s.id} value={s.id}>
                  {isEn ? s.titleEn : s.titleRu}
                </option>
              ))}
            </select>
          </label>

          <label className="flex items-center gap-2 pt-5 text-xs">
            <input
              type="checkbox"
              checked={Boolean(state.preferences.hideXp)}
              onChange={(e) => onUpdatePreferences({ hideXp: e.target.checked })}
            />
            <span>{isEn ? 'Hide XP badges' : 'Скрыть бейджи XP'}</span>
          </label>
        </div>
      </div>

      <div className="ve-surface rounded-2xl border p-5 space-y-4">
        <div>
          <h3 className="text-base font-semibold">{isEn ? 'User profiles (isolated by ID)' : 'Профили пользователей (изоляция по ID)'}</h3>
          <p className="ve-muted text-xs">
            {isEn
              ? 'Each profile keeps its own words, mistakes, notes, podcasts, and streak.'
              : 'У каждого профиля свой отдельный словарь, ошибки, заметки, подкасты и стрик.'}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          {state.profiles.map((p) => {
            const active = p.id === state.activeProfileId;
            return (
              <button
                key={p.id}
                onClick={() => onSwitchProfile(p.id)}
                className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                  active ? 've-pill-active' : 've-card'
                }`}
              >
                <div className="font-semibold">
                  {p.avatar} {p.name} <span className="font-normal opacity-75">{p.handle}</span>
                </div>
                <div className="text-[10px] opacity-75">
                  ID: {p.id} · {p.level}
                </div>
              </button>
            );
          })}
        </div>

        <form onSubmit={handleSaveProfile} className="grid gap-2 border-t pt-3 sm:grid-cols-3" style={{ borderColor: 'var(--border-hairline)' }}>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder={isEn ? 'Profile name' : 'Имя профиля'}
            className="ve-input rounded-xl border px-3 py-2 text-sm"
          />
          <input
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder={isEn ? '@handle' : '@handle (уникальный тег)'}
            className="ve-input rounded-xl border px-3 py-2 text-sm"
          />
          <div className="flex items-center gap-1.5">
            {AVATAR_OPTIONS.map((em) => (
              <button
                type="button"
                key={em}
                onClick={() => setAvatar(em)}
                className={`h-9 w-9 rounded-xl border text-sm ${
                  avatar === em ? 've-pill-active' : 've-card'
                }`}
              >
                {em}
              </button>
            ))}
          </div>
          <select
            value={activeProfile?.level || 'B2'}
            onChange={(e) => onUpdateProfile(activeProfile.id, { level: e.target.value })}
            className="ve-input rounded-xl border px-3 py-2 text-sm"
          >
            {LEVELS.map((l) => (
              <option key={l.value} value={l.value}>
                {l.label}
              </option>
            ))}
          </select>
          <button className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium sm:col-span-2 sm:w-fit">
            {isEn ? 'Save profile' : 'Сохранить профиль'}
          </button>
        </form>

        <form onSubmit={handleCreateProfile} className="grid gap-2 border-t pt-3 sm:grid-cols-3" style={{ borderColor: 'var(--border-hairline)' }}>
          <input
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder={isEn ? 'New friend name' : 'Новый друг (имя)'}
            className="ve-input rounded-xl border px-3 py-2 text-sm"
          />
          <input
            value={newHandle}
            onChange={(e) => setNewHandle(e.target.value)}
            placeholder={isEn ? '@handle (optional)' : '@тег (опционально)'}
            className="ve-input rounded-xl border px-3 py-2 text-sm"
          />
          <button className="ve-btn-ghost rounded-xl border px-4 py-2 text-sm font-medium">
            {isEn ? '+ Add profile' : '+ Добавить профиль'}
          </button>
        </form>
      </div>

      <div className="ve-surface rounded-2xl border p-5 space-y-3">
        <h3 className="text-sm font-semibold">{isEn ? 'Data & Backup' : 'Данные и бэкап'}</h3>
        <div className="flex flex-wrap gap-2">
          <button onClick={onExport} className="ve-pill-active rounded-xl border px-4 py-2 text-xs font-medium">
            {isEn ? 'Export JSON' : 'Экспорт JSON'}
          </button>
          <button type="button" onClick={() => fileRef.current?.click()} className="ve-btn-ghost rounded-xl border px-4 py-2 text-xs font-medium">
            {isEn ? 'Import JSON' : 'Импорт JSON'}
          </button>
          <input ref={fileRef} type="file" accept="application/json" onChange={handleFileImport} className="hidden" />
          <button
            onClick={() => {
              onClearTranslationCache();
              setMsg(isEn ? 'Translation cache cleared' : 'Кэш переводов очищен');
            }}
            className="ve-btn-ghost rounded-xl border px-4 py-2 text-xs"
          >
            {isEn ? 'Clear translation cache' : 'Очистить кэш переводов'} ({Object.keys(state.translationCache || {}).length})
          </button>
          <button
            onClick={onReset}
            className="rounded-xl border border-rose-300/60 bg-rose-500/15 px-4 py-2 text-xs font-medium text-rose-500"
          >
            {isEn ? 'Reset all data' : 'Сбросить всё до нуля'}
          </button>
        </div>
      <div className="ve-surface rounded-2xl border p-5 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-base font-semibold">
              {isEn ? 'Accounts & Cloud Sync' : 'Аккаунты и облачная синхронизация'}
            </h3>
            <p className="ve-muted text-xs">
              {isEn
                ? `Group: ${groupCode} · Status: ${syncStatus}${lastSyncedAt ? ` · ${lastSyncedAt}` : ''}`
                : `Группа: ${groupCode} · Статус: ${syncStatus}${lastSyncedAt ? ` · ${lastSyncedAt}` : ''}`}
            </p>
          </div>
          <div className="flex gap-2">
            {onSyncNow && (
              <button type="button" onClick={onSyncNow} className="ve-btn-ghost rounded-xl border px-3 py-1.5 text-xs">
                {isEn ? 'Sync now' : 'Синхронизировать'}
              </button>
            )}
            {onOpenAuthGate && (
              <button type="button" onClick={onOpenAuthGate} className="ve-pill-active rounded-xl border px-3.5 py-1.5 text-xs font-medium">
                {isEn ? 'Switch / Create @handle' : 'Сменить / Создать @ник'}
              </button>
            )}
          </div>
        </div>
      </div>

      </div>
    </div>
  );
}
