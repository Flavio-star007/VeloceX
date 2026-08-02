import React, { useState } from 'react';
import confetti from 'canvas-confetti';
import {
  Award,
  Trophy,
  Star,
  Sparkles,
  Zap,
  Flame,
  Crown,
  Lock,
  CheckCircle,
  Footprints,
  Compass,
  Gauge,
  Calendar,
  Mountain,
  Moon,
  Share2,
  Bot,
} from 'lucide-react';
import { Badge, BadgeCategory, UserProfile } from '../types';
import { storageService } from '../services/storageService';
import { audioSynth } from '../services/audioSynth';

interface AchievementsViewProps {
  user: UserProfile;
}

export const AchievementsView: React.FC<AchievementsViewProps> = ({ user }) => {
  const [badges, setBadges] = useState<Badge[]>(storageService.getBadges());
  const [activeCategory, setActiveCategory] = useState<BadgeCategory | 'all'>('all');

  const unlockedCount = badges.filter((b) => b.unlocked).length;
  const progressPercent = Math.round((unlockedCount / badges.length) * 100);

  const filteredBadges = badges.filter((b) => activeCategory === 'all' || b.category === activeCategory);

  const triggerTestUnlock = (badgeId: string) => {
    const updated = badges.map((b) => {
      if (b.id === badgeId) {
        return {
          ...b,
          unlocked: true,
          unlockedAt: Date.now(),
        };
      }
      return b;
    });

    setBadges(updated);
    storageService.saveBadges(updated);

    // Audio & Confetti Celebration
    audioSynth.playFanfare();
    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
    });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-gradient-to-r from-amber-950/60 via-slate-900 to-slate-900 border border-amber-800/60 rounded-2xl p-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-xs font-bold text-amber-400 uppercase tracking-widest">
                Sistema de Medalhas & Evolução
              </span>
              <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-bold border border-amber-500/30">
                100+ Conquistas
              </span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-white">Galeria de Medalhas</h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1">
              Você já desbloqueou <span className="text-amber-400 font-bold">{unlockedCount}</span> de {badges.length} medalhas!
            </p>
          </div>

          {/* Level Progress Bar Card */}
          <div className="bg-slate-950/80 border border-amber-500/30 p-4 rounded-2xl w-full md:w-64">
            <div className="flex items-center justify-between text-xs font-bold text-slate-300 mb-1">
              <span>Nível do Atleta</span>
              <span className="text-amber-400">Nv. {user.xpLevel}</span>
            </div>
            <div className="w-full h-2.5 bg-slate-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-1000"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block text-right font-medium">
              {progressPercent}% do Acervo Desbloqueado
            </span>
          </div>
        </div>
      </div>

      {/* Category Filter Tabs */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-3 flex flex-wrap gap-1.5 items-center">
        {[
          { id: 'all', label: 'Todas (100+)', icon: Award },
          { id: 'steps' as BadgeCategory, label: 'Passos', icon: Footprints },
          { id: 'distance' as BadgeCategory, label: 'Distância', icon: Compass },
          { id: 'speed' as BadgeCategory, label: 'Velocidade', icon: Gauge },
          { id: 'streak' as BadgeCategory, label: 'Consistência', icon: Calendar },
          { id: 'calories' as BadgeCategory, label: 'Calorias', icon: Flame },
          { id: 'elevation' as BadgeCategory, label: 'Elevação', icon: Mountain },
          { id: 'night' as BadgeCategory, label: 'Coruja', icon: Moon },
          { id: 'social' as BadgeCategory, label: 'Social', icon: Share2 },
          { id: 'ai' as BadgeCategory, label: 'Treino IA', icon: Bot },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeCategory === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveCategory(tab.id as any)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition ${
                isActive
                  ? 'bg-amber-500 text-slate-950 font-extrabold shadow-md'
                  : 'bg-slate-950 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Badges Grid Gallery */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {filteredBadges.map((badge) => (
          <div
            key={badge.id}
            className={`p-4 rounded-2xl border transition flex flex-col justify-between relative group ${
              badge.unlocked
                ? 'bg-slate-900/90 border-amber-500/40 shadow-lg hover:border-amber-400'
                : 'bg-slate-950/60 border-slate-800/80 opacity-60 grayscale hover:grayscale-0'
            }`}
          >
            {/* Top Rarity Badge Pill */}
            <div className="flex items-center justify-between mb-2">
              <span
                className={`text-[9px] px-2 py-0.5 rounded-full font-black uppercase ${
                  badge.rarity === 'legendary'
                    ? 'bg-purple-500/20 text-purple-300 border border-purple-500/40'
                    : badge.rarity === 'epic'
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : badge.rarity === 'rare'
                    ? 'bg-blue-500/20 text-blue-300 border border-blue-500/40'
                    : 'bg-slate-800 text-slate-400'
                }`}
              >
                {badge.rarity}
              </span>

              {badge.unlocked ? (
                <CheckCircle className="w-4 h-4 text-emerald-400" />
              ) : (
                <Lock className="w-4 h-4 text-slate-600" />
              )}
            </div>

            {/* Medal Icon Graphic */}
            <div className="my-3 flex flex-col items-center text-center">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center transition transform group-hover:scale-110 ${
                  badge.unlocked
                    ? 'bg-gradient-to-tr from-amber-500 via-yellow-400 to-amber-300 text-slate-950 shadow-xl shadow-amber-500/20'
                    : 'bg-slate-800 text-slate-500'
                }`}
              >
                <Award className="w-8 h-8" />
              </div>

              <h4 className="text-xs font-bold text-white mt-3 line-clamp-1">{badge.title}</h4>
              <p className="text-[10px] text-slate-400 mt-1 line-clamp-2">{badge.description}</p>
            </div>

            {/* Progress / Unlock Tester Button */}
            {!badge.unlocked ? (
              <button
                onClick={() => triggerTestUnlock(badge.id)}
                className="w-full mt-2 py-1.5 rounded-xl bg-slate-800 hover:bg-amber-500 hover:text-slate-950 text-slate-300 text-[10px] font-bold border border-slate-700 transition"
              >
                Desbloquear (Teste)
              </button>
            ) : (
              <div className="text-[9px] text-emerald-400 text-center font-bold mt-2">
                Desbloqueado! 🏅
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};
