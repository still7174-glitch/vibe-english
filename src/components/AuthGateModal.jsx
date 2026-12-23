import { useEffect, useState } from 'react';
import { AVATAR_OPTIONS, LEVELS } from '../data/mockData';
import {
  DEFAULT_GROUP_CODE,
  isCloudConfigured,
  listGroupProfiles,
  normalizeHandle,
} from '../lib/syncClient';

export default function AuthGateModal({
  open,
  forced = false,
  onClose,
  profiles,
  activeProfileId,
  groupCode,
  onChangeGroupCode,
  onSelectExisting,
  onCreateOrJoinCloud,
  onContinueLocalGuest,
  uiLang,
}) {
  const isEn = uiLang === 'en';
  const cloudReady = isCloudConfigured();

  const [mode, setMode] = useState('create');
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [pin, setPin] = useState('');
  const [avatar, setAvatar] = useState('✦');
  const [level, setLevel] = useState('B1');
  const [remoteProfiles, setRemoteProfiles] = useState([]);
  const [loadingRemote, setLoadingRemote] = useState(false);
  const [pinPromptFor, setPinPromptFor] = useState(null);
  const [pinInput, setPinInput] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open || !cloudReady) return;
    let cancelled = false;
    setLoadingRemote(true);
    listGroupProfiles(groupCode || DEFAULT_GROUP_CODE)
      .then((rows) => {
        if (!cancelled) setRemoteProfiles(Array.isArray(rows) ? rows : []);
      })
      .catch(() => {
        if (!cancelled) setRemoteProfiles([]);
      })
      .finally(() => {
        if (!cancelled) setLoadingRemote(false);
      });
    return () => {
      cancelled = true;
    };
  }, [open, cloudReady, groupCode]);

  if (!open) return null;

  const tryEnterProfile = (prof) => {
    setError('');
    if (prof.pin && String(prof.pin).trim()) {
      setPinPromptFor(prof);
      setPinInput('');
      return;
    }
    onSelectExisting(prof);
    onClose();
  };

  const handleConfirmPin = (e) => {
    e.preventDefault();
    if (!pinPromptFor) return;
    if (pinInput.trim() !== String(pinPromptFor.pin).trim()) {
      setError(isEn ? 'Wrong PIN' : 'Неверный PIN');
      return;
    }
    const target = pinPromptFor;
    setPinPromptFor(null);
    setPinInput('');
    onSelectExisting(target);
    onClose();
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) {
      setError(isEn ? 'Enter your name' : 'Введи имя');
      return;
    }
    const norm = normalizeHandle(handle || name);
    if (!norm) {
      setError(isEn ? 'Enter a valid @handle' : 'Укажи корректный @ник');
      return;
    }
    try {
      await onCreateOrJoinCloud({
        name: name.trim(),
        handle: norm,
        pin: pin.trim(),
        avatar,
        level,
        groupCode: (groupCode || DEFAULT_GROUP_CODE).trim(),
      });
      onClose();
    } catch (err) {
      setError(err?.message || (isEn ? 'Failed to save profile' : 'Не удалось сохранить профиль'));
    }
  };

  const combinedList = (() => {
    const map = new Map();
    for (const r of remoteProfiles) map.set(r.id, { ...r, source: 'cloud' });
    for (const p of profiles) {
      if (!map.has(p.id)) map.set(p.id, { ...p, source: 'local' });
    }
    return Array.from(map.values());
  })();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
      <div className="ve-surface w-full max-w-lg space-y-4 rounded-2xl border p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">
              {forced
                ? (isEn ? 'Choose or create your profile' : 'Выбери или создай свой профиль')
                : (isEn ? 'Profiles & Cloud Sync' : 'Профили и облачная синхронизация')}
            </h2>
            <p className="ve-muted text-xs">
              {cloudReady
                ? (isEn
                    ? 'No email or SMS. Join with @handle + optional PIN to keep progress in sync.'
                    : 'Без почты и SMS: вход по @нику + опциональный PIN, чтобы прогресс не смешивался.')
                : (isEn
                    ? 'Running in local browser mode (JSON export/import available in Settings).'
                    : 'Работает локальный режим браузера (экспорт/импорт JSON в Настройках).')}
            </p>
          </div>
          {!forced && (
            <button
              type="button"
              onClick={onClose}
              className="ve-btn-ghost rounded-lg border px-2.5 py-1 text-xs"
            >
              ✕
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setMode('create')}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
              mode === 'create' ? 've-pill-active' : 've-pill'
            }`}
          >
            {isEn ? 'Create / Enter by @handle' : 'Создать / Войти по @нику'}
          </button>
          <button
            type="button"
            onClick={() => setMode('list')}
            className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
              mode === 'list' ? 've-pill-active' : 've-pill'
            }`}
          >
            {isEn ? `Group profiles (${combinedList.length})` : `Профили группы (${combinedList.length})`}
          </button>
          <input
            value={groupCode}
            onChange={(e) => onChangeGroupCode(e.target.value)}
            placeholder={isEn ? 'Group code' : 'Код группы'}
            className="ve-input ml-auto w-36 rounded-xl border px-2.5 py-1.5 text-xs"
          />
        </div>

        {pinPromptFor ? (
          <form onSubmit={handleConfirmPin} className="ve-card space-y-3 rounded-xl border p-4">
            <div className="text-sm font-medium">
              {pinPromptFor.avatar || '✦'} {pinPromptFor.name} ({pinPromptFor.handle})
            </div>
            <input
              type="password"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder={isEn ? 'Enter PIN' : 'Введи PIN'}
              className="ve-input w-full rounded-xl border px-3 py-2 text-sm"
              autoFocus
            />
            <div className="flex gap-2">
              <button type="submit" className="ve-btn-primary rounded-xl border px-4 py-2 text-xs font-medium">
                {isEn ? 'Unlock' : 'Войти'}
              </button>
              <button
                type="button"
                onClick={() => setPinPromptFor(null)}
                className="ve-btn-ghost rounded-xl border px-3 py-2 text-xs"
              >
                {isEn ? 'Back' : 'Назад'}
              </button>
            </div>
          </form>
        ) : mode === 'create' ? (
          <form onSubmit={handleCreateSubmit} className="space-y-3">
            <div className="grid gap-2 sm:grid-cols-2">
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder={isEn ? 'Your name' : 'Имя'}
                className="ve-input rounded-xl border px-3 py-2 text-sm"
              />
              <input
                value={handle}
                onChange={(e) => setHandle(e.target.value)}
                placeholder="@handle"
                className="ve-input rounded-xl border px-3 py-2 text-sm"
              />
              <input
                value={pin}
                onChange={(e) => setPin(e.target.value)}
                placeholder={isEn ? 'Optional 4-digit PIN' : 'PIN (опционально, 4 цифры)'}
                className="ve-input rounded-xl border px-3 py-2 text-sm"
              />
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="ve-input rounded-xl border px-3 py-2 text-sm"
              >
                {LEVELS.map((l) => {
                  const val = typeof l === 'string' ? l : l.value;
                  const label = typeof l === 'string' ? l : (l.label || l.value);
                  return (
                    <option key={val} value={val}>
                      {label}
                    </option>
                  );
                })}
              </select>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {AVATAR_OPTIONS.map((av) => (
                <button
                  key={av}
                  type="button"
                  onClick={() => setAvatar(av)}
                  className={`h-8 w-8 rounded-lg border text-sm ${
                    avatar === av ? 've-pill-active' : 've-card'
                  }`}
                >
                  {av}
                </button>
              ))}
            </div>
            <button type="submit" className="ve-btn-primary w-full rounded-xl border py-2.5 text-xs font-medium">
              {isEn ? 'Save & continue' : 'Сохранить и войти'}
            </button>
          </form>
        ) : (
          <div className="max-h-64 space-y-2 overflow-y-auto">
            {loadingRemote && (
              <div className="ve-muted text-xs">
                {isEn ? 'Loading group profiles...' : 'Загружаю профили группы...'}
              </div>
            )}
            {combinedList.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => tryEnterProfile(p)}
                className={`ve-card flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                  p.id === activeProfileId ? 'ring-1 ring-purple-400/60' : ''
                }`}
              >
                <div>
                  <div className="text-sm font-medium">
                    {p.avatar || '✦'} {p.name}{' '}
                    <span className="ve-muted text-xs font-normal">{p.handle}</span>
                  </div>
                  <div className="ve-muted text-[11px]">
                    {p.source === 'cloud' ? (isEn ? 'Cloud' : 'Облако') : (isEn ? 'Local' : 'Локально')}
                    {p.pin ? ' · PIN' : ''}
                  </div>
                </div>
                <span className="ve-accent-text text-xs">{isEn ? 'Enter →' : 'Войти →'}</span>
              </button>
            ))}
          </div>
        )}

        {forced && onContinueLocalGuest && (
          <button
            type="button"
            onClick={() => {
              onContinueLocalGuest();
              onClose();
            }}
            className="ve-btn-ghost w-full rounded-xl border py-2 text-xs"
          >
            {isEn ? 'Continue in local mode for now' : 'Продолжить локально без облака'}
          </button>
        )}

        {error && <div className="text-xs text-rose-400">{error}</div>}
      </div>
    </div>
  );
}
