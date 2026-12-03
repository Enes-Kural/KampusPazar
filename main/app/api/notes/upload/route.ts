import { NextRequest, NextResponse } from 'next/server';
import { PDFDocument } from 'pdf-lib';
import { createNote } from '@/lib/repo';
import { q } from '@/lib/db';
import { requireUser } from '@/lib/session';
import { put, remove } from '@/lib/storage';
import { buildPreview, imagesToPdf } from '@/lib/watermark';

export const runtime = 'nodejs';
export const maxDuration = 60;

const MAX_MB = 25;
const ALLOWED_IMAGES = new Set(['image/jpeg', 'image/jpg', 'image/png']);

export async function POST(req: NextRequest) {
  const me = await requireUser().catch(() => null);
  if (!me) return NextResponse.json({ error: 'Giriş yapmalısın.' }, { status: 401 });
  if (!me.is_verified) return NextResponse.json({ error: 'Önce e-postanı doğrula.' }, { status: 403 });

  let fd: FormData;
  try {
    fd = await req.formData();
  } catch {
    return NextResponse.json({ error: 'Form verisi okunamadı.' }, { status: 400 });
  }
  if (fd.get('copyright_ack') !== 'true') {
    return NextResponse.json({ error: 'Telif ve özgünlük beyanını onaylamalısın.' }, { status: 400 });
  }

  const courseId = +(fd.get('course_id') ?? 0);
  const deptId = +(fd.get('dept_id') ?? 0);
  const unitId = fd.get('unit_id') ? +fd.get('unit_id')! : null;
  const title = String(fd.get('title') ?? '').trim().slice(0, 120);
  const description = String(fd.get('description') ?? '').trim().slice(0, 500) || null;
  const noteType = String(fd.get('note_type') ?? 'el_yazisi').trim() || 'el_yazisi';

  if (!courseId || !deptId || !title) {
    return NextResponse.json({ error: 'Başlık, bölüm ve ders zorunlu.' }, { status: 400 });
  }

  // Tek PDF ('file') veya çoklu el yazısı fotoğraf ('files' veya image 'file') kabul edilir.
  const allFiles = [
    ...(fd.getAll('files') as File[]),
    ...(fd.get('file') ? [fd.get('file') as File] : []),
  ].filter((f): f is File => f instanceof File && f.size > 0);

  if (allFiles.length === 0) {
    return NextResponse.json({ error: 'PDF veya defter fotoğrafı (JPG/PNG) yükle.' }, { status: 400 });
  }

  const totalBytes = allFiles.reduce((acc, f) => acc + f.size, 0);
  if (totalBytes > MAX_MB * 1024 * 1024) {
    return NextResponse.json({ error: `Toplam dosya boyutu en fazla ${MAX_MB} MB olabilir.` }, { status: 400 });
  }

  let pdfBytes: Uint8Array;
  let pageCount: number;

  const isSinglePdf = allFiles.length === 1 && (allFiles[0].type === 'application/pdf' || allFiles[0].name.toLowerCase().endsWith('.pdf'));

  if (isSinglePdf) {
    pdfBytes = new Uint8Array(await allFiles[0].arrayBuffer());
    try {
      pageCount = (await PDFDocument.load(pdfBytes, { ignoreEncryption: true })).getPageCount();
    } catch {
      return NextResponse.json({ error: 'PDF dosyası okunamadı veya bozuk.' }, { status: 400 });
    }
  } else {
    const imgs: { bytes: Uint8Array; mime: string }[] = [];
    for (const f of allFiles) {
      const mime = f.type === 'image/png' || f.name.toLowerCase().endsWith('.png') ? 'image/png' : ALLOWED_IMAGES.has(f.type) || /\.(jpe?g)$/i.test(f.name) ? 'image/jpeg' : '';
      if (!mime) {
        return NextResponse.json({ error: 'Yalnızca PDF veya JPG/PNG fotoğrafları yükleyebilirsin.' }, { status: 400 });
      }
      imgs.push({ bytes: new Uint8Array(await f.arrayBuffer()), mime });
    }
    try {
      pdfBytes = await imagesToPdf(imgs);
      pageCount = imgs.length;
    } catch {
      return NextResponse.json({ error: 'Fotoğraflar PDF’e dönüştürülemedi.' }, { status: 400 });
    }
  }

  const preview = await buildPreview(pdfBytes, `${me.student_no ?? me.email.split('@')[0]} • GU ONIZLEME`);

  const id = await createNote({
    ownerId: me.id,
    univId: me.univ_id,
    unitId,
    deptId,
    courseId,
    instructorId: fd.get('instructor_id') ? +fd.get('instructor_id')! : null,
    title,
    description,
    noteType,
    term: (fd.get('term') as string)?.trim() || null,
    price: Math.min(10, Math.max(0, +(fd.get('price_credits') ?? 1))),
    filePath: 'pending',
    previewPath: null,
    pageCount,
    isHandwritten: fd.get('is_handwritten') !== 'false',
  });

  const filePath = `notes/${id}/original.pdf`;
  const previewPath = `previews/${id}.pdf`;
  try {
    await put(filePath, pdfBytes);
    await put(previewPath, preview);
    await q('update notes set file_path=?, preview_path=? where id=?').run(filePath, previewPath, id);
  } catch (error) {
    console.error('Note file storage write failed.', error);
    const cleanupResults = await Promise.allSettled([remove(filePath), remove(previewPath)]);
    cleanupResults.forEach((result) => {
      if (result.status === 'rejected') console.error('Note file cleanup failed.', result.reason);
    });
    try {
      await q("delete from notes where id=? and status='pending'").run(id);
    } catch (cleanupError) {
      console.error('Pending note cleanup failed.', cleanupError);
    }
    return NextResponse.json(
      { error: 'Not dosyaları depolama alanına kaydedilemedi. Yapılandırmayı kontrol edip tekrar dene.' },
      { status: 503 },
    );
  }

  return NextResponse.json({ id, status: 'pending', pageCount });
}
