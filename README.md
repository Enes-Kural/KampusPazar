# Kampüs Pazar

Gümüşhane Üniversitesi öğrencileri için ders notu paylaşım ve kredi platformu.

## Çalıştırma

```powershell
npm install
npm run dev
```

Web uygulaması `http://localhost:3100` adresinde açılır.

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
