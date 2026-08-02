import React, { useState } from 'react';
import {
  History,
  Search,
  Filter,
  FileText,
  FileSpreadsheet,
  Download,
  FileCode,
  Calendar,
  Clock,
  Activity,
  Flame,
  ChevronRight,
  X,
  MapPin,
  Map,
} from 'lucide-react';
import { WorkoutSession } from '../types';
import { storageService } from '../services/storageService';
import { gpxExporter } from '../services/gpxExporter';

export const HistoryView: React.FC = () => {
  const [workouts, setWorkouts] = useState<WorkoutSession[]>(storageService.getWorkouts());
  const [searchQuery, setSearchQuery] = useState('');
  const [sportFilter, setSportFilter] = useState<'all' | 'walk' | 'run' | 'cycle'>('all');
  const [selectedWorkout, setSelectedWorkout] = useState<WorkoutSession | null>(null);

  const filteredWorkouts = workouts.filter((w) => {
    const matchesSearch = w.title.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSport = sportFilter === 'all' || w.sportType === sportFilter;
    return matchesSearch && matchesSport;
  });

  const handleExportAllExcel = () => {
    gpxExporter.generateExcelHistory(filteredWorkouts);
  };

  const handleExportAllCSV = () => {
    gpxExporter.generateCSVHistory(filteredWorkouts);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header & Export History Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Histórico de Atividades</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300 font-semibold">
              {filteredWorkouts.length} registros
            </span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1">Seus Treinos Salvos</h2>
          <p className="text-xs text-slate-400">Consulte detalhes de percursos, velocidades, mapas e métricas de saúde</p>
        </div>

        {/* Export Buttons */}
        <div className="flex items-center gap-2">
          <button
            onClick={handleExportAllExcel}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-emerald-400 border border-slate-700 text-xs font-bold transition"
            title="Exportar todo o histórico em Excel"
          >
            <FileSpreadsheet className="w-4 h-4" /> Excel (.xlsx)
          </button>
          <button
            onClick={handleExportAllCSV}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 text-xs font-bold transition"
            title="Exportar histórico em CSV"
          >
            <Download className="w-4 h-4" /> CSV
          </button>
        </div>
      </div>

      {/* Search & Sport Filters Bar */}
      <div className="bg-slate-900/80 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-3 items-center justify-between">
        {/* Search Input */}
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Pesquisar por título ou local..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
          />
        </div>

        {/* Sport Type Tabs */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 w-full sm:w-auto">
          <button
            onClick={() => setSportFilter('all')}
            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              sportFilter === 'all' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Todos
          </button>
          <button
            onClick={() => setSportFilter('walk')}
            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              sportFilter === 'walk' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Caminhada
          </button>
          <button
            onClick={() => setSportFilter('run')}
            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              sportFilter === 'run' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Corrida
          </button>
          <button
            onClick={() => setSportFilter('cycle')}
            className={`flex-1 sm:flex-none px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              sportFilter === 'cycle' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Ciclismo
          </button>
        </div>
      </div>

      {/* Workouts History List */}
      <div className="space-y-3">
        {filteredWorkouts.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 text-center text-slate-400 text-xs">
            Nenhum treino encontrado com os filtros selecionados.
          </div>
        ) : (
          filteredWorkouts.map((workout) => (
            <div
              key={workout.id}
              onClick={() => setSelectedWorkout(workout)}
              className="bg-slate-900/90 hover:bg-slate-800/90 border border-slate-800 hover:border-slate-700 rounded-2xl p-4 transition cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
            >
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 shrink-0">
                  <Activity className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white group-hover:text-cyan-300 transition">
                    {workout.title}
                  </h3>
                  <div className="flex items-center gap-3 text-xs text-slate-400 mt-1">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5" />
                      {new Date(workout.startTime).toLocaleDateString('pt-BR')}
                    </span>
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      {Math.floor(workout.durationSeconds / 60)} min
                    </span>
                    <span className="uppercase text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-400 font-bold">
                      {workout.sportType}
                    </span>
                  </div>
                </div>
              </div>

              {/* Metrics Pills */}
              <div className="flex items-center justify-between md:justify-end gap-6 text-right">
                <div>
                  <span className="text-xs text-slate-400 uppercase block font-medium">Distância</span>
                  <span className="text-lg font-black text-white">{workout.distanceKm} km</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 uppercase block font-medium">Vel. Média</span>
                  <span className="text-lg font-black text-cyan-400">{workout.avgSpeedKmh} km/h</span>
                </div>
                <div>
                  <span className="text-xs text-slate-400 uppercase block font-medium">Passos</span>
                  <span className="text-lg font-black text-emerald-400">
                    {workout.steps.toLocaleString('pt-BR')}
                  </span>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-white transition hidden md:block" />
              </div>
            </div>
          ))
        )}
      </div>

      {/* Selected Workout Detail Drawer / Modal */}
      {selectedWorkout && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 space-y-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setSelectedWorkout(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>

            <div>
              <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Detalhes do Percurso</span>
              <h2 className="text-2xl font-black text-white mt-1">{selectedWorkout.title}</h2>
              <p className="text-xs text-slate-400">
                Registrado em {new Date(selectedWorkout.startTime).toLocaleString('pt-BR')}
              </p>
            </div>

            {/* Metrics Grid */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Distância</span>
                <div className="text-xl font-black text-white">{selectedWorkout.distanceKm} km</div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Duração</span>
                <div className="text-xl font-black text-white">
                  {Math.floor(selectedWorkout.durationSeconds / 60)} min
                </div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Vel. Média</span>
                <div className="text-xl font-black text-cyan-400">{selectedWorkout.avgSpeedKmh} km/h</div>
              </div>
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-center">
                <span className="text-[10px] text-slate-400 font-bold uppercase">Vel. Máxima</span>
                <div className="text-xl font-black text-rose-400">{selectedWorkout.maxSpeedKmh} km/h</div>
              </div>
            </div>

            {/* Export Specific Workout */}
            <div className="flex flex-wrap items-center gap-3 pt-4 border-t border-slate-800">
              <button
                onClick={() => gpxExporter.generatePDFReport(selectedWorkout)}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition"
              >
                <FileText className="w-4 h-4" /> Baixar PDF
              </button>
              <button
                onClick={() => {
                  const xml = gpxExporter.generateGPX(selectedWorkout);
                  gpxExporter.downloadFile(xml, `Treino_${selectedWorkout.id}.gpx`, 'application/gpx+xml');
                }}
                className="flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 border border-slate-700 font-bold text-xs transition"
              >
                <FileCode className="w-4 h-4" /> Baixar GPX
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
