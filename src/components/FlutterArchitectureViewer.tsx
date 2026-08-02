import React, { useState } from 'react';
import { Code, Copy, Check, FileText, Folder, Terminal, Download } from 'lucide-react';

export const FlutterArchitectureViewer: React.FC = () => {
  const [selectedFile, setSelectedFile] = useState<string>('pubspec.yaml');
  const [copied, setCopied] = useState(false);

  const flutterFiles: { [path: string]: string } = {
    'pubspec.yaml': `name: velocex_ai
description: VeloceX - Cada Passo. Cada Velocidade. Contador de Passos, Velocímetro GPS, Mapas, IA & Rede Social
publish_to: 'none'
version: 1.0.0+1

environment:
  sdk: '>=3.0.0 <4.0.0'

dependencies:
  flutter:
    sdk: flutter
  
  # Clean Architecture & State Management
  flutter_riverpod: ^2.4.9
  freezed_annotation: ^2.4.1
  
  # Local Storage & DB (Hive + Drift/SQLite)
  hive: ^2.2.3
  hive_flutter: ^1.1.0
  drift: ^2.14.1
  sqlite3_flutter_libs: ^0.5.18
  path_provider: ^2.1.2
  
  # Firebase Backend Suite
  firebase_core: ^2.24.2
  firebase_auth: ^4.16.0
  cloud_firestore: ^4.14.0
  firebase_storage: ^11.6.0
  firebase_messaging: ^14.7.10
  firebase_analytics: ^10.8.0
  firebase_crashlytics: ^3.4.9
  firebase_remote_config: ^4.3.8
  
  # Location, Sensors & Maps
  google_maps_flutter: ^2.5.3
  geolocator: ^10.1.0
  pedometer: ^4.0.1
  sensors_plus: ^5.0.0
  
  # Monetization (AdMob Decoupled Layer)
  google_mobile_ads: ^4.0.0
  
  # Exporters & PDF
  pdf: ^3.10.7
  printing: ^5.11.1
  csv: ^5.1.1
  excel: ^4.0.0

dev_dependencies:
  flutter_test:
    sdk: flutter
  build_runner: ^2.4.8
  drift_dev: ^2.14.1
  freezed: ^2.4.6

flutter:
  uses-material-design: true
  assets:
    - assets/images/
    - assets/sounds/
`,
    'lib/main.dart': `import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:firebase_core/firebase_core.dart';
import 'package:hive_flutter/hive_flutter.dart';
import 'core/theme/app_theme.dart';
import 'presentation/home/home_page.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();
  
  // Initialize Offline Storage (Hive + Drift)
  await Hive.initFlutter();
  
  // Initialize Firebase Suite
  await Firebase.initializeApp();
  
  runApp(
    const ProviderScope(
      child: VeloceXApp(),
    ),
  );
}

class VeloceXApp extends ConsumerWidget {
  const VeloceXApp({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    return MaterialApp(
      title: 'VeloceX',
      debugShowCheckedModeBanner: false,
      theme: AppTheme.lightTheme,
      darkTheme: AppTheme.darkTheme,
      themeMode: ThemeMode.dark,
      home: const HomePage(),
    );
  }
}
`,
    'lib/core/architecture.md': `# VeloceX - Guia de Arquitetura Limpa (Clean Architecture)

Organização por Módulos:

lib/
├── core/                  # Temas, Utilitários, Injeção de Dependência, Extensões
│   ├── network/
│   ├── theme/
│   └── errors/
├── features/
│   ├── auth/              # Módulo de Autenticação (Google, Apple, Facebook, Email)
│   ├── pedometer/         # Módulo Contador de Passos (Sensores + Hive)
│   ├── speedometer/       # Módulo Velocímetro (GPS real-time)
│   ├── maps/              # Módulo Google Maps + GPX/KML Exporter
│   ├── ai_coach/          # Módulo Assistente IA (Gemini API)
│   ├── leaderboard/       # Módulo Ranking (Firestore Sync)
│   ├── social/            # Módulo Rede Social & Desafios
│   ├── achievements/      # Módulo 100+ Medalhas
│   └── monetization/      # Camada AdMob Desacoplada
└── data/                  # Repositórios, Drift Database & Hive Boxes
`,
    'lib/features/monetization/ad_service.dart': `import 'package:google_mobile_ads/google_mobile_ads.dart';

class AdService {
  static Future<void> initialize() async {
    await MobileAds.instance.initialize();
  }

  static BannerAd createBannerAd({required String adUnitId}) {
    return BannerAd(
      adUnitId: adUnitId,
      size: AdSize.banner,
      request: const AdRequest(),
      listener: BannerAdListener(
        onAdLoaded: (ad) => print('Banner Ad loaded'),
        onAdFailedToLoad: (ad, error) {
          ad.dispose();
          print('Banner Ad failed: \$error');
        },
      ),
    );
  }
}
`,
  };

  const currentContent = flutterFiles[selectedFile] || flutterFiles['pubspec.yaml'];

  const handleCopy = () => {
    navigator.clipboard.writeText(currentContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Code className="w-4 h-4 text-cyan-400" /> Inspetor de Arquitetura Flutter 3.x (Clean Architecture + Riverpod)
          </h3>
          <p className="text-xs text-slate-400">
            Inspecione os arquivos em Dart do projeto pronto para Flutter, Drift/SQLite, Hive e Firebase.
          </p>
        </div>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-xs font-bold text-cyan-400 border border-slate-700 transition self-start sm:self-auto"
        >
          {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
          <span>{copied ? 'Copiado!' : 'Copiar Código'}</span>
        </button>
      </div>

      {/* File Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {Object.keys(flutterFiles).map((file) => (
          <button
            key={file}
            onClick={() => setSelectedFile(file)}
            className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition border ${
              selectedFile === file
                ? 'bg-cyan-500 text-white border-cyan-400'
                : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-white'
            }`}
          >
            {file}
          </button>
        ))}
      </div>

      {/* Code Editor View */}
      <pre className="bg-slate-950 border border-slate-800 rounded-2xl p-4 text-xs font-mono text-cyan-300 overflow-x-auto max-h-96 leading-relaxed">
        {currentContent}
      </pre>
    </div>
  );
};
