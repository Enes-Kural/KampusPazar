import { closeDb, q, ftsSync } from '../lib/db.ts';
import { ensureGumushaneCatalog } from '../lib/gumushane.ts';
import { PDFDocument, StandardFonts } from 'pdf-lib';
import { put } from '../lib/storage.ts';
import { buildPreview, ascii } from '../lib/watermark.ts';

const SAMPLE_TITLES = [
  { title: 'Vize 1 KapsamlÄ± El YazÄ±sÄ± Ã–zeti', type: 'el_yazisi', price: 2 },
  { title: 'Final Ã–ncesi Ã‡Ä±kmÄ±ÅŸ Soru Ã‡Ã¶zÃ¼mleri', type: 'cikmis_analiz', price: 3 },
  { title: 'Hafta 1-7 Ders NotlarÄ± (Temiz Tarama)', type: 'el_yazisi', price: 2 },
  { title: 'FormÃ¼l ve Kavram Ã–zeti Tek Sayfa', type: 'ozet', price: 1 },
  { title: 'Uygulama / Laboratuvar Ã‡Ã¶zÃ¼mlÃ¼ Ã–rnekler', type: 'lab_proje', price: 0 },
];

async function samplePdf(courseCode: string, courseName: string, title: string) {
  const d = await PDFDocument.create();
  const bold = await d.embedFont(StandardFonts.HelveticaBold);
  const f = await d.embedFont(StandardFonts.Helvetica);

  for (let i = 1; i <= 5; i++) {
    const p = d.addPage([595, 842]);
    p.drawText(ascii(`Gumushane Universitesi Kampus Pazar`), { x: 48, y: 790, size: 10, font: bold });
    p.drawText(ascii(`${courseCode} - ${courseName}`), { x: 48, y: 764, size: 15, font: bold });
    p.drawText(ascii(`${title} (Sayfa ${i} / 5)`), { x: 48, y: 740, size: 12, font: f });
    p.drawText(
      ascii('Bu belge ogrenci ders notu paylasimi amaciyla olusturulmus ornek iceriktir.'),
      { x: 48, y: 700, size: 10, font: f },
    );
    p.drawText(
      ascii('Konu basliklari: Temel kavramlar, sinavda cikabilecek ornek problemler ve cozum adimlari.'),
      { x: 48, y: 678, size: 10, font: f },
    );
  }
  return d.save();
}

async function main() {
  if (process.env.SUPABASE_DATABASE_URL) {
    throw new Error('npm run seed is only for the local SQLite development database.');
  }
  const univId = await ensureGumushaneCatalog(true);

  const existingGumuNotes = (
    await q('select count(*) c from notes where univ_id=?').get(univId) as { c: number }
  ).c;

  const bprDept = await q(
    "select id, unit_id from departments where univ_id=? and name='Bilgisayar ProgramcÄ±lÄ±ÄŸÄ±' limit 1",
  ).get(univId) as { id: number; unit_id: number } | undefined;

  const demoUsers = [
    ['ornek@ogr.gumushane.edu.tr', '0000000000', 'GÃœ Ã–ÄŸrenci (0000000000)', 0, 12],
    ['mod@ogr.gumushane.edu.tr', '2212120001', 'KampÃ¼s ModeratÃ¶rÃ¼', 1, 20],
    ['2412150032@ogr.gumushane.edu.tr', '2412150032', 'Elif Demir', 0, 8],
    ['2311080019@ogr.gumushane.edu.tr', '2311080019', 'Ahmet Kaya', 0, 6],
  ] as const;

  for (const [email, studentNo, fullName, isMod, credits] of demoUsers) {
    await q(`
      insert into users(email, student_no, full_name, univ_id, unit_id, dept_id, is_verified, is_mod, credits)
      values(?, ?, ?, ?, ?, ?, 1, ?, ?)
      on conflict(email) do update set
        student_no = coalesce(users.student_no, excluded.student_no),
        univ_id = excluded.univ_id,
        is_verified = 1,
        is_mod = max(users.is_mod, excluded.is_mod)
    `).run(email, studentNo, fullName, univId, bprDept?.unit_id ?? null, bprDept?.id ?? null, isMod, credits);
  }

  if (existingGumuNotes > 0) {
    console.log(`GÃ¼mÃ¼ÅŸhane Ãœniversitesi kataloÄŸu gÃ¼ncellendi (${existingGumuNotes} not zaten mevcut).`);
    return;
  }

  const uids = (await q('select id from users where univ_id=? order by id').all(univId) as { id: number }[]).map(
    (u) => u.id,
  );
  const instrs = await q('select id from instructors where univ_id=? order by id').all(univId) as { id: number }[];

  // Her MYO ve FakÃ¼lteden temsili dersler seÃ§erek gerÃ§ekÃ§i baÅŸlangÄ±Ã§ notlarÄ± oluÅŸtur
  const targetCourses = await q(`
    select c.id, c.code, c.name, c.dept_id, d.unit_id, cu.unit_type
      from courses c
      join departments d on d.id = c.dept_id
      join campus_units cu on cu.id = d.unit_id
     where d.univ_id = ?
     group by cu.id, d.id
     order by case cu.unit_type when 'myo' then 1 else 2 end, c.id
     limit 28
  `).all(univId) as any[];

  let count = 0;
  for (const course of targetCourses) {
    const template = SAMPLE_TITLES[count % SAMPLE_TITLES.length];
    const owner = uids[count % uids.length];
    const instr = instrs[count % instrs.length];
    const status = count % 9 === 8 ? 'pending' : 'approved';
    const term = count % 2 === 0 ? '2025-GÃ¼z' : '2024-Bahar';

    const r = await q(`
      insert into notes
        (owner_id, univ_id, unit_id, dept_id, course_id, instructor_id, title, description, note_type,
         term, page_count, price_credits, file_path, preview_path, status, is_handwritten, copyright_ack,
         download_count, rating_sum, rating_count, created_at)
      values (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 5, ?, 'pending', null, ?, 1, 1, ?, ?, ?, datetime('now', ?))
      returning id
    `).run(
      owner,
      univId,
      course.unit_id,
      course.dept_id,
      course.id,
      instr?.id ?? null,
      template.title,
      `${course.code} ${course.name} dersi iÃ§in Ã¶ÄŸrenci tarafÄ±ndan derlenmiÅŸ okunaklÄ± notlar.`,
      template.type,
      term,
      template.price,
      status,
      (count * 4 + 3) % 24,
      ((count % 3) + 3) * ((count % 4) + 1),
      (count % 4) + 1,
      `-${count * 2} hours`,
    );

    const id = Number(r.lastInsertRowid);
    const bytes = new Uint8Array(await samplePdf(course.code, course.name, template.title));
    const fp = await put(`notes/${id}/original.pdf`, bytes);
    const pp = await put(`previews/${id}.pdf`, await buildPreview(bytes, 'GUMUSHANE â€¢ ONIZLEME'));
    await q('update notes set file_path=?, preview_path=? where id=?').run(fp, pp, id);
    if (status === 'approved') await ftsSync(id);
    count++;
  }

  console.log(`HazÄ±r: GÃ¼mÃ¼ÅŸhane Ãœniversitesi iÃ§in ${count} not, ${uids.length} kullanÄ±cÄ± oluÅŸturuldu.`);
  console.log('Ã–ÄŸrenci: ornek@ogr.gumushane.edu.tr');
  console.log('ModeratÃ¶r: mod@ogr.gumushane.edu.tr');
}

main().then(() => closeDb());

