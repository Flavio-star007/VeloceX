import React, { useState } from 'react';
import {
  Share2,
  Heart,
  MessageSquare,
  UserPlus,
  Send,
  Sparkles,
  Trophy,
  Activity,
  Flame,
  PlusCircle,
} from 'lucide-react';
import { SocialPost, UserProfile } from '../types';
import { storageService } from '../services/storageService';

interface SocialFeedViewProps {
  user: UserProfile;
}

export const SocialFeedView: React.FC<SocialFeedViewProps> = ({ user }) => {
  const [posts, setPosts] = useState<SocialPost[]>(storageService.getSocialPosts());
  const [newPostText, setNewPostText] = useState('');
  const [activeTab, setActiveTab] = useState<'feed' | 'friends' | 'challenges'>('feed');
  const [commentInputs, setCommentInputs] = useState<{ [postId: string]: string }>({});

  const handleLike = (postId: string) => {
    const updated = posts.map((p) => {
      if (p.id === postId) {
        return {
          ...p,
          likedByMe: !p.likedByMe,
          likesCount: p.likedByMe ? p.likesCount - 1 : p.likesCount + 1,
        };
      }
      return p;
    });
    setPosts(updated);
    storageService.saveSocialPosts(updated);
  };

  const handleAddComment = (postId: string) => {
    const text = commentInputs[postId];
    if (!text || !text.trim()) return;

    const updated = posts.map((p) => {
      if (p.id === postId) {
        return {
          ...p,
          comments: [
            ...p.comments,
            {
              id: `c_${Date.now()}`,
              userId: user.id,
              userName: user.name,
              userAvatar: user.avatar,
              text: text.trim(),
              timestamp: Date.now(),
            },
          ],
        };
      }
      return p;
    });

    setPosts(updated);
    storageService.saveSocialPosts(updated);
    setCommentInputs((prev) => ({ ...prev, [postId]: '' }));
  };

  const handleCreatePost = () => {
    if (!newPostText.trim()) return;

    const newPost: SocialPost = {
      id: `post_${Date.now()}`,
      userId: user.id,
      userName: user.name,
      userAvatar: user.avatar,
      timestamp: Date.now(),
      text: newPostText.trim(),
      likesCount: 0,
      likedByMe: false,
      comments: [],
      isFriend: false,
    };

    const updated = [newPost, ...posts];
    setPosts(updated);
    storageService.saveSocialPosts(updated);
    setNewPostText('');
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest">Rede Social dos Atletas</span>
          </div>
          <h2 className="text-2xl font-black text-white mt-1">Comunidade VeloceX</h2>
          <p className="text-xs text-slate-400">Compartilhe conquistas, curta treinos e desafie seus amigos</p>
        </div>

        {/* Tab Filter Bar */}
        <div className="bg-slate-950 p-1 rounded-xl border border-slate-800 flex items-center">
          <button
            onClick={() => setActiveTab('feed')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'feed' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Feed Global
          </button>
          <button
            onClick={() => setActiveTab('friends')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'friends' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Amigos
          </button>
          <button
            onClick={() => setActiveTab('challenges')}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
              activeTab === 'challenges' ? 'bg-cyan-500 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            Desafios
          </button>
        </div>
      </div>

      {/* New Post Box */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl space-y-3">
        <div className="flex items-start gap-3">
          <img src={user.avatar} alt={user.name} className="w-10 h-10 rounded-full object-cover border border-cyan-400" />
          <textarea
            placeholder="Compartilhe seu treino, motivação ou marca batida hoje..."
            value={newPostText}
            onChange={(e) => setNewPostText(e.target.value)}
            className="flex-1 bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-none h-20"
          />
        </div>
        <div className="flex justify-end">
          <button
            onClick={handleCreatePost}
            disabled={!newPostText.trim()}
            className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 disabled:opacity-40 text-white text-xs font-bold transition shadow-lg shadow-cyan-500/20"
          >
            <PlusCircle className="w-4 h-4" /> Publicar no Feed
          </button>
        </div>
      </div>

      {/* Posts Stream */}
      <div className="space-y-4">
        {posts.map((post) => (
          <div key={post.id} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
            {/* Author Bar */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <img
                  src={post.userAvatar}
                  alt={post.userName}
                  className="w-10 h-10 rounded-full object-cover border border-slate-700"
                />
                <div>
                  <h3 className="text-sm font-bold text-white">{post.userName}</h3>
                  <span className="text-[10px] text-slate-400">
                    {new Date(post.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              </div>

              <button className="flex items-center gap-1 text-xs font-bold text-cyan-400 hover:text-cyan-300">
                <UserPlus className="w-3.5 h-3.5" /> Seguir
              </button>
            </div>

            {/* Content */}
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{post.text}</p>

            {/* Embedded Workout Card if present */}
            {post.workout && (
              <div className="bg-slate-950 border border-slate-800 rounded-xl p-4 grid grid-cols-3 gap-3 text-center">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Distância</span>
                  <span className="text-base font-black text-white">{post.workout.distanceKm} km</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Velocidade</span>
                  <span className="text-base font-black text-cyan-400">{post.workout.avgSpeedKmh} km/h</span>
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Passos</span>
                  <span className="text-base font-black text-emerald-400">
                    {post.workout.steps.toLocaleString('pt-BR')}
                  </span>
                </div>
              </div>
            )}

            {/* Like & Comment Bar */}
            <div className="flex items-center gap-6 pt-2 border-t border-slate-800/80 text-xs text-slate-400 font-bold">
              <button
                onClick={() => handleLike(post.id)}
                className={`flex items-center gap-1.5 transition ${
                  post.likedByMe ? 'text-rose-400' : 'hover:text-white'
                }`}
              >
                <Heart className={`w-4 h-4 ${post.likedByMe ? 'fill-current text-rose-500' : ''}`} />
                <span>{post.likesCount} Curtidas</span>
              </button>

              <div className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4" />
                <span>{post.comments.length} Comentários</span>
              </div>
            </div>

            {/* Comments List */}
            {post.comments.length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-800/60">
                {post.comments.map((c) => (
                  <div key={c.id} className="bg-slate-950 p-2.5 rounded-xl flex items-start gap-2 text-xs">
                    <img src={c.userAvatar} alt={c.userName} className="w-6 h-6 rounded-full object-cover" />
                    <div>
                      <span className="font-bold text-white mr-1.5">{c.userName}:</span>
                      <span className="text-slate-300">{c.text}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Add Comment Input */}
            <div className="flex items-center gap-2 pt-1">
              <input
                type="text"
                placeholder="Escreva um comentário..."
                value={commentInputs[post.id] || ''}
                onChange={(e) => setCommentInputs({ ...commentInputs, [post.id]: e.target.value })}
                onKeyDown={(e) => e.key === 'Enter' && handleAddComment(post.id)}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
              <button
                onClick={() => handleAddComment(post.id)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-cyan-400 transition"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
