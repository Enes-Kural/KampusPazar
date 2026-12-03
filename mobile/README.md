# GÜ Kampüs Pazar — Mobil Uygulama Altyapısı (Expo / React Native)

Gümüşhane Üniversitesi (`@ogr.gumushane.edu.tr`) ve tüm MYO/Fakülteler için geliştirilen native iOS & Android istemcisi.

## Özellikler

- **Bearer Token Kimlik Doğrulama**: `expo-secure-store` içinde HMAC imzalı oturum saklama, `.edu.tr` ve `ornek@ogr.gumushane.edu.tr` öğrenci numarası algılama.
- **MYO & Fakülte Bazlı Keşfet**: Tüm Gümüşhane MYO’ları (Gümüşhane MYO, Kelkit, Şiran, Torul, Köse, Kürtün) ve fakültelere göre anlık filtreleme + FTS5 arama.
- **Kameradan / Galeriden veya PDF Yükleme**: `expo-image-picker` (çoklu fotoğraf/kamera) ve `expo-document-picker` (PDF) ile doğrudan sunucuya yükleme (sunucu fotoğrafları otomatik PDF + filigranlı önizlemeye çevirir).
- **Kredi Cüzdanı & İndirme**: İmzalı bağlantılarla tek dokunuşta PDF indirme, puan/yorum bırakma, kaydetme ve telif bildirimi.

## Kurulum

1. Önce ana klasörde Next.js sunucusunu başlatın:
   ```sh
   npm run dev
   ```
2. `mobile/` klasörüne geçip bağımlılıkları kurun ve `.env` dosyasını oluşturun:
   ```sh
   cd mobile
   cp .env.example .env
   npm install
   npx expo start
   ```
3. Fiziksel cihazda Expo Go ile test ederken `.env` içindeki `EXPO_PUBLIC_API_URL` değerini bilgisayarınızın yerel ağ IP adresine (ör. `http://192.168.1.42:3100`) güncelleyin.

Android emülatörü yerel bilgisayardaki Next.js API'sine `http://10.0.2.2:3100` üzerinden bağlanır. `preview` EAS profili bu adres için açık metin HTTP'yi etkinleştirir; `production` profili güvenlik için HTTP'yi kapatır. Production build için EAS ortamında `EXPO_PUBLIC_API_URL` değerini HTTPS API adresine ayarlayın.

