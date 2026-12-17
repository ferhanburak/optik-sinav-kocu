# Optik Sınav Koçu (YDS ve YÖKDİL)

Optik Sınav Koçu, YDS'ye ve YÖKDİL'e (İngilizce) hazırlanan öğrenciler için günlük bir koçluk uygulamasıdır. React Native ve Expo ile yazılmıştır.

Her gün aynı döngü işler: ısınma, kelimeler, konu, çözümlü örnekler, set ve değerlendirme. Ayrıca şunlar vardır:

- **Sınavlarım:** Uygulamanın merkezi. Eklenen sınavlar durumlarıyla (kalan gün, bugünün oturumu, son skor) görünür; yeni sınav buradan eklenir. Şu an YDS ve YÖKDİL hazır; KPSS, ALES, TUS ve DUS "Yakında". Her sınavın ilerlemesi, planı, yanlışları ve kelimeleri ayrı tutulur. Tek sınavı olan doğrudan o sınavın menüsüne, birden fazla sınavı olan bu ekrana açılır.
- **Profil ve ayarlar:** Ad, eklenen sınavlar, bildirimler, görünüm (telefonun ayarı, açık ya da koyu tema) Profil'de durur ve bütün sınavlar için ortaktır. İstatistikler ve veri sıfırlama da Profil'dedir ama seçilen sınava aittir; sınav tarihi, hedef ve saatler her sınavın kendi ayarlarındadır.
- **Plan:** Kullanıcı başta plan modelini (Uyarlanan, Sıralı, Açık kapama ağırlıklı), çalışma günlerini ve günlük süreyi seçer; sonrasını sistem yönetir. Günün türü (konu günü, açık kapama günü ya da deneme günü) ve yoğunluk sistemce belirlenir. Konu, testinde %70 ve üzeri alınca tamamlanır; biten konu yeniden açılabilir. Haftada bir deneme günü gelir. Sınava iki hafta kala deneme dört günde bire çıkar, yoğunluk artar ve açık kapama daha erken devreye girer. Üst üste iki açık kapama gününden sonra açıklar sürüyorsa sistem kullanıcıya sorar: bir gün daha mı, yeni konuya mı. Plan ekranında bugün ve yarın kesin, sonraki günler beklenen olarak görünür ve liste sınav gününde biter; plan sınava yetişmiyorsa sıradaki konular "Atla" ile çıkarılabilir (geri alınabilir).
- **Esneklik hakları:** Haftada iki hafif gün; gün atlamak serbesttir ama ertesi gün telafi gelir ve beklenen bitiş kayar. Açık kapatmayı istemek her zaman serbesttir. Plan modeli, çalışma günleri ve günlük süre değişikliği ilk oturumdan sonra yarından geçerli olur; ayar penceresi yeni beklenen bitişi ve yoğunluğu önceden gösterir.
- **Gizli tekrar:** Hatalar türlerine göre gruplanır. Bir hata türünden yaptığın yanlış, sonraki günlerde yeni bir cümleyle yeniden sorulur.
- **Defterler:** Yanlış defteri, karar notları, cep kartı ve çalışma defteri (PDF olarak paylaşılır).
- **Çalışma defteri:** İlk oturumdan bugüne birikimlidir. Haftalık skorlar, alan alan gelişim, çalışılan konuların anlatımı, türüne göre hata analizi, her tuzak için yeni soruyla hata tekrar testi, kelimeler, cep kartı ve açıklamalı cevap anahtarı içerir.
- **Deneme ve ilerleme:** Tam, yarım ve mini denemeler; skor eğrisi ve hata türlerinin durumu.
- **Hatırlatıcılar:** Telefon bildirimleriyle çalışır.

## Çalıştırma

```bash
npm install
```

```bash
npx expo start
```

Telefona **Expo Go** uygulamasını kur ve terminalde çıkan QR kodu okut. Tarayıcıda denemek istersen `npx expo start --web` komutunu çalıştır.

## Komutlar

