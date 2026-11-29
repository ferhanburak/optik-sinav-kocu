> Otomatik üretildi, kontrol edilmedi.

# Yazılım Tasarım Belirtimi (SDD) — Optik Sınav Koçu

Biçim: IEEE 1016.

## 1. Giriş

Uygulamanın mimarisi, bileşenleri, verisi ve güvenliği. Kaynak: `src/`, `supabase/`, `web/`.

## 2. Mimari

Kaynak: `package.json`, `src/lib/cloud.ts`. Güvenilirlik: **kesin**.

```mermaid
flowchart LR
  U[Kullanıcı] --> A[Optik uygulaması<br/>Expo / React Native]
  A -->|isteğe bağlı: Google OAuth, user_state| S[(Supabase)]
  A --> N[Yerel bildirimler]
  A --> P[PDF / paylaşım]
```

Kaynak: `src/` klasör yapısı. Güvenilirlik: **çıkarım**.

```mermaid
flowchart TB
  UI[screens / players / ui] --> L[lib: engine, plan, defter, profile]
  L --> ST[lib/store<br/>S + AsyncStorage]
  UI --> ST
  CL[lib/cloud] --> SY[lib/sync mergeStates]
  CL --> ST
  L --> D[data: catalog, vocab] 
  L --> C[content: bank, lessons, sets]
  NO[lib/notify] --> ST
```

## 3. Bileşenler

| Modül | Sorumluluk | Arayüz | Bağımlılık |
| --- | --- | --- | --- |
| lib/store | Tek değiştirilebilir durum `S`, kayıt, abonelik | save, load, normalize, replaceState, onSaved | AsyncStorage |
| lib/engine | Aile ışıkları, soru seçimi, kart akışı, kelime, özet | cardPick, famUpdate, buildMock… | store, data, content |
| lib/plan | Günlük plan, konu kararı, yoğunluk | dayPlan, applyTopicResult, upcoming | engine, store |
| lib/sync | Saf birleştirme | mergeStates | types |
| lib/cloud | Supabase oturumu ve eşitleme | syncNow, signInGoogle, signOut | sync, store, supabase-js |
| lib/notify | Yerel hatırlatıcılar | syncReminders | expo-notifications |
| lib/defter | Hata defteri HTML/PDF | defterHTML, shareDefter | expo-print, expo-sharing |

Kaynak: ilgili dosyalar. Güvenilirlik: **kesin** (bağımlılıklar), **yorum** (sorumluluk adları).

```mermaid
classDiagram
  class Store { +S: State; +save(); +load(); +replaceState() }
  class Engine { +cardPick(); +famUpdate(); +buildMock() }
  class Plan { +dayPlan(); +applyTopicResult() }
  class Sync { +mergeStates() }
  class Cloud { +syncNow(); +signInGoogle(); +signOut(); +resetCloud() }
  Engine --> Store
  Plan --> Engine
  Cloud --> Sync
  Cloud --> Store
```

## 4. Veri tasarımı

Kaynak: `supabase/migrations`. Güvenilirlik: **kesin**.

```mermaid
erDiagram
  AUTH_USERS ||--o| USER_STATE : "user_id"
  USER_STATE { uuid user_id PK; jsonb data; timestamptz updated_at }
```

RLS açık; dört politika (select/insert/update/delete) hepsi `auth.uid() = user_id`. `anon` rolünden tüm haklar alınmış, `authenticated`'a CRUD verilmiş. `data` sütunu tüm uygulama durumunu (`State`) tutar. Yerelde aynı durum AsyncStorage `optik-yds-v2` anahtarında durur.

## 5. Arayüz tasarımı

Yönlendirici yok; `lib/nav.ts` sekme (bugün, plan, deneme, defter, ilerleme), modal ve oyuncu durumunu tutar. Dış API: Supabase `user_state` select (`eq user_id`) ve upsert `{user_id, data, updated_at}`; Auth `signInWithOAuth(google)` + `exchangeCodeForSession`.

## 6. Dinamik görünüm

Kaynak: `cloud.ts#syncNow`. Güvenilirlik: **kesin**.

```mermaid
sequenceDiagram
  participant S as Store
  participant C as Cloud
  participant B as Supabase
  S->>C: onSaved (4 sn debounce)
  C->>B: select data where user_id
  B-->>C: uzak durum
  C->>C: mergeStates(yerel, uzak)
  C->>S: replaceState(birleşik)
  C->>B: upsert user_state
```

Kaynak: `engine.ts#cardPick`. Güvenilirlik: **kesin**.

```mermaid
sequenceDiagram
  participant K as Kullanıcı
  participant E as Engine
  participant S as Store
  K->>E: cardPick(şık)
  alt doğru
    E->>S: attempts, famUpdate, seen
  else yanlış
    E-->>K: ikinci deneme
    K->>E: cardPick(şık2)
    E->>S: attempts, mistakes, famUpdate
  end
  E->>S: save()
```

## 7. Güvenlik tasarımı

- Gizli anahtar yok; yalnız public anon anahtarı istemcide (`EXPO_PUBLIC_*`).
- Yetkilendirme tamamen RLS ile; istemci tarafında ek kontrol yok.
- Oturum AsyncStorage'da (PKCE, otomatik yenileme).
- Birleştirme saf fonksiyondur; uzak veri `normalize` ile onarılır.

## 8. Kararlar, riskler ve teknik borç

- **Karar:** Tüm durum tek JSON satırı; basit ama büyüdükçe her eşitleme tamamını yazar.
- **Risk:** Çakışmada "son yazan" mantığı alan bazlı; `upd` istemci saatine bağlı (saat kayması yanlış tarafı yeni sayabilir) (çıkarım).
- **Risk:** `web/build.js` yalnız `lessons1-3` ve `bank1-2` gömer; uygulamadaki `lessons4` ve setler web sürümünde olmayabilir (çıkarım, test yok).
- **Risk:** `syncNow` içinde `resetAll` sonrası bulut sıfırlaması otomatik değil; `resetCloud`'un çağrılması UI'a bağlı (çıkarım).
- **Borç:** Arayüz katmanı ve e2e testi yok; RLS testi yerelde veritabanı olmadan atlanır.
