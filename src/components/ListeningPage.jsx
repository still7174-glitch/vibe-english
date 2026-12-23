import { useEffect, useState } from 'react';
import { SHADOWING_CLIPS_BY_LEVEL } from '../data/mockData';

export default function ListeningPage({
  level,
  completedClips,
  hideXp,
  uiLang,
  onCompleteClip,
  onOpenPodcast,
}) {
  const isEn = uiLang === 'en';
  const clips = SHADOWING_CLIPS_BY_LEVEL[level] || SHADOWING_CLIPS_BY_LEVEL.B2;
  const [showText, setShowText] = useState(false);
  const [rate, setRate] = useState(0.95);
  const [voices, setVoices] = useState([]);
  const [voiceUri, setVoiceUri] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
      setVoices(list);
      if (list.length > 0) {
        setVoiceUri((prev) => {
          if (prev && list.some((v) => v.voiceURI === prev)) return prev;
          const preferred = list.find((v) => /natural|google|aria|samantha/i.test(v.name)) || list[0];
          return preferred.voiceURI;
        });
      }
    };
    loadVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', loadVoices);
    };
  }, []);

  const speak = (text) => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = rate;
    const chosen = voices.find((v) => v.voiceURI === voiceUri);
    if (chosen) utter.voice = chosen;
    window.speechSynthesis.speak(utter);
  };

  return (
    <div className="space-y-4">
      <div className="ve-hero flex flex-col gap-3 rounded-2xl border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="ve-accent-text text-xs font-semibold uppercase tracking-wider">
            {isEn ? 'External Audio Lab' : 'Внешнее аудио'}
          </div>
          <div className="text-base font-semibold">
            {isEn ? 'Podcasts & Manual Transcript' : 'Подкасты с ручной транскрибацией'}
          </div>
          <p className="ve-muted text-xs">
            {isEn
              ? 'Load an MP3/OGG or direct URL without APIs and keep your transcript beside the player.'
              : 'Загрузи файл/ссылку без API и держи свой текст транскрибации справа от плеера.'}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenPodcast}
          className="ve-btn-primary shrink-0 rounded-xl border px-4 py-2 text-sm font-medium"
        >
          📻 {isEn ? 'Open Podcast' : 'Открыть Подкаст'}
        </button>
      </div>

      <div className="ve-surface rounded-2xl border p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-lg font-semibold">{isEn ? 'Listening' : 'Аудирование'} · {level}</h2>
          <div className="flex flex-wrap gap-2">
            <select value={rate} onChange={(e) => setRate(Number(e.target.value))} className="ve-input rounded-full border px-2.5 py-1 text-xs">
              <option value={0.8}>0.8x</option>
              <option value={0.95}>0.95x</option>
              <option value={1.1}>1.1x</option>
            </select>
            {voices.length > 0 && (
              <select value={voiceUri} onChange={(e) => setVoiceUri(e.target.value)} className="ve-input max-w-[180px] rounded-full border px-2.5 py-1 text-xs">
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>{v.name}</option>
                ))}
              </select>
            )}
            <button onClick={() => setShowText((s) => !s)} className="ve-pill-active rounded-full border px-3 py-1 text-xs">
              {showText ? (isEn ? 'Hide text' : 'Скрыть текст') : (isEn ? 'Show text' : 'Показать текст')}
            </button>
          </div>
        </div>

        <div className="space-y-3">
          {clips.map((clip) => {
            const done = completedClips.includes(clip.id);
            return (
              <div key={clip.id} className="ve-card rounded-xl border p-4 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="ve-accent-text text-xs">{level}</span>
                  <div className="flex gap-2">
                    <button onClick={() => speak(clip.phrase)} className="ve-btn-ghost rounded-xl border px-3 py-1.5 text-xs">
                      ▶ {isEn ? 'Play' : 'Озвучить'}
                    </button>
                    <button
                      onClick={() => onCompleteClip(clip.id)}
                      className={`rounded-xl border px-3 py-1.5 text-xs ${
                        done ? 'border-emerald-300/60 bg-emerald-500/15 text-emerald-500' : 've-btn-primary'
                      }`}
                    >
                      {done ? (isEn ? '✓ Done' : '✓ Пройдено') : `${isEn ? 'Mark done' : 'Отметить'}${hideXp ? '' : ' (+10 XP)'}`}
                    </button>
                  </div>
                </div>
                {showText && (
                  <div>
                    <div className="text-sm font-medium">{clip.phrase}</div>
                    <div className="ve-muted text-xs">{clip.translation}</div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
