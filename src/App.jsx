import { useEffect, useState } from 'react';
import TopBar from './components/TopBar';
import Sidebar from './components/Sidebar';
import BottomNav from './components/BottomNav';
import MobileMenuDrawer from './components/MobileMenuDrawer';
import VocabPage from './components/VocabPage';
import MistakesPage from './components/MistakesPage';
import SpeakingPage from './components/SpeakingPage';
import ListeningPage from './components/ListeningPage';
import PodcastPage from './components/PodcastPage';
import ReadingPage from './components/ReadingPage';
import GrammarPage from './components/GrammarPage';
import MarathonPage from './components/MarathonPage';
import KnowMorePage from './components/KnowMorePage';
import TranslatorPage from './components/TranslatorPage';
import SettingsPage from './components/SettingsPage';
import AuthGateModal from './components/AuthGateModal';
import { DuelPage } from './components/DuelPage';
import {
  DEFAULT_GROUP_CODE,
  fetchRemoteProfileById,
  isCloudConfigured,
  normalizeHandle,
  saveRemotePayload,
} from './lib/syncClient';
import {
  DEFAULT_PODCASTS,
  DEFAULT_PROFILES,
  EMPTY_PROFILE_DATA,
  INITIAL_STATE,
  LEVELS,
  READING_ARTICLES_BY_LEVEL,
  SHADOWING_CLIPS_BY_LEVEL,
} from './data/mockData';

const STORAGE_KEY = 'vibe-english-state-v3';
const SESSION_KEY = 'vibe_session_v1';

function readSavedSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed?.id || !parsed?.handle) return null;
    return {
      id: String(parsed.id),
      handle: normalizeHandle(parsed.handle) || String(parsed.handle),
    };
  } catch {
    return null;
  }
}

function writeSavedSession(session) {
  try {
    if (!session?.id || !session?.handle) {
      localStorage.removeItem(SESSION_KEY);
      return;
    }
    localStorage.setItem(
      SESSION_KEY,
      JSON.stringify({
        id: String(session.id),
        handle: normalizeHandle(session.handle) || String(session.handle),
      })
    );
  } catch {}
}

function dedupeWords(words = [], fallbackLevel = 'B2') {
  if (!Array.isArray(words)) return [];
  const seen = new Set();
  const result = [];

  for (const w of words) {
    if (!w || typeof w !== 'object') continue;
    const lvl = String(w.level || fallbackLevel || 'B2').trim().toUpperCase();
    const wordText = String(w.word || '').trim();
    const wordKey = wordText.toLowerCase();
    const id = w.id ? String(w.id) : '';
    const isStarterGeneratedId = id.startsWith('starter-');
    const key =
      id && !isStarterGeneratedId
        ? `id:${id}`
        : wordKey
          ? `lw:${lvl}::${wordKey}`
          : `id:${id}`;

    if (seen.has(key)) continue;
    seen.add(key);

    result.push({
      ...w,
      level: lvl,
    });
  }

  return result;
}

function normalizeState(parsed, forcedProfileId = null) {
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
  const rawProfiles = Array.isArray(parsed.profiles) ? parsed.profiles : [];
  const filtered = rawProfiles.filter(
    (p) => p && typeof p.id === 'string' && typeof p.name === 'string'
  );
  const safeProfiles = filtered.length > 0 ? filtered : DEFAULT_PROFILES;

  const activeProfileId =
    forcedProfileId ||
    (safeProfiles.some((p) => p.id === parsed.activeProfileId)
      ? parsed.activeProfileId
      : safeProfiles[0].id);

  const rawProfileData =
    parsed.profileData && typeof parsed.profileData === 'object' ? parsed.profileData : {};
  const profileData = { ...rawProfileData };

  for (const p of safeProfiles) {
    if (!profileData[p.id] || typeof profileData[p.id] !== 'object') {
      profileData[p.id] = { ...EMPTY_PROFILE_DATA(), completedGrammar: [] };
    } else {
      const d = profileData[p.id];
      profileData[p.id] = {
        words: dedupeWords(d.words, p.level || 'B2'),
        mistakes: Array.isArray(d.mistakes) ? d.mistakes : [],
        speakingNotes: Array.isArray(d.speakingNotes) ? d.speakingNotes : [],
        completedClips: Array.isArray(d.completedClips) ? d.completedClips : [],
        completedReadings: Array.isArray(d.completedReadings) ? d.completedReadings : [],
        completedGrammar: Array.isArray(d.completedGrammar) ? d.completedGrammar : [],
        podcasts:
          Array.isArray(d.podcasts) && d.podcasts.length > 0 ? d.podcasts : DEFAULT_PODCASTS,
        activity: { ...EMPTY_PROFILE_DATA().activity, ...(d.activity || {}) },
      };
    }
  }

  return {
    activeProfileId,
    profiles: safeProfiles,
    preferences: { ...INITIAL_STATE.preferences, ...(parsed.preferences || {}) },
    profileData,
    duels: Array.isArray(parsed.duels) ? parsed.duels : [],
    sharedWords: Array.isArray(parsed.sharedWords) ? parsed.sharedWords : [],
    translationCache:
      parsed.translationCache && typeof parsed.translationCache === 'object'
        ? parsed.translationCache
        : {},
    updatedAt: parsed.updatedAt || '',
  };
}

