import React, { useState } from 'react';
import {
  Settings,
  Moon,
  Sun,
  Globe,
  Compass,
  Target,
  FileSpreadsheet,
  Download,
  Cloud,
  Watch,
  DollarSign,
  ShieldCheck,
  Code,
  FileText,
  Save,
  Check,
} from 'lucide-react';
import { AdMobConfig, UserProfile } from '../types';
import { storageService } from '../services/storageService';
import { gpxExporter } from '../services/gpxExporter';
import { FlutterArchitectureViewer } from './FlutterArchitectureViewer';

interface SettingsViewProps {
  user: UserProfile;
  onUpdateUser: (updated: UserProfile) => void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({ user, onUpdateUser }) => {
  const [activeTab, setActiveTab] = useState<'general' | 'monetization' | 'flutter'>('general');
  const [adConfig, setAdConfig] = useState<AdMobConfig>(storageService.getAdConfig());
  const [savedSuccess, setSavedSuccess] = useState(false);

  // Form State
  const [dailyStepGoal, setDailyStepGoal] = useState(user.settings.dailyStepGoal);
  const [dailyCalorieGoal, setDailyCalorieGoal] = useState(user.settings.dailyCalorieGoal);
  const [speedAlertThreshold, setSpeedAlertThreshold] = useState(user.settings.speedAlertThresholdKmh);

  const handleSaveSettings = () => {
    const updated: UserProfile = {
      ...user,
      settings: {
        ...user.settings,
        dailyStepGoal: Number(dailyStepGoal),
        dailyCalorieGoal: Number(dailyCalorieGoal),
        speedAlertThresholdKmh: Number(speedAlertThreshold),
      },
    };

    storageService.saveUser(updated);
    storageService.saveAdConfig(adConfig);
    onUpdateUser(updated);

    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Painel de Configurações</span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1">Ajustes & Arquitetura</h2>
          <p className="text-xs text-slate-400">Preferências, Metas, Monetização AdMob & Código Flutter Clean Architecture</p>
        </div>

        {/* Saved Success Badge */}
        {savedSuccess && (
          <div className="px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 text-xs font-bold flex items-center gap-2 animate-bounce">
            <Check className="w-4 h-4" /> Configurações Salvas com Sucesso!
          </div>
        )}
      </div>

      {/* Main Tabs Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 flex items-center gap-2">
        <button
          onClick={() => setActiveTab('general')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'general' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Settings className="w-4 h-4" /> Geral & Metas
        </button>
        <button
          onClick={() => setActiveTab('monetization')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'monetization' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <DollarSign className="w-4 h-4" /> Monetização AdMob
        </button>
        <button
          onClick={() => setActiveTab('flutter')}
          className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 ${
            activeTab === 'flutter' ? 'bg-cyan-500 text-white shadow-md' : 'text-slate-400 hover:text-white'
          }`}
        >
          <Code className="w-4 h-4" /> Arquitetura Flutter
        </button>
      </div>

      {/* TAB 1: GENERAL SETTINGS */}
      {activeTab === 'general' && (
        <div className="space-y-6">
          {/* Daily Goals Config */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Target className="w-4 h-4 text-cyan-400" /> Metas Diárias & Alertas de Velocidade
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="text-xs text-slate-400 font-bold block mb-1">Meta Diária de Passos</label>
                <input
                  type="number"
                  value={dailyStepGoal}
                  onChange={(e) => setDailyStepGoal(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500 font-bold"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-bold block mb-1">Meta Diária de Calorias (kcal)</label>
                <input
                  type="number"
                  value={dailyCalorieGoal}
                  onChange={(e) => setDailyCalorieGoal(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500 font-bold"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-bold block mb-1">Alerta de Velocidade Máxima (km/h)</label>
                <input
                  type="number"
                  step="0.5"
                  value={speedAlertThreshold}
                  onChange={(e) => setSpeedAlertThreshold(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-cyan-500 font-bold"
                />
              </div>
            </div>
          </div>

          {/* Units & Language Settings */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <Globe className="w-4 h-4 text-cyan-400" /> Unidades & Idioma
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <span className="text-xs text-slate-400 font-bold block mb-2">Sistema de Medidas</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const updated = { ...user, settings: { ...user.settings, unitSystem: 'metric' as const } };
                      onUpdateUser(updated);
                      storageService.saveUser(updated);
                    }}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition border ${
                      user.settings.unitSystem === 'metric'
                        ? 'bg-cyan-500 text-white border-cyan-400'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    Métrico (km, km/h)
                  </button>
                  <button
                    onClick={() => {
                      const updated = { ...user, settings: { ...user.settings, unitSystem: 'imperial' as const } };
                      onUpdateUser(updated);
                      storageService.saveUser(updated);
                    }}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition border ${
                      user.settings.unitSystem === 'imperial'
                        ? 'bg-cyan-500 text-white border-cyan-400'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    Imperial (milhas, mph)
                  </button>
                </div>
              </div>

              <div>
                <span className="text-xs text-slate-400 font-bold block mb-2">Tema Visual</span>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      const updated = { ...user, settings: { ...user.settings, theme: 'dark' as const } };
                      onUpdateUser(updated);
                      storageService.saveUser(updated);
                    }}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition border flex items-center justify-center gap-2 ${
                      user.settings.theme === 'dark'
                        ? 'bg-cyan-500 text-white border-cyan-400'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    <Moon className="w-4 h-4" /> Escuro Premium
                  </button>
                  <button
                    onClick={() => {
                      const updated = { ...user, settings: { ...user.settings, theme: 'light' as const } };
                      onUpdateUser(updated);
                      storageService.saveUser(updated);
                    }}
                    className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition border flex items-center justify-center gap-2 ${
                      user.settings.theme === 'light'
                        ? 'bg-cyan-500 text-white border-cyan-400'
                        : 'bg-slate-950 text-slate-400 border-slate-800'
                    }`}
                  >
                    <Sun className="w-4 h-4" /> Claro Limpo
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Save Button */}
          <button
            onClick={handleSaveSettings}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-extrabold shadow-lg shadow-cyan-500/20 transition flex items-center justify-center gap-2"
          >
            <Save className="w-5 h-5" /> SALVAR CONFIGURAÇÕES
          </button>
        </div>
      )}

      {/* TAB 2: ADMOB MONETIZATION LAYER */}
      {activeTab === 'monetization' && (
        <div className="space-y-6">
          {/* AdMob Summary Card */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-emerald-400" /> Camada de Monetização Google AdMob (Desacoplada)
                </h3>
                <p className="text-xs text-slate-400">
                  O VeloceX é 100% gratuito. Configure aqui seus IDs de blocos de anúncios para produção.
                </p>
              </div>

              <span className="text-xs px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold border border-emerald-500/40">
                100% Gratuito
              </span>
            </div>

            {/* Ad Metrics Grid */}
            <div className="grid grid-cols-3 gap-3 text-center pt-2">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Impressões</span>
                <span className="text-xl font-black text-white">
                  {adConfig.metrics.impressions.toLocaleString('pt-BR')}
                </span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Cliques</span>
                <span className="text-xl font-black text-white">{adConfig.metrics.clicks}</span>
              </div>
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800">
                <span className="text-[10px] text-slate-400 font-bold uppercase block">Receita Estimada</span>
                <span className="text-xl font-black text-emerald-400">
                  ${adConfig.metrics.estimatedRevenueUsd.toFixed(2)} USD
                </span>
              </div>
            </div>
          </div>

          {/* AdMob Unit IDs Form */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">IDs de Blocos de Anúncios AdMob</h4>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-slate-400 font-bold block mb-1">Banner Ad Unit ID</label>
                <input
                  type="text"
                  value={adConfig.unitIds.banner}
                  onChange={(e) =>
                    setAdConfig({ ...adConfig, unitIds: { ...adConfig.unitIds, banner: e.target.value } })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Interstitial Ad Unit ID</label>
                <input
                  type="text"
                  value={adConfig.unitIds.interstitial}
                  onChange={(e) =>
                    setAdConfig({ ...adConfig, unitIds: { ...adConfig.unitIds, interstitial: e.target.value } })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-slate-400 font-bold block mb-1">Rewarded Ad Unit ID</label>
                <input
                  type="text"
                  value={adConfig.unitIds.rewarded}
                  onChange={(e) =>
                    setAdConfig({ ...adConfig, unitIds: { ...adConfig.unitIds, rewarded: e.target.value } })
                  }
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white font-mono focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            {/* Save Ad Config */}
            <button
              onClick={handleSaveSettings}
              className="w-full py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition"
            >
              SALVAR CONFIGURAÇÃO ADMOB
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: FLUTTER CLEAN ARCHITECTURE CODE EXPLORER */}
      {activeTab === 'flutter' && <FlutterArchitectureViewer />}
    </div>
  );
};
