> Otomatik üretildi, kontrol edilmedi.

# Yazılım Gereksinim Belirtimi (SRS) — Optik Sınav Koçu

Biçim: ISO/IEC/IEEE 29148. Gereksinimler kodun bugün yaptığını anlatır; tahminler "(çıkarım)" ile işaretlidir.

## 1. Giriş

- **Amaç:** YDS (İngilizce yabancı dil sınavı) çalışan kullanıcıya günlük plan, hata ailesi takibi, kelime tekrarı ve deneme sağlayan mobil/web uygulamasının gereksinimlerini belirtmek.
- **Kapsam:** Expo / React Native uygulaması (`src/`), isteğe bağlı Supabase eşitlemesi (`supabase/`), tek dosyalık web sürümü (`web/`).
- **Tanımlar:** *Aile* = hata türü grubu; *ışık* = aile durumu (kırmızı/sarı/yeşil); *telafi günü* = atlanan çalışma gününün ertesi; *RLS* = satır düzeyi güvenlik.

## 2. Genel tanım

- **Ürün:** Uygulama girişsiz tam çalışır; Google ile girişte veriler cihazlar arası eşitlenir.
- **Kullanıcı sınıfları:** (1) Girişsiz yerel kullanıcı, (2) Google ile giriş yapmış kullanıcı. Yönetici arayüzü yok.
- **Kısıtlar:** Soru bankası ve anlatımlar uygulamanın içinde gömülü; sunucu tarafı mantık yok, yalnız `user_state` tablosu.
- **Varsayımlar:** Arayüz Türkçe; sınav YDS (çıkarım: `src/data/exams.ts` başka sınavları da listeler).

## 3. Fonksiyonel gereksinimler

| ID | Açıklama | Kabul ölçütü | Kaynak | Kartlar |
| --- | --- | --- | --- | --- |
| FR-001 | Soru bankası tutarlı olmalı: 473 soru, 5 şık, benzersiz kimlik | Banka testi geçer | src/content, src/data/catalog.ts | OPT-MOB-003 |
| FR-002 | Soru kartı: ilk deneme resmî skor, yanlışta ikinci hak, hata defterine kayıt, aile ışığı güncellenir | İşlem sonrası attempts/mistakes/fams doğru | src/lib/engine.ts | OPT-MOB-004, 017 |
| FR-003 | Konu yalnız testle geçilir (%70); %50–69 açık kapama, 2. başarısızlıkta zayıf geçiş; konu atlama/atlamayı geri alma | applyTopicResult sonuçları | src/lib/plan.ts, engine.ts | OPT-MOB-009, 019 |
| FR-004 | Kelime kartları: içe aktarma, yinelenmeme, Leitner kutuları (1/1/3/7/14 gün) | vocab alanları doğru | src/lib/engine.ts | OPT-MOB-006, 018 |
| FR-005 | Günlük plan, yoğunluk, seri ve telafi günü | dayPlan/streakDays/isTelafi | src/lib/plan.ts, engine.ts | OPT-MOB-009, 021 |
| FR-006 | Durum cihazda saklanır; bozuk veri varsayılana döner; listeler kırpılır | normalize/save/load | src/lib/store.ts | OPT-MOB-008, 015 |
| FR-007 | Girişliyken durum bulutla birleştirilir; kayıp ve çoğaltma olmaz | mergeStates, syncNow | src/lib/sync.ts, cloud.ts | OPT-MOB-010, 012, 014 |
| FR-008 | Google ile giriş, çıkış (yerel veri kalır), girişliyken sıfırlama buluttaki kopyayı da siler | cloud.ts davranışları | src/lib/cloud.ts | OPT-MOB-013 |
| FR-009 | Sınav/oturum özeti, karar notu, seviye testi, haftalık koç, profil istatistiği | summarize, profileStats | engine.ts, profile.ts | OPT-MOB-007, 011 |
| FR-010 | Telefon hatırlatıcıları: çalışma günleri, kelime, haftalık defter | syncReminders | src/lib/notify.ts | OPT-MOB-020 |
| FR-011 | Set, alıştırma ve deneme üretimi tekrarsız ve doğru sayıda | buildMock vb. | engine.ts | OPT-MOB-005 |
| FR-012 | Tarih/biçim yardımcıları doğru (ay/yıl/yaz saati) | dates.ts | src/lib/dates.ts | OPT-MOB-016 |
| FR-013 | Hata defteri HTML/PDF olarak paylaşılır | defterHTML, shareDefter | src/lib/defter.ts | OPT-MOB-008 (kısmen) |

## 4. Fonksiyonel olmayan gereksinimler

- **NFR-001 Güvenlik:** Repoda gizli anahtar bulunmaz (OPT-MOB-001); `user_state` yalnız sahibine açık, `anon` erişimi kapalı (OPT-MOB-002).
- **NFR-002 Gizlilik:** Veri yalnız girişli kullanıcının kendi satırında tutulur; giriş isteğe bağlıdır (çıkarım: ayrı gizlilik metni yok).
- **NFR-003 Çevrimdışı çalışma:** Girişsiz tam çalışır; eşitleme hatası uygulamayı durdurmaz.
- **NFR-004 Performans:** Durum tek JSON; yazma 400 ms geciktirilir, eşitleme 4 sn debounce (çıkarım: ölçüm yok).
- **NFR-005 Erişilebilirlik:** Test yok; açık/koyu/sistem teması var (`ThemeMode`).
- **NFR-006 Yerelleştirme:** Yalnız Türkçe; tarih adları Türkçe sabit.

## 5. Dış arayüzler

- **UI:** 5 sekme (bugün, plan, deneme, defter, ilerleme), modallar (ayarlar, profil, giriş tanıtımı), oyuncular (oturum, deneme, kelime).
- **API:** Supabase REST: `user_state` select/upsert; Auth: Google OAuth (PKCE).
- **Üçüncü taraf:** expo-notifications, expo-print, expo-sharing, expo-web-browser, AsyncStorage.
- **Ortam değişkenleri (yalnız adlar):** EXPO_PUBLIC_SUPABASE_URL, EXPO_PUBLIC_SUPABASE_ANON_KEY (uygulama); SUPABASE_DB_URL (RLS testi); DEFTER_OUT (çıkarım: defter çıktı yolu).

## 6. İzlenebilirlik matrisi

| FR | Kartlar | Durum |
| --- | --- | --- |
| FR-001 | OPT-MOB-003 | passed |
| FR-002 | OPT-MOB-004, 017 | passed |
| FR-003 | OPT-MOB-009, 019 | passed |
| FR-004 | OPT-MOB-006, 018 | passed |
| FR-005 | OPT-MOB-009, 021 | passed |
| FR-006 | OPT-MOB-008, 015 | passed |
| FR-007 | OPT-MOB-010, 012, 014 | passed |
| FR-008 | OPT-MOB-013 | passed |
| FR-009 | OPT-MOB-007, 011 | passed |
| FR-010 | OPT-MOB-020 | passed |
| FR-011 | OPT-MOB-005 | passed |
| FR-012 | OPT-MOB-016 | passed |
| FR-013 | OPT-MOB-008 | kısmen (paylaşım test yok) |
| NFR-001 | OPT-MOB-001, 002 | 001 passed; 002 atlandı (veritabanı yok) |
| NFR-002…006 | — | test yok |
