import React, { useState, useEffect } from 'react';
import {
  MapPin,
  Download,
  FileText,
  FileCode,
  Layers,
  Compass,
  Navigation,
  Play,
  Pause,
  Share2,
} from 'lucide-react';
import { WorkoutSession } from '../types';
import { gpxExporter } from '../services/gpxExporter';

interface MapViewProps {
  workout?: WorkoutSession | null;
}

const sampleRoutePoints = [
  { lat: -23.5874, lng: -46.6576, speedKmh: 8.0, alt: 760 },
  { lat: -23.5880, lng: -46.6582, speedKmh: 9.2, alt: 762 },
  { lat: -23.5891, lng: -46.6595, speedKmh: 11.0, alt: 765 },
  { lat: -23.5905, lng: -46.6610, speedKmh: 12.5, alt: 768 },
  { lat: -23.5918, lng: -46.6625, speedKmh: 9.4, alt: 770 },
  { lat: -23.5925, lng: -46.6632, speedKmh: 8.0, alt: 772 },
  { lat: -23.5935, lng: -46.6645, speedKmh: 10.1, alt: 775 },
];

export const MapView: React.FC<MapViewProps> = ({ workout }) => {
  const [mapStyle, setMapStyle] = useState<'dark' | 'satellite' | 'streets'>('dark');
  const [isLiveTracking, setIsLiveTracking] = useState(true);

  // Default workout or mock active session
  const activeRoute = workout || {
    id: 'workout_current',
    title: 'Percurso Atual - Parque Ibirapuera',
    distanceKm: 6.2,
    durationSeconds: 2740,
    avgSpeedKmh: 8.1,
    maxSpeedKmh: 13.5,
    sportType: 'run' as const,
    startTime: Date.now() - 2740000,
    endTime: Date.now(),
    steps: 7820,
    calories: 480,
    altitudeM: 760,
    elevationGainM: 85,
    routePoints: sampleRoutePoints.map((p, idx) => ({
      lat: p.lat,
      lng: p.lng,
      speedKmh: p.speedKmh,
      timestamp: Date.now() - (sampleRoutePoints.length - idx) * 300000,
      altitudeM: p.alt,
    })),
    stopPoints: [
      { id: 'stop_1', lat: -23.5891, lng: -46.6595, label: 'Ponto de Parada #1', timestamp: Date.now() - 1200000 },
    ],
    userId: 'u1',
    userName: 'Flávio Silva',
    userAvatar: '',
    avgPaceMinKm: 7.23,
  };

  const handleExportGPX = () => {
    const xml = gpxExporter.generateGPX(activeRoute);
    gpxExporter.downloadFile(xml, `VeloceX_Percurso_${activeRoute.id}.gpx`, 'application/gpx+xml');
  };

  const handleExportKML = () => {
    const kml = gpxExporter.generateKML(activeRoute);
    gpxExporter.downloadFile(kml, `VeloceX_Percurso_${activeRoute.id}.kml`, 'application/vnd.google-earth.kml+xml');
  };

  const handleExportPDF = () => {
    gpxExporter.generatePDFReport(activeRoute);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Map Header & Controls */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Mapa GPS Interativo</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black text-white mt-1">{activeRoute.title}</h2>
          <p className="text-xs text-slate-400">Rastreamento de trajeto, paradas e splits por quilômetro</p>
        </div>

        {/* Map Layers & Exports */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center">
            <button
              onClick={() => setMapStyle('dark')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                mapStyle === 'dark' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Escuro
            </button>
            <button
              onClick={() => setMapStyle('satellite')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                mapStyle === 'satellite' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Satélite
            </button>
            <button
              onClick={() => setMapStyle('streets')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                mapStyle === 'streets' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              Rua
            </button>
          </div>

          <button
            onClick={handleExportGPX}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-400 border border-slate-700 transition"
            title="Exportar arquivo GPX para Strava/Garmin"
          >
            <FileCode className="w-4 h-4" /> GPX
          </button>
          <button
            onClick={handleExportKML}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-blue-400 border border-slate-700 transition"
            title="Exportar arquivo KML para Google Earth"
          >
            <Download className="w-4 h-4" /> KML
          </button>
          <button
            onClick={handleExportPDF}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white shadow-lg shadow-emerald-600/20 transition"
            title="Exportar Relatório em PDF"
          >
            <FileText className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>

      {/* Interactive Canvas GPS Vector Trajectory Rendering */}
      <div className="bg-slate-950 border border-slate-800 rounded-3xl h-[420px] relative overflow-hidden shadow-2xl flex flex-col justify-between p-6">
        {/* Background Grid Pattern simulating Google Maps / Leaflet Tiles */}
        <div
          className={`absolute inset-0 opacity-40 ${
            mapStyle === 'dark'
              ? 'bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px]'
              : 'bg-[radial-gradient(#38bdf8_1px,transparent_1px)] [background-size:24px_24px]'
          }`}
        />

        {/* Top Floating Map Status Bar */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="bg-slate-900/90 backdrop-blur-md px-4 py-2 rounded-xl border border-slate-800 flex items-center gap-3 text-xs text-white">
            <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-ping" />
            <span className="font-bold">GPS Ativo: -23.5874, -46.6576</span>
            <span className="text-slate-400">| Altitude: 760m</span>
          </div>

          <button
            onClick={() => setIsLiveTracking(!isLiveTracking)}
            className="bg-slate-900/90 backdrop-blur-md px-3 py-2 rounded-xl border border-slate-800 text-xs font-bold text-cyan-400 hover:text-white transition flex items-center gap-1.5"
          >
            <Navigation className="w-4 h-4" /> Recentralizar
          </button>
        </div>

        {/* Vector SVG Polyline Route Graphic */}
        <div className="absolute inset-0 flex items-center justify-center p-12 pointer-events-none">
          <svg className="w-full h-full" viewBox="0 0 500 300">
            {/* Route Glow */}
            <path
              d="M 50 220 Q 150 80, 250 180 T 450 100"
              fill="none"
              stroke="#06b6d4"
              strokeWidth="8"
              strokeLinecap="round"
              className="opacity-40 blur-sm"
            />
            {/* Route Main Line */}
            <path
              d="M 50 220 Q 150 80, 250 180 T 450 100"
              fill="none"
              stroke="#06b6d4"
              strokeWidth="4"
              strokeLinecap="round"
            />

            {/* Split Markers */}
            <circle cx="50" cy="220" r="8" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
            <text x="40" y="245" fill="#ffffff" fontSize="11" fontWeight="bold">Início</text>

            <circle cx="250" cy="180" r="7" fill="#f59e0b" stroke="#ffffff" strokeWidth="2" />
            <text x="235" y="205" fill="#f59e0b" fontSize="10" fontWeight="bold">Km 3 (Parada)</text>

            <circle cx="450" cy="100" r="10" fill="#06b6d4" stroke="#ffffff" strokeWidth="3" className="animate-pulse" />
            <text x="420" y="80" fill="#06b6d4" fontSize="11" fontWeight="bold">Você (Atual)</text>
          </svg>
        </div>

        {/* Bottom Route Summary Bar */}
        <div className="relative z-10 bg-slate-900/90 backdrop-blur-md p-4 rounded-2xl border border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Distância Total</span>
            <span className="text-xl font-black text-white">{activeRoute.distanceKm} km</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Duração</span>
            <span className="text-xl font-black text-white">
              {Math.floor(activeRoute.durationSeconds / 60)} min
            </span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Vel. Média</span>
            <span className="text-xl font-black text-white">{activeRoute.avgSpeedKmh} km/h</span>
          </div>
          <div>
            <span className="text-[10px] font-bold text-slate-400 uppercase block">Pontos de Parada</span>
            <span className="text-xl font-black text-amber-400">{activeRoute.stopPoints.length}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
