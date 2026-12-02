# KampÃ¼s Pazar â€” GÃ¼mÃ¼ÅŸhane Ãœniversitesi & MYO SÃ¼rÃ¼mÃ¼

GÃ¼mÃ¼ÅŸhane Ãœniversitesi (`@ogr.gumushane.edu.tr` ve `@gumushane.edu.tr`) fakÃ¼lteleri ve tÃ¼m Meslek YÃ¼ksekokullarÄ± (MYO) iÃ§in `.edu.tr` doÄŸrulamalÄ± ders notu paylaÅŸÄ±m platformu ve Expo React Native mobil uygulama altyapÄ±sÄ±.

## Ã‡alÄ±ÅŸtÄ±rma (Web + API)

> **Not:** Bu depoda web uygulamasÄ±nÄ±n kÃ¶kÃ¼, `package.json` dosyasÄ±nÄ±n bulunduÄŸu klasÃ¶rdÃ¼r
> (`kampus_pazar/kampus_pazar`). TÃ¼m `npm` komutlarÄ± o klasÃ¶rde Ã§alÄ±ÅŸtÄ±rÄ±lmalÄ±dÄ±r;
> `mobile/` ayrÄ± bir Expo paketidir.

```sh
npm install
node scripts/seed.ts       # GÃ¼mÃ¼ÅŸhane Ãœni. + 9 MYO + 8 FakÃ¼lte + Ã¶rnek notlar
npm run dev                # http://127.0.0.1:3100
```

> Node.js 23.6+ type stripping'i varsayÄ±lan olarak aÃ§tÄ±ÄŸÄ± iÃ§in `--experimental-strip-types`
> bayraÄŸÄ±na gerek yoktur (bayrak artÄ±k uyarÄ±sÄ±z devre dÄ±ÅŸÄ±dÄ±r).

GiriÅŸ: `/giris` â†’ `@ogr.gumushane.edu.tr` adresi (Ã¶r. `ornek@ogr.gumushane.edu.tr`) â†’ 6 haneli OTP kodu geliÅŸtirme modunda ekranda gÃ¶sterilir.

| Ã–rnek Hesap | Rol | Kredi |
|---|---|---|
| `ornek@ogr.gumushane.edu.tr` | Ã–ÄŸrenci (2025 giriÅŸli) | 12 |
| `mod@ogr.gumushane.edu.tr` | KampÃ¼s ModeratÃ¶rÃ¼ | 20 |
| `2412150032@ogr.gumushane.edu.tr` | Ã–ÄŸrenci (Elif Demir) | 8 |
| `2311080019@ogr.gumushane.edu.tr` | Ã–ÄŸrenci (Ahmet Kaya) | 6 |


## Ã–ne Ã‡Ä±kan Ã–zellikler

