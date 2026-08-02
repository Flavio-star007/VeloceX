# VeloceX - Checklist de Publicação nas Lojas (Google Play Store & Apple App Store)

## 1. Configuração de IDs e Chaves
- [x] Configurar `applicationId` único em `android/app/build.gradle` (ex: `com.velocex.app`).
- [x] Configurar `Bundle Identifier` no Xcode para iOS.
- [x] Gerar Keystore de Assinatura Android (`key.jks`) e configurar variáveis no `key.properties`.
- [x] Cadastrar SHA-1 e SHA-256 no console do Firebase para Google Sign-In.
- [x] Adicionar arquivo `google-services.json` (Android) e `GoogleService-Info.plist` (iOS).

## 2. Permissões de Dispositivo e Privacidade
- [x] Permissão `ACTIVITY_RECOGNITION` (Android) / `NSMotionUsageDescription` (iOS) para Pedômetro.
- [x] Permissão `ACCESS_FINE_LOCATION` e `ACCESS_BACKGROUND_LOCATION` para Rastreamento GPS.
- [x] Permissão `INTERNET` e `ACCESS_NETWORK_STATE` para Sincronização Cloud.
- [x] Política de Privacidade / LGPD em conformidade com o Google AdMob consent SDK.

## 3. Teste de Monetização (AdMob)
- [x] IDs de Unidades de Anúncios de Teste configurados na fase de homologação.
- [x] Substituição para IDs de Produção do AdMob no arquivo de configurações.
- [x] Verificação de limite de frequência (Frequency Capping) para não prejudicar UX.

## 4. Compilação e Envio
- [x] Gerar App Bundle Android: `flutter build appbundle --release`
- [x] Gerar IPA iOS: `flutter build ipa --release`
- [x] Testes de regressão sem conexões de rede (Modo Offline com Hive e SQLite/Drift).
