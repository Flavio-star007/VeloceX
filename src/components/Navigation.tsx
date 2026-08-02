import React from 'react';
import {
  Activity,
  Award,
  Bot,
  Compass,
  Gauge,
  History,
  Home,
  Map,
  Moon,
  Share2,
  Sun,
  Trophy,
  User,
  Settings,
} from 'lucide-react';
import { AppTheme, UserProfile } from '../types';
import velocexIcon from '../assets/images/velocex_cover_1785623786391.jpg';

export type NavTab =
  | 'home'
  | 'pedometer'
  | 'speedometer'
  | 'map'
  | 'history'
  | 'ai'
  | 'leaderboard'
  | 'social'
  | 'achievements'
  | 'settings';

interface NavigationProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  user: UserProfile;
  onOpenAuth: () => void;
  unreadNotifsCount: number;
}

export const Navigation: React.FC<NavigationProps> = ({
  activeTab,
  setActiveTab,
  user,
  onOpenAuth,
}) => {
  const tabs = [
    { id: 'home' as NavTab, label: 'Início', icon: Home },
    { id: 'pedometer' as NavTab, label: 'Passos', icon: Activity },
    { id: 'speedometer' as NavTab, label: 'Velocímetro', icon: Gauge },
    { id: 'map' as NavTab, label: 'Mapa GPS', icon: Map },
    { id: 'history' as NavTab, label: 'Histórico', icon: History },
    { id: 'ai' as NavTab, label: 'VeloceX AI', icon: Bot, badge: 'IA' },
    { id: 'leaderboard' as NavTab, label: 'Ranking', icon: Trophy },
    { id: 'social' as NavTab, label: 'Rede Social', icon: Share2 },
    { id: 'achievements' as NavTab, label: 'Conquistas', icon: Award, badge: '100+' },
    { id: 'settings' as NavTab, label: 'Ajustes', icon: Settings },
  ];

  return (
    <>
      {/* Top Header */}
      <header className="sticky top-0 z-40 bg-slate-900/90 backdrop-blur-md border-b border-slate-800 px-4 py-3 text-white flex items-center justify-between">
        <div className="flex items-center gap-3 cursor-pointer" onClick={() => setActiveTab('home')}>
          <div className="w-10 h-10 rounded-xl overflow-hidden border border-orange-500/40 shadow-lg shadow-orange-500/20 bg-slate-900 shrink-0">
            <img src={velocexIcon} alt="VeloceX App Icon" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-extrabold text-lg tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-amber-400 via-orange-400 to-cyan-300">
                VeloceX
              </span>
              <span className="text-xs px-1.5 py-0.5 rounded-full bg-orange-500/20 text-orange-300 font-bold border border-orange-500/30">
                AI
              </span>
            </div>
            <p className="text-[10px] text-slate-400 font-medium">Cada Passo. Cada Velocidade.</p>
          </div>
        </div>

        {/* User Profile Quick Bar */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveTab('achievements')}
            className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 border border-slate-700 text-xs font-semibold text-amber-400 transition"
          >
            <Award className="w-4 h-4 text-amber-400" />
            <span>Nv. {user.xpLevel}</span>
          </button>

          <button
            onClick={onOpenAuth}
            className="flex items-center gap-2.5 pl-2 pr-3 py-1 rounded-xl bg-slate-800/80 hover:bg-slate-700 border border-slate-700 transition"
          >
            <img
              src={user.avatar}
              alt={user.name}
              className="w-8 h-8 rounded-full object-cover border border-cyan-400/50"
            />
            <span className="text-xs font-semibold text-slate-200 hidden md:inline">{user.name.split(' ')[0]}</span>
          </button>
        </div>
      </header>

      {/* Main Tab Navigation Header Bar (Desktop & Tablet) */}
      <nav className="bg-slate-950 border-b border-slate-800/80 px-4 py-2 hidden md:block overflow-x-auto">
        <div className="max-w-7xl mx-auto flex items-center justify-center gap-1">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3 py-2 rounded-xl text-xs font-medium transition whitespace-nowrap relative ${
                  isActive
                    ? 'bg-gradient-to-r from-cyan-500/20 to-blue-600/20 text-cyan-300 border border-cyan-500/40 font-bold shadow-sm'
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-400'}`} />
                <span>{tab.label}</span>
                {tab.badge && (
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-cyan-500/30 text-cyan-300 font-extrabold">
                    {tab.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </nav>

      {/* Bottom Mobile Navigation Dock */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 md:hidden px-2 py-2">
        <div className="grid grid-cols-5 gap-1 text-center">
          {[
            { id: 'home' as NavTab, label: 'Home', icon: Home },
            { id: 'pedometer' as NavTab, label: 'Passos', icon: Activity },
            { id: 'speedometer' as NavTab, label: 'Velocímetro', icon: Gauge },
            { id: 'ai' as NavTab, label: 'IA Coach', icon: Bot },
            { id: 'settings' as NavTab, label: 'Menu', icon: Settings },
          ].map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex flex-col items-center py-1.5 rounded-xl transition ${
                  isActive ? 'text-cyan-400 font-bold bg-slate-800/80' : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Icon className="w-5 h-5 mb-0.5" />
                <span className="text-[10px] tracking-tight">{item.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </>
  );
};
