# VeloceX - Arquitetura Limpa (Clean Architecture) e Documentação Técnica

## Visão Geral do Sistema
O **VeloceX** é uma plataforma profissional de alta performance para monitoramento fitness, contagem de passos, velocímetro GPS (pedestre e veículos), mapeamento de trajetos, assistente inteligente via Gemini AI, ranking e rede social. Tagline oficial: *"Cada Passo. Cada Velocidade."*

## Estrutura do Projeto Flutter 3.x (Dart)
```
lib/
├── core/                         # Núcleo compartilhado da aplicação
│   ├── constants/                # Constantes de API e estilos
│   ├── errors/                   # Exceções e tratamento de erros
│   ├── network/                  # Clientes HTTP e conectividade offline
│   ├── theme/                    # Temas Claro e Escuro Material Design 3
│   └── utils/                    # Formatadores de GPS, distância e áudio
├── data/                         # Camada de Dados (Repositories & Data Sources)
│   ├── datasources/
│   │   ├── local/                # Hive Boxes & Drift/SQLite Database
│   │   └── remote/               # Firebase Firestore & Auth DataSources
│   └── repositories/             # Implementação das interfaces de domínio
├── domain/                       # Camada de Domínio (Business Logic Purificada)
│   ├── entities/                 # Entidades imutáveis com Freezed
│   ├── repositories/             # Contratos e Interfaces de Repositórios
│   └── usecases/                 # Casos de Uso (CalculatePace, ProcessGps, etc)
├── presentation/                 # Camada de Apresentação (UI + Riverpod)
│   ├── auth/                     # Controladores e Páginas de Autenticação
│   ├── home/                     # Dashboard e Widgets Principais
│   ├── pedometer/                # Contador de Passos (Acelerômetro)
│   ├── speedometer/              # Velocímetro Digital e Analógico
│   ├── map/                      # Google Maps & Exportadores GPX/KML/PDF
│   ├── ai_coach/                 # Chatbot Inteligente Gemini
│   ├── leaderboard/              # Ranking Regional e Mundial
│   ├── social/                   # Feed, Curtidas, Comentários
│   ├── achievements/             # 100+ Medalhas e Sons
│   ├── monetization/             # Camada AdMob Desacoplada
│   └── settings/                 # Configurações e Backup
```

## Módulos e Tecnologias
- **Flutter 3.x & Dart 3**: Multiplataforma para Android e iOS.
- **Clean Architecture & Riverpod**: Injeção de dependências e gerência de estado declarativa.
- **Armazenamento Offline**:
  - **Hive**: Chave-valor ultrarrápido para preferências e estados da sessão.
  - **Drift / SQLite**: Banco relacional local para histórico de percursos e coordenadas GPS.
- **Firebase Suite**:
  - **Firebase Authentication**: Login Google, Apple, Facebook e Email.
  - **Cloud Firestore**: Sincronização automática e ranking em tempo real.
  - **Firebase Storage**: Fotos de perfil e imagens do feed social.
  - **Firebase Cloud Messaging (FCM)**: Push notifications para metas e desafios.
  - **Firebase Analytics & Crashlytics**: Monitoramento de estabilidade e receita.
  - **Firebase Remote Config**: Alteração dinâmica de parâmetros sem re-publicação.
- **Monetização Desacoplada (AdMob)**:
  - Banners, Anúncios Intersticiais, Anúncios Recompensados, App Open e Anúncios Nativos integrados via camada de abstração limpa.
