import React, { useEffect, useMemo, useRef, useState } from 'react';
import { getListeningClips } from '../data/listening';

const RATES = [0.75, 1, 1.25];

export default function ListeningPage({ level = 'A1', onCompleteClip }) {
  const normalizedLevel = String(level || 'A1').trim().toUpperCase();
  const clips = useMemo(() => getListeningClips(normalizedLevel), [normalizedLevel]);

  const [clipIndex, setClipIndex] = useState(0);
  const [showRu, setShowRu] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1);

  const [mcqAnswers, setMcqAnswers] = useState({});
  const [tfnsAnswers, setTfnsAnswers] = useState({});
  const [gapValues, setGapValues] = useState({});
  const [gapChecked, setGapChecked] = useState({});

  const audioRef = useRef(null);
  const clip = clips[clipIndex] || clips[0] || null;

  useEffect(() => {
    setClipIndex(0);
    setShowTranscript(false);
    setMcqAnswers({});
    setTfnsAnswers({});
    setGapValues({});
    setGapChecked({});
  }, [normalizedLevel]);

  useEffect(() => {
    setShowTranscript(false);
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.playbackRate = playbackRate;
    }
  }, [clip?.id, playbackRate]);

  if (!clip) {
    return (
      <div className="p-6">
        <p>No listening clips found for level {normalizedLevel}.</p>
      </div>
    );
  }

  const focusEn = clip.focusEn || clip.focusRu || '';
  const focusRu = clip.focusRu || '';
  const transcriptText = clip.transcript || '';

  const handleRestart = () => {
    if (!audioRef.current) return;
    audioRef.current.currentTime = 0;
    audioRef.current.play().catch(() => {});
  };

  const handleCheckGap = (gap) => {
    const raw = (gapValues[gap.id] || '').trim().toLowerCase();
    const accepted = (gap.accepted || []).map((item) => String(item).trim().toLowerCase());
    setGapChecked((prev) => ({
      ...prev,
      [gap.id]: accepted.includes(raw) ? 'correct' : 'wrong',
    }));
  };

  return (
    <div className="space-y-6 p-4 md:p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">Listening · {normalizedLevel}</h1>
          <div className="mt-2 flex flex-wrap gap-2">
            {clips.map((item, idx) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setClipIndex(idx)}
                className={`rounded-full px-3 py-1 text-sm border ${
                  idx === clipIndex ? 'font-semibold' : 'opacity-80'
                }`}
              >
                {idx + 1}. {item.titleEn || item.titleRu}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={playbackRate}
            onChange={(e) => setPlaybackRate(Number(e.target.value))}
            className="rounded border px-2 py-1 text-sm"
            aria-label="Playback speed"
          >
            {RATES.map((rate) => (
              <option key={rate} value={rate}>
                {rate}x
              </option>
            ))}
          </select>

          <button
            type="button"
            onClick={() => setShowRu((v) => !v)}
            className="rounded border px-3 py-1 text-sm"
          >
            {showRu ? 'Hide RU' : 'Show RU'}
          </button>

          <button
            type="button"
            onClick={() => setShowTranscript((v) => !v)}
            className="rounded border px-3 py-1 text-sm"
          >
            {showTranscript ? 'Hide transcript' : 'Show transcript'}
          </button>
        </div>
      </div>

      <div className="rounded-xl border p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl font-semibold">{clip.titleEn || clip.titleRu}</h2>
            <p className="text-sm opacity-80">
              {clip.speaker} · {clip.origin} · {focusEn}
            </p>
            {showRu && focusRu && focusRu !== focusEn && (
              <p className="text-xs opacity-70">{focusRu}</p>
            )}
          </div>

          <div className="flex gap-2">
            <button type="button" onClick={handleRestart} className="rounded border px-3 py-1 text-sm">
              Restart
            </button>
            {onCompleteClip && (
              <button
                type="button"
                onClick={() => onCompleteClip(clip.id)}
                className="rounded border px-3 py-1 text-sm"
              >
                Mark done (+10 XP)
              </button>
            )}
          </div>
        </div>

        <audio ref={audioRef} controls preload="metadata" src={clip.audioUrl} className="w-full" />

        {Array.isArray(clip.chunks) && clip.chunks.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 text-sm">
            <span className="opacity-70">Key chunks:</span>
            {clip.chunks.map((chunk) => (
              <span key={chunk} className="rounded-full border px-2.5 py-0.5 text-xs">
                {chunk}
              </span>
            ))}
          </div>
        )}

        {showTranscript && (
          <div className="rounded-lg border p-3 space-y-2">
            <p className="whitespace-pre-line text-sm">{transcriptText}</p>
            {showRu && clip.translationRu && clip.translationRu !== transcriptText && (
              <p className="whitespace-pre-line text-xs opacity-75">{clip.translationRu}</p>
            )}
          </div>
        )}
      </div>

      <section className="rounded-xl border p-4 space-y-4">
        <h3 className="text-lg font-semibold">1. Multiple Choice</h3>
        {(clip.mcq || []).map((q) => {
          const picked = mcqAnswers[q.id];
          const options = q.optionsEn || q.options || [];
          const optionsRu = q.optionsRu || [];
          const qEn = q.questionEn || q.questionRu || '';
          const expEn = q.explanationEn || q.explanationRu || '';

          return (
            <div key={q.id} className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0">
              <p className="font-medium">{qEn}</p>
              {showRu && q.questionRu && q.questionRu !== qEn && (
                <p className="text-xs opacity-70">{q.questionRu}</p>
              )}
              <div className="grid gap-2 md:grid-cols-3">
                {options.map((opt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setMcqAnswers((prev) => ({ ...prev, [q.id]: idx }))}
                    className={`rounded border px-3 py-2 text-left text-sm ${
                      picked === idx ? 'font-semibold ring-1' : ''
                    }`}
                  >
                    <div>{opt}</div>
                    {showRu && optionsRu[idx] && optionsRu[idx] !== opt && (
                      <div className="text-xs opacity-70">{optionsRu[idx]}</div>
                    )}
                  </button>
                ))}
              </div>
              {picked !== undefined && (
                <p className="text-xs opacity-85">
                  {picked === q.answerIndex ? 'Correct.' : 'Try again.'} {expEn}
                  {showRu && q.explanationRu && q.explanationRu !== expEn ? ` — ${q.explanationRu}` : ''}
                </p>
              )}
            </div>
          );
        })}
      </section>

      <section className="rounded-xl border p-4 space-y-4">
        <h3 className="text-lg font-semibold">2. True / False / Not Stated</h3>
        {(clip.tfns || []).map((item) => {
          const picked = tfnsAnswers[item.id];
          const stEn = item.statementEn || item.statementRu || '';
          const expEn = item.explanationEn || item.explanationRu || '';

          return (
            <div key={item.id} className="space-y-2 border-t pt-3 first:border-t-0 first:pt-0">
              <p className="font-medium">{stEn}</p>
              {showRu && item.statementRu && item.statementRu !== stEn && (
                <p className="text-xs opacity-70">{item.statementRu}</p>
              )}
              <div className="flex flex-wrap gap-2">
                {['true', 'false', 'not_stated'].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setTfnsAnswers((prev) => ({ ...prev, [item.id]: val }))}
                    className={`rounded border px-3 py-1 text-sm ${
                      picked === val ? 'font-semibold ring-1' : ''
                    }`}
                  >
                    {val === 'not_stated' ? 'Not stated' : val[0].toUpperCase() + val.slice(1)}
                  </button>
                ))}
              </div>
              {picked && (
                <p className="text-xs opacity-85">
                  {picked === item.answer ? 'Correct.' : 'Check the audio again.'} {expEn}
                  {showRu && item.explanationRu && item.explanationRu !== expEn
                    ? ` — ${item.explanationRu}`
                    : ''}
                </p>
              )}
            </div>
          );
        })}
      </section>

      <section className="rounded-xl border p-4 space-y-3">
        <h3 className="text-lg font-semibold">3. Gap Fill</h3>
        {(clip.gaps || []).map((gap) => {
          const status = gapChecked[gap.id];
          const hintEn = gap.hintEn || gap.hintRu || '';

          return (
            <div key={gap.id} className="space-y-2">
              <div className="flex flex-wrap items-center gap-2 text-sm">
                <span>{gap.before}</span>
                <input
                  type="text"
                  value={gapValues[gap.id] || ''}
                  onChange={(e) => setGapValues((prev) => ({ ...prev, [gap.id]: e.target.value }))}
                  className="rounded border px-2 py-1"
                />
                <span>{gap.after}</span>
                <button
                  type="button"
                  onClick={() => handleCheckGap(gap)}
                  className="rounded border px-3 py-1 text-sm"
                >
                  Check
                </button>
              </div>
              {hintEn && <p className="text-xs opacity-75">Hint: {hintEn}</p>}
              {showRu && gap.hintRu && gap.hintRu !== hintEn && (
                <p className="text-xs opacity-65">RU: {gap.hintRu}</p>
              )}
              {status && (
                <p className="text-xs font-medium">
                  {status === 'correct' ? 'Correct!' : `Expected: ${(gap.accepted || []).join(' / ')}`}
                </p>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
