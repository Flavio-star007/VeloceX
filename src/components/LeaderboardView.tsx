import React, { useState } from 'react';
import {
  Trophy,
  Globe,
  MapPin,
  Users,
  Flame,
  Activity,
  Compass,
  Calendar,
  Sparkles,
  Search,
} from 'lucide-react';
import { LeaderboardCategory, LeaderboardEntry, LeaderboardScope, UserProfile } from '../types';
import { storageService } from '../services/storageService';

interface LeaderboardViewProps {
  user: UserProfile;
}

export const LeaderboardView: React.FC<LeaderboardViewProps> = ({ user }) => {
  const [category, setCategory] = useState<LeaderboardCategory>('steps');
  const [scope, setScope] = useState<LeaderboardScope>('city');
  const [entries, setEntries] = useState<LeaderboardEntry[]>(storageService.getLeaderboard());

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">Ranking Global & Regional</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          </div>
          <h2 className="text-2xl font-black text-white mt-1">Competição em Tempo Real</h2>
          <p className="text-xs text-slate-400">Compare seu desempenho com atletas da sua cidade, estado, país e amigos</p>
        </div>

        {/* User Rank Highlight Badge */}
        <div className="bg-gradient-to-r from-amber-500/20 to-slate-900 border border-amber-500/40 p-3 rounded-2xl flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-amber-500 flex items-center justify-center text-slate-950 font-black text-lg shadow-lg">
            #3
          </div>
          <div>
            <span className="text-[10px] text-amber-400 font-bold uppercase">Sua Posição na Cidade</span>
            <h4 className="text-sm font-black text-white">{user.name} ({user.city})</h4>
          </div>
        </div>
      </div>

      {/* Categories Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex flex-wrap gap-2 items-center justify-between">
        <div className="flex flex-wrap items-center gap-1">
          {[
            { id: 'steps' as LeaderboardCategory, label: 'Passos', icon: Activity },
            { id: 'distance' as LeaderboardCategory, label: 'Distância', icon: Compass },
            { id: 'speed' as LeaderboardCategory, label: 'Velocidade', icon: Trophy },
            { id: 'streak' as LeaderboardCategory, label: 'Dias Seguidos', icon: Calendar },
            { id: 'calories' as LeaderboardCategory, label: 'Calorias', icon: Flame },
          ].map((cat) => {
            const Icon = cat.icon;
            const isActive = category === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setCategory(cat.id)}
                className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/20'
                    : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>

        {/* Geographic Filter Scopes */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
          {[
            { id: 'city' as LeaderboardScope, label: user.city || 'Cidade' },
            { id: 'state' as LeaderboardScope, label: user.state || 'Estado' },
            { id: 'country' as LeaderboardScope, label: 'País' },
            { id: 'world' as LeaderboardScope, label: 'Mundial' },
            { id: 'friends' as LeaderboardScope, label: 'Amigos' },
          ].map((sc) => (
            <button
              key={sc.id}
              onClick={() => setScope(sc.id)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition ${
                scope === sc.id ? 'bg-amber-500 text-slate-950' : 'text-slate-400 hover:text-white'
              }`}
            >
              {sc.label}
            </button>
          ))}
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-xl">
        <div className="divide-y divide-slate-800">
          {entries.map((item) => (
            <div
              key={item.id}
              className={`p-4 flex items-center justify-between transition ${
                item.isCurrentUser ? 'bg-cyan-950/30 border-l-4 border-cyan-400' : 'hover:bg-slate-800/50'
              }`}
            >
              <div className="flex items-center gap-4">
                {/* Rank Trophy Badge */}
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center font-black text-sm shrink-0 ${
                    item.rank === 1
                      ? 'bg-gradient-to-tr from-amber-400 to-yellow-300 text-slate-950 shadow-lg shadow-amber-400/30'
                      : item.rank === 2
                      ? 'bg-slate-300 text-slate-950'
                      : item.rank === 3
                      ? 'bg-amber-700 text-white'
                      : 'bg-slate-800 text-slate-400'
                  }`}
                >
                  {item.rank === 1 ? '🥇' : item.rank === 2 ? '🥈' : item.rank === 3 ? '🥉' : `#${item.rank}`}
                </div>

                <img
                  src={item.userAvatar}
                  alt={item.userName}
                  className="w-10 h-10 rounded-full object-cover border border-slate-700 shrink-0"
                />

                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    {item.userName}
                    {item.isFriend && (
                      <span className="text-[9px] px-1.5 py-0.2 rounded bg-indigo-500/20 text-indigo-300 font-extrabold">
                        Amigo
                      </span>
                    )}
                  </h3>
                  <p className="text-xs text-slate-400">
                    {item.city}, {item.state} • {item.country}
                  </p>
                </div>
              </div>

              {/* Metric Score */}
              <div className="text-right">
                <div className="text-lg font-black text-cyan-400">
                  {item.value.toLocaleString('pt-BR')}
                </div>
                <div className="text-[10px] text-slate-400 uppercase font-semibold">{item.unit}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
