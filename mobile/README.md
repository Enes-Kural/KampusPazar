# GÜ Kampüs Pazar — Android Studio

Gümüşhane Üniversitesi (`@ogr.gumushane.edu.tr`) ve tüm MYO/Fakülteler için geliştirilen React Native uygulaması. Android tarafı depoda bulunan yerel Gradle projesidir; Android Studio'dan doğrudan açılır.

## Özellikler

- **Bearer Token Kimlik Doğrulama**: Güvenli cihaz deposunda HMAC imzalı oturum saklama, `.edu.tr` ve `ornek@ogr.gumushane.edu.tr` öğrenci numarası algılama.
- **MYO & Fakülte Bazlı Keşfet**: Tüm Gümüşhane MYO’ları (Gümüşhane MYO, Kelkit, Şiran, Torul, Köse, Kürtün) ve fakültelere göre anlık filtreleme + FTS5 arama.
- **Kameradan / Galeriden veya PDF Yükleme**: Çoklu fotoğraf/kamera ve PDF seçimiyle doğrudan sunucuya yükleme (sunucu fotoğrafları otomatik PDF + filigranlı önizlemeye çevirir).
- **Kredi Cüzdanı & İndirme**: İmzalı bağlantılarla tek dokunuşta PDF indirme, puan/yorum bırakma, kaydetme ve telif bildirimi.

## Android Studio'da açma ve çalıştırma

Android uygulaması Expo Go ile değil, depodaki yerel Android/Gradle projesiyle çalışır. Android Studio bu taraf için ana IDE'dir; uygulamanın ekranları React Native/TypeScript'te kalır.

1. Android Studio'da Android SDK Platform, Build-Tools ve Emulator bileşenlerini kurun. Bir AVD oluşturun veya USB hata ayıklaması açık Android cihaz bağlayın.
2. `mobile/` klasöründe JavaScript bağımlılıklarını kurun:
   ```sh
   npm ci
   ```
3. Android Studio'da **Open** seçip `mobile/android/` klasörünü açın. Gradle sync tamamlanınca `app` yapılandırmasının oluştuğunu doğrulayın. Uygulama kimliği `tr.edu.gumushane.kampuspazar` şeklindedir.
4. Yerel API gerekiyorsa depo kökünde `npm run dev` çalıştırın. Android emülatörü API'ye `http://10.0.2.2:3100` üzerinden bağlanır. Fiziksel cihazda `EXPO_PUBLIC_API_URL` değerini bilgisayarın yerel ağ adresine (ör. `http://192.168.1.42:3100`) ayarlayın.
5. JavaScript ekranlarında geliştirme yaparken Metro'yu `mobile/` klasöründe `npm start` ile başlatın. Android Studio'da sanal cihazı/cihazı seçip **Run**'a basın; Android uygulaması Gradle tarafından derlenip cihaza yüklenir.

İlk Gradle sync/build için internet bağlantısı ve yerel Android SDK gerekir. Windows'ta uzun proje yollarından kaynaklanan CMake/Ninja sorunlarını önlemek için depoyu kısa bir dizine (ör. `C:\kp`) klonlayın.

### Expo bağımlılığı hakkında

Android Studio'daki açma, Gradle derleme ve çalıştırma akışı Expo Go/Expo CLI kullanmaz. Mevcut ekranlar ve bazı cihaz özellikleri `expo-router`, `expo-secure-store`, `expo-image-picker` ve `expo-document-picker` paketlerine dayandığı için bu modüller uygulamanın runtime bağımlılığı olarak kalır. Bunları tamamen kaldırmak, mevcut mobil uygulamayı başka bir navigasyon ve yerel modül setine taşımayı gerektiren ayrı bir yeniden yazımdır.