- **GÃ¼mÃ¼ÅŸhane Ãœniversitesi & TÃ¼m MYOâ€™lar**: 9 MYO (GÃ¼mÃ¼ÅŸhane MYO, GÃ¼mÃ¼ÅŸhane SaÄŸlÄ±k Hizmetleri MYO, Kelkit AydÄ±n DoÄŸan MYO, Kelkit Sema DoÄŸan SaÄŸlÄ±k Hizmetleri MYO, Åiran Mustafa Beyaz MYO, Åiran Dursun KeleÅŸ SaÄŸlÄ±k Hizmetleri MYO, Ä°rfan Can KÃ¶se MYO, Torul MYO, KÃ¼rtÃ¼n MYO) ve 8 FakÃ¼lte hiyerarÅŸik olarak (`campus_units` â†’ `departments` â†’ `courses`) indekslidir.
- **Ã–ÄŸrenci E-postasÄ± Entegrasyonu**: `ornek@ogr.gumushane.edu.tr` gibi adreslerden Ã¶ÄŸrenci numarasÄ± ve giriÅŸ yÄ±lÄ± otomatik algÄ±lanÄ±r; `@ogr.gumushane.edu.tr` ve `@gumushane.edu.tr` desteklenir.
- **PDF + Ã‡oklu FotoÄŸraf DesteÄŸi**: Ã–ÄŸrenciler doÄŸrudan PDF veya telefonla Ã§ekilen el yazÄ±sÄ± defter fotoÄŸraflarÄ±nÄ± (JPG/PNG) yÃ¼kleyebilir; sunucu `pdf-lib` ile otomatik A4 PDF + ilk 3 sayfa filigranlÄ± Ã¶nizleme Ã¼retir.
- **Atomik Kredi Ekonomisi & Moderasyon**: `node:sqlite` + WAL + FTS5 + `begin immediate` transaction ile Ã§ift harcama engellenir. KayÄ±t +5, onaylÄ± yÃ¼kleme +2, her indirmede fiyat kadar yÃ¼kleyiciye kazanÃ§.
- **KiÅŸisel Panel & Bildirimler (`/profil`)**: YÃ¼klenen notlar, indirilenler, kaydedilenler, kredi hareket defteri, bildirimler ve MYO/bÃ¶lÃ¼m seÃ§imi.
- **Telif & Kalite Raporlama (`/moderasyon`)**: AÃ§Ä±k ÅŸikayetlerin incelenmesi, telifli iÃ§eriklerin yayÄ±ndan kaldÄ±rÄ±lmasÄ±.
- **Mobil Uygulama AltyapÄ±sÄ± (`mobile/`)**: Bearer Token (`Authorization: Bearer <token>`) destekli API, CORS middleware, PWA manifesti (`app/manifest.ts`) ve `mobile/` altÄ±nda eksiksiz Expo React Native (TypeScript + Expo Router) iOS/Android istemcisi.

## Mobil UygulamayÄ± BaÅŸlatma

AyrÄ±ntÄ±lar iÃ§in [`mobile/README.md`](mobile/README.md) dosyasÄ±na bakÄ±n:

```sh
cd mobile
cp .env.example .env
npm install
npx expo start
```

## API UÃ§larÄ±

| UÃ§ | Ä°ÅŸlev |
|---|---|
| `GET /api/health` | Servis ve GÃ¼mÃ¼ÅŸhane katalog durumu |
| `GET/POST /api/auth` | OTP isteme, doÄŸrulama (cookie + Bearer token), Ã§Ä±kÄ±ÅŸ |
| `GET /api/catalog` | Birim (MYO/FakÃ¼lte), bÃ¶lÃ¼m, ders, hoca kataloÄŸu |
| `GET /api/notes/search` | FTS5 tam metin arama + MYO/bÃ¶lÃ¼m/tÃ¼r filtresi + keyset sayfalama |
| `POST /api/notes/upload` | PDF veya Ã§oklu JPG/PNG yÃ¼kleme + filigranlÄ± Ã¶nizleme Ã¼retimi |
| `GET/DELETE /api/notes/[id]` | Not detayÄ±, yorumlar ve onaylanmamÄ±ÅŸ kendi notunu silme |
| `POST /api/notes/[id]/indir` | Atomik kredi transferi + 120 sn imzalÄ± indirme URL'si |
| `POST /api/notes/[id]/puanla` | 1â€“5 yÄ±ldÄ±z ve yorum (yalnÄ±zca indirenler) |
| `POST /api/notes/[id]/bookmark` | Favorilere ekle / Ã§Ä±kar |
| `POST /api/notes/[id]/report` | Telif / kalite bildirimi |
| `GET/PATCH /api/profile` | Profil, cÃ¼zdan geÃ§miÅŸi, bildirimler ve birim/bÃ¶lÃ¼m gÃ¼ncelleme |
| `GET/POST /api/moderation` | Bekleyen notlar, ÅŸikayetler, onay/ret/kaldÄ±rma |
| `GET /api/files` | HMAC imzalÄ± gÃ¼venli dosya servisi |