function loadState() {
  const session = readSavedSession();
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    const base = normalizeState(parsed || INITIAL_STATE, session?.id || null) || INITIAL_STATE;
    if (session?.id) {
      const exists = base.profiles.some((p) => p.id === session.id);
      const profiles = exists
        ? base.profiles.map((p) => (p.id === session.id ? { ...p, handle: session.handle } : p))
        : [
            ...base.profiles,
            {
              id: session.id,
              name: session.handle,
              handle: session.handle,
              avatar: '✦',
              level: 'B1',
            },
          ];
      const existingData = base.profileData[session.id] || EMPTY_PROFILE_DATA();
      return {
        ...base,
        activeProfileId: session.id,
        profiles,
        profileData: {
          ...base.profileData,
          [session.id]: {
            ...existingData,
            completedGrammar: Array.isArray(existingData.completedGrammar)
              ? existingData.completedGrammar
              : [],
            words: dedupeWords(existingData.words, 'B1'),
          },
        },
      };
    }
    return base;
  } catch {
    return INITIAL_STATE;
  }
}

export default function App() {
  const [session, setSession] = useState(() => readSavedSession());
  const [state, setState] = useState(loadState);
  const [route, setRoute] = useState('home');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(() => !readSavedSession());
  const [groupCode, setGroupCode] = useState(() => {
    try {
      return localStorage.getItem('ve-group-code') || DEFAULT_GROUP_CODE;
    } catch {
      return DEFAULT_GROUP_CODE;
    }
  });
  const [syncStatus, setSyncStatus] = useState(() => (isCloudConfigured() ? 'idle' : 'local'));
  const [lastSyncedAt, setLastSyncedAt] = useState('');

  const hasSession = Boolean(session?.id && session?.handle);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {}
    document.documentElement.setAttribute('data-theme', state.preferences.theme || 'light');
    document.documentElement.setAttribute('data-font', state.preferences.fontSize || 'normal');
  }, [state]);

  useEffect(() => {
    try {
      localStorage.setItem('ve-group-code', groupCode);
    } catch {}
  }, [groupCode]);

  const pullRemoteIfNewer = async (profileId) => {
    if (!isCloudConfigured() || !profileId || typeof fetchRemoteProfileById !== 'function') return;
    setSyncStatus('syncing');
    try {
      const remote = await fetchRemoteProfileById(profileId);
      if (!remote) {
        setSyncStatus('ready');
        return;
      }
      const cleanHandle =
        normalizeHandle(remote.handle) || session?.handle || `@${profileId}`;
      const remoteTime = Date.parse(remote.updated_at || 0) || 0;
      const localTime = Date.parse(state.updatedAt || 0) || 0;

      setState((prev) => {
        const currentProf = {
          id: profileId,
          name: remote.name || cleanHandle,
          handle: cleanHandle,
          avatar: remote.avatar || '✦',
          level: remote.level || 'B1',
        };
        const profiles = [currentProf, ...prev.profiles.filter((p) => p.id !== profileId)];
        if (remoteTime > localTime && remote.payload && typeof remote.payload === 'object') {
          const normalized = normalizeState(
            {
              ...prev,
              ...remote.payload,
              profiles,
              activeProfileId: profileId,
              updatedAt: remote.updated_at,
            },
            profileId
          );
          return normalized || { ...prev, activeProfileId: profileId, profiles };
        }
        return { ...prev, activeProfileId: profileId, profiles };
      });

      if (remote.updated_at) setLastSyncedAt(remote.updated_at);
      setSyncStatus('synced');
    } catch {
      setSyncStatus('error');
    }
  };

  const applyAuthenticatedProfile = async (profile) => {
    if (!profile?.id) return;
    const cleanHandle = normalizeHandle(profile.handle) || `@${profile.id}`;
    const nextSession = { id: String(profile.id), handle: cleanHandle };
    writeSavedSession(nextSession);
    setSession(nextSession);
    setAuthOpen(false);

    if (profile.group_code || profile.groupCode) {
      setGroupCode(profile.group_code || profile.groupCode);
    }

    const remotePayload =
      profile.payload && typeof profile.payload === 'object' ? profile.payload : null;

    setState((prev) => {
      const mergedPayload = remotePayload || {};
      const existingProfile = {
        id: nextSession.id,
        name: profile.name || cleanHandle,
        handle: cleanHandle,
        avatar: profile.avatar || '✦',
        level: profile.level || mergedPayload.level || 'B1',
      };
      const otherProfiles = prev.profiles.filter((p) => p.id !== nextSession.id);
      const nextProfiles = [existingProfile, ...otherProfiles];
      const rawData =
        mergedPayload.profileData?.[nextSession.id] ||
        prev.profileData[nextSession.id] ||
        EMPTY_PROFILE_DATA();
      const nextData = {
        ...EMPTY_PROFILE_DATA(),
        ...rawData,
        completedGrammar: Array.isArray(rawData.completedGrammar) ? rawData.completedGrammar : [],
        words: dedupeWords(rawData.words, existingProfile.level),
      };

      return {
        ...prev,
        activeProfileId: nextSession.id,
        profiles: nextProfiles,
        preferences: { ...prev.preferences, ...(mergedPayload.preferences || {}) },
        profileData: {
          ...prev.profileData,
          [nextSession.id]: nextData,
        },
        duels: Array.isArray(mergedPayload.duels) ? mergedPayload.duels : prev.duels,
        sharedWords: Array.isArray(mergedPayload.sharedWords)
          ? mergedPayload.sharedWords
          : prev.sharedWords,
        updatedAt: profile.updated_at || new Date().toISOString(),
      };
    });

    if (isCloudConfigured()) {
      await pullRemoteIfNewer(nextSession.id);
    }
  };

  const handleLogout = () => {
    writeSavedSession(null);
    setSession(null);
    setAuthOpen(true);
  };

  useEffect(() => {
    if (!isCloudConfigured() || !hasSession) return;
    pullRemoteIfNewer(session.id);
    const onFocus = () => pullRemoteIfNewer(session.id);
    window.addEventListener('focus', onFocus);
    return () => window.removeEventListener('focus', onFocus);
  }, [session?.id, groupCode, hasSession]);

  useEffect(() => {
    if (!isCloudConfigured() || !hasSession || typeof saveRemotePayload !== 'function') return;
    const prof = state.profiles.find((p) => p.id === session.id);
    if (!prof) return;
    const timer = setTimeout(async () => {
      setSyncStatus('syncing');
      try {
        const nowIso = new Date().toISOString();
        const rawData = state.profileData[prof.id] || EMPTY_PROFILE_DATA();
        const cleanData = {
          ...rawData,
          completedGrammar: Array.isArray(rawData.completedGrammar) ? rawData.completedGrammar : [],
          words: dedupeWords(rawData.words, prof.level || 'B1'),
        };
        await saveRemotePayload({
          id: prof.id,
          groupCode,
          handle: prof.handle || session.handle,
          name: prof.name,
          avatar: prof.avatar || '✦',
          level: prof.level || 'B1',
          payload: {
            preferences: state.preferences,
            profileData: { [prof.id]: cleanData },
            duels: state.duels,
            sharedWords: state.sharedWords,
          },
          updatedAt: nowIso,
        });
        setLastSyncedAt(nowIso);
        setSyncStatus('synced');
      } catch {
        setSyncStatus('error');
      }
    }, 900);
    return () => clearTimeout(timer);
  }, [state, groupCode, hasSession, session?.id, session?.handle]);

  const activeProfile =
    state.profiles.find((p) => p.id === (session?.id || state.activeProfileId)) ||
    state.profiles[0] ||
    DEFAULT_PROFILES[0];
  const activeData = {
    ...EMPTY_PROFILE_DATA(),
    completedGrammar: [],
    ...(state.profileData[activeProfile.id] || {}),
  };

  const level = activeProfile?.level || 'B2';
  const uiLang = state.preferences.uiLang || 'ru';
  const isEn = uiLang === 'en';
  const hideXp = Boolean(state.preferences.hideXp);
  const dailyGoal = state.preferences.dailyGoal || 8;

  const today = new Date().toISOString().slice(0, 10);
  const displayDailyDone =
    activeData.activity.lastActiveDate === today ? activeData.activity.dailyDone : 0;
  const displayXpToday =
    activeData.activity.lastActiveDate === today ? activeData.activity.xpToday : 0;

  const currentLevelLabel = LEVELS.find((l) => l.value === level)?.label || level;
  const levelWords = dedupeWords(activeData.words, level).filter(
    (w) => (w.level || 'B2') === level
  );
  const knownLevelWords = levelWords.filter((w) => w.status === 'known').length;
  const levelClips = SHADOWING_CLIPS_BY_LEVEL[level] || [];
  const doneLevelClips = levelClips.filter((c) => activeData.completedClips.includes(c.id)).length;
  const doneLevelReading = activeData.completedReadings.includes(level) ? 1 : 0;
  const levelNotes = activeData.speakingNotes.filter((n) => (n.level || 'B2') === level).length;

  const totalUnits = Math.max(4, levelWords.length) + levelClips.length + 2;
  const completedUnits =
    knownLevelWords + doneLevelClips + doneLevelReading + Math.min(1, levelNotes);
  const levelProgress = Math.min(100, Math.round((completedUnits / totalUnits) * 100));

  const openMistakes = activeData.mistakes.filter((m) => !m.resolved).length;
  const newWordsCount = levelWords.filter((w) => w.status === 'new').length;

  const stats = {
    dictionaryCount: levelWords.length,
    streakDays: activeData.activity.streakDays,
    newWordsCount,
    levelProgress,
  };

  const updateActiveData = (updater) => {
    setState((prev) => {
      const pid = session?.id || prev.activeProfileId;
      const current = prev.profileData[pid] || EMPTY_PROFILE_DATA();
      const nextData = updater(current, prev.preferences);
      return {
        ...prev,
        activeProfileId: pid,
        profileData: {
          ...prev.profileData,
          [pid]: {
            ...nextData,
            completedGrammar: Array.isArray(nextData.completedGrammar)
              ? nextData.completedGrammar
              : [],
            words: dedupeWords(nextData.words, level),
          },
        },
        updatedAt: new Date().toISOString(),
      };
    });
  };

  const bumpActivity = (activity, goal, xp = 0) => {
    const isNewDay = activity.lastActiveDate !== today;
    return {
      dailyDone: Math.min(goal, (isNewDay ? 0 : activity.dailyDone) + 1),
      xpToday: (isNewDay ? 0 : activity.xpToday) + xp,
      streakDays: isNewDay ? activity.streakDays + 1 : activity.streakDays,
      lastActiveDate: today,
    };
  };

  const handleLevelChange = (lvl) => {
    const pid = session?.id || state.activeProfileId;
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === pid ? { ...p, level: lvl } : p)),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleUpdatePreferences = (patch) => {
    setState((prev) => ({
      ...prev,
      preferences: { ...prev.preferences, ...patch },
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleUpdateProfile = (id, patch) => {
    setState((prev) => ({
      ...prev,
      profiles: prev.profiles.map((p) => (p.id === id ? { ...p, ...patch } : p)),
      updatedAt: new Date().toISOString(),
    }));
  };

  const handleAddWord = ({ word, translation, example, level: itemLevel }) => {
    const targetLevel = String(itemLevel || level).trim().toUpperCase();
    const cleanWord = String(word || '').trim();
    updateActiveData((d) => {
      const exists = (d.words || []).some(
        (w) =>
          String(w.level || 'B2').trim().toUpperCase() === targetLevel &&
          String(w.word || '').trim().toLowerCase() === cleanWord.toLowerCase()
      );
      if (exists) return d;
      return {
        ...d,
        words: [
          {
            id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
            word: cleanWord,
            translation,
            example,
            level: targetLevel,
            status: 'new',
            reviews: 0,
            lastXpDate: null,
          },
          ...(d.words || []),
        ],
      };
    });
  };

  const handleLoadStarter = (pack) => {
    updateActiveData((d) => {
      const existingKeys = new Set(
        (d.words || []).map(
          (w) =>
            `${String(w.level || level).trim().toUpperCase()}::${String(w.word || '')
              .trim()
              .toLowerCase()}`
        )
      );
      const fresh = (pack || [])
        .filter((item) => {
          const itemLevel = String(item?.level || level).trim().toUpperCase();
          const key = `${itemLevel}::${String(item?.word || '').trim().toLowerCase()}`;
          if (existingKeys.has(key)) return false;
          existingKeys.add(key);
          return true;
        })
        .map((item, i) => ({
          id: item.id || `starter-${String(item?.level || level).toLowerCase()}-${i}`,
          ...item,
          level: String(item?.level || level).trim().toUpperCase(),
          status: 'new',
          reviews: 0,
          lastXpDate: null,
        }));

      return {
        ...d,
        words: dedupeWords([...fresh, ...(d.words || [])], level),
      };
    });
  };

  const handleReviewWord = (id, status, xp, day) => {
    updateActiveData((d, prefs) => ({
      ...d,
      words: d.words.map((w) =>
        w.id === id ? { ...w, status, reviews: w.reviews + 1, lastXpDate: day } : w
      ),
      activity: bumpActivity(d.activity, prefs.dailyGoal || 8, xp),
    }));
  };

  const handleDeleteWord = (id) =>
    updateActiveData((d) => ({ ...d, words: d.words.filter((w) => w.id !== id) }));
  const handleAddMistake = ({ text, note }) =>
    updateActiveData((d) => ({
      ...d,
      mistakes: [{ id: `${Date.now()}`, text, note, resolved: false }, ...d.mistakes],
    }));
  const handleToggleMistake = (id) =>
    updateActiveData((d) => ({
      ...d,
      mistakes: d.mistakes.map((m) => (m.id === id ? { ...m, resolved: !m.resolved } : m)),
    }));
  const handleDeleteMistake = (id) =>
    updateActiveData((d) => ({ ...d, mistakes: d.mistakes.filter((m) => m.id !== id) }));

  const handleAddPodcast = (episode) => {
    const created = { id: `pod-${Date.now()}`, ...episode };
    updateActiveData((d) => ({ ...d, podcasts: [created, ...(d.podcasts || DEFAULT_PODCASTS)] }));
    return created;
  };

  const handleUpdatePodcast = (id, patch) => {
    updateActiveData((d) => ({
      ...d,
      podcasts: (d.podcasts || DEFAULT_PODCASTS).map((p) => (p.id === id ? { ...p, ...patch } : p)),
    }));
  };

  const handleDeletePodcast = (id) => {
    updateActiveData((d) => ({
      ...d,
      podcasts: (d.podcasts || DEFAULT_PODCASTS).filter((p) => p.id !== id),
    }));
  };

  const handleCompletePodcastSession = () => {
    updateActiveData((d, prefs) => ({
      ...d,
      activity: bumpActivity(d.activity, prefs.dailyGoal || 8, 10),
    }));
  };

  const handleCreateDuel = ({ challengerId, opponentId, topic }) => {
    setState((prev) => ({
      ...prev,
      duels: [
        {
          id: `${Date.now()}`,
          challengerId,
          opponentId,
          topic,
          status: 'Ваш ход',
          createdAt: isEn ? 'just now' : 'только что',
        },
        ...prev.duels,
      ],
    }));
  };

  const handleSendWord = ({ fromId, toId, text }) => {
    setState((prev) => ({
      ...prev,
      sharedWords: [{ id: `${Date.now()}`, fromId, toId, text }, ...prev.sharedWords],
    }));
  };

  const handleAddSpeakingNote = ({ prompt, text, level: itemLevel }) => {
    updateActiveData((d, prefs) => ({
      ...d,
      speakingNotes: [
        {
          id: `${Date.now()}`,
          prompt,
          text,
          level: itemLevel || level,
          createdAt: isEn ? 'just now' : 'только что',
        },
        ...d.speakingNotes,
      ],
      activity: bumpActivity(d.activity, prefs.dailyGoal || 8, 10),
    }));
  };

  const handleDeleteSpeakingNote = (id) =>
    updateActiveData((d) => ({
      ...d,
      speakingNotes: d.speakingNotes.filter((n) => n.id !== id),
    }));

  const handleCompleteClip = (clipId) =>
    updateActiveData((d, prefs) =>
      d.completedClips.includes(clipId)
        ? d
        : {
            ...d,
            completedClips: [...d.completedClips, clipId],
            activity: bumpActivity(d.activity, prefs.dailyGoal || 8, 10),
          }
    );

  const handleCompleteGrammar = (ruleId) =>
    updateActiveData((d, prefs) => {
      const current = Array.isArray(d.completedGrammar) ? d.completedGrammar : [];
      if (current.includes(ruleId)) return d;
      return {
        ...d,
        completedGrammar: [...current, ruleId],
        activity: bumpActivity(d.activity, prefs.dailyGoal || 8, 10),
      };
    });

  const handleResetGrammar = (ruleId) =>
    updateActiveData((d) => ({
      ...d,
      completedGrammar: (Array.isArray(d.completedGrammar) ? d.completedGrammar : []).filter(
        (id) => id !== ruleId
      ),
    }));

  const handleCompleteReading = (lvl) =>
    updateActiveData((d, prefs) =>
      d.completedReadings.includes(lvl)
        ? d
        : {
            ...d,
            completedReadings: [...d.completedReadings, lvl],
            activity: bumpActivity(d.activity, prefs.dailyGoal || 8, 15),
          }
    );

  const handleSprintXp = (xp) =>
    updateActiveData((d, prefs) => ({
      ...d,
      activity: bumpActivity(d.activity, prefs.dailyGoal || 8, xp),
    }));

  const handleCacheTranslation = (key, value) =>
    setState((prev) => ({
      ...prev,
      translationCache: { ...(prev.translationCache || {}), [key]: value },
    }));
  const handleClearTranslationCache = () =>
    setState((prev) => ({ ...prev, translationCache: {} }));

  const handleExport = () => {
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vibe-english-backup.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportState = (parsed) => {
    const normalized = normalizeState(parsed, session?.id || null);
    if (!normalized) return false;
    setState(normalized);
    return true;
  };

  const handleReset = () => {
    localStorage.removeItem(STORAGE_KEY);
    setState(INITIAL_STATE);
  };

  const renderContent = () => {
    if (route === 'duel') {
      return (
        <DuelPage
          profiles={state.profiles}
          activeProfileId={activeProfile.id}
          duels={state.duels}
          sharedWords={state.sharedWords}
          uiLang={uiLang}
          onCreateDuel={handleCreateDuel}
          onSendWord={handleSendWord}
        />
      );
    }
    if (route === 'ex:vocab' || route === 'dictionary' || route === 'word-of-day') {
      return (
        <VocabPage
          level={level}
          words={levelWords}
          hideXp={hideXp}
          uiLang={uiLang}
          onAddWord={handleAddWord}
          onLoadStarter={handleLoadStarter}
          onReviewWord={handleReviewWord}
          onDeleteWord={handleDeleteWord}
        />
      );
    }
    if (route === 'translator') {
      return (
        <TranslatorPage
          level={level}
          cache={state.translationCache || {}}
          uiLang={uiLang}
          onCacheTranslation={handleCacheTranslation}
          onSaveWord={handleAddWord}
        />
      );
    }
    if (route === 'mistakes') {
      return (
        <MistakesPage
          mistakes={activeData.mistakes}
          uiLang={uiLang}
          onAdd={handleAddMistake}
          onToggle={handleToggleMistake}
          onDelete={handleDeleteMistake}
        />
      );
    }
    if (route === 'ex:speaking') {
      return (
        <SpeakingPage
          level={level}
          notes={activeData.speakingNotes}
          hideXp={hideXp}
          uiLang={uiLang}
          onAddNote={handleAddSpeakingNote}
          onDeleteNote={handleDeleteSpeakingNote}
        />
      );
    }
    if (route === 'ex:listening') {
      return (
        <ListeningPage
          level={level}
          completedClips={activeData.completedClips}
          hideXp={hideXp}
          uiLang={uiLang}
          onCompleteClip={handleCompleteClip}
          onOpenPodcast={() => setRoute('ex:podcast')}
        />
      );
    }
    if (route === 'ex:podcast') {
      return (
        <PodcastPage
          level={level}
          podcasts={activeData.podcasts || DEFAULT_PODCASTS}
          uiLang={uiLang}
          hideXp={hideXp}
          onAddPodcast={handleAddPodcast}
          onUpdatePodcast={handleUpdatePodcast}
          onDeletePodcast={handleDeletePodcast}
          onSaveToVocab={handleAddWord}
          onCompleteSession={handleCompletePodcastSession}
        />
      );
    }
    if (route === 'ex:reading') {
      return (
        <ReadingPage
          level={level}
          completedReadings={activeData.completedReadings}
          hideXp={hideXp}
          uiLang={uiLang}
          onCompleteReading={handleCompleteReading}
          onQuickAddWord={handleAddWord}
        />
      );
    }
    if (route === 'know:grammar' || route === 'ex:grammar' || route === 'grammar') {
      return (
        <GrammarPage
          level={level}
          uiLang={uiLang}
          hideXp={hideXp}
          completedGrammar={activeData.completedGrammar}
          onCompleteGrammar={handleCompleteGrammar}
          onResetGrammar={handleResetGrammar}
        />
      );
    }
    if (route === 'ex:marathon') {
      return (
        <MarathonPage
          level={level}
          words={dedupeWords(activeData.words, level)}
          hideXp={hideXp}
          uiLang={uiLang}
          onCompleteSprint={handleSprintXp}
        />
      );
    }
    if (route.startsWith('know:')) {
      return (
        <KnowMorePage
          level={level}
          sectionKey={route.replace('know:', '')}
          defaultStyle={state.preferences.defaultStyle}
          uiLang={uiLang}
          onSaveToVocab={handleAddWord}
        />
      );
    }
    if (route === 'styles') {
      return (
        <KnowMorePage
          level={level}
          sectionKey="styles"
          defaultStyle={state.preferences.defaultStyle}
          uiLang={uiLang}
          onSaveToVocab={handleAddWord}
        />
      );
    }
    if (route === 'settings' || route === 'progress') {
      return (
        <SettingsPage
          state={state}
          activeProfile={activeProfile}
          activeData={activeData}
          levelProgress={levelProgress}
          uiLang={uiLang}
          onUpdatePreferences={handleUpdatePreferences}
          onUpdateProfile={handleUpdateProfile}
          onLogout={handleLogout}
          onImportState={handleImportState}
          onClearTranslationCache={handleClearTranslationCache}
          onReset={handleReset}
          onExport={handleExport}
          syncStatus={syncStatus}
          lastSyncedAt={lastSyncedAt}
          groupCode={groupCode}
          onOpenAuthGate={() => setAuthOpen(true)}
          onSyncNow={() => pullRemoteIfNewer(activeProfile.id)}
        />
      );
    }

    const previewWord = levelWords[0];
    const articleTitle = READING_ARTICLES_BY_LEVEL[level]?.title || '';

    return (
      <div className="space-y-4">
        <section className="ve-hero rounded-2xl border p-4 sm:p-5">
          <div className="ve-muted text-xs">
            23 {isEn ? 'Dec' : 'дек'} 2026 · {currentLevelLabel} · {levelProgress}%
          </div>
          <h1 className="mt-1 text-xl font-semibold sm:text-2xl">
            {isEn
              ? `Hi, ${activeProfile?.name || 'User'}!`
              : `Привет, ${activeProfile?.name || 'Пользователь'}!`}
          </h1>

          <div className="ve-surface mt-4 flex flex-col gap-3 rounded-xl border p-3.5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="font-medium">
                {isEn ? '5-min warm-up' : '5 минут до кофе: Тренировка дня'}
              </div>
              <div className="ve-muted text-xs">
                {displayDailyDone}/{dailyGoal} · {articleTitle}
              </div>
            </div>
            <button
              onClick={() => setRoute('ex:vocab')}
              className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium"
            >
              {isEn ? 'Start' : 'Начать'}
            </button>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <button
            onClick={() => setRoute('ex:vocab')}
            className="ve-surface rounded-2xl border p-4 text-left"
          >
            <div className="ve-accent-text text-xs font-medium">SRS ({level})</div>
            <div className="ve-card mt-3 rounded-xl border p-3 text-center">
              <div className="text-base font-semibold">
                {previewWord ? previewWord.word : isEn ? 'Empty yet' : 'Пока пусто'}
              </div>
              <div className="ve-muted mt-1 text-xs">
                {previewWord ? previewWord.translation : isEn ? 'Add words' : 'Добавь слова'}
              </div>
            </div>
          </button>

          <div className="ve-surface rounded-2xl border p-4">
            <div className="ve-accent-text text-xs font-medium">Shadowing & Podcast</div>
            <p className="ve-muted mt-2 text-xs">
              {isEn ? 'Clips done' : 'Фраз пройдено'}: {doneLevelClips}/{levelClips.length}
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button
                onClick={() => setRoute('ex:listening')}
                className="ve-btn-ghost flex-1 rounded-xl border py-2 text-xs"
              >
                {isEn ? 'Audio' : 'Аудио'}
              </button>
              <button
                onClick={() => setRoute('ex:podcast')}
                className="ve-btn-ghost flex-1 rounded-xl border py-2 text-xs"
              >
                📻 {isEn ? 'Podcast' : 'Подкаст'}
              </button>
              <button
                onClick={() => setRoute('ex:speaking')}
                className="ve-pill-active w-full rounded-xl border py-2 text-xs"
              >
                {isEn ? 'Speaking' : 'Спикинг'}
              </button>
            </div>
          </div>

          <button
            onClick={() => setRoute('mistakes')}
            className="ve-surface rounded-2xl border p-4 text-left"
          >
            <div className="ve-accent-text text-xs font-medium">
              {isEn ? 'Mistakes Log' : 'Тетрадь ошибок'}
            </div>
            <div className="ve-muted mt-3 text-sm">
              {openMistakes} {isEn ? 'open items' : 'тем на разбор'}
            </div>
          </button>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <button
            onClick={() => setRoute('ex:marathon')}
            className="ve-surface rounded-2xl border p-4 text-left"
          >
            <div className="text-sm font-medium">
              {isEn ? 'Streak & Activity' : 'Стрик и активность'}
            </div>
            <div className="ve-muted mt-2 flex gap-4 text-xs">
              <span>
                {activeData.activity.streakDays} {isEn ? 'd' : 'дн.'}
              </span>
              {!hideXp && <span>+{displayXpToday} XP</span>}
            </div>
          </button>

          <div className="ve-surface flex items-center justify-between rounded-2xl border p-4">
            <div>
              <div className="text-sm font-medium">
                {isEn ? 'Duel of the day' : 'Дуэль дня'}
              </div>
              <div className="ve-muted text-xs">
                {isEn ? 'Active duels' : 'Активных дуэлей'}: {state.duels.length}
              </div>
            </div>
            <button
              onClick={() => setRoute('duel')}
              className="ve-pill-active rounded-xl border px-3.5 py-2 text-xs font-medium"
            >
              {isEn ? 'Open' : 'Открыть'}
            </button>
          </div>
        </section>

        <footer className="ve-muted pt-2 pb-4 text-right text-xs opacity-75">
          by Queuehue;)
        </footer>
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-24 md:pb-6">
      <TopBar
        level={level}
        uiLang={uiLang}
        onLevelChange={handleLevelChange}
        onNavigate={setRoute}
        onOpenMenu={() => setMobileMenuOpen(true)}
        activeRoute={route}
        stats={stats}
      />
      <div className="flex w-full items-stretch">
        <Sidebar
          activeRoute={route}
          onNavigate={setRoute}
          streakDays={activeData.activity.streakDays}
          activeProfile={activeProfile}
          uiLang={uiLang}
        />
        <main className="min-w-0 flex-1 p-3 sm:p-5">{renderContent()}</main>
      </div>
      <MobileMenuDrawer
        open={mobileMenuOpen}
        onClose={() => setMobileMenuOpen(false)}
        activeRoute={route}
        onNavigate={setRoute}
        streakDays={activeData.activity.streakDays}
        activeProfile={activeProfile}
        uiLang={uiLang}
      />
      <BottomNav
        activeRoute={route}
        onNavigate={setRoute}
        onOpenMenu={() => setMobileMenuOpen(true)}
        uiLang={uiLang}
      />
      <AuthGateModal
        open={authOpen || !hasSession}
        forced={!hasSession}
        onClose={() => setAuthOpen(false)}
        groupCode={groupCode}
        onAuthSuccess={applyAuthenticatedProfile}
        uiLang={uiLang}
      />
    </div>
  );
}
