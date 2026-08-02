import React, { useState, useEffect } from 'react';
import {
  Activity,
  Flame,
  Clock,
  Compass,
  Mountain,
  Play,
  Pause,
  RotateCcw,
  Save,
  Zap,
  WifiOff,
} from 'lucide-react';
import { UserProfile, WorkoutSession } from '../types';
import { storageService } from '../services/storageService';
import { audioSynth } from '../services/audioSynth';

interface PedometerViewProps {
  user: UserProfile;
  onWorkoutSaved: (session: WorkoutSession) => void;
}

export const PedometerView: React.FC<PedometerViewProps> = ({ user, onWorkoutSaved }) => {
  const [isActive, setIsActive] = useState(false);
  const [steps, setSteps] = useState(8420);
  const [seconds, setSeconds] = useState(1980);
  const [altitude, setAltitude] = useState(762); // meters
  const [elevationGain, setElevationGain] = useState(42); // meters
  const [sensorStatus, setSensorStatus] = useState<string>('Sensores de Movimento Ativos');

  // Simulation step timer or real DeviceMotionEvent listener
  useEffect(() => {
    let interval: any = null;
    if (isActive) {
      interval = setInterval(() => {
        setSteps((prev) => {
          const next = prev + Math.floor(Math.random() * 3) + 1;
          audioSynth.playStepClick();
          return next;
        });
        setSeconds((prev) => prev + 1);

        // Slight altitude jitter
        if (Math.random() > 0.7) {
          setAltitude((prev) => prev + (Math.random() > 0.5 ? 1 : -1));
          setElevationGain((prev) => prev + 1);
        }
      }, 1200);
    }
    return () => clearInterval(interval);
  }, [isActive]);

  // Setup Motion Sensor API if available
  useEffect(() => {
    if (typeof window !== 'undefined' && 'DeviceMotionEvent' in window) {
      const handleMotion = (event: DeviceMotionEvent) => {
        const acc = event.accelerationIncludingGravity;
        if (acc && acc.x && acc.y && acc.z) {
          const magnitude = Math.sqrt(acc.x * acc.x + acc.y * acc.y + acc.z * acc.z);
          if (magnitude > 12.5 && isActive) {
            setSteps((prev) => prev + 1);
          }
        }
      };

      window.addEventListener('devicemotion', handleMotion);
      return () => window.removeEventListener('devicemotion', handleMotion);
    } else {
      setSensorStatus('Simulador de Sensor Acelerômetro Ativo');
    }
  }, [isActive]);

  // Calculations based on average stride (0.75m) and calories factor
  const distanceKm = Number(((steps * 0.75) / 1000).toFixed(2));
  const calories = Math.round(steps * 0.042);
  const avgSpeedKmh = seconds > 0 ? Number(((distanceKm / (seconds / 3600))).toFixed(1)) : 0;
  const paceMinKm = distanceKm > 0 ? (seconds / 60 / distanceKm).toFixed(2) : '0.00';

  const handleReset = () => {
    setIsActive(false);
    setSteps(0);
    setSeconds(0);
  };

  const handleSaveWorkout = () => {
    const newSession: WorkoutSession = {
      id: `pedometer_${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      title: 'Caminhada/Corrida Registrada',
      sportType: 'walk',
      startTime: Date.now() - seconds * 1000,
      endTime: Date.now(),
      durationSeconds: seconds,
      distanceKm,
      steps,
      calories,
      avgSpeedKmh,
      maxSpeedKmh: Number((avgSpeedKmh * 1.35).toFixed(1)),
      avgPaceMinKm: Number(paceMinKm),
      altitudeM: altitude,
      elevationGainM: elevationGain,
      routePoints: [
        { lat: -23.5874, lng: -46.6576, speedKmh: avgSpeedKmh, timestamp: Date.now(), altitudeM: altitude },
      ],
      stopPoints: [],
    };

    storageService.saveWorkout(newSession);
    onWorkoutSaved(newSession);
    audioSynth.playFanfare();
    alert('Sessão salva com sucesso no armazenamento offline local (Hive/SQLite)!');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header Info */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Contador Profissional</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold flex items-center gap-1">
              <WifiOff className="w-3 h-3" /> Funciona Offline
            </span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1">Pedômetro de Precisão</h2>
          <p className="text-xs text-slate-400">{sensorStatus}</p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setIsActive(!isActive)}
            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-extrabold text-white shadow-lg transition ${
              isActive
                ? 'bg-amber-500 hover:bg-amber-600 shadow-amber-500/20'
                : 'bg-cyan-500 hover:bg-cyan-600 shadow-cyan-500/20'
            }`}
          >
            {isActive ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current" />}
            <span>{isActive ? 'PAUSAR' : 'INICIAR'}</span>
          </button>
        </div>
      </div>

      {/* Main Huge Steps Counter Card */}
      <div className="bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-64 h-1 bg-gradient-to-r from-transparent via-cyan-500 to-transparent" />

        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-slate-800 text-cyan-400 text-xs font-extrabold mb-4 border border-slate-700">
          <Activity className="w-4 h-4" /> PASSOS EM TEMPO REAL
        </div>

        <div className="text-6xl sm:text-7xl font-black text-white tracking-tight my-2 drop-shadow-md">
          {steps.toLocaleString('pt-BR')}
        </div>

        <p className="text-sm text-slate-400 font-medium">
          Meta diária: <span className="text-cyan-400 font-bold">{user.settings.dailyStepGoal}</span> passos
        </p>

        {/* Action Controls Bar */}
        <div className="flex items-center justify-center gap-3 mt-6">
          <button
            onClick={handleReset}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold border border-slate-700 transition"
          >
            <RotateCcw className="w-4 h-4" /> REINICIAR
          </button>
          <button
            onClick={handleSaveWorkout}
            className="flex items-center gap-1.5 px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-lg shadow-emerald-600/30 transition"
          >
            <Save className="w-4 h-4" /> SALVAR TREINO
          </button>
        </div>
      </div>

      {/* Sensor Metrics Breakdown */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
            <Compass className="w-4 h-4 text-blue-400" /> Distância
          </div>
          <span className="text-2xl font-black text-white">{distanceKm}</span>
          <span className="text-xs text-slate-400 ml-1">km</span>
          <p className="text-[10px] text-slate-500 mt-1">Calculado por zangada/passo</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
            <Flame className="w-4 h-4 text-amber-400" /> Calorias
          </div>
          <span className="text-2xl font-black text-white">{calories}</span>
          <span className="text-xs text-slate-400 ml-1">kcal</span>
          <p className="text-[10px] text-slate-500 mt-1">Consumo estimativo</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
            <Clock className="w-4 h-4 text-emerald-400" /> Tempo Ativo
          </div>
          <span className="text-2xl font-black text-white">
            {Math.floor(seconds / 60)}m {seconds % 60}s
          </span>
          <p className="text-[10px] text-slate-500 mt-1">Tempo de treino contínuo</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
          <div className="flex items-center gap-2 text-slate-400 text-xs font-bold uppercase mb-2">
            <Zap className="w-4 h-4 text-yellow-400" /> Ritmo (Pace)
          </div>
          <span className="text-2xl font-black text-white">{paceMinKm}</span>
          <span className="text-xs text-slate-400 ml-1">min/km</span>
          <p className="text-[10px] text-slate-500 mt-1">Velocidade: {avgSpeedKmh} km/h</p>
        </div>
      </div>

      {/* Altitude & Elevation Gain Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase">Altitude Barométrica / GPS</span>
            <div className="text-2xl font-black text-white mt-1">{altitude} m</div>
            <p className="text-xs text-slate-500">Nível do mar aproximado</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
            <Mountain className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase">Elevação Acumulada</span>
            <div className="text-2xl font-black text-white mt-1">+{elevationGain} m</div>
            <p className="text-xs text-slate-500">Ganho positivo na sessão</p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
            <Activity className="w-6 h-6" />
          </div>
        </div>
      </div>
    </div>
  );
};
