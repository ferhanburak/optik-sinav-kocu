---
analyzed_commit: f711a3eac608e514385a8fd0721d4af9c30baa8f
analyzed_at: 2026-11-29
---
> Otomatik üretildi, kontrol edilmedi.

# Optik Sınav Koçu — devir paketi

## Genel bakış

YDS hazırlığı için Expo / React Native uygulaması: günlük plan, hata aileleri, kelime tekrarı, denemeler. Girişsiz çalışır; Google ile girişte Supabase üzerinden cihazlar arası eşitlenir.

## Lokalde çalıştırma

```
npm install
npm start        # Expo
npm run web
npm test         # Jest
npm run test:hub # test-results/test-hub-unit.json yazar
```

Ortam değişkenleri (yalnız adlar): `EXPO_PUBLIC_SUPABASE_URL`, `EXPO_PUBLIC_SUPABASE_ANON_KEY` (`.env.example`'dan kopyala); RLS testi için `SUPABASE_DB_URL`. Değişkenler yoksa uygulama bulutsuz çalışır.

## Kod haritası

- `src/lib` — mantık (store, engine, plan, sync, cloud, notify, defter, dates)
- `src/data`, `src/content` — katalog, kelime, soru bankası, anlatımlar
- `src/screens`, `src/players`, `src/ui` — arayüz
- `supabase/migrations` — `user_state` tablosu ve RLS
- `web/` — web sürümü ve içerik gömme betiği
- `tests/` — Jest testleri, `tests/catalog` kartları

## Deploy

Mağaza/EAS yapılandırması repoda görünmüyor (çıkarım). Web: `npm run build:web` içeriği `web/optik.html`'e gömer. Supabase şeması SQL Editor'dan elle çalıştırılır.

## Belgeler

[functions.md](functions.md) · [TEST-REPORT.md](TEST-REPORT.md) · [SRS.md](SRS.md) · [SDD.md](SDD.md)
