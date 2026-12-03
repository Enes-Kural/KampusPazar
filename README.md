# Kampüs Pazar

Gümüşhane Üniversitesi öğrencileri için ders notu paylaşım ve kredi platformu.

## Çalıştırma

```powershell
npm install
npm run seed
npm run dev
```

Web uygulamasının kaynak kodu ve yapılandırması `main/` klasöründedir. Depo kökündeki npm workspace komutları web uygulamasını çalıştırır. İlk yerel geliştirme kurulumunda `npm run seed`, örnek içerikleri ve `mod@ogr.gumushane.edu.tr` moderatör test hesabını hazırlar. Bu komut yalnızca yerel geliştirme verileri içindir; üretim veritabanında çalıştırmayın.

Web uygulaması `http://localhost:3100` adresinde açılır.

## Kampüs menüleri

`/kampus` sayfasındaki etkinlikler, kulüpler, yemekhane, kayıp eşya, çalışma grupları ve duyurular içerik listeleme/gönderme akışlarına sahiptir; eğitim mevcut ders notu arşivine bağlanır. Kariyer ve Pazar Yeri şimdilik önizleme olarak kalır. Öğrenci gönderileri moderatör onayıyla yayınlanır; yemekhane ve resmî duyuruları yalnızca moderatörler yayınlayabilir.

## Öğrenci e-postası doğrulaması

Doğrulama kodları her ortamda Resend üzerinden öğrencinin girdiği üniversite e-posta adresine gönderilir; kod API yanıtında veya giriş ekranında gösterilmez. Resend'de gönderici alan adını doğrulayıp `.env.local` veya barındırma ortamında şu değişkenleri tanımlayın:

```text
RESEND_API_KEY=re_...
RESEND_FROM_EMAIL=Kampüs Pazar <dogrulama@alan-adiniz>
```

Bu değişkenler yoksa kod isteği açık bir yapılandırma hatası verir ve doğrulama kodu silinir; geliştirme ortamında da kod gösterilmez. Alıcıya e-posta ulaşmıyorsa Resend gönderim kayıtlarını ve gönderici alan adı doğrulamasını kontrol edin.

## Supabase veritabanı ve dosya depolama

Uygulama verileri Supabase PostgreSQL'de, not PDF'leri ise private Supabase Storage bucket'ında tutulur. Supabase projesinde SQL Editor'ü açıp `main/supabase/migrations/202612030001_initial_schema.sql` dosyasını bir kez çalıştırın. Storage bölümünde `note-files` adında **private** bir bucket oluşturun.

`main/.env.example` dosyasını `main/.env.local` olarak kopyalayıp Supabase Project URL, anon key, service role key ve PostgreSQL connection string değerlerini ekleyin. `SUPABASE_DATABASE_URL` için Supabase Dashboard > Connect bölümündeki session pooler bağlantı dizesini kullanın; veritabanı parolasını gizli tutun. `SUPABASE_SERVICE_ROLE_KEY` yalnızca sunucu tarafında kullanılmalı; paylaşmayın, `NEXT_PUBLIC_` öneki vermeyin veya Git'e eklemeyin. `SUPABASE_STORAGE_BUCKET` oluşturduğunuz private bucket adıyla aynı olmalıdır. `KP_SECRET` için rastgele ve güçlü bir değer kullanın; üretimde bu değişken zorunludur.

Yerel geliştirmede Supabase veritabanı yapılandırılmamışsa SQLite ve `.data/files` yerel dosya alanı kullanılır. Üretimde hem `SUPABASE_DATABASE_URL` hem de Supabase Storage ayarları zorunludur. Giriş ve e-posta OTP akışı Supabase Auth'a taşınmamıştır; mevcut Resend tabanlı doğrulama korunur.

SQLite'daki mevcut kullanıcı/not kayıtları ve yerel dosyalar Supabase'e otomatik kopyalanmaz; Supabase'e ilk geçişte bu veriler için ayrıca taşıma gerekir. Yeni Supabase projesinde moderatör hesabı oluşturup e-posta doğrulamasından sonra SQL Editor'de yalnızca yetkili hesabı yükseltin:

```sql
update public.users
set is_mod = 1
where email = 'mod@ogr.gumushane.edu.tr';
```

```powershell
cd mobile
npm install
npm run web
```

Mobil web sürümü `http://localhost:8081` adresinde açılır. Android ve iOS için Expo CLI kullanılabilir.

## Android APK ve iOS IPA

Mobil uygulama EAS Build ile paketlenir. `mobile/eas.json` içindeki `preview` profili Android için kurulabilir APK, iOS için dahili dağıtım IPA'sı; `production` profili Android App Bundle ve App Store dağıtımına uygun iOS paketi üretir.

Önce `mobile/` klasöründe EAS hesabınıza giriş yapıp projeyi bağlayın:

```powershell
cd mobile
npx eas-cli login
npx eas-cli build:configure
```

Ardından mağaza dışı test paketlerini alın:

```powershell
npm run build:android:apk
npm run build:ios:ipa
```

iOS dahili IPA kurulumu Apple Developer hesabı ve kayıtlı cihaz provisioning'i gerektirir. Mağazaya göndermek için `npm run build:production` ve ardından `npm run submit:production` kullanın; Apple App Store Connect ve Google Play kimlik bilgileri gerekir.

Gerçek cihaz paketleri oluşturulmadan önce EAS ortamında `EXPO_PUBLIC_API_URL` değişkenini HTTPS kullanan, herkese açık API adresinize ayarlayın. Fiziksel cihazlarda yerel geliştirme adresleri (localhost/10.0.2.2) erişilemez.

Android emülatöründe yerel API'yi test etmek için ana projede `npm run dev` sunucusunu çalışır tutun. Preview/geliştirme APK'larında HTTP erişimi Android emülatörünün `10.0.2.2:3100` adresine izin verir; production profilinde açık metin HTTP kapalıdır ve HTTPS API adresi zorunludur.

## KVKK yapılandırması

`/kvkk` sayfasındaki veri sorumlusu alanlarını yayına çıkmadan önce sunucu ortamında şu değişkenlerle tanımlayın:

```text
KVKK_DATA_CONTROLLER=Veri sorumlusunun tam adı veya unvanı
KVKK_DATA_CONTROLLER_ADDRESS=Tebligata uygun adres
KVKK_CONTACT_EMAIL=Kişisel veri başvuru e-posta adresi
```

Sayfa, uygulamadaki veri akışına göre hazırlanmış bir aydınlatma taslağıdır. Gerçek barındırma/aktarımı, saklama sürelerini, hukuki sebepleri ve başvuru usulünü doğrulayın; yayımdan önce KVKK uzmanına inceletin. Kayıt sırasında gösterilen checkbox aydınlatma bildiriminin alındığını kaydeder; açık rıza yerine geçmez.

## Kontroller

```powershell
npm run typecheck
npm run build

cd mobile
npm run typecheck
npx expo-doctor
```
