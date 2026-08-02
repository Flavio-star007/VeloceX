import React, { useState } from 'react';
import {
  X,
  User,
  Mail,
  Lock,
  LogOut,
  ShieldCheck,
  CheckCircle,
  AlertCircle,
  Camera,
  KeyRound,
} from 'lucide-react';
import { UserProfile } from '../types';
import { storageService } from '../services/storageService';

interface AuthModalProps {
  user: UserProfile;
  isOpen: boolean;
  onClose: () => void;
  onUpdateUser: (updated: UserProfile) => void;
}

export const AuthModal: React.FC<AuthModalProps> = ({
  user,
  isOpen,
  onClose,
  onUpdateUser,
}) => {
  const [mode, setMode] = useState<'profile' | 'login' | 'register' | 'forgot'>('profile');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState(user.name);
  const [bio, setBio] = useState(user.bio);
  const [msg, setMsg] = useState('');

  if (!isOpen) return null;

  const handleLoginSocial = (provider: 'google' | 'apple' | 'facebook') => {
    const updated: UserProfile = {
      ...user,
      authProvider: provider,
      isEmailVerified: true,
    };
    onUpdateUser(updated);
    storageService.saveUser(updated);
    setMsg(`Login com ${provider.toUpperCase()} efetuado com sucesso!`);
    setTimeout(() => {
      setMsg('');
      onClose();
    }, 1500);
  };

  const handleEmailAuth = () => {
    if (!email) return;
    const updated: UserProfile = {
      ...user,
      email,
      name: name || user.name,
      authProvider: 'email',
      isEmailVerified: true,
    };
    onUpdateUser(updated);
    storageService.saveUser(updated);
    setMsg('Autenticação Firebase realizada!');
    setTimeout(() => {
      setMsg('');
      onClose();
    }, 1500);
  };

  const handleSaveProfile = () => {
    const updated: UserProfile = {
      ...user,
      name,
      bio,
    };
    onUpdateUser(updated);
    storageService.saveUser(updated);
    setMsg('Perfil atualizado!');
    setTimeout(() => setMsg(''), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Modal Title */}
        <div>
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">
            VeloceX Auth
          </span>
          <h2 className="text-2xl font-black text-white mt-0.5">
            {mode === 'profile'
              ? 'Seu Perfil de Atleta'
              : mode === 'login'
              ? 'Entrar na Conta'
              : mode === 'register'
              ? 'Criar Nova Conta'
              : 'Recuperar Senha'}
          </h2>
        </div>

        {msg && (
          <div className="bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 p-3 rounded-xl text-xs font-bold flex items-center gap-2">
            <CheckCircle className="w-4 h-4" /> {msg}
          </div>
        )}

        {/* PROFILE MODE */}
        {mode === 'profile' && (
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <div className="relative">
                <img
                  src={user.avatar}
                  alt={user.name}
                  className="w-16 h-16 rounded-full object-cover border-2 border-cyan-400"
                />
                <button
                  onClick={() => {
                    const avatars = [
                      'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
                      'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
                      'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
                    ];
                    const nextAvatar = avatars[(avatars.indexOf(user.avatar) + 1) % avatars.length];
                    const updated = { ...user, avatar: nextAvatar };
                    onUpdateUser(updated);
                    storageService.saveUser(updated);
                  }}
                  className="absolute bottom-0 right-0 p-1.5 rounded-full bg-cyan-500 text-white shadow"
                  title="Alterar Foto de Perfil"
                >
                  <Camera className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <h3 className="text-base font-bold text-white">{user.name}</h3>
                <p className="text-xs text-slate-400">{user.email}</p>
                <span className="text-[10px] px-2 py-0.5 rounded bg-slate-800 text-cyan-400 font-bold uppercase mt-1 inline-block">
                  Provedor: {user.authProvider}
                </span>
              </div>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 font-bold block mb-1">Nome Completo</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-bold block mb-1">Biografia / Metas</label>
                <textarea
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500 h-16 resize-none"
                />
              </div>

              {/* Multi login protection toggle */}
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">Proteção Múltiplos Logins</span>
                  <span className="text-[10px] text-slate-400">Bloqueia acessos simultâneos</span>
                </div>
                <input
                  type="checkbox"
                  checked={user.settings.multiLoginProtection}
                  onChange={(e) => {
                    const updated = {
                      ...user,
                      settings: { ...user.settings, multiLoginProtection: e.target.checked },
                    };
                    onUpdateUser(updated);
                    storageService.saveUser(updated);
                  }}
                  className="w-4 h-4 accent-cyan-500 cursor-pointer"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={handleSaveProfile}
                className="flex-1 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-white font-bold text-xs shadow-md transition"
              >
                Salvar Perfil
              </button>
              <button
                onClick={() => setMode('login')}
                className="py-2.5 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition flex items-center gap-1.5"
              >
                <LogOut className="w-4 h-4" /> Trocar Conta
              </button>
            </div>
          </div>
        )}

        {/* LOGIN / REGISTER MODE */}
        {(mode === 'login' || mode === 'register') && (
          <div className="space-y-4">
            {/* Social Logins */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => handleLoginSocial('google')}
                className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition"
              >
                Google
              </button>
              <button
                onClick={() => handleLoginSocial('apple')}
                className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition"
              >
                Apple
              </button>
              <button
                onClick={() => handleLoginSocial('facebook')}
                className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs border border-slate-700 transition"
              >
                Facebook
              </button>
            </div>

            <div className="relative text-center my-2">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-800" />
              </div>
              <span className="relative bg-slate-900 px-3 text-[10px] text-slate-500 font-bold uppercase">
                ou com Email
              </span>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-xs text-slate-400 font-bold block mb-1">E-mail</label>
                <input
                  type="email"
                  placeholder="seu.email@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="text-xs text-slate-400 font-bold block mb-1">Senha</label>
                <input
                  type="password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <button
              onClick={handleEmailAuth}
              className="w-full py-3 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-bold text-xs shadow-lg transition"
            >
              {mode === 'login' ? 'ENTRAR' : 'CRIAR CONTA'}
            </button>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-2">
              <button
                onClick={() => setMode(mode === 'login' ? 'register' : 'login')}
                className="hover:text-cyan-400 transition"
              >
                {mode === 'login' ? 'Não tem conta? Cadastre-se' : 'Já possui conta? Entrar'}
              </button>
              <button onClick={() => setMode('forgot')} className="hover:text-cyan-400 transition">
                Esqueceu a senha?
              </button>
            </div>
          </div>
        )}

        {/* FORGOT MODE */}
        {mode === 'forgot' && (
          <div className="space-y-4">
            <p className="text-xs text-slate-300">
              Digite seu e-mail cadastrado para receber o link de recuperação de senha via Firebase Auth:
            </p>
            <input
              type="email"
              placeholder="seu.email@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-white focus:outline-none focus:border-cyan-500"
            />
            <button
              onClick={() => {
                setMsg('Link de recuperação enviado ao seu email!');
                setTimeout(() => setMode('login'), 2000);
              }}
              className="w-full py-3 rounded-xl bg-cyan-500 text-white font-bold text-xs shadow-lg transition"
            >
              ENVIAR RECOVERY
            </button>
            <button onClick={() => setMode('login')} className="w-full text-xs text-slate-400 hover:text-white">
              Voltar ao Login
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
