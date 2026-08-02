import React, { useState } from 'react';
import { UserProfile, WorkoutSession } from './types';
import { storageService } from './services/storageService';
import { Navigation, NavTab } from './components/Navigation';
import { HomeDashboard } from './components/HomeDashboard';
import { PedometerView } from './components/PedometerView';
import { SpeedometerView } from './components/SpeedometerView';
import { MapView } from './components/MapView';
import { HistoryView } from './components/HistoryView';
import { AiAssistantView } from './components/AiAssistantView';
import { LeaderboardView } from './components/LeaderboardView';
import { SocialFeedView } from './components/SocialFeedView';
import { AchievementsView } from './components/AchievementsView';
import { SettingsView } from './components/SettingsView';
import { AuthModal } from './components/AuthModal';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [user, setUser] = useState<UserProfile>(storageService.getUser());
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [activeWorkout, setActiveWorkout] = useState<WorkoutSession | null>(null);
  const [isWorkoutRunning, setIsWorkoutRunning] = useState(false);

  const handleStartWorkout = () => {
    if (!activeWorkout) {
      const newSession: WorkoutSession = {
        id: `workout_active_${Date.now()}`,
        userId: user.id,
        userName: user.name,
        userAvatar: user.avatar,
        title: 'Treino de Corrida / Caminhada',
        sportType: 'run',
        startTime: Date.now(),
        endTime: Date.now(),
        durationSeconds: 0,
        distanceKm: 0,
        steps: 0,
        calories: 0,
        avgSpeedKmh: 0,
        maxSpeedKmh: 0,
        avgPaceMinKm: 0,
        altitudeM: 760,
        elevationGainM: 0,
        routePoints: [],
        stopPoints: [],
      };
      setActiveWorkout(newSession);
    }
    setIsWorkoutRunning(true);
  };

  const handlePauseWorkout = () => {
    setIsWorkoutRunning(false);
  };

  const handleStopWorkout = () => {
    setIsWorkoutRunning(false);
    if (activeWorkout) {
      storageService.saveWorkout(activeWorkout);
      setActiveWorkout(null);
      alert('Treino finalizado com sucesso! Registrado no seu histórico.');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans selection:bg-cyan-500 selection:text-white flex flex-col">
      {/* Navigation Header */}
      <Navigation
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        unreadNotifsCount={2}
      />

      {/* Main Content Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 mb-16 md:mb-0">
        {activeTab === 'home' && (
          <HomeDashboard
            user={user}
            activeWorkout={activeWorkout}
            onStartWorkout={handleStartWorkout}
            onPauseWorkout={handlePauseWorkout}
            onStopWorkout={handleStopWorkout}
            isWorkoutRunning={isWorkoutRunning}
            onNavigateTab={setActiveTab}
          />
        )}

        {activeTab === 'pedometer' && (
          <PedometerView
            user={user}
            onWorkoutSaved={(session) => {
              setActiveWorkout(session);
            }}
          />
        )}

        {activeTab === 'speedometer' && <SpeedometerView user={user} />}

        {activeTab === 'map' && <MapView workout={activeWorkout} />}

        {activeTab === 'history' && <HistoryView />}

        {activeTab === 'ai' && <AiAssistantView user={user} />}

        {activeTab === 'leaderboard' && <LeaderboardView user={user} />}

        {activeTab === 'social' && <SocialFeedView user={user} />}

        {activeTab === 'achievements' && <AchievementsView user={user} />}

        {activeTab === 'settings' && (
          <SettingsView
            user={user}
            onUpdateUser={(updated) => setUser(updated)}
          />
        )}
      </main>

      {/* Authentication Modal */}
      <AuthModal
        user={user}
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        onUpdateUser={(updated) => setUser(updated)}
      />
    </div>
  );
}
