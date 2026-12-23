import { useState } from 'react';
import { AVATAR_OPTIONS, LEVELS } from '../data/mockData';
import {
  DEFAULT_GROUP_CODE,
  isCloudConfigured,
  loginAccount,
  normalizeHandle,
  registerAccount,
} from '../lib/syncClient';

function getLevelValue(item) {
  if (typeof item === 'string') return item;
  return item?.value || item?.id || 'B1';
}

function getLevelLabel(item) {
  if (typeof item === 'string') return item;
  return item?.label || item?.value || 'B1';
}

export default function AuthGateModal({
  open,
  forced = false,
  onClose,
  groupCode = DEFAULT_GROUP_CODE,
  onAuthSuccess,
  uiLang = 'ru',
}) {
  const isEn = uiLang === 'en';
  const cloudReady = isCloudConfigured();

  const [mode, setMode] = useState('register'); // 'register' | 'login'
  const [name, setName] = useState('');
  const [handle, setHandle] = useState('');
  const [secret, setSecret] = useState(''); // PIN или пароль
  const [avatar, setAvatar] = useState('✦');
  const [level, setLevel] = useState('B1');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  if (!open) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const cleanHandle = normalizeHandle(handle);
    if (!cleanHandle) {
      setError(isEn ? 'Enter a valid @username' : 'Введи корректный @username');
      return;
    }

    if (!secret.trim()) {
      setError(isEn ? 'Enter a PIN or password' : 'Введи PIN-код или пароль');
      return;
    }

    if (mode === 'register' && !name.trim()) {
      setError(isEn ? 'Enter your name' : 'Введи своё имя');
      return;
    }

    setSubmitting(true);
    try {
      const profile =
        mode === 'register'
          ? await registerAccount({
              name: name.trim(),
              handle: cleanHandle,
              pin: secret.trim(),
              level,
              avatar,
              groupCode: (groupCode || DEFAULT_GROUP_CODE).trim(),
            })
          : await loginAccount({
              handle: cleanHandle,
              pin: secret.trim(),
            });

      if (!profile?.id) {
        throw new Error(isEn ? 'Missing account ID' : 'Не пришёл ID аккаунта');
      }

      onAuthSuccess?.(profile);
      setSecret('');
      onClose?.();
    } catch (err) {
      setError(
        err?.message ||
          (isEn ? 'Authentication failed' : 'Не удалось войти или создать аккаунт')
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-xs">
      <div className="ve-surface w-full max-w-md space-y-4 rounded-2xl border p-5 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold">
              {mode === 'register'
                ? (isEn ? 'Create account' : 'Создать аккаунт')
                : (isEn ? 'Sign in' : 'Войти')}
            </h2>
            <p className="ve-muted text-xs">
              {cloudReady
                ? (isEn
                    ? 'Username + PIN/password. No phone or email.'
                    : 'Юзернейм + PIN/пароль. Без телефона и почты.')
                : (isEn
                    ? 'Cloud sync is not configured.'
                    : 'Облачная синхронизация не настроена.')}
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

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => {
              setMode('register');
              setError('');
            }}
            className={`flex-1 rounded-xl border px-3 py-1.5 text-xs font-medium ${
              mode === 'register' ? 've-pill-active' : 've-pill'
            }`}
          >
            {isEn ? 'Create account' : 'Создать аккаунт'}
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('login');
              setError('');
            }}
            className={`flex-1 rounded-xl border px-3 py-1.5 text-xs font-medium ${
              mode === 'login' ? 've-pill-active' : 've-pill'
            }`}
          >
            {isEn ? 'Sign in' : 'Войти'}
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3">
          {mode === 'register' && (
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={isEn ? 'Your name' : 'Имя'}
              className="ve-input w-full rounded-xl border px-3 py-2 text-sm"
            />
          )}

          <input
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="@username"
            className="ve-input w-full rounded-xl border px-3 py-2 text-sm"
          />

          <input
            type="password"
            value={secret}
            onChange={(e) => setSecret(e.target.value)}
            placeholder={isEn ? 'PIN or password' : 'PIN-код или пароль'}
            className="ve-input w-full rounded-xl border px-3 py-2 text-sm"
          />

          {mode === 'register' && (
            <>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="ve-input w-full rounded-xl border px-3 py-2 text-sm"
              >
                {LEVELS.map((item) => {
                  const val = getLevelValue(item);
                  return (
                    <option key={val} value={val}>
                      {getLevelLabel(item)}
                    </option>
                  );
                })}
              </select>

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
            </>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="ve-btn-primary w-full rounded-xl border py-2.5 text-xs font-medium disabled:opacity-60"
          >
            {submitting
              ? (isEn ? 'Please wait...' : 'Подожди...')
              : mode === 'register'
                ? (isEn ? 'Create & enter' : 'Создать и войти')
                : (isEn ? 'Sign in' : 'Войти')}
          </button>
        </form>

        {error && <div className="text-xs text-rose-400">{error}</div>}
      </div>
    </div>
  );
}
