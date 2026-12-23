import { useEffect, useMemo, useRef, useState } from 'react';
import { PODCAST_SPEEDS } from '../data/mockData';

function isVideoSource(url = '', fileName = '', mediaType = '') {
  if (mediaType === 'video') return true;
  const target = `${url} ${fileName}`.toLowerCase();
  return /\.(mp4|webm|ogg|mov|m4v)(\?|#|$)/.test(target);
}

export default function PodcastPage({
  level,
  podcasts,
  uiLang,
  hideXp,
  onAddPodcast,
  onUpdatePodcast,
  onDeletePodcast,
  onSaveToVocab,
  onCompleteSession,
}) {
  const isEn = uiLang === 'en';
  const mediaRef = useRef(null);
  const fileInputRef = useRef(null);

  const [selectedId, setSelectedId] = useState(podcasts[0]?.id || '');
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [mediaType, setMediaType] = useState('auto');
  const [uploadedFileName, setUploadedFileName] = useState('');
  const [uploadedObjectUrl, setUploadedObjectUrl] = useState('');
  const [uploadedIsVideo, setUploadedIsVideo] = useState(false);
  const [speed, setSpeed] = useState(1);

  // Transcript is collapsed by default so listening comes first
  const [showTranscript, setShowTranscript] = useState(false);
  const [editTranscript, setEditTranscript] = useState(false);
  const [transcriptDraft, setTranscriptDraft] = useState('');
  const [notesDraft, setNotesDraft] = useState('');
  const [showAddForm, setShowAddForm] = useState(false);

  const [selectedPhrase, setSelectedPhrase] = useState('');
  const [translationInput, setTranslationInput] = useState('');
  const [statusMsg, setStatusMsg] = useState('');
  const [sessionLogged, setSessionLogged] = useState(false);

  // Active listening tasks state per episode
  const [mcqAnswers, setMcqAnswers] = useState({});
  const [clozeInputs, setClozeInputs] = useState({});
  const [clozeChecked, setClozeChecked] = useState({});
  const [recallChecked, setRecallChecked] = useState({});

  const current = useMemo(
    () => podcasts.find((p) => p.id === selectedId) || podcasts[0] || null,
    [podcasts, selectedId]
  );

  useEffect(() => {
    if (!current && podcasts[0]) {
      setSelectedId(podcasts[0].id);
    }
  }, [current, podcasts]);

  useEffect(() => {
    if (!current) return;
    setTranscriptDraft(current.transcript || '');
    setNotesDraft(current.notes || '');
    setShowTranscript(false);
    setEditTranscript(false);
    setSessionLogged(false);
    setMcqAnswers({});
    setClozeInputs({});
    setClozeChecked({});
    setRecallChecked({});
  }, [current?.id]);

  const activeMediaSrc = useMemo(() => {
    if (uploadedObjectUrl && current?.id === selectedId) return uploadedObjectUrl;
    if (current?.url) return current.url.trim();
    return '';
  }, [uploadedObjectUrl, current, selectedId]);

  const playAsVideo = useMemo(() => {
    if (uploadedObjectUrl && current?.id === selectedId) return uploadedIsVideo;
    if (mediaType === 'video') return true;
    if (mediaType === 'audio') return false;
    return isVideoSource(activeMediaSrc, uploadedFileName, current?.mediaType);
  }, [uploadedObjectUrl, uploadedIsVideo, current, selectedId, mediaType, activeMediaSrc, uploadedFileName]);

  useEffect(() => {
    if (mediaRef.current) {
      mediaRef.current.playbackRate = speed;
    }
  }, [speed, current?.id, activeMediaSrc, playAsVideo]);

  useEffect(() => {
    return () => {
      if (uploadedObjectUrl) {
        URL.revokeObjectURL(uploadedObjectUrl);
      }
    };
  }, [uploadedObjectUrl]);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (uploadedObjectUrl) URL.revokeObjectURL(uploadedObjectUrl);
    const objectUrl = URL.createObjectURL(file);
    setUploadedObjectUrl(objectUrl);
    setUploadedFileName(file.name);
    setUploadedIsVideo(file.type.startsWith('video/') || isVideoSource('', file.name));
    if (!title.trim()) {
      setTitle(file.name.replace(/\.[^.]+$/, ''));
    }
    setStatusMsg(isEn ? `Loaded: ${file.name}` : `Файл подключён: ${file.name}`);
    e.target.value = '';
  };

  const handleAddEpisode = (e) => {
    e.preventDefault();
    const cleanUrl = url.trim();
    const src = uploadedObjectUrl || cleanUrl;
    if (!src && !title.trim()) return;
    const episodeTitle =
      title.trim() || uploadedFileName || (isEn ? 'Episode' : 'Выпуск');

    const defaultTasks = [
      {
        id: `t-${Date.now()}-1`,
        type: 'mcq',
        prompt: isEn
          ? 'What is the main takeaway of this segment?'
          : 'Какая главная мысль этого фрагмента?',
        options: isEn
          ? ['Speaker introduces a core idea', 'Completely off-topic story', 'Technical error message']
          : ['Ведущий раскрывает главную тему', 'Посторонний сюжет', 'Техническое объявление'],
        answer: 0,
      },
      {
        id: `t-${Date.now()}-2`,
        type: 'recall',
        prompt: isEn
          ? 'Active recall before opening the transcript:'
          : 'Проверка памяти до открытия транскрибации:',
        checklist: isEn
          ? ['Caught the speaker\'s attitude', 'Noticed 1–2 connected phrases', 'Tried shadowing without text']
          : ['Уловил интонацию спикера', 'Заметил 1–2 связки слов', 'Попробовал повторить без текста'],
      },
    ];

    const created = onAddPodcast({
      title: episodeTitle,
      sourceType: uploadedObjectUrl ? 'local-file' : 'url',
      mediaType: playAsVideo ? 'video' : 'audio',
      url: cleanUrl,
      level,
      transcript: transcriptDraft.trim(),
      notes: notesDraft.trim(),
      tasks: defaultTasks,
    });
    if (created) {
      setSelectedId(created.id);
    }
    setTitle('');
    setUrl('');
    setShowAddForm(false);
    setStatusMsg(
      isEn
        ? 'Episode added to your local catalog.'
        : 'Выпуск добавлен в локальный каталог.'
    );
  };

  const handleSaveTranscript = () => {
    if (!current) return;
    onUpdatePodcast(current.id, {
      transcript: transcriptDraft,
      notes: notesDraft,
    });
    setEditTranscript(false);
    setStatusMsg(isEn ? 'Transcript & notes saved.' : 'Транскрибация и заметки сохранены.');
  };

  const handleCaptureSelection = () => {
    const sel = window.getSelection?.()?.toString().trim() || '';
    if (sel) {
      setSelectedPhrase(sel);
      setStatusMsg(isEn ? `Selected: “${sel}”` : `Выделено: «${sel}»`);
    }
  };

  const handleSavePhraseToVocab = (e) => {
    e.preventDefault();
    if (!selectedPhrase.trim() || !translationInput.trim()) return;
    onSaveToVocab({
      word: selectedPhrase.trim(),
      translation: translationInput.trim(),
      example: current?.title || '',
      level,
    });
    setStatusMsg(isEn ? `Saved to SRS (${level})` : `Сохранено в SRS (${level})`);
    setSelectedPhrase('');
    setTranslationInput('');
  };

  const handleCheckCloze = (task) => {
    const raw = (clozeInputs[task.id] || '').trim().toLowerCase();
    const ok = (task.accepted || []).some((a) => a.toLowerCase() === raw);
    setClozeChecked((prev) => ({ ...prev, [task.id]: ok ? 'correct' : 'wrong' }));
  };

  const handleFinishSession = () => {
    if (sessionLogged) return;
    onCompleteSession();
    setSessionLogged(true);
    setStatusMsg(isEn ? 'Listening session completed.' : 'Практика аудирования засчитана.');
  };

  const tasks = current?.tasks || [];

  return (
    <div className="space-y-4">
      {/* Header + speed + catalog switcher */}
      <div className="ve-surface rounded-2xl border p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">
              🎙️ {isEn ? 'Podcasts & Video' : 'Подкасты и видео'} · {level}
            </h2>
            <p className="ve-muted text-xs">
              {isEn
                ? 'Preloaded catalog, zero AI APIs. Listen first, open the transcript on demand, and train with tasks below.'
                : 'Готовый каталог без ИИ и API. Сначала слушай, открывай транскрибацию по кнопке и решай задания ниже.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="ve-muted mr-1 text-xs">{isEn ? 'Speed' : 'Скорость'}:</span>
            {PODCAST_SPEEDS.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setSpeed(s)}
                className={`rounded-full border px-2.5 py-1 text-xs font-medium transition ${
                  speed === s ? 've-pill-active' : 've-pill'
                }`}
              >
                {s}x
              </button>
            ))}
            <button
              type="button"
              onClick={() => setShowAddForm((v) => !v)}
              className="ve-btn-ghost ml-2 rounded-full border px-3 py-1 text-xs font-medium"
            >
              {showAddForm
                ? isEn ? 'Close form' : 'Скрыть добавление'
                : isEn ? '+ Add episode' : '+ Добавить выпуск'}
            </button>
          </div>
        </div>

        {/* Episode pills */}
        {podcasts.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            {podcasts.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                  current?.id === p.id ? 've-pill-active' : 've-pill'
                }`}
              >
                {p.title}
              </button>
            ))}
          </div>
        )}

        {/* Collapsible add-episode form */}
        {showAddForm && (
          <form onSubmit={handleAddEpisode} className="ve-card grid gap-2 rounded-xl border p-3.5 sm:grid-cols-2">
            <input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={isEn ? 'Episode title' : 'Название выпуска'}
              className="ve-input rounded-xl border px-3 py-2 text-sm"
            />
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder={isEn ? 'Direct MP3/MP4 URL' : 'Прямая ссылка на MP3 / MP4'}
              className="ve-input rounded-xl border px-3 py-2 text-sm"
            />
            <select
              value={mediaType}
              onChange={(e) => setMediaType(e.target.value)}
              className="ve-input rounded-xl border px-3 py-2 text-sm"
            >
              <option value="auto">{isEn ? 'Auto (audio/video)' : 'Авто (аудио/видео)'}</option>
              <option value="video">{isEn ? 'Video window' : 'Видеоокно'}</option>
              <option value="audio">{isEn ? 'Audio only' : 'Только аудио'}</option>
            </select>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="ve-btn-ghost rounded-xl border px-3.5 py-2 text-xs font-medium"
              >
                📁 {isEn ? 'Local file' : 'Локальный файл'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="audio/*,video/*"
                onChange={handleFileChange}
                className="hidden"
              />
              {uploadedFileName && (
                <span className="ve-accent-text truncate text-xs">{uploadedFileName}</span>
              )}
              <button
                type="submit"
                className="ve-btn-primary ml-auto rounded-xl border px-4 py-2 text-xs font-medium"
              >
                {isEn ? 'Save episode' : 'Сохранить'}
              </button>
            </div>
          </form>
        )}

        {/* Main Media Stage + On-demand Transcript Drawer */}
        {current && (
          <div className="grid gap-4 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)]">
            <div className="ve-card rounded-2xl border p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <div className="text-sm font-semibold">{current.title}</div>
                  <div className="ve-muted text-xs">
                    {current.level} · {playAsVideo ? (isEn ? 'Video' : 'Видео') : (isEn ? 'Audio' : 'Аудио')}
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setShowTranscript((v) => !v)}
                    className={`rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
                      showTranscript ? 've-pill-active' : 've-btn-ghost'
                    }`}
                  >
                    {showTranscript
                      ? isEn ? 'Hide transcript' : 'Скрыть транскрибацию'
                      : isEn ? '📄 Open transcript' : '📄 Открыть транскрибацию'}
                  </button>
                  {podcasts.length > 1 && (
                    <button
                      type="button"
                      onClick={() => onDeletePodcast(current.id)}
                      className="ve-btn-ghost rounded-xl border px-2.5 py-1.5 text-xs"
                    >
                      ✕
                    </button>
                  )}
                </div>
              </div>

              {activeMediaSrc ? (
                playAsVideo ? (
                  <video
                    ref={mediaRef}
                    key={activeMediaSrc}
                    src={activeMediaSrc}
                    controls
                    className="aspect-video w-full rounded-xl bg-black object-contain"
                  />
                ) : (
                  <div className="ve-surface rounded-xl border p-4 space-y-2">
                    <div className="ve-muted text-xs">
                      {isEn ? 'Audio player' : 'Аудиоплеер'} · {speed}x
                    </div>
                    <audio ref={mediaRef} key={activeMediaSrc} src={activeMediaSrc} controls className="w-full" />
                  </div>
                )
              ) : (
                <div className="ve-surface flex aspect-video w-full flex-col items-center justify-center rounded-xl border border-dashed p-6 text-center">
                  <div className="text-sm font-medium">
                    {isEn ? 'Sample episode (no external file attached)' : 'Демо-выпуск (файл не прикреплён)'}
                  </div>
                  <p className="ve-muted mt-1 max-w-md text-xs">
                    {isEn
                      ? 'Attach an MP3/MP4 URL or local file via "+ Add episode", or practice with the listening tasks below right now.'
                      : 'Прикрепи ссылку на MP3/MP4 или локальный файл через «+ Добавить выпуск» — либо сразу потренируйся на заданиях ниже.'}
                  </p>
                </div>
              )}

              {notesDraft && (
                <div className="ve-surface rounded-xl border p-3 text-xs whitespace-pre-line">
                  <span className="font-semibold">{isEn ? 'Episode notes: ' : 'Заметки: '}</span>
                  {notesDraft}
                </div>
              )}
            </div>

            {/* Transcript opens ONLY when user clicks the pill */}
            {showTranscript ? (
              <div className="ve-card rounded-2xl border p-4 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-sm font-semibold">
                    {isEn ? 'Transcript' : 'Транскрибация'}
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={handleCaptureSelection}
                      className="ve-btn-ghost rounded-lg border px-2.5 py-1 text-xs"
                    >
                      {isEn ? 'Take selection' : 'Взять выделенное'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditTranscript((v) => !v)}
                      className="ve-btn-ghost rounded-lg border px-2.5 py-1 text-xs"
                    >
                      {editTranscript ? (isEn ? 'View' : 'Текст') : (isEn ? 'Edit' : 'Править')}
                    </button>
                  </div>
                </div>

                {editTranscript ? (
                  <div className="space-y-2">
                    <textarea
                      value={transcriptDraft}
                      onChange={(e) => setTranscriptDraft(e.target.value)}
                      rows={8}
                      placeholder={isEn ? 'Paste manual transcript...' : 'Вставь ручную транскрибацию...'}
                      className="ve-input w-full rounded-xl border p-3 text-xs leading-relaxed"
                    />
                    <textarea
                      value={notesDraft}
                      onChange={(e) => setNotesDraft(e.target.value)}
                      rows={2}
                      placeholder={isEn ? 'Timestamps / notes...' : 'Таймкоды / заметки...'}
                      className="ve-input w-full rounded-xl border p-2.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={handleSaveTranscript}
                      className="ve-btn-primary rounded-xl border px-3.5 py-1.5 text-xs font-medium"
                    >
                      {isEn ? 'Save transcript' : 'Сохранить транскрибацию'}
                    </button>
                  </div>
                ) : (
                  <div
                    onMouseUp={handleCaptureSelection}
                    className="ve-surface max-h-72 overflow-y-auto rounded-xl border p-3 text-xs leading-relaxed whitespace-pre-line"
                  >
                    {transcriptDraft || (isEn ? 'No transcript added yet.' : 'Транскрибация пока не добавлена.')}
                  </div>
                )}

                <form onSubmit={handleSavePhraseToVocab} className="grid gap-2 sm:grid-cols-2">
                  <input
                    value={selectedPhrase}
                    onChange={(e) => setSelectedPhrase(e.target.value)}
                    placeholder={isEn ? 'Phrase / idiom' : 'Фраза / идиома'}
                    className="ve-input rounded-xl border px-3 py-1.5 text-xs"
                  />
                  <div className="flex gap-1.5">
                    <input
                      value={translationInput}
                      onChange={(e) => setTranslationInput(e.target.value)}
                      placeholder={isEn ? 'Translation' : 'Перевод'}
                      className="ve-input min-w-0 flex-1 rounded-xl border px-3 py-1.5 text-xs"
                    />
                    <button
                      type="submit"
                      className="ve-btn-primary rounded-xl border px-3 py-1.5 text-xs font-medium"
                    >
                      SRS
                    </button>
                  </div>
                </form>
              </div>
            ) : (
              <div className="ve-card flex flex-col justify-between rounded-2xl border p-4">
                <div className="space-y-1.5">
                  <div className="text-sm font-semibold">
                    {isEn ? 'Transcript is hidden' : 'Транскрибация скрыта'}
                  </div>
                  <p className="ve-muted text-xs leading-relaxed">
                    {isEn
                      ? 'Try catching the phrasing by ear first. Click "Open transcript" in the player bar whenever you want to verify spelling or save idioms to SRS.'
                      : 'Попробуй сначала разобрать речь на слух. Нажми «Открыть транскрибацию» в карточке плеера, когда захочешь свериться или забрать идиому в SRS.'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setShowTranscript(true)}
                  className="ve-btn-ghost mt-4 w-full rounded-xl border px-3.5 py-2 text-xs font-medium"
                >
                  📄 {isEn ? 'Open transcript' : 'Открыть транскрибацию'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Active Listening Tasks below the player */}
      {current && tasks.length > 0 && (
        <div className="ve-surface rounded-2xl border p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="text-base font-semibold">
                🧠 {isEn ? 'Listening Tasks' : 'Задания на аудирование'}
              </h3>
              <p className="ve-muted text-xs">
                {isEn
                  ? 'Comprehension, gap-fill dictation, and active recall — preloaded with the episode.'
                  : 'Понимание смысла, диктант с пропуском и проверка памяти — загружаются вместе с выпуском.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleFinishSession}
              disabled={sessionLogged}
              className="ve-btn-primary rounded-xl border px-4 py-2 text-xs font-medium disabled:opacity-60"
            >
              {sessionLogged
                ? isEn ? 'Completed ✓' : 'Засчитано ✓'
                : isEn ? 'Complete practice' : 'Завершить практику'}
            </button>
          </div>

          <div className="grid gap-3 md:grid-cols-3">
            {tasks.map((task, idx) => (
              <div key={task.id || idx} className="ve-card rounded-xl border p-4 space-y-3">
                <div className="ve-muted text-[11px] font-semibold uppercase tracking-wide">
                  {task.type === 'mcq' && (isEn ? 'Comprehension' : 'Понимание')}
                  {task.type === 'cloze' && (isEn ? 'Dictation' : 'Диктант')}
                  {task.type === 'recall' && (isEn ? 'Active Recall' : 'Память')}
                </div>
                <div className="text-xs font-medium leading-snug">{task.prompt}</div>

                {task.type === 'mcq' && (
                  <div className="space-y-1.5">
                    {(task.options || []).map((opt, oIdx) => {
                      const picked = mcqAnswers[task.id] === oIdx;
                      const isRight = picked && oIdx === task.answer;
                      const isWrong = picked && oIdx !== task.answer;
                      return (
                        <button
                          key={oIdx}
                          type="button"
                          onClick={() => setMcqAnswers((prev) => ({ ...prev, [task.id]: oIdx }))}
                          className={`w-full rounded-lg border px-3 py-2 text-left text-xs transition ${
                            isRight
                              ? 'border-emerald-500/60 bg-emerald-500/15'
                              : isWrong
                              ? 'border-rose-500/60 bg-rose-500/15'
                              : picked
                              ? 've-pill-active'
                              : 've-surface'
                          }`}
                        >
                          {opt}
                        </button>
                      );
                    })}
                  </div>
                )}

                {task.type === 'cloze' && (
                  <div className="space-y-2">
                    <div className="text-xs leading-relaxed">
                      {task.before}
                      <span className="ve-accent-text font-semibold">[ ___ ]</span>
                      {task.after}
                    </div>
                    <div className="flex gap-1.5">
                      <input
                        value={clozeInputs[task.id] || ''}
                        onChange={(e) => setClozeInputs((prev) => ({ ...prev, [task.id]: e.target.value }))}
                        placeholder={task.hint || (isEn ? 'Type word...' : 'Введи слово...')}
                        className="ve-input min-w-0 flex-1 rounded-lg border px-2.5 py-1.5 text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => handleCheckCloze(task)}
                        className="ve-btn-ghost rounded-lg border px-3 py-1.5 text-xs font-medium"
                      >
                        {isEn ? 'Check' : 'Проверить'}
                      </button>
                    </div>
                    {clozeChecked[task.id] && (
                      <div className="text-xs">
                        {clozeChecked[task.id] === 'correct'
                          ? (isEn ? 'Spot on!' : 'Точно!')
                          : (isEn ? `Expected: ${(task.accepted || []).join(' / ')}` : `Вариант: ${(task.accepted || []).join(' / ')}`)}
                      </div>
                    )}
                  </div>
                )}

                {task.type === 'recall' && (
                  <div className="space-y-1.5">
                    {(task.checklist || []).map((item, cIdx) => {
                      const key = `${task.id}-${cIdx}`;
                      const checked = Boolean(recallChecked[key]);
                      return (
                        <label key={key} className="flex cursor-pointer items-start gap-2 text-xs">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => setRecallChecked((prev) => ({ ...prev, [key]: !checked }))}
                            className="mt-0.5"
                          />
                          <span className={checked ? 'line-through opacity-70' : ''}>{item}</span>
                        </label>
                      );
                    })}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {statusMsg && (
        <div className="ve-card rounded-xl border px-4 py-2.5 text-xs">
          {statusMsg}
        </div>
      )}
    </div>
  );
}
