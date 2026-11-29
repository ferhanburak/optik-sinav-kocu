# Statik analiz: optik-sinav-kocu

> Otomatik üretildi. Bu bölüm dosyalardan okunan kesin bilgilerdir; yorum içermez.

Dosya sayısı (git'te izlenen): 88

## Paketler

### `package.json` (optik-sinav-kocu)

Bağımlılık: 19 · geliştirme: 7

- Expo ~58.0.25
- React Native 0.88.1
- React 19.3.0
- Supabase JS ^2.119.2
- Jest ~30.5.2

Betikler:

- `start`: `expo start`
- `android`: `expo start --android`
- `ios`: `expo start --ios`
- `web`: `expo start --web`
- `test`: `jest`
- `typecheck`: `tsc --noEmit`
- `build:web`: `node web/build.js`
- `test:hub`: `node -e "require('fs').mkdirSync('test-results',{recursive:true})" && jest --ci --json --outputFile=test-results/test-hub-unit.json`

## Yapılandırma dosyaları

- `app.json`
- `supabase/config.toml`
- `tsconfig.json`
- `.env.example`

## Workflow'lar

- `.github/workflows/test-hub-analyze.yml`
- `.github/workflows/test-hub.yml`

## Supabase tabloları (1 migration)

| Tablo | RLS | Politika |
| --- | --- | --- |
| user_state | açık | 4 |

## Route ve ekranlar

- Dosya tabanlı route bulunamadı

## Ortam değişkenleri (yalnızca adlar)

- `DEFTER_OUT`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`
- `EXPO_PUBLIC_SUPABASE_URL`
- `SUPABASE_DB_URL`

## Testler

- Test dosyası: 3
- Maestro akışı: 0
- Katalog kartı (`tests/catalog`): 11
- Testlerde geçen kart ID'si: OPT-MOB-001, OPT-MOB-002, OPT-MOB-003, OPT-MOB-004, OPT-MOB-005, OPT-MOB-006, OPT-MOB-007, OPT-MOB-008, OPT-MOB-009, OPT-MOB-010, OPT-MOB-011

## Klasörler

| Klasör | Dosya |
| --- | --- |
| `.github` | 2 |
| `.github/workflows` | 2 |
| `assets` | 6 |
| `src` | 49 |
| `src/content` | 11 |
| `src/data` | 4 |
| `src/lib` | 10 |
| `src/players` | 5 |
| `src/screens` | 8 |
| `src/ui` | 10 |
| `supabase` | 3 |
| `supabase/migrations` | 1 |
| `tests` | 16 |
| `tests/catalog` | 11 |
| `tests/rls` | 2 |
| `tests/security` | 1 |
| `web` | 2 |
