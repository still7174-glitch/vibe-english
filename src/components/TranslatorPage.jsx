import { useState } from 'react';

export default function TranslatorPage({ level, cache, uiLang, onCacheTranslation, onSaveWord }) {
  const isEn = uiLang === 'en';
  const [phrase, setPhrase] = useState('');
  const [direction, setDirection] = useState('en|ru');
  const [meaning, setMeaning] = useState('');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState('');

  const handleTranslate = async () => {
    const clean = phrase.trim();
    if (!clean) return;
    const key = `${direction}:${clean.toLowerCase()}`;
    if (cache[key]) {
      setMeaning(cache[key]);
      setStatus(isEn ? 'Loaded from local cache' : 'Из локального кэша (без запроса в сеть)');
      return;
    }
    setLoading(true);
    setStatus(isEn ? 'Translating...' : 'Запрос к MyMemory...');
    try {
      const res = await fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=${direction}`);
      if (!res.ok) throw new Error('network');
      const data = await res.json();
      const translated = data?.responseData?.translatedText || '';
      if (!translated) throw new Error('empty');
      setMeaning(translated);
      onCacheTranslation(key, translated);
      setStatus(isEn ? 'Translated via API and cached' : 'Переведено через API и сохранено в кэш');
    } catch {
      setStatus(isEn ? 'API unavailable — enter translation manually' : 'API недоступен или пустой ответ — впиши перевод вручную');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!phrase.trim() || !meaning.trim()) return;
    onSaveWord({ word: phrase.trim(), translation: meaning.trim(), example: '', level });
    setStatus(isEn ? `Saved to SRS (${level})` : `Сохранено в SRS (${level})`);
    setPhrase('');
    setMeaning('');
  };

  return (
    <div className="ve-surface rounded-2xl border p-5 space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold">{isEn ? 'Context Translator' : 'Контекстный перевод'}</h2>
        <select value={direction} onChange={(e) => setDirection(e.target.value)} className="ve-input rounded-full border px-3 py-1 text-xs">
          <option value="en|ru">EN → RU</option>
          <option value="ru|en">RU → EN</option>
        </select>
      </div>
      <form onSubmit={handleSave} className="space-y-2.5">
        <textarea value={phrase} onChange={(e) => setPhrase(e.target.value)} rows={2} placeholder={isEn ? 'Phrase...' : 'Фраза...'} className="ve-input w-full rounded-xl border p-3 text-sm" />
        <button type="button" onClick={handleTranslate} disabled={loading} className="ve-btn-ghost rounded-xl border px-4 py-2 text-xs font-medium">
          {loading ? (isEn ? 'Translating...' : 'Перевожу...') : (isEn ? 'Translate' : 'Перевести')}
        </button>
        <input value={meaning} onChange={(e) => setMeaning(e.target.value)} placeholder={isEn ? 'Translation' : 'Перевод'} className="ve-input w-full rounded-xl border px-3 py-2 text-sm" />
        <button className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium">{isEn ? `Save to SRS (${level})` : `Сохранить в SRS (${level})`}</button>
      </form>
      {status && <div className="ve-muted text-xs">{status}</div>}
    </div>
  );
}
