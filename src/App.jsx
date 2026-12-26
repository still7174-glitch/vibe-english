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
        : { ...d, completedReadings: [...d.completedReadings, lvl], activity: bumpActivity(d.activity, prefs.dailyGoal || 8, 15) }
    );

  const handleSprintXp = (xp) =>
    updateActiveData((d, prefs) => ({ ...d, activity: bumpActivity(d.activity, prefs.dailyGoal || 8, xp) }));

  const handleCacheTranslation = (key, value) =>
    setState((prev) => ({ ...prev, translationCache: { ...(prev.translationCache || {}), [key]: value } }));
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
      return <VocabPage level={level} words={levelWords} hideXp={hideXp} uiLang={uiLang} onAddWord={handleAddWord} onLoadStarter={handleLoadStarter} onReviewWord={handleReviewWord} onDeleteWord={handleDeleteWord} />;
    }
    if (route === 'translator') {
      return <TranslatorPage level={level} cache={state.translationCache || {}} uiLang={uiLang} onCacheTranslation={handleCacheTranslation} onSaveWord={handleAddWord} />;
    }
    if (route === 'mistakes') {
      return <MistakesPage mistakes={activeData.mistakes} uiLang={uiLang} onAdd={handleAddMistake} onToggle={handleToggleMistake} onDelete={handleDeleteMistake} />;
    }
    if (route === 'ex:speaking') {
      return <SpeakingPage level={level} notes={activeData.speakingNotes} hideXp={hideXp} uiLang={uiLang} onAddNote={handleAddSpeakingNote} onDeleteNote={handleDeleteSpeakingNote} />;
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
      return <ReadingPage level={level} completedReadings={activeData.completedReadings} hideXp={hideXp} uiLang={uiLang} onCompleteReading={handleCompleteReading} onQuickAddWord={handleAddWord} />;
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
      return <MarathonPage level={level} words={dedupeWords(activeData.words, level)} hideXp={hideXp} uiLang={uiLang} onCompleteSprint={handleSprintXp} />;
    }
    if (route.startsWith('know:')) {
      return <KnowMorePage level={level} sectionKey={route.replace('know:', '')} defaultStyle={state.preferences.defaultStyle} uiLang={uiLang} onSaveToVocab={handleAddWord} />;
    }
    if (route === 'styles') {
      return <KnowMorePage level={level} sectionKey="styles" defaultStyle={state.preferences.defaultStyle} uiLang={uiLang} onSaveToVocab={handleAddWord} />;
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
            {isEn ? `Hi, ${activeProfile?.name || 'User'}!` : `Привет, ${activeProfile?.name || 'Пользователь'}!`}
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
            <button onClick={() => setRoute('ex:vocab')} className="ve-btn-primary rounded-xl border px-4 py-2 text-sm font-medium">
              {isEn ? 'Start' : 'Начать'}
            </button>
          </div>
        </section>

        <section className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <button onClick={() => setRoute('ex:vocab')} className="ve-surface rounded-2xl border p-4 text-left">
            <div className="ve-accent-text text-xs font-medium">SRS ({level})</div>
            <div className="ve-card mt-3 rounded-xl border p-3 text-center">
              <div className="text-base font-semibold">{previewWord ? previewWord.word : (isEn ? 'Empty yet' : 'Пока пусто')}</div>
              <div className="ve-muted mt-1 text-xs">{previewWord ? previewWord.translation : (isEn ? 'Add words' : 'Добавь слова')}</div>
            </div>
          </button>

          <div className="ve-surface rounded-2xl border p-4">
            <div className="ve-accent-text text-xs font-medium">Shadowing & Podcast</div>
            <p className="ve-muted mt-2 text-xs">{isEn ? 'Clips done' : 'Фраз пройдено'}: {doneLevelClips}/{levelClips.length}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              <button onClick={() => setRoute('ex:listening')} className="ve-btn-ghost flex-1 rounded-xl border py-2 text-xs">{isEn ? 'Audio' : 'Аудио'}</button>
              <button onClick={() => setRoute('ex:podcast')} className="ve-btn-ghost flex-1 rounded-xl border py-2 text-xs">📻 {isEn ? 'Podcast' : 'Подкаст'}</button>
              <button onClick={() => setRoute('ex:speaking')} className="ve-pill-active w-full rounded-xl border py-2 text-xs">{isEn ? 'Speaking' : 'Спикинг'}</button>
            </div>
          </div>

          <button onClick={() => setRoute('mistakes')} className="ve-surface rounded-2xl border p-4 text-left">
            <div className="ve-accent-text text-xs font-medium">{isEn ? 'Mistakes Log' : 'Тетрадь ошибок'}</div>
            <div className="ve-muted mt-3 text-sm">{openMistakes} {isEn ? 'open items' : 'тем на разбор'}</div>
          </button>
        </section>

        <section className="grid gap-3 sm:grid-cols-2">
          <button onClick={() => setRoute('ex:marathon')} className="ve-surface rounded-2xl border p-4 text-left">
            <div className="text-sm font-medium">{isEn ? 'Streak & Activity' : 'Стрик и активность'}</div>
            <div className="ve-muted mt-2 flex gap-4 text-xs">
              <span>{activeData.activity.streakDays} {isEn ? 'd' : 'дн.'}</span>
              {!hideXp && <span>+{displayXpToday} XP</span>}
            </div>
          </button>

          <div className="ve-surface flex items-center justify-between rounded-2xl border p-4">
            <div>
              <div className="text-sm font-medium">{isEn ? 'Duel of the day' : 'Дуэль дня'}</div>
              <div className="ve-muted text-xs">{isEn ? 'Active duels' : 'Активных дуэлей'}: {state.duels.length}</div>
            </div>
            <button onClick={() => setRoute('duel')} className="ve-pill-active rounded-xl border px-3.5 py-2 text-xs font-medium">{isEn ? 'Open' : 'Открыть'}</button>
          </div>
        </section>

        <footer className="ve-muted pt-2 pb-4 text-right text-xs opacity-75">
          by Queuehue;)
        </footer>
      </div>
    );
  };

  return (
    <div className="min-h-screen pb-16 md:pb-6">
      <TopBar
        level={level}
        uiLang={uiLang}
        onLevelChange={handleLevelChange}
        onNavigate={setRoute}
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
      <BottomNav activeRoute={route} onNavigate={setRoute} uiLang={uiLang} />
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
