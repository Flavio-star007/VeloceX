import React, { useState, useRef, useEffect } from 'react';
import { Bot, Send, User, Sparkles, Zap, Award, Target, HelpCircle } from 'lucide-react';
import { ChatMessage, UserProfile } from '../types';

interface AiAssistantViewProps {
  user: UserProfile;
}

export const AiAssistantView: React.FC<AiAssistantViewProps> = ({ user }) => {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg_welcome',
      sender: 'ai',
      text: `Olá, ${user.name.split(' ')[0]}! Sou o **VeloceX AI**, seu treinador inteligente especialista em corrida, caminhada, ciclismo e análise de velocidade e desempenho em tempo real. Como posso te ajudar hoje?`,
      timestamp: Date.now(),
      suggestionChips: [
        'Analisar meu desempenho recente',
        'Criar plano para correr 5km',
        'Como aumentar minha velocidade máxima?',
        'Alertar sobre queda de rendimento',
      ],
    },
  ]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

  const handleSendMessage = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim() || isLoading) return;

    const userMsg: ChatMessage = {
      id: `msg_user_${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: Date.now(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: query,
          userContext: {
            name: user.name,
            totalSteps: user.totalSteps,
            totalDistanceKm: user.totalDistanceKm,
            streakDays: user.streakDays,
            dailyStepGoal: user.settings.dailyStepGoal,
          },
        }),
      });

      const data = await response.json();

      const aiMsg: ChatMessage = {
        id: `msg_ai_${Date.now()}`,
        sender: 'ai',
        text: data.reply || 'Processando sua solicitação de desempenho...',
        timestamp: Date.now(),
        suggestionChips: data.suggestionChips,
      };

      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg_err_${Date.now()}`,
          sender: 'ai',
          text: 'Não foi possível conectar com o servidor Gemini no momento. Tente novamente em instantes.',
          timestamp: Date.now(),
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-4 pb-12 flex flex-col h-[calc(100vh-140px)]">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 shadow-xl flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-500 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-cyan-500/20">
            <Bot className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              VeloceX AI <span className="text-[10px] px-2 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">Gemini 3.6 Flash</span>
            </h2>
            <p className="text-xs text-slate-400">Assistente de Treino & Nutrição Esportiva</p>
          </div>
        </div>
      </div>

      {/* Chat Messages Container */}
      <div className="flex-1 bg-slate-950 border border-slate-800 rounded-3xl p-4 overflow-y-auto space-y-4 shadow-inner">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className="flex items-start gap-2.5 max-w-[85%] sm:max-w-[75%]">
              {msg.sender === 'ai' && (
                <div className="w-8 h-8 rounded-full bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 shrink-0 mt-1">
                  <Bot className="w-4 h-4" />
                </div>
              )}

              <div
                className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed ${
                  msg.sender === 'user'
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white font-medium rounded-tr-none shadow-md'
                    : 'bg-slate-900 border border-slate-800 text-slate-200 rounded-tl-none shadow-md'
                }`}
              >
                <div className="whitespace-pre-wrap">{msg.text}</div>

                <div className="text-[9px] opacity-60 text-right mt-2">
                  {new Date(msg.timestamp).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                </div>
              </div>
            </div>

            {/* Quick Suggestion Chips */}
            {msg.suggestionChips && msg.suggestionChips.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2 ml-10">
                {msg.suggestionChips.map((chip, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(chip)}
                    className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-[11px] font-semibold text-cyan-400 hover:text-cyan-300 transition shadow-sm"
                  >
                    ✨ {chip}
                  </button>
                ))}
              </div>
            )}
          </div>
        ))}

        {isLoading && (
          <div className="flex items-center gap-2 text-xs text-cyan-400 bg-slate-900/60 p-3 rounded-xl border border-slate-800 w-fit">
            <Sparkles className="w-4 h-4 animate-spin" />
            <span>VeloceX AI analisando seu perfil e métricas...</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Input Form Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-2 shrink-0 flex items-center gap-2 shadow-xl">
        <input
          type="text"
          placeholder="Pergunte sobre seus treinos, crie metas ou solicite dicas..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
          className="flex-1 bg-transparent px-4 py-2.5 text-xs sm:text-sm text-white placeholder-slate-500 focus:outline-none"
        />
        <button
          onClick={() => handleSendMessage()}
          disabled={!input.trim() || isLoading}
          className="px-4 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 disabled:opacity-40 text-white font-bold transition shadow-lg shadow-cyan-500/20"
        >
          <Send className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
