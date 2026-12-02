import { PDFDocument, StandardFonts, degrees, rgb } from 'pdf-lib';

export const PREVIEW_PAGES = 3; // önizlemede ilk 3 sayfa

/** WinAnsi karakter uyumu: Türkçe karakterleri ASCII'ye dönüştürür. */
export const ascii = (s: string) =>
  s
    .replace(/[çÇğĞıİöÖşŞüÜ]/g, (c) => 'cCgGiIoOsSuU'['çÇğĞıİöÖşŞüÜ'.indexOf(c)])
    .replace(/[^\x20-\x7E]/g, '')
    .trim();

/** Önizleme PDF'i: ilk N sayfa + çapraz filigran + kopya caydırma. */
export async function buildPreview(src: Uint8Array, rawStamp: string): Promise<Uint8Array> {
  const stamp = ascii(rawStamp) || 'ONIZLEME';
  const srcDoc = await PDFDocument.load(src, { ignoreEncryption: true });
  const out = await PDFDocument.create();
  const idx = srcDoc.getPageIndices().slice(0, PREVIEW_PAGES);
  const pages = await out.copyPages(srcDoc, idx);
  const font = await out.embedFont(StandardFonts.HelveticaBold);

  for (const p of pages) {
    out.addPage(p);
    const { width, height } = p.getSize();
    const size = Math.max(16, Math.min(width, height) / 18);
    const stepX = Math.max(120, font.widthOfTextAtSize(stamp, size) + size * 3);
    const stepY = Math.max(90, size * 5);

    for (let y = -height; y < height * 2; y += stepY) {
      for (let x = -width; x < width * 2; x += stepX) {
        p.drawText(stamp, {
          x,
          y,
          size,
          font,
          color: rgb(0.42, 0.42, 0.45),
          opacity: 0.17,
          rotate: degrees(35),
        });
      }
    }
  }

  out.setTitle('Kampus Pazar - Onizleme');
  out.setProducer('Gumushane Kampus Pazar');
  return out.save({ useObjectStreams: true });
}

/** Telefondan/webden yüklenen el yazısı JPG/PNG fotoğraflarını tek bir A4 PDF belgesinde birleştirir. */
export async function imagesToPdf(
  images: { bytes: Uint8Array; mime: string }[],
): Promise<Uint8Array> {
  const doc = await PDFDocument.create();
  const A4_W = 595.28;
  const A4_H = 841.89;
  const MARGIN = 20;

  for (const img of images) {
    const embedded =
      img.mime === 'image/png'
        ? await doc.embedPng(img.bytes)
        : await doc.embedJpg(img.bytes);

    const landscape = embedded.width > embedded.height;
    const pageW = landscape ? A4_H : A4_W;
    const pageH = landscape ? A4_W : A4_H;
    const page = doc.addPage([pageW, pageH]);

    const maxW = pageW - MARGIN * 2;
    const maxH = pageH - MARGIN * 2;
    const scale = Math.min(maxW / embedded.width, maxH / embedded.height);
    const drawW = embedded.width * scale;
    const drawH = embedded.height * scale;

    page.drawImage(embedded, {
      x: (pageW - drawW) / 2,
      y: (pageH - drawH) / 2,
      width: drawW,
      height: drawH,
    });
  }

  doc.setTitle('Kampus Pazar - Ogrenci Notu');
  return doc.save({ useObjectStreams: true });
}
