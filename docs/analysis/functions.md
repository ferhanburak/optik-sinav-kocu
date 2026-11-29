> Otomatik üretildi, kontrol edilmedi.

# Fonksiyon envanteri

Risk sırasına göre: kimlik doğrulama ve bulut → veri yazma / kurallar → iş mantığı → yardımcılar. "test yok" = bu çalışmada kart yazılmadı (sonraki çalışma devam eder).

## 1. Kimlik doğrulama ve bulut

| Dosya#fonksiyon | Ne yapar | Beklenen davranış | Kart |
| --- | --- | --- | --- |
| supabase/migrations/…sql (RLS `user_state`) | Kullanıcı başına tek satır | Her kullanıcı yalnız kendi satırını okur/ekler/günceller/siler; `anon` rolünün hiçbir hakkı yok | OPT-MOB-002 (DB gerektirir; yerelde atlanır) |
| src/lib/cloud.ts#syncNow | Bulut durumunu çekip yerelle birleştirir, iki tarafa yazar | Oturum yoksa işlem yok; ilk eşitlemede profil buluttan; hata fırlatılmaz, durum "error"; eşzamanlı çağrı sıraya alınır | OPT-MOB-012 |
| src/lib/cloud.ts#signInGoogle | Google OAuth (PKCE) | Pencere kapatılırsa sessiz çık; kod yoksa hata; başarılıysa kod oturuma çevrilir | OPT-MOB-013 |
| src/lib/cloud.ts#signOut / resetCloud | Çıkış / buluttaki kopyayı sıfırla | Çıkışta yerel veri kalır; resetCloud yalnız girişliyken boş durum yazar | OPT-MOB-013 |
| src/lib/cloud.ts#initCloud | Oturum dinleyicisi, 4 sn debounce'lu eşitleme, uygulama öne gelince eşitleme | SIGNED_IN/OUT oturumu günceller | test yok (dolaylı: OPT-MOB-012) |
| src/lib/cloud.ts#useCloud | Durum hook'u | Durumu abone olunan sürümle verir | test yok |

## 2. Veri yazma

| Dosya#fonksiyon | Ne yapar | Beklenen davranış | Kart |
| --- | --- | --- | --- |
| src/lib/sync.ts#mergeStates | İki cihaz durumunu birleştirir | Kayıp yok, çoğaltma yok, yön fark etmez; tek değerli alanlarda `upd` yeni olan; silinen yapılacak geri gelmez | OPT-MOB-010, 014 |
| src/lib/store.ts#normalize | Bozuk/eski durumu onarır | Geçersiz girdi → varsayılan; eksik alanlar doldurulur; aktif konu garanti | OPT-MOB-008, 015 |
| src/lib/store.ts#save / replaceState / load / resetAll | Kalıcılık | save: upd, abone bildirimi, 400 ms'de AsyncStorage, kırpma; replaceState yerel sayılmaz; load bozuk JSON'da varsayılan | OPT-MOB-015 |
| src/lib/engine.ts#cardPick / finishCard / recordAttempt | Soru cevabını kaydeder | İlk deneme resmî skor; yanlışta ikinci hak ve hata defteri; biten karta işlem yok | OPT-MOB-004, 017 |
| src/lib/engine.ts#famUpdate | Hata ailesi ışığı | Yeşil=2 doğru; yanlış: yeşil→sarı, diğer→kırmızı; yoklama 1/2/7 gün | OPT-MOB-004, 017 |
| src/lib/engine.ts#saveDiag | Hata nedeni notu | Kayıt yoksa dokunmaz | OPT-MOB-017 |
| src/lib/engine.ts#importVocab / addVocab / vocabAnswer / newVocab | Kelime listesi | Yinelenen eklenmez; kutu 0–4; bozuk satır atlanır | OPT-MOB-006, 018 |
| src/lib/engine.ts#placementApply | Seviye testi sonucu | Oturum yazar, onboarding biter | OPT-MOB-007, 021 |
| src/lib/plan.ts#schedulePlanChange / applyPending | Yarından geçerli plan değişikliği | Bekleyen değişiklik tarihinde uygulanır | OPT-MOB-009 (kısmen) |

## 3. Mesajlaşma

| Dosya#fonksiyon | Ne yapar | Beklenen davranış | Kart |
| --- | --- | --- | --- |
| src/lib/notify.ts#syncReminders | Yerel bildirimleri kurar | İzin yoksa false; kapalıysa eskiler silinir; günler, kelime, defter için birer bildirim; hata → false | OPT-MOB-020 |
| src/lib/defter.ts#shareDefter | Defteri PDF yapıp paylaşır | Paylaşım yoksa false | test yok |

## 4. İş mantığı

| Dosya#fonksiyon | Ne yapar | Beklenen davranış | Kart |
| --- | --- | --- | --- |
| src/lib/plan.ts#applyTopicResult | Konu testi kararı | <4 soru: karar yok; ≥%70 geçer; %50–69 gap (sıralı modelde retry); <%50 retry; 2. başarısızlık weakpass | OPT-MOB-009, 019 |
| src/lib/engine.ts#advanceTopic / jumpTopic / activeTopic | Konu sırası | Atlananlar geçilir; sonda null; bilinmeyen kimlikte değişiklik yok | OPT-MOB-019 |
| src/lib/plan.ts#skipTopic / canSkipTopics | Konu atlama | Yalnız bekleyen konu atlanır; geri alma yalnız atlananı | OPT-MOB-009, 019 |
| src/lib/plan.ts#dayPlan / upcoming / expectedFinish / systemIntensity | Günlük plan ve öngörü | Gün türü, yoğunluk, tahmini bitiş | OPT-MOB-009 |
| src/lib/engine.ts#streakDays / isTelafi | Seri ve telafi günü | Boşlukta seri kesilir; telafi yalnız çalışma günü atlandıysa | OPT-MOB-021 |
| src/lib/engine.ts#buildBankSet / buildMock / bankSection / drillQuestions / pickBank | Soru seçimi | Tekrarsız, sayıya uygun | OPT-MOB-005 |
| src/lib/engine.ts#summarize / decisionFor / weeklyCoach | Özet ve karar notu | Yüzdeler ve öneriler | OPT-MOB-007 |
| src/lib/defter.ts#defterHTML / retestQuestions / defterSpan | Hata defteri | Kayıtlardan HTML ve yeniden test soruları | OPT-MOB-008 |
| src/lib/profile.ts#profileStats | Profil istatistikleri | Saf hesap | OPT-MOB-011 |
| src/lib/engine.ts#checkTanimaDone / lastMistakeOf / famEntries / dueFams | Yardımcı sorgular | dueFams: ışığı olan ve vadesi gelenler | OPT-MOB-017 (dueFams); diğerleri test yok |

## 5. Yardımcılar

| Dosya#fonksiyon | Ne yapar | Beklenen davranış | Kart |
| --- | --- | --- | --- |
| src/lib/dates.ts (addDays, diffDays, isYmd, isHm, mmss, pct, fmtDate, uid, shuffle…) | Tarih/biçim | Ay, yıl, artık yıl, yaz saati; geçersiz girdi reddi | OPT-MOB-016 |
| src/lib/nav.ts#loadNav / nav / useNav | Sekme, tema, gezinme durumu | — | test yok |
| src/content/index.ts#BANK_ALL, qhash | Soru bankası | 473 soru, benzersiz kimlik | OPT-MOB-003 |
| web/build.js | Web sürümüne içerik gömer | — | test yok |
| src/screens/*, src/players/*, src/ui/* | Arayüz (mantık içeren ekranlar) | — | test yok (e2e yok) |
