import React, { useState, useEffect } from 'react';
import {
  Activity,
  Flame,
  Clock,
  Zap,
  Gauge,
  Navigation,
  Play,
  Pause,
  Square,
  TrendingUp,
  Award,
  Sparkles,
  ChevronRight,
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { UserProfile, WorkoutSession } from '../types';
import { audioSynth } from '../services/audioSynth';
import velocexIcon from '../assets/images/velocex_cover_1785623786391.jpg';

interface HomeDashboardProps {
  user: UserProfile;
  activeWorkout: WorkoutSession | null;
  onStartWorkout: () => void;
  onPauseWorkout: () => void;
  onStopWorkout: () => void;
  isWorkoutRunning: boolean;
  onNavigateTab: (tab: any) => void;
}

const mockHourlyData = [
  { time: '06:00', passos: 450, velocidade: 4.2 },
  { time: '08:00', passos: 1820, velocidade: 6.8 },
  { time: '10:00', passos: 980, velocidade: 5.1 },
  { time: '12:00', passos: 2300, velocidade: 8.4 },
  { time: '14:00', passos: 1100, velocidade: 5.0 },
  { time: '16:00', passos: 3100, velocidade: 9.2 },
  { time: '18:00', passos: 4200, velocidade: 11.5 },
  { time: '20:00', passos: 1800, velocidade: 6.0 },
];

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  user,
  activeWorkout,
  onStartWorkout,
  onPauseWorkout,
  onStopWorkout,
  isWorkoutRunning,
  onNavigateTab,
}) => {
  const [elapsedSeconds, setElapsedSeconds] = useState(activeWorkout?.durationSeconds || 0);

  useEffect(() => {
    let interval: any = null;
    if (isWorkoutRunning) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isWorkoutRunning]);

  const currentSteps = activeWorkout ? activeWorkout.steps : 8420;
  const stepGoal = user.settings.dailyStepGoal || 10000;
  const stepProgress = Math.min(100, Math.round((currentSteps / stepGoal) * 100));

  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Hero Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl relative overflow-hidden">
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden border-2 border-orange-500/50 shadow-xl shadow-orange-500/20 shrink-0 bg-slate-900">
              <img src={velocexIcon} alt="VeloceX App Icon" className="w-full h-full object-cover" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-xs font-bold text-orange-400 uppercase tracking-widest">Ícone Oficial VeloceX</span>
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping" />
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-white">
                Olá, {user.name.split(' ')[0]}! <span className="text-amber-400">⚡</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-300 mt-1">
                Você já completou <span className="text-cyan-400 font-bold">{stepProgress}%</span> da sua meta diária de passos!
              </p>
            </div>
          </div>

          {/* Action Button Controls */}
          <div className="flex items-center gap-3">
            {!isWorkoutRunning ? (
              <button
                onClick={() => {
                  audioSynth.playStepClick();
                  onStartWorkout();
                }}
                className="flex items-center gap-2 px-6 py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold shadow-lg shadow-cyan-500/30 transition transform active:scale-95"
              >
                <Play className="w-5 h-5 fill-current" />
                <span>INICIAR TREINO</span>
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => {
                    audioSynth.playStepClick();
                    onPauseWorkout();
                  }}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl bg-amber-500/20 text-amber-300 border border-amber-500/40 hover:bg-amber-500/30 font-bold transition"
                >
                  <Pause className="w-5 h-5 fill-current" />
                  <span>PAUSAR</span>
                </button>
                <button
                  onClick={() => {
                    audioSynth.playStepClick();
                    onStopWorkout();
                  }}
                  className="flex items-center gap-2 px-4 py-3 rounded-xl bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30 font-bold transition"
                >
                  <Square className="w-5 h-5 fill-current" />
                  <span>ENCERRAR</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Main Metrics Ring & Quick Stats Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Passos & Progress Ring */}
        <div className="lg:col-col-1 bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl flex flex-col items-center justify-center relative">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-cyan-400" /> Meta Diária de Passos
          </h3>

          <div className="relative w-48 h-48 flex items-center justify-center my-2">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle
                cx="50"
                cy="50"
                r="42"
                className="text-slate-800 stroke-current"
                strokeWidth="8"
                fill="transparent"
              />
              <circle
                cx="50"
                cy="50"
                r="42"
                className="text-cyan-400 stroke-current transition-all duration-1000 ease-out"
                strokeWidth="8"
                strokeDasharray="263.89"
                strokeDashoffset={263.89 - (263.89 * stepProgress) / 100}
                strokeLinecap="round"
                fill="transparent"
              />
            </svg>
            <div className="absolute text-center">
              <span className="block text-3xl font-black text-white tracking-tight">
                {currentSteps.toLocaleString('pt-BR')}
              </span>
              <span className="text-xs text-slate-400 font-medium">de {stepGoal.toLocaleString('pt-BR')}</span>
            </div>
          </div>

          <div className="w-full mt-4 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
            <span>Progresso da Meta</span>
            <span className="font-bold text-cyan-400">{stepProgress}% concluído</span>
          </div>
        </div>

        {/* Realtime 6-Metric Cards Grid */}
        <div className="lg:col-span-2 grid grid-cols-2 sm:grid-cols-3 gap-4">
          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase">Distância</span>
              <Navigation className="w-4 h-4 text-blue-400" />
            </div>
            <div className="mt-2">
              <span className="text-2xl sm:text-3xl font-black text-white">
                {activeWorkout ? activeWorkout.distanceKm : 6.2}
              </span>
              <span className="text-xs text-slate-400 ml-1">km</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Ritmo: 7:23 min/km</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase">Calorias</span>
              <Flame className="w-4 h-4 text-amber-400" />
            </div>
            <div className="mt-2">
              <span className="text-2xl sm:text-3xl font-black text-white">
                {activeWorkout ? activeWorkout.calories : 480}
              </span>
              <span className="text-xs text-slate-400 ml-1">kcal</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Meta: {user.settings.dailyCalorieGoal} kcal</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase">Tempo</span>
              <Clock className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="mt-2">
              <span className="text-2xl sm:text-3xl font-black text-white">{formatTime(elapsedSeconds)}</span>
              <span className="text-xs text-slate-400 ml-1">min</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Ativo em tempo real</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase">Vel. Atual</span>
              <Zap className="w-4 h-4 text-yellow-400" />
            </div>
            <div className="mt-2">
              <span className="text-2xl sm:text-3xl font-black text-white">
                {activeWorkout ? activeWorkout.avgSpeedKmh : 8.1}
              </span>
              <span className="text-xs text-slate-400 ml-1">km/h</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">GPS ativo</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase">Vel. Média</span>
              <Gauge className="w-4 h-4 text-purple-400" />
            </div>
            <div className="mt-2">
              <span className="text-2xl sm:text-3xl font-black text-white">7.8</span>
              <span className="text-xs text-slate-400 ml-1">km/h</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Média hoje</p>
          </div>

          <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between hover:border-slate-700 transition">
            <div className="flex items-center justify-between text-slate-400">
              <span className="text-xs font-bold uppercase">Vel. Máxima</span>
              <TrendingUp className="w-4 h-4 text-rose-400" />
            </div>
            <div className="mt-2">
              <span className="text-2xl sm:text-3xl font-black text-white">13.5</span>
              <span className="text-xs text-slate-400 ml-1">km/h</span>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">Recorde da sessão</p>
          </div>
        </div>
      </div>

      {/* Animated Recharts Analytics Flow */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-cyan-400" /> Desempenho do Dia (Passos x Velocidade)
            </h3>
            <p className="text-xs text-slate-400">Evolução horária medida por GPS e sensores</p>
          </div>
          <button
            onClick={() => onNavigateTab('history')}
            className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1"
          >
            Ver Histórico Completo <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={mockHourlyData}>
              <defs>
                <linearGradient id="colorPassos" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.4} />
                  <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" stroke="#94a3b8" fontSize={11} />
              <YAxis stroke="#94a3b8" fontSize={11} />
              <Tooltip
                contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                itemStyle={{ color: '#06b6d4' }}
              />
              <Area type="monotone" dataKey="passos" stroke="#06b6d4" strokeWidth={3} fillOpacity={1} fill="url(#colorPassos)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Quick AI Assist & Medal Features Teaser Bar */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div
          onClick={() => onNavigateTab('ai')}
          className="bg-gradient-to-r from-blue-900/40 to-slate-900 border border-blue-800/60 rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-cyan-500/50 transition group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-500/20 flex items-center justify-center text-cyan-400 group-hover:scale-110 transition">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">Assistente VeloceX AI</h4>
              <p className="text-xs text-slate-300">Solicite análise de desempenho ou plano de treino</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-white transition" />
        </div>

        <div
          onClick={() => onNavigateTab('achievements')}
          className="bg-gradient-to-r from-amber-950/40 to-slate-900 border border-amber-800/60 rounded-2xl p-4 flex items-center justify-between cursor-pointer hover:border-amber-500/50 transition group"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 flex items-center justify-center text-amber-400 group-hover:scale-110 transition">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">100+ Medalhas & Conquistas</h4>
              <p className="text-xs text-slate-300">Você desbloqueou {user.medalsUnlockedCount} medalhas. Veja mais!</p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 text-slate-400 group-hover:text-white transition" />
        </div>
      </div>

      {/* AdMob Banner Placeholder Container (Decoupled Layer) */}
      <div className="bg-slate-900/60 border border-dashed border-slate-800 rounded-xl p-3 text-center text-slate-500 text-xs">
        <span className="font-semibold text-slate-400">[Anúncio AdMob Banner - Google AdSense/AdMob Layer]</span>
        <p className="text-[10px] text-slate-600 mt-0.5">Monetização desacoplada por Clean Architecture • 100% Gratuito</p>
      </div>
    </div>
  );
};
