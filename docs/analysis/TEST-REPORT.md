# Test raporu: optik-sinav-kocu

> Otomatik üretildi · 2026-11-29 · commit `f711a3e` · [koşu](https://github.com/ferhanburak/optik-sinav-kocu/actions/runs/46262892000)

## Özet

Bütün çalışan testler geçti.

| Durum | Sayı |
| --- | --- |
| geçti | 20 |
| atlandı | 1 |
| **toplam** | **21** |

## Çözülmesi gerekenler

Yok.

## Testler

### OPT-MOB-001

**Repoda gizli anahtar yok**

- **Durum:** geçti
- **Öncelik:** kritik
- **Ortam:** unit

**Amaç**

Repo public. Supabase gizli anahtarı, service_role anahtarı, imza anahtarı ya da `.env` commit'lenirse herkes görür.

**Adımlar**

1. Git'te izlenen tüm dosyaları tara.
2. `.env` (`.env.example` hariç), imza anahtarı ve servis hesabı dosyası ara.
3. Metin dosyalarında gizli anahtar ve token kalıpları ara.

### OPT-MOB-002

**Çalışma verisi yalnızca sahibine açık (RLS)**

- **Durum:** atlandı
- **Öncelik:** kritik
- **Ortam:** ci-supabase

**Amaç**

Eşitlenen çalışma durumu `user_state` tablosunda. Başkası okuyamamalı, değiştirememeli, silememeli.

**Adımlar**

1. Yerel Supabase'de iki kullanıcı ve satırlarını oluştur.
2. A olarak oku, kendi satırını güncelle ve sil.
3. A olarak B'nin satırını güncellemeyi ve silmeyi, başka id ile satır yazmayı, kendi satırını başka id'ye taşımayı dene.
4. Oturumsuz (anon) olarak okumayı dene.
5. public şemadaki tüm tablolarda RLS açık mı bak.

### OPT-MOB-003

**Soru bankası ve konu anlatımları tutarlı**

- **Durum:** geçti
- **Öncelik:** yüksek
- **Ortam:** unit

**Amaç**

473 soru ve 24 konu anlatımı. Şık sayısı, cevap anahtarı ve kimlikler bozulursa sorular yanlış değerlendirilir.

**Adımlar**

1. Bankayı ve anlatımları tara.

### OPT-MOB-004

**Soru kartı, ikinci deneme ve hata türü ışıkları**

- **Durum:** geçti
- **Öncelik:** yüksek
- **Ortam:** unit

**Amaç**

Uygulamanın temel döngüsü: ilk yanlışta ikinci deneme, resmî skorun ilk deneme olması, yanlışın deftere düşmesi ve hata türü ışığının değişmesi.

**Adımlar**

1. Bir soruyu önce yanlış, sonra doğru cevapla.
2. Hata türü ışıklarını doğru/yanlış cevaplarla değiştir.

### OPT-MOB-005

**Set, alıştırma ve deneme üretimi**

- **Durum:** geçti
- **Öncelik:** yüksek
- **Ortam:** unit

**Amaç**

Günlük setler, ısınma, tanıma seti, aile drill'leri ve denemeler doğru sayıda ve dağılımda üretilmeli.

**Adımlar**

1. 16 soruluk set, ısınma, tanıma seti, her aile için drill, tam/yarım/mini deneme üret.

### OPT-MOB-006

**Kelime kartları**

- **Durum:** geçti
- **Öncelik:** orta
- **Ortam:** unit

**Amaç**

Günlük yeni kelimeler ve aralıklı tekrar kutuları.

**Adımlar**

1. 15 yeni kelime al, ertesi gün tekrar al, bir kelimeyi doğru cevapla, liste içe aktar.

### OPT-MOB-007

**Oturum özeti, karar notu ve seviye testi**

- **Durum:** geçti
- **Öncelik:** yüksek
- **Ortam:** unit

**Amaç**

Oturum sonu özeti, karar notu, haftalık koç yorumu ve seviye testinin konu yerleşimi.

**Adımlar**

1. 16 soruluk oturumu özetle, karar notu ve koç yorumu al.
2. 27 soruluk seviye testini çöz, konular arasında ilerle ve atla.

### OPT-MOB-008

**Hata defteri ve eski kayıtların uyumu**

- **Durum:** geçti
- **Öncelik:** orta
- **Ortam:** unit

**Amaç**

Çalışma defteri (PDF) bölümleri ve eski sürümden gelen kayıtların yeni yapıya uyarlanması.

**Adımlar**

1. Defter HTML'ini üret, hata tekrar testi oluştur, eski kayıtları normalize et.

### OPT-MOB-009

**Günlük plan motoru**

- **Durum:** geçti
- **Öncelik:** yüksek
- **Ortam:** unit

**Amaç**

Günün türü (konu, açık kapama, deneme), konu geçme kuralları, yoğunluk, son düzlük, ayar değişikliği ve konu atlama.

**Adımlar**

1. Farklı plan modelleri, açık türleri, deneme geçmişi ve sınav tarihleriyle planı üret.

### OPT-MOB-010

**Cihazlar arası bulut eşitlemesi**

- **Durum:** geçti
- **Öncelik:** yüksek
- **Ortam:** unit

**Amaç**

İki cihazdan gelen durumların birleştirilmesi: veri kaybı ya da çift sayım olmamalı.

**Adımlar**

1. İki farklı durumu iki yönde birleştir.

### OPT-MOB-011

**Profil istatistikleri**

- **Durum:** geçti
- **Öncelik:** orta
- **Ortam:** unit

**Amaç**

Seri, toplam süre, doğruluk, deneme skorları ve en güçlü/zayıf hata türü.

**Adımlar**

1. Örnek oturum, cevap ve denemelerle istatistikleri hesapla.

### OPT-MOB-012

**Bulut eşitlemesi (syncNow): çekme, birleştirme, yazma, hata**

- **Durum:** geçti
- **Öncelik:** kritik
- **Fonksiyon:** `src/lib/cloud.ts#syncNow`
- **Gereksinim:** FR-007
- **Ortam:** unit

**Amaç**

Bulut eşitlemesi (syncNow): çekme, birleştirme, yazma, hata. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

**Beklenen durum**

- Oturum yokken hiçbir istek yapılmaz
- Bulutta veri yoksa yerel durum kullanıcı kimliğiyle yazılır
- Cihaz bu hesapla ilk kez eşitleniyorsa profil buluttan gelir, yerel kayıtlar kaybolmaz
- Sonraki eşitlemede daha yeni olan yerel profil kazanır
- Okuma hatasında buluta yazılmaz
- Yazma hatası dışarı fırlatılmaz

**Adımlar**

1. Supabase istemcisini taklit et, `signIn` ile oturum aç, `syncNow` çağır, yazılan satırı ve yerel durumu kontrol et.

### OPT-MOB-013

**Bulut oturumu: resetCloud, signOut, signInGoogle**

- **Durum:** geçti
- **Öncelik:** yüksek
- **Fonksiyon:** `src/lib/cloud.ts#resetCloud`
- **Gereksinim:** FR-008
- **Ortam:** unit

**Amaç**

Bulut oturumu: resetCloud, signOut, signInGoogle. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

**Beklenen durum**

- resetCloud girişliyken buluttaki kopyayı boş durumla değiştirir
- Oturum yokken resetCloud bir şey yazmaz
- signOut Supabase oturumunu kapatır
- Kullanıcı Google penceresini kapatırsa kod takası yapılmaz
- Başarılı dönüşte kod oturuma çevrilir
- Dönüş adresinde kod yoksa takas yapılmaz

**Adımlar**

1. Supabase ve tarayıcı oturumunu taklit et; her fonksiyonu çağır, auth çağrılarını kontrol et.

### OPT-MOB-014

**Birleştirme (mergeStates) ayrıntıları**

- **Durum:** geçti
- **Öncelik:** kritik
- **Fonksiyon:** `src/lib/sync.ts#mergeStates`
- **Gereksinim:** FR-007
- **Ortam:** unit

**Amaç**

Birleştirme (mergeStates) ayrıntıları. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

**Beklenen durum**

- Aynı durumla birleştirmek veriyi çoğaltmaz
- upd eşitse yerel, upd yoksa uzak taraf yeni sayılır
- onboarded/tanima birinde doğruysa doğru kalır
- Silinenler listesi 200 ile sınırlanır; silinen yapılacak geri gelmez
- Aile, kelime ve konu kaydında çok kullanılan taraf kazanır, eşitlikte yeni taraf
- dayMode ve seen birleşir
- Girdi nesneleri değişmez

**Adımlar**

1. İki durum kur, mergeStates çağır, sonucu ve girdileri kontrol et.

### OPT-MOB-015

**Uygulama durumu: normalize, save, load, kırpma**

- **Durum:** geçti
- **Öncelik:** kritik
- **Fonksiyon:** `src/lib/store.ts#normalize`
- **Gereksinim:** FR-006
- **Ortam:** unit

**Amaç**

Uygulama durumu: normalize, save, load, kırpma. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

**Beklenen durum**

- Bozuk girdi varsayılan duruma döner
- Eksik alanlar varsayılanla tamamlanır; aktif konu yoksa sıradaki açılır
- save upd'yi günceller, abonelere haber verir ve 400 ms sonra yazar
- Kayıt listeleri üst sınırlara kırpılır, eski seen kayıtları silinir
- replaceState yerel değişiklik sayılmaz
- load bozuk JSON'da varsayılana döner
- resetAll her şeyi sıfırlar

**Adımlar**

1. Sahte zamanlayıcıyla durumu değiştir, save/load/normalize çağır ve AsyncStorage'ı kontrol et.

### OPT-MOB-016

**Tarih ve biçim yardımcıları**

- **Durum:** geçti
- **Öncelik:** orta
- **Fonksiyon:** `src/lib/dates.ts#addDays`
- **Gereksinim:** FR-012
- **Ortam:** unit

**Amaç**

Tarih ve biçim yardımcıları. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

**Beklenen durum**

- addDays ay, yıl ve artık yılı geçer
- diffDays işaretli ve yaz saatinden etkilenmez
- isYmd/isHm geçersiz girdiyi reddeder
- mmss, hhmmss, pct sıfıra bölmez
- fmtDate/fmtShort Türkçe adlar
- uid benzersiz, shuffle girdiyi bozmaz

**Adımlar**

1. Her yardımcıyı normal, sınır ve geçersiz girdiyle çağır.

### OPT-MOB-017

**Soru kartı akışı ve ışık güncellemesi (cardPick, famUpdate)**

- **Durum:** geçti
- **Öncelik:** kritik
- **Fonksiyon:** `src/lib/engine.ts#cardPick`
- **Gereksinim:** FR-002
- **Ortam:** unit

**Amaç**

Soru kartı akışı ve ışık güncellemesi (cardPick, famUpdate). Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

**Beklenen durum**

- Bilinmeyen aile null döner
- Işık ve yoklama günü kuralları (1/2/7 gün)
- Emin değilim + doğru seri saymaz
- İlk seçim doğruysa hata kaydı yok
- İlk yanlışta ikinci deneme, sonra hata defterine yazılır
- Aynı yanlış şık tekrar seçilirse yok sayılır; biten karta tıklanamaz
- saveDiag notları birleştirir

**Adımlar**

1. Soru kartı durumu oluştur, cardPick ile şık seç, S.attempts/S.mistakes/S.fams değerlerini kontrol et.

### OPT-MOB-018

**Kelime listesi: içe aktarma, ekleme, Leitner kutuları**

- **Durum:** geçti
- **Öncelik:** yüksek
- **Fonksiyon:** `src/lib/engine.ts#importVocab`
- **Gereksinim:** FR-004
- **Ortam:** unit

**Amaç**

Kelime listesi: içe aktarma, ekleme, Leitner kutuları. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

**Beklenen durum**

- Geçerli satırlar ve 🔹 edat satırı alınır, bozuk satır atlanır
- Aynı kelime (harf farkı dahil) eklenmez
- Tab ayırıcı çalışır, kelime içindeki tire bölmez
- Yeni kart kutu 0, yarın vadeli
- vocabAnswer kutuyu 0–4 arasında ilerletir, yanlışta 0'a atar
- Bilinmeyen kimlik hata vermez

**Adımlar**

1. Metin içe aktar, kartları cevapla, S.vocab değerlerini kontrol et.

### OPT-MOB-019

**Konu ilerlemesi: advanceTopic, jumpTopic, applyTopicResult, skipTopic**

- **Durum:** geçti
- **Öncelik:** kritik
- **Fonksiyon:** `src/lib/plan.ts#applyTopicResult`
- **Gereksinim:** FR-003
- **Ortam:** unit

**Amaç**

Konu ilerlemesi: advanceTopic, jumpTopic, applyTopicResult, skipTopic. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

**Beklenen durum**

- advanceTopic atlananı geçer, sonda null döner
- jumpTopic bilinmeyen kimlikte değiştirmez
- 4'ten az soruda karar yok
- %70 geçer, %50–69 gap/retry, %50 altı retry
- İkinci başarısız denemede weakpass ve aile yoklaması bugüne çekilir
- En iyi sonuç korunur
- Aktif konu atlanamaz; atlama geri alınabilir, testle geçilen konu geri alınamaz

**Adımlar**

1. S.topics ve S.topicLog'u hazırla, fonksiyonları çağır, sonucu kontrol et.

### OPT-MOB-020

**Telefon hatırlatıcıları (syncReminders)**

- **Durum:** geçti
- **Öncelik:** orta
- **Fonksiyon:** `src/lib/notify.ts#syncReminders`
- **Gereksinim:** FR-010
- **Ortam:** unit

**Amaç**

Telefon hatırlatıcıları (syncReminders). Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

**Beklenen durum**

- Her çalışma günü, kelime ve defter için birer bildirim kurulur
- Hatırlatıcı kapalıysa eskiler silinir, yenisi kurulmaz
- İzin yok ve sorulmayacaksa false, hiçbir şey silinmez
- İzin reddedilirse false
- Hata fırlatılmaz, false döner

**Adımlar**

1. expo-notifications'ı taklit et, profil ayarlarıyla syncReminders çağır, zamanlanan tetikleyicileri kontrol et.

### OPT-MOB-021

**Seri, telafi günü ve seviye testi sonucu**

- **Durum:** geçti
- **Öncelik:** yüksek
- **Fonksiyon:** `src/lib/engine.ts#streakDays`
- **Gereksinim:** FR-005
- **Ortam:** unit

**Amaç**

Seri, telafi günü ve seviye testi sonucu. Yanlışsa kullanıcının çalışma verisi bozulur ya da kaybolur.

**Beklenen durum**

- Seri bugün yoksa dünden sayar, boşlukta kesilir
- Telafi: onboarding yoksa false; dün çalışma günü değilse false; atlandıysa true
- Eski oturum varken dün oturum yoksa telafi
- placementApply doğru sayısını, oturumu ve onboarding'i yazar

**Adımlar**

1. Oturum tarihleri ve profil günleri hazırla, fonksiyonları çağır.
