import React, { useState, useEffect } from 'react';
import {
  Gauge,
  Compass,
  Volume2,
  VolumeX,
  AlertTriangle,
  Play,
  Pause,
  RotateCcw,
  Navigation,
  Sparkles,
  Zap,
} from 'lucide-react';
import { UnitSystem, UserProfile } from '../types';
import { audioSynth } from '../services/audioSynth';

interface SpeedometerViewProps {
  user: UserProfile;
}

export const SpeedometerView: React.FC<SpeedometerViewProps> = ({ user }) => {
  const [viewMode, setViewMode] = useState<'digital' | 'analog'>('digital');
  const [currentSpeedKmh, setCurrentSpeedKmh] = useState<number>(12.4);
  const [maxSpeedKmh, setMaxSpeedKmh] = useState<number>(18.6);
  const [avgSpeedKmh, setAvgSpeedKmh] = useState<number>(9.8);
  const [distanceKm, setDistanceKm] = useState<number>(4.2);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(1240);
  const [altitudeM, setAltitudeM] = useState<number>(764);
  const [gpsAccuracyM, setGpsAccuracyM] = useState<number>(3.2);
  const [headingDegrees, setHeadingDegrees] = useState<number>(125); // SE
  const [isSimulating, setIsSimulating] = useState<boolean>(true);
  const [soundEnabled, setSoundEnabled] = useState<boolean>(user.settings.soundAlertsEnabled);

  const speedLimit = user.settings.speedAlertThresholdKmh || 15.0;
  const isExceedingLimit = currentSpeedKmh > speedLimit;

  // Real GPS watchPosition
  useEffect(() => {
    let watchId: number | null = null;
    if (typeof window !== 'undefined' && 'geolocation' in navigator && !isSimulating) {
      watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const speedMs = pos.coords.speed || 0;
          const kmh = Number((speedMs * 3.6).toFixed(1));
          setCurrentSpeedKmh(kmh);
          if (kmh > maxSpeedKmh) setMaxSpeedKmh(kmh);
          if (pos.coords.altitude) setAltitudeM(Math.round(pos.coords.altitude));
          if (pos.coords.heading) setHeadingDegrees(Math.round(pos.coords.heading));
          if (pos.coords.accuracy) setGpsAccuracyM(Number(pos.coords.accuracy.toFixed(1)));
        },
        (err) => console.warn('GPS Error:', err.message),
        { enableHighAccuracy: true, timeout: 5000, maximumAge: 0 }
      );
    }
    return () => {
      if (watchId !== null) navigator.geolocation.clearWatch(watchId);
    };
  }, [isSimulating, maxSpeedKmh]);

  // Simulation timer if running
  useEffect(() => {
    let interval: any = null;
    if (isSimulating) {
      interval = setInterval(() => {
        setElapsedSeconds((prev) => prev + 1);
        setCurrentSpeedKmh((prev) => {
          const delta = (Math.random() - 0.48) * 1.5;
          const newSpeed = Math.max(0, Math.min(45, Number((prev + delta).toFixed(1))));
          if (newSpeed > maxSpeedKmh) setMaxSpeedKmh(newSpeed);

          // Trigger beep sound if speed limit is exceeded
          if (newSpeed > speedLimit && soundEnabled) {
            audioSynth.playBeepAlert();
          }

          return newSpeed;
        });

        setDistanceKm((prev) => Number((prev + (currentSpeedKmh / 3600)).toFixed(2)));
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isSimulating, currentSpeedKmh, maxSpeedKmh, speedLimit, soundEnabled]);

  const unit: UnitSystem = user.settings.unitSystem;
  const speedDisplay = unit === 'imperial' ? (currentSpeedKmh * 0.621371).toFixed(1) : currentSpeedKmh.toFixed(1);
  const maxDisplay = unit === 'imperial' ? (maxSpeedKmh * 0.621371).toFixed(1) : maxSpeedKmh.toFixed(1);
  const avgDisplay = unit === 'imperial' ? (avgSpeedKmh * 0.621371).toFixed(1) : avgSpeedKmh.toFixed(1);
  const unitLabel = unit === 'imperial' ? 'mph' : 'km/h';

  // Heading text
  const getCompassDirection = (deg: number) => {
    const directions = ['N', 'NE', 'L', 'SE', 'S', 'SO', 'O', 'NO'];
    return directions[Math.round(deg / 45) % 8];
  };

  // Rotation for analog speedometer needle (0 to 180 deg mapped to 0 to 60 km/h)
  const needleAngle = Math.min(180, (currentSpeedKmh / 60) * 180) - 90;

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header & Alert Banner */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">GPS em Tempo Real</span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-semibold">
              Precisão GPS: ±{gpsAccuracyM}m
            </span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1">Velocímetro Profissional</h2>
          <p className="text-xs text-slate-400">Medição contínua via satélite GPS & sensores de orientação</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Mode Switcher */}
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center">
            <button
              onClick={() => setViewMode('digital')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'digital' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Digital LED
            </button>
            <button
              onClick={() => setViewMode('analog')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                viewMode === 'analog' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Analógico Gauge
            </button>
          </div>

          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2.5 rounded-xl border transition ${
              soundEnabled
                ? 'bg-cyan-500/20 border-cyan-500/40 text-cyan-400'
                : 'bg-slate-800 border-slate-700 text-slate-500'
            }`}
            title="Alerta sonoro de limite de velocidade"
          >
            {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Speed Warning Banner */}
      {isExceedingLimit && (
        <div className="bg-rose-500/20 border-2 border-rose-500 text-rose-300 rounded-2xl p-4 flex items-center gap-3 animate-pulse">
          <AlertTriangle className="w-6 h-6 text-rose-400 shrink-0" />
          <div className="text-xs font-bold">
            ALERTA DE VELOCIDADE: Você ultrapassou o limite configurado de {speedLimit} {unitLabel}! Reduza o ritmo para manter a segurança.
          </div>
        </div>
      )}

      {/* Speedometer Display Canvas/SVG */}
      <div className="bg-gradient-to-b from-slate-900 via-slate-950 to-slate-900 border border-slate-800 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden flex flex-col items-center justify-center">
        {viewMode === 'digital' ? (
          /* DIGITAL VIEW */
          <div className="py-8">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-800 text-cyan-400 text-xs font-extrabold mb-4 border border-slate-700">
              <Zap className="w-4 h-4" /> VELOCIDADE ATUAL (DIGITAL)
            </div>

            <div
              className={`text-7xl sm:text-9xl font-black font-mono tracking-tighter transition-colors duration-300 ${
                isExceedingLimit ? 'text-rose-400 animate-pulse' : 'text-white'
              }`}
            >
              {speedDisplay}
            </div>

            <div className="text-xl sm:text-2xl font-extrabold text-cyan-400 tracking-wider uppercase mt-2">
              {unitLabel}
            </div>
          </div>
        ) : (
          /* ANALOG DIAL GAUGE VIEW */
          <div className="relative w-72 h-44 sm:w-80 sm:h-48 my-4">
            <svg className="w-full h-full" viewBox="0 0 200 120">
              {/* Dial Background Arc */}
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="#1e293b"
                strokeWidth="16"
                strokeLinecap="round"
              />
              {/* Dial Active Arc */}
              <path
                d="M 20 100 A 80 80 0 0 1 180 100"
                fill="none"
                stroke="url(#speedGradient)"
                strokeWidth="16"
                strokeLinecap="round"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 - (251.2 * Math.min(60, currentSpeedKmh)) / 60}
              />
              <defs>
                <linearGradient id="speedGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#06b6d4" />
                  <stop offset="70%" stopColor="#eab308" />
                  <stop offset="100%" stopColor="#f43f5e" />
                </linearGradient>
              </defs>

              {/* Ticks & Numbers */}
              <text x="25" y="112" fill="#94a3b8" fontSize="8" fontWeight="bold">0</text>
              <text x="50" y="55" fill="#94a3b8" fontSize="8" fontWeight="bold">20</text>
              <text x="96" y="30" fill="#94a3b8" fontSize="8" fontWeight="bold">40</text>
              <text x="142" y="55" fill="#94a3b8" fontSize="8" fontWeight="bold">60+</text>

              {/* Needle */}
              <g transform={`rotate(${needleAngle}, 100, 100)`}>
                <line x1="100" y1="100" x2="100" y2="30" stroke="#f43f5e" strokeWidth="4" strokeLinecap="round" />
                <circle cx="100" cy="100" r="8" fill="#f43f5e" />
              </g>
            </svg>

            <div className="absolute bottom-0 left-1/2 -translate-x-1/2 text-center">
              <span className="text-3xl font-black text-white">{speedDisplay}</span>
              <span className="text-xs text-slate-400 block font-bold uppercase">{unitLabel}</span>
            </div>
          </div>
        )}

        {/* Simulator Control Trigger */}
        <div className="mt-4 flex items-center justify-center gap-3">
          <button
            onClick={() => setIsSimulating(!isSimulating)}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-slate-300 border border-slate-700 transition"
          >
            {isSimulating ? <Pause className="w-4 h-4 text-amber-400" /> : <Play className="w-4 h-4 text-cyan-400" />}
            <span>{isSimulating ? 'Pausar Simulação GPS' : 'Ativar GPS Real'}</span>
          </button>
        </div>
      </div>

      {/* Grid Metrics Breakdown */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3">
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Vel. Máxima</span>
          <span className="text-xl font-black text-white">{maxDisplay}</span>
          <span className="text-[10px] text-slate-500 block">{unitLabel}</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Vel. Média</span>
          <span className="text-xl font-black text-white">{avgDisplay}</span>
          <span className="text-[10px] text-slate-500 block">{unitLabel}</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Distância</span>
          <span className="text-xl font-black text-white">{distanceKm}</span>
          <span className="text-[10px] text-slate-500 block">km</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Tempo</span>
          <span className="text-xl font-black text-white">
            {Math.floor(elapsedSeconds / 60)}m
          </span>
          <span className="text-[10px] text-slate-500 block">decorrido</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Altitude</span>
          <span className="text-xl font-black text-white">{altitudeM}m</span>
          <span className="text-[10px] text-slate-500 block">elevação</span>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 text-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase block">Bússola</span>
          <span className="text-xl font-black text-cyan-400">
            {getCompassDirection(headingDegrees)} ({headingDegrees}°)
          </span>
          <span className="text-[10px] text-slate-500 block">direção GPS</span>
        </div>
      </div>
    </div>
  );
};