| Komut | Ne yapar |
|---|---|
| `npm test` | Jest testleri: motor (içerik, ışıklar, setler, denemeler, kelimeler, plan, eşitleme), ekran akışları (sınav ekleme, oturum, deneme), gizli anahtar taraması; Supabase RLS testleri `SUPABASE_DB_URL` varsa çalışır (CI'da test-hub kurar) |
| `npm run test:hub` | Aynı testler, sonucu test-hub için `test-results/test-hub-unit.json` dosyasına yazar |
| `npm run typecheck` | TypeScript tip kontrolü yapar |
| `npm run build:web` | `src/content` içeriğini web sürümüne (`web/optik.html`) gömer |

## Klasörler

| Yol | İçerik |
|---|---|
| `App.tsx` | Ana kabuk: üst çubuk, sekmeler, tam ekran oynatıcı, pencereler |
| `src/content/` | Soru bankası (`bank1.ts`, `bank2.ts`, defter setleri `sets1–4.ts`, denemeler için yazılanlar `sets5–8.ts`) ve 24 konu anlatımı (`lessons1–4.ts`) |
| `src/data/` | Katalog (bölümler, hata türleri, müfredat, seviye testi), sınavlar ve sınava özel kurallar (`exams.ts`), kelime bankası ve cep kartı |
| `src/lib/` | Motor (`engine.ts`), kayıt (`store.ts`, AsyncStorage), bulut (`cloud.ts`, Supabase) ve birleştirme (`sync.ts`), tarih, gezinme, bildirimler, çalışma defteri (`defter.ts`) |
| `src/ui/` | Ortak bileşenler, soru kartı, konu anlatımı görünümü, grafikler |
| `src/screens/` | Sınavlarım, Bugün, Plan, Deneme, Defter (kelimeler dahil), İlerleme, profil ve sınav ayarları |
| `src/players/` | Günlük oturum, drill, seviye testi, deneme, kelime tekrarı |
| `tests/` | Jest testleri: motor (`logic.test.ts`), ekran akışları (`ui-flows.test.tsx`), Supabase RLS (`rls/`), gizli anahtar taraması (`security/`); test kartları `tests/catalog/` |
| `supabase/migrations/` | Bulut tablosu ve erişim kuralları |
| `web/` | Tek sayfalık önceki web sürümü (Claude Artifact) |
| `docs/analysis/` | test-hub analizinin ürettiği belgeler: SRS, SDD, test raporu ve fonksiyon listesi (otomatik üretildi, kontrol edilmedi) |
| `.github/workflows/` | test-hub iş akışları: testler (`test-hub.yml`) ve elle başlatılan analiz (`test-hub-analyze.yml`) |

## Sürekli entegrasyon (test-hub)

Testler GitHub Actions'ta test-hub'ın ortak `mobile-ci` iş akışıyla çalışır:

- **Pull request:** hızlı takım.
- **`main`'e push:** uçtan uca takım; sonuçlar `tests/catalog/` kartlarıyla eşleştirilir ve kırılan kartlar için GitHub Issue açılır, düzelince kapanır.
- **Elle başlatma (Run workflow):** tam takım.

`test-hub-analyze` iş akışı yalnızca elle başlatılır; projeyi inceleyip yeni testler ve kartlarla bir pull request açar. Bunun için repoda `CLAUDE_CODE_OAUTH_TOKEN` gizli değeri tanımlı olmalı ve Actions'ın pull request açmasına izin verilmiş olmalı.

## Uygulama paketi (EAS Build)

Ayarlar `eas.json` ve `app.json` içinde. Paket adı `com.optik.sinavkocu` (Android ve iOS). Sürüm numaralarını EAS tutar (`appVersionSource: remote`) ve üretim derlemesinde kendisi artırır.

- **İlk kurulum (bir kez):** `npm i -g eas-cli`, `eas login`, `eas init` (projeyi Expo hesabına bağlar ve `app.json`'a proje kimliğini yazar).
- **Supabase değerleri:** `.env` git'e girmediği için EAS'a gitmez. Bulut eşitleme derlemede de çalışsın istiyorsan değerleri EAS ortam değişkeni olarak bir kez ekle: `eas env:create --name EXPO_PUBLIC_SUPABASE_URL --value ... --environment preview --environment production --visibility plaintext` (anon anahtar için de aynısı). Eklenmezse uygulama eşitlemesiz, yalnızca cihazda çalışır.
- **Deneme APK'sı:** `eas build -p android --profile preview` telefona doğrudan kurulan bir APK üretir.
- **Mağaza paketi:** `eas build -p android --profile production` Play Store için AAB üretir; `eas submit -p android` ile yüklenir (Play Console hesabı gerekir).
- **Derlemeden önce:** `npx expo-doctor`, `npm run typecheck` ve `npm test` temiz olmalı.

## Hesap ve eşitleme (Supabase)

Uygulama girişsiz tam çalışır. `.env` dosyası varsa profil ekranında **Google ile giriş yap** düğmesi açılır; giriş yapınca çalışma verileri hesaba eşitlenir. Kayıt listeleri (cevaplar, oturumlar, yanlışlar, kelimeler, denemeler) iki cihazdan birleştirilir; profil, plan ve konu durumları gibi tek değerli alanlarda en son değişen cihaz kazanır. Bir cihaz bir hesapla ilk kez eşitlendiğinde bu alanlar buluttan gelir.

Kurulum (bir kez):

1. supabase.com'da yeni proje aç. **SQL Editor**'da `supabase/migrations/` altındaki SQL dosyasını çalıştır.
2. `.env.example` dosyasını `.env` olarak kopyala; **Project Settings → API** sayfasındaki Project URL ve anon key değerlerini yaz. Anon key uygulamaya gömülür; veriyi tablo kuralları (RLS) korur.
3. Google Cloud Console'da **OAuth consent screen**'i ayarla, sonra **Credentials → OAuth client ID → Web application** oluştur. Authorized redirect URI: `https://PROJE-KIMLIGI.supabase.co/auth/v1/callback`.
4. Supabase'de **Authentication → Providers → Google**'ı aç, Google'dan aldığın Client ID ve Client Secret'ı yaz.
5. **Authentication → URL Configuration → Redirect URLs** listesine şunları ekle: `optik://**` (kurulu uygulama), `exp://**` (Expo Go), `http://localhost:8081` (tarayıcıda deneme).
6. `.env` değişince Expo'yu `--clear` ile yeniden başlat.

## Soru biçimi

Her soru şu alanlardan oluşur:

`{f: hata türü, s: bölüm, q: kök, o: [5 şık], a: doğru şıkkın sırası (0–4), l: beklenen etiket, h: ipucu, x: açıklama, d: [şık başına neden yanlış], t: püf}`

Okuma ve cloze sorularında ayrıca `g` (grup numarası) bulunur. Grubun ilk sorusunda parça metni `p` alanındadır.

## Durum

- **İçerik:** 1002 soru ve 24 konu anlatımı var. 169 soru konu anlatımlarının çözümlü örnekleri, 304 soru çalışma defterinin soru setlerinden (Set A–H, hata tekrar testi), 529 soru denemeler ve YÖKDİL alanları için ayrıca yazıldı (149 okuma, 80 cloze, 102 çeviri, 48 anlamı bozan cümle, 13 diyalog, 10 restatement, 45 paragraf tamamlama, 82 cümle tamamlama); bankayla çakışan 3 soru alınmadı. Bütün soruların anahtarı bağımsız, cevapları görmeden yapılan bir çözümle doğrulandı. Kelime bankasında 409 kelime ve kalıp var: 150 yerleşik, 259 çalışma defterinin kelime listesinden (bankada zaten olan 69 kelime alınmadı).
- **Hata kodları:** Her yanlış kısa bir kodla kaydedilir: `I3` ısınma 3, `S5` set 5, `D2` drill 2, `T7` seviye testi 7, `M41` deneme 41.
- **Seviye testi:** 27 soru, 17 hata türünün hepsini kapsıyor.
- **Kelime bankası:** 409 kelime ve kalıp; bunların 138'i edat kalıbı.
- **Uygulama çevrimdışı çalışır;** bulut eşitlemesi isteğe bağlıdır ve internet gelince kendiliğinden yapılır. Karar notu ve haftalık koç yorumu, oturum verisinden kurallara göre yazılır.
- **Tam deneme:** İki sınavda da 80 soruyla açılıyor. Okuma bölümü 10 parçadan seçilen 5 parçadan oluşuyor: YDS'de parça başına 4, YÖKDİL'de 3 soru. Denemelerde önce hiç çıkmamış, sonra en uzun süredir görülmeyen parçalar seçiliyor. Soru bankası iki sınavda ortak ve birinde görülen soru diğerinde de görülmüş sayılıyor. Hiçbiri görülmemişse banka YDS'de art arda dört, YÖKDİL'de her alanda art arda üç tam denemeye tekrarsız yetiyor; sonrasında sorular tekrar edebilir.
- **YÖKDİL:** Dağılım ÖSYM'nin 2026-YÖKDİL/1 İngilizce kitapçıklarına göre: 20 kelime ve dilbilgisi (kitapçıkta ayrılmıyor, biz 6 + 14 ayırıyoruz), 10 cloze, 11 cümle tamamlama, 12 çeviri, 6 paragraf tamamlama, 6 anlamı bozan cümle, 15 okuma. Diyalog ve restatement yok; seviye testi ortak olduğu için orada birer tane çıkıyor. YÖKDİL'i ekleyince alan (fen, sağlık ya da sosyal bilimler) sorulur; sonradan sınav ayarlarından değişir. Okuma, cloze, cümle tamamlama, çeviri, paragraf tamamlama ve anlamı bozan cümle soruları alanlara ayrılmıştır (`src/content/fields.ts` ve sorudaki `fld`): her alanda art arda üç tam denemenin bu bölümleri tamamen o alandan ve tekrarsız gelir; sonra genel ve diğer alanlardan sorular kullanılır. Kelime ve dilbilgisi soruları ortaktır.
- **Web sürümü:** `web/optik.html` uygulamayla aynı içerikte: 24 konu anlatımı (hızlı tatbikat tablolarıyla), 1002 soru, Defter › Cep kartı sekmesi ve birikimli çalışma defteri (kapak, gidişat, hata analizi, yeni sorularla hata tekrar testi, açıklamalı anahtar). Sınav ve YÖKDİL alanı Ayarlar'dan seçilir; YÖKDİL'de konu listesi, deneme dağılımı, zaman kontrol noktaları ve alan önceliği mobille aynıdır. Her sınavın verisi ayrı tutulur (tarayıcıda `optik-yds-v2` / `optik-yokdil-v2`, hesapta `state` / `state-yokdil`); sınav değiştirmek öbürünün verisini silmez.
