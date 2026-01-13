
import React, { useState, useCallback, useEffect } from 'react';
import { Ban } from 'lucide-react';
import { Layout } from './components/Layout';
import { BottomNav } from './components/BottomNav';
import { WelcomeScreen } from './screens/WelcomeScreen';
import { OnboardingChat } from './screens/OnboardingChat';
import { ProfileGenScreen } from './screens/ProfileGenScreen';
import { HomeScreen } from './screens/HomeScreen';
import { RoadmapScreen } from './screens/RoadmapScreen';
import { TutorChat } from './screens/TutorChat';
import { GamesHub } from './screens/GamesHub';
import { GameScreen } from './screens/GameScreen';
import { SkillBoostsHub } from './screens/SkillBoostsHub';
import { ReadingBoost } from './screens/ReadingBoost';
import { ListeningBoost } from './screens/ListeningBoost';
import { WritingBoost } from './screens/WritingBoost';
import { AppState, UserPreferences, TeacherPersona, Roadmap, User, ViewMode } from './types';
import { db } from './services/storageService';

const INITIAL_PREFS: UserPreferences = {
  nativeLanguage: 'English', targetLanguage: 'German', level: 'Beginner', goals: '', interests: '', learningStyle: ''
};

const App: React.FC = () => {
  const [appState, setAppState] = useState<AppState>(AppState.WELCOME);
  const [viewMode, setViewMode] = useState<ViewMode>('MOBILE');
  const [userPrefs, setUserPrefs] = useState<UserPreferences>(INITIAL_PREFS);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const [activeBoost, setActiveBoost] = useState<'reading' | 'listening' | 'writing' | null>(null);
  const [isBanned, setIsBanned] = useState(false);
  const [tempName, setTempName] = useState('');

  useEffect(() => {
    if (db.isDeviceBanned()) setIsBanned(true);
  }, []);

  const handleDeviceBan = useCallback(() => {
    db.banDevice();
    setIsBanned(true);
  }, []);

  const handleWelcomeStart = (name: string, native: string, target: string, level: string, interests: string) => {
    setTempName(name);
    setUserPrefs(prev => ({ ...prev, nativeLanguage: native, targetLanguage: target, level, interests }));
    setAppState(AppState.ONBOARDING);
  };

  const handleContinueUser = (user: User) => {
    if (user.isBanned) return;
    setCurrentUser(user);
    setUserPrefs(user.preferences);
    setAppState(AppState.HOME);
  };

  const handleOnboardingComplete = (summary: string) => {
    setUserPrefs(prev => ({ ...prev, goals: summary.slice(0, 150) }));
    setAppState(AppState.GENERATING);
  };

  const handleCreateUser = useCallback((persona: TeacherPersona, roadmap: Roadmap): User => {
    const newUser = db.createUser(tempName, userPrefs, persona, roadmap);
    setCurrentUser(newUser);
    return newUser;
  }, [tempName, userPrefs]);

  const handleUserUpdate = (updated: User) => {
    setCurrentUser(updated);
    if (updated.isBanned) setIsBanned(true);
  };

  if (isBanned || currentUser?.isBanned) {
    return (
      <div className="h-screen w-full flex items-center justify-center bg-[#050505] px-6">
        <div className="max-w-md w-full bg-[#0a0a0a] rounded-[3rem] p-10 shadow-2xl text-center border border-[#C5A059]/30">
          <div className="w-24 h-24 bg-[#C5A059]/10 text-[#C5A059] rounded-[2rem] flex items-center justify-center mx-auto mb-8 animate-bounce">
            <Ban size={48} />
          </div>
          <h2 className="text-4xl font-black text-white mb-4 italic uppercase">SUSPENDED</h2>
          <p className="text-white/40 mb-10 font-medium leading-relaxed">
            Repeated safety violations have resulted in a permanent ban. Access is revoked.
          </p>
          <div className="p-4 bg-white/5 rounded-2xl text-[10px] font-mono text-white/20">
            ERR_CODE: RED_CARD_VIOLATION
          </div>
        </div>
      </div>
    );
  }

  const renderContent = () => {
    switch (appState) {
      case AppState.WELCOME: return <WelcomeScreen onStart={handleWelcomeStart} onContinue={handleContinueUser} onBan={handleDeviceBan} />;
      case AppState.ONBOARDING: return <OnboardingChat nativeLanguage={userPrefs.nativeLanguage} name={tempName} interests={userPrefs.interests} onComplete={handleOnboardingComplete} onBan={handleDeviceBan} />;
      case AppState.GENERATING: return <ProfileGenScreen prefs={userPrefs} onCreateUser={handleCreateUser} onComplete={() => setAppState(AppState.HOME)} />;
      case AppState.HOME: return currentUser ? <HomeScreen persona={currentUser.character} userPrefs={currentUser.preferences} onNavigate={setAppState} /> : null;
      case AppState.ROADMAP: return currentUser ? <RoadmapScreen roadmap={currentUser.roadmap} persona={currentUser.character} /> : null;
      case AppState.TUTOR: return currentUser ? <TutorChat user={currentUser} persona={currentUser.character} onUserUpdate={handleUserUpdate} /> : null;
      case AppState.SKILL_BOOSTS:
        if (activeBoost === 'reading' && currentUser) return <ReadingBoost prefs={currentUser.preferences} onExit={() => setActiveBoost(null)} />;
        if (activeBoost === 'listening' && currentUser) return <ListeningBoost prefs={currentUser.preferences} onExit={() => setActiveBoost(null)} />;
        if (activeBoost === 'writing' && currentUser) return <WritingBoost prefs={currentUser.preferences} onExit={() => setActiveBoost(null)} />;
        return <SkillBoostsHub onSelectBoost={setActiveBoost} />;
      case AppState.GAMES:
        if (activeGame && currentUser) return <GameScreen targetLang={currentUser.preferences.targetLanguage} nativeLang={currentUser.preferences.nativeLanguage} level={currentUser.preferences.level} theme="General" onExit={() => setActiveGame(null)} />;
        return <GamesHub onPlay={setActiveGame} />;
      default: return null;
    }
  };

  return (
    <Layout mode={viewMode} onModeChange={setViewMode}>
      <main className="flex-1 overflow-hidden relative">{renderContent()}</main>
      {[AppState.HOME, AppState.ROADMAP, AppState.GAMES, AppState.TUTOR, AppState.SKILL_BOOSTS].includes(appState) && !activeGame && !activeBoost && <BottomNav currentTab={appState} onTabChange={setAppState} />}
    </Layout>
  );
};

export default App;