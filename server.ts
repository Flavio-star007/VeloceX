import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json({ limit: '10mb' }));

  // Initialize Gemini API client on the server side
  const apiKey = process.env.GEMINI_API_KEY;
  const ai = apiKey
    ? new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      })
    : null;

  // AI Assistant Chat Route
  app.post('/api/ai/chat', async (req, res) => {
    try {
      const { message, userContext } = req.body;

      if (!message) {
        return res.status(400).json({ error: 'Mensagem é obrigatória' });
      }

      if (!ai) {
        // Fallback response if GEMINI_API_KEY is not configured yet
        return res.json({
          reply: `Análise SpeedStep AI: Com base no seu treino recente (${userContext?.totalSteps || 8420} passos e ${userContext?.totalDistanceKm || 6.2} km), recomendo manter sua frequência cardíaca moderada e hidratar-se a cada 20 minutos! Para utilizar o assistente em tempo real com Gemini Flash, configure a chave GEMINI_API_KEY nas Configurações do AI Studio.`,
          suggestionChips: ['Criar meta de 10k passos', 'Como melhorar minha velocidade máxima?', 'Plano para meia maratona'],
        });
      }

      const prompt = `Contexto do Atleta:
Nome: ${userContext?.name || 'Atleta'}
Passos hoje: ${userContext?.totalSteps || 8420}
Distância total: ${userContext?.totalDistanceKm || 6.2} km
Velocidade Média Recente: ${userContext?.avgSpeed || 8.1} km/h
Sequência (Streak): ${userContext?.streakDays || 5} dias
Metas Diárias: ${userContext?.dailyStepGoal || 10000} passos

Pergunta/Solicitação do Usuário:
"${message}"

Sua Função: Você é o SpeedStep AI, um assistente técnico e motivacional de alta performance para corrida, caminhada, velocidade e saúde. Responda em Português de forma direta, encorajadora, estruturada e prática. Se for solicitado um plano ou análise de queda de rendimento, inclua etapas claras e numéricas.`;

      const response = await ai.models.generateContent({
        model: 'gemini-3.6-flash',
        contents: prompt,
        config: {
          temperature: 0.7,
        },
      });

      const replyText = response.text || 'Desculpe, não consegui processar sua análise no momento.';

      res.json({
        reply: replyText,
        suggestionChips: [
          'Gerar plano personalizado de 4 semanas',
          'Analisar meu ritmo e velocidade',
          'Como evitar queda de rendimento?',
        ],
      });
    } catch (err) {
      console.error('Erro na API Gemini:', err);
      res.status(500).json({
        reply: 'Ocorreu um erro ao conectar com o SpeedStep AI. Verifique sua conexão e tente novamente.',
      });
    }
  });

  // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', app: 'SpeedStep AI' });
  });

  // Vite middleware or Static serving
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`SpeedStep AI Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
});
