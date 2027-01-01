import { useEffect, useMemo, useRef, useState } from 'react';
import { getListeningClips } from '../data/listening';
import { SHADOWING_CLIPS_BY_LEVEL } from '../data/mockData';

const TFNS_OPTIONS = [
  { value: 'true', ru: 'True (Верно)', en: 'True' },
  { value: 'false', ru: 'False (Неверно)', en: 'False' },
  { value: 'not_stated', ru: 'Not stated (Не сказано)', en: 'Not stated' },
];

function normalizeAnswer(val) {
  return String(val || '')
    .toLowerCase()
    .replace(/[.,!?;:'"’`()-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function buildFallbackClips(level) {
  const raw = SHADOWING_CLIPS_BY_LEVEL[level] || SHADOWING_CLIPS_BY_LEVEL.B2 || [];
  return raw.map((item) => ({
    id: item.id,
    titleRu: item.phrase,
    titleEn: item.phrase,
    speaker: '',
    origin: '',
    audioUrl: '',
    focusRu: 'Shadowing / базовая фраза',
    focusEn: 'Shadowing / basic phrase',
    chunks: [],
    transcript: item.phrase,
    translationRu: item.translation,
    translation: item.translation,
    mcq: [],
    tfns: [],
    gaps: [],
  }));
}

export default function ListeningPage({
  level = 'A1',
  completedClips = [],
  hideXp = false,
  uiLang = 'ru',
  onCompleteClip,
  onOpenPodcast,
  onSaveToVocab,
}) {
  const isEn = uiLang === 'en';
  const normalizedLevel = String(level || 'A1').trim().toUpperCase();
  const isEnglishFirst = normalizedLevel === 'A1' || normalizedLevel === 'A2';
  const audioRef = useRef(null);

  const clips = useMemo(() => {
    const loaded = getListeningClips(normalizedLevel);
    if (Array.isArray(loaded) && loaded.length > 0) {
      return loaded;
    }
    return buildFallbackClips(normalizedLevel);
  }, [normalizedLevel]);

  const [activeIndex, setActiveIndex] = useState(0);
  const [rate, setRate] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioError, setAudioError] = useState('');
  const [showText, setShowText] = useState(false);
  const [showRu, setShowRu] = useState(false);

  const [mcqAnswers, setMcqAnswers] = useState({});
  const [tfnsAnswers, setTfnsAnswers] = useState({});
  const [gapDrafts, setGapDrafts] = useState({});
  const [gapChecked, setGapChecked] = useState({});

  const [voices, setVoices] = useState([]);
  const [voiceUri, setVoiceUri] = useState('');

  const resetAnswers = () => {
    setMcqAnswers({});
    setTfnsAnswers({});
    setGapDrafts({});
    setGapChecked({});
  };

  useEffect(() => {
    setActiveIndex(0);
    setShowText(false);
    setShowRu(false);
    setAudioError('');
    setIsPlaying(false);
    resetAnswers();
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
    }
  }, [normalizedLevel]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices().filter((v) => v.lang.startsWith('en'));
      setVoices(list);
      if (list.length > 0) {
        setVoiceUri((prev) => {
          if (prev && list.some((v) => v.voiceURI === prev)) return prev;
          const preferred =
            list.find((v) => /natural|google|aria|samantha/i.test(v.name)) || list[0];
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

  const clip = clips[activeIndex] || clips[0];
  const done = clip ? completedClips.includes(clip.id) : false;

  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = rate;
    }
  }, [rate, clip?.id]);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const speakFallback = (text) => {
    if (!text || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    stopSpeech();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = rate;
    const chosen = voices.find((v) => v.voiceURI === voiceUri);
    if (chosen) utter.voice = chosen;
    utter.onstart = () => setIsPlaying(true);
    utter.onend = () => setIsPlaying(false);
    utter.onerror = () => setIsPlaying(false);
    window.speechSynthesis.speak(utter);
  };

  const handleTogglePlay = async () => {
    if (!clip) return;
    setAudioError('');

    if (clip.audioUrl && audioRef.current) {
      try {
        if (isPlaying) {
          audioRef.current.pause();
          setIsPlaying(false);
        } else {
          audioRef.current.playbackRate = rate;
          await audioRef.current.play();
          setIsPlaying(true);
        }
        return;
      } catch {
        setAudioError(
          isEn
            ? 'Audio file failed to load; using browser fallback.'
            : 'Не удалось проиграть MP3, включён запасной голос браузера.'
        );
      }
    }

    if (isPlaying) {
      stopSpeech();
      setIsPlaying(false);
    } else {
      speakFallback(clip.transcript || clip.titleEn);
    }
  };

  const handleRestart = () => {
    stopSpeech();
    setIsPlaying(false);
    if (audioRef.current) {
      audioRef.current.currentTime = 0;
    }
  };

  const selectClip = (idx) => {
    stopSpeech();
    setIsPlaying(false);
    setAudioError('');
    setShowText(false);
    resetAnswers();
    setActiveIndex(idx);
  };

  const mcqScore = (clip?.mcq || []).reduce((acc, q) => {
    const key = `${clip.id}:${q.id}`;
    return acc + (mcqAnswers[key] === q.answerIndex ? 1 : 0);
  }, 0);

  const tfnsScore = (clip?.tfns || []).reduce((acc, q) => {
    const key = `${clip.id}:${q.id}`;
    return acc + (tfnsAnswers[key] === q.answer ? 1 : 0);
  }, 0);

  const gapScore = (clip?.gaps || []).reduce((acc, g) => {
    const key = `${clip.id}:${g.id}`;
    const draft = normalizeAnswer(gapDrafts[key]);
    const ok = Array.isArray(g.accepted) && g.accepted.some((a) => normalizeAnswer(a) === draft);
    return acc + (gapChecked[key] && ok ? 1 : 0);
  }, 0);

  const totalQuestions =
    (clip?.mcq?.length || 0) + (clip?.tfns?.length || 0) + (clip?.gaps?.length || 0);
  const totalCorrect = mcqScore + tfnsScore + gapScore;

  const translationRu = clip?.translationRu || clip?.translation || '';
  const focusEn = clip?.focusEn || clip?.focusRu || '';
  const focusRu = clip?.focusRu || '';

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
              ? 'Use local MP3 clips with speed controls, hidden transcript, and active comprehension tasks.'
              : 'Готовые MP3 без платных API: контроль скорости, скрытый текст и задания на понимание.'}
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

      <div className="ve-surface rounded-2xl border p-4 sm:p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">
              {isEn ? 'Listening' : 'Аудирование'} · {normalizedLevel}
            </h2>
            <p className="ve-muted text-xs">
              {isEn
                ? `Completed clips: ${completedClips.length}`
                : `Пройдено клипов: ${completedClips.length}`}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <select
              value={rate}
              onChange={(e) => setRate(Number(e.target.value))}
              className="ve-input rounded-full border px-2.5 py-1 text-xs"
            >
              <option value={0.75}>0.75x</option>
              <option value={1}>1x</option>
              <option value={1.15}>1.15x</option>
            </select>
            {!clip?.audioUrl && voices.length > 0 && (
              <select
                value={voiceUri}
                onChange={(e) => setVoiceUri(e.target.value)}
                className="ve-input max-w-[180px] rounded-full border px-2.5 py-1 text-xs"
              >
                {voices.map((v) => (
                  <option key={v.voiceURI} value={v.voiceURI}>
                    {v.name}
                  </option>
                ))}
              </select>
            )}
            <button
              type="button"
              onClick={() => setShowRu((s) => !s)}
              className={`rounded-full border px-3 py-1 text-xs transition ${
                showRu ? 've-pill-active' : 've-pill'
              }`}
            >
              {showRu ? 'Hide RU' : 'Show RU'}
            </button>
            <button
              type="button"
              onClick={() => setShowText((s) => !s)}
              className="ve-pill-active rounded-full border px-3 py-1 text-xs"
            >
              {showText
                ? isEn ? 'Hide transcript' : 'Скрыть текст'
                : isEn ? 'Show transcript' : 'Показать текст'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {clips.map((item, idx) => {
            const isActive = idx === activeIndex;
            const isDone = completedClips.includes(item.id);
            const tabTitle = isEnglishFirst
              ? item.titleEn || item.titleRu
              : showRu
                ? item.titleRu || item.titleEn
                : item.titleEn || item.titleRu;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => selectClip(idx)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                  isActive ? 've-pill-active' : 've-card hover:opacity-85'
                }`}
              >
                {idx + 1}. {tabTitle}
                {isDone ? ' ✓' : ''}
              </button>
            );
          })}
        </div>

        {clip && (
          <div className="space-y-4">
            <div className="ve-card rounded-xl border p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold">
                    {clip.titleEn || clip.titleRu}
                  </div>
                  <div className="ve-muted text-xs">
                    {[clip.speaker, clip.origin, isEnglishFirst ? focusEn : focusRu || focusEn]
                      .filter(Boolean)
                      .join(' · ')}
                  </div>
                  {isEnglishFirst && showRu && focusRu && focusRu !== focusEn && (
                    <div className="ve-muted text-[11px]">{focusRu}</div>
                  )}
                </div>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={handleTogglePlay}
                    className="ve-btn-ghost rounded-xl border px-3 py-1.5 text-xs font-medium"
                  >
                    {isPlaying
                      ? `❚❚ ${isEn ? 'Pause' : 'Пауза'}`
                      : `▶ ${isEn ? 'Play' : 'Слушать'}`}
                  </button>
                  <button
                    type="button"
                    onClick={handleRestart}
                    className="ve-btn-ghost rounded-xl border px-3 py-1.5 text-xs"
                  >
                    ↺ {isEn ? 'Restart' : 'Сначала'}
                  </button>
                  <button
                    type="button"
                    onClick={() => onCompleteClip?.(clip.id)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium ${
                      done
                        ? 'border-emerald-300/60 bg-emerald-500/15 text-emerald-500'
                        : 've-btn-primary'
                    }`}
                  >
                    {done
                      ? isEn ? '✓ Done' : '✓ Пройдено'
                      : `${isEn ? 'Mark done' : 'Отметить'}${hideXp ? '' : ' (+10 XP)'}`}
                  </button>
                </div>
              </div>

              {clip.audioUrl && (
                <audio
                  ref={audioRef}
                  src={clip.audioUrl}
                  preload="metadata"
                  controls
                  className="w-full"
                  onPlay={() => setIsPlaying(true)}
                  onPause={() => setIsPlaying(false)}
                  onEnded={() => setIsPlaying(false)}
                  onError={() =>
                    setAudioError(
                      isEn
                        ? 'Check that the MP3 exists in public/audio/listening/.'
                        : 'Проверь, что MP3 лежит в public/audio/listening/.'
                    )
                  }
                />
              )}

              {audioError && <div className="text-xs text-amber-500">{audioError}</div>}

              {Array.isArray(clip.chunks) && clip.chunks.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                  <span className="ve-muted text-[11px]">
                    {isEn ? 'Key chunks:' : 'Опорные связки:'}
                  </span>
                  {clip.chunks.map((chunk) => (
                    <button
                      key={chunk}
                      type="button"
                      onClick={() =>
                        onSaveToVocab?.({
                          word: chunk,
                          translation: translationRu,
                          example: clip.transcript || '',
                          level: normalizedLevel,
                        })
                      }
                      className="ve-pill rounded-full border px-2.5 py-0.5 text-[11px]"
                    >
                      {chunk} {onSaveToVocab ? '+' : ''}
                    </button>
                  ))}
                </div>
              )}

              {showText && (
                <div
                  className="ve-surface rounded-lg border p-3 space-y-2 text-xs"
                  style={{ borderColor: 'var(--border-hairline)' }}
                >
                  <div className="font-medium leading-relaxed whitespace-pre-line">
                    {clip.transcript || clip.transcriptNoteRu}
                  </div>
                  {showRu && translationRu && translationRu !== (clip.transcript || clip.transcriptNoteRu) && (
                    <div
                      className="ve-muted border-t pt-2 leading-relaxed whitespace-pre-line"
                      style={{ borderColor: 'var(--border-hairline)' }}
                    >
                      {translationRu}
                    </div>
                  )}
                </div>
              )}
            </div>

            {totalQuestions > 0 && (
              <div className="flex items-center justify-between text-xs ve-muted px-1">
                <span>
                  {isEn ? 'Comprehension check' : 'Проверка понимания'}: {totalCorrect} / {totalQuestions}
                </span>
              </div>
            )}

            {/* 1. MCQ (3 options) */}
            {Array.isArray(clip.mcq) && clip.mcq.length > 0 && (
              <div className="ve-card rounded-xl border p-4 space-y-3">
                <h3 className="text-sm font-semibold">
                  1. {isEn ? 'Multiple Choice' : 'Выбор ответа (3 варианта)'}
                </h3>
                <div className="space-y-3">
                  {clip.mcq.map((q) => {
                    const key = `${clip.id}:${q.id}`;
                    const chosen = mcqAnswers[key];
                    const answered = chosen !== undefined;
                    const optionsEn = q.optionsEn || q.options || [];
                    const optionsRu = q.optionsRu || [];
                    const questionEn = q.questionEn || q.questionRu || '';
                    const questionRu = q.questionRu || '';
                    const explanationEn = q.explanationEn || q.explanationRu || '';
                    const explanationRu = q.explanationRu || '';

                    return (
                      <div key={q.id} className="space-y-1.5 text-xs">
                        <div className="space-y-0.5">
                          <div className="font-medium">
                            {isEnglishFirst ? questionEn : showRu ? questionRu || questionEn : questionEn}
                          </div>
                          {isEnglishFirst && showRu && questionRu && questionRu !== questionEn && (
                            <div className="ve-muted text-[11px]">{questionRu}</div>
                          )}
                        </div>
                        <div className="grid gap-1.5 sm:grid-cols-3">
                          {optionsEn.map((optEn, idx) => {
                            const optRu = optionsRu[idx];
                            const isRight = answered && idx === q.answerIndex;
                            const isWrong = chosen === idx && idx !== q.answerIndex;
                            let cls = 've-surface hover:opacity-90';
                            if (isRight) cls = 'border-emerald-500 bg-emerald-500/10';
                            else if (isWrong) cls = 'border-rose-500 bg-rose-500/10';
                            return (
                              <button
                                key={`${q.id}-${idx}`}
                                type="button"
                                onClick={() => setMcqAnswers((p) => ({ ...p, [key]: idx }))}
                                className={`rounded-lg border px-3 py-2 text-left transition ${cls}`}
                              >
                                <div>{optEn}</div>
                                {showRu && optRu && optRu !== optEn && (
                                  <div className="ve-muted text-[11px] mt-0.5">{optRu}</div>
                                )}
                              </button>
                            );
                          })}
                        </div>
                        {answered && (explanationEn || explanationRu) && (
                          <div className="space-y-0.5">
                            <div className="ve-muted">
                              {isEnglishFirst ? explanationEn : showRu ? explanationRu || explanationEn : explanationEn}
                            </div>
                            {isEnglishFirst && showRu && explanationRu && explanationRu !== explanationEn && (
                              <div className="ve-muted text-[11px]">{explanationRu}</div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 2. True / False / Not Stated */}
            {Array.isArray(clip.tfns) && clip.tfns.length > 0 && (
              <div className="ve-card rounded-xl border p-4 space-y-3">
                <h3 className="text-sm font-semibold">2. True / False / Not Stated</h3>
                <div className="space-y-3">
                  {clip.tfns.map((q) => {
                    const key = `${clip.id}:${q.id}`;
                    const chosen = tfnsAnswers[key];
                    const answered = chosen !== undefined;
                    const statementEn = q.statementEn || q.statementRu || '';
                    const statementRu = q.statementRu || '';
                    const explanationEn = q.explanationEn || q.explanationRu || '';
                    const explanationRu = q.explanationRu || '';

                    return (
                      <div key={q.id} className="space-y-1.5 text-xs">
                        <div className="space-y-0.5">
                          <div className="font-medium">
                            {isEnglishFirst ? statementEn : showRu ? statementRu || statementEn : statementEn}
                          </div>
                          {isEnglishFirst && showRu && statementRu && statementRu !== statementEn && (
                            <div className="ve-muted text-[11px]">{statementRu}</div>
                          )}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {TFNS_OPTIONS.map((opt) => {
                            const isRight = answered && opt.value === q.answer;
                            const isWrong = chosen === opt.value && opt.value !== q.answer;
                            let cls = 've-surface hover:opacity-90';
                            if (isRight) cls = 'border-emerald-500 bg-emerald-500/10';
                            else if (isWrong) cls = 'border-rose-500 bg-rose-500/10';
                            return (
                              <button
                                key={opt.value}
                                type="button"
                                onClick={() => setTfnsAnswers((p) => ({ ...p, [key]: opt.value }))}
                                className={`rounded-lg border px-3 py-1.5 transition ${cls}`}
                              >
                                {isEnglishFirst ? opt.en : showRu ? opt.ru : opt.en}
                              </button>
                            );
                          })}
                        </div>
                        {answered && (explanationEn || explanationRu) && (
                          <div className="space-y-0.5">
                            <div className="ve-muted">
                              {isEnglishFirst ? explanationEn : showRu ? explanationRu || explanationEn : explanationEn}
                            </div>
                            {isEnglishFirst && showRu && explanationRu && explanationRu !== explanationEn && (
                              <div className="ve-muted text-[11px]">{explanationRu}</div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* 3. Gap-fill */}
            {Array.isArray(clip.gaps) && clip.gaps.length > 0 && (
              <div className="ve-card rounded-xl border p-4 space-y-3">
                <h3 className="text-sm font-semibold">
                  3. {isEn ? 'Gap-fill' : 'Впиши пропущенное'}
                </h3>
                <div className="space-y-3">
                  {clip.gaps.map((g) => {
                    const key = `${clip.id}:${g.id}`;
                    const draft = gapDrafts[key] || '';
                    const checked = Boolean(gapChecked[key]);
                    const isOk =
                      Array.isArray(g.accepted) &&
                      g.accepted.some((a) => normalizeAnswer(a) === normalizeAnswer(draft));
                    const hintEn = g.hintEn || g.hintRu || '';
                    const hintRu = g.hintRu || '';

                    return (
                      <div key={g.id} className="space-y-2 text-xs">
                        <div className="flex flex-wrap items-center gap-1.5 font-medium">
                          <span>{g.before}</span>
                          <input
                            type="text"
                            value={draft}
                            onChange={(e) => {
                              setGapDrafts((p) => ({ ...p, [key]: e.target.value }));
                              setGapChecked((p) => ({ ...p, [key]: false }));
                            }}
                            placeholder={isEn ? '1–3 words' : '1–3 слова'}
                            className="ve-input w-40 rounded-lg border px-2.5 py-1 text-xs outline-none"
                          />
                          <span>{g.after}</span>
                        </div>
                        {(hintEn || hintRu) && (
                          <div className="space-y-0.5">
                            <div className="ve-muted">
                              {isEnglishFirst ? hintEn : showRu ? hintRu || hintEn : hintEn}
                            </div>
                            {isEnglishFirst && showRu && hintRu && hintRu !== hintEn && (
                              <div className="ve-muted text-[11px]">{hintRu}</div>
                            )}
                          </div>
                        )}
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setGapChecked((p) => ({ ...p, [key]: true }))}
                            className="ve-btn-ghost rounded-lg border px-3 py-1 text-xs"
                          >
                            {isEn ? 'Check' : 'Проверить'}
                          </button>
                          {checked && (
                            <span
                              className={`font-medium ${
                                isOk ? 'text-emerald-600' : 'text-rose-500'
                              }`}
                            >
                              {isOk
                                ? isEn ? 'Correct' : 'Верно'
                                : `${isEn ? 'Expected' : 'Эталон'}: ${(g.accepted || []).join(' / ')}`}
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
