// Build .docx files for the Kampüs Pazar series (pure Node, no deps)
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const SERI = process.argv[2] || 'C:/Users/PC/.abacusai-bot/session-home/kampus_pazar/seri';
const OUT = process.argv[3] || 'C:/Users/PC/.abacusai-bot/session-home/kampus_pazar/kampus_pazar_docx';
const TMP = path.join(os.tmpdir(), 'kp_make_node');

function esc(t) { return t.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

function docXml(body) {
  const out = [];
  out.push('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>');
  out.push('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">');
  out.push('<w:body>');
  for (const rawLine of body.split(/\r?\n/)) {
    let line = rawLine;
    let size = 11, bold = false, color = '2631720', before = 40, after = 120, align = 'left';
    let text = line;
    if (line.startsWith('H1|')) { text = line.slice(3); size = 22; bold = true; color = '990012'; before = 0; after = 240; align = 'center'; }
    else if (line.startsWith('H2|')) { text = line.slice(3); size = 13; bold = true; color = '7B2D8E'; before = 320; after = 160; align = 'center'; }
    else if (line.startsWith('H3|')) { text = line.slice(3); size = 13; bold = true; color = 'B8860B'; before = 400; after = 120; }
    else if (line.startsWith('LEAD|')) { text = line.slice(5); size = 11; bold = false; color = '596275'; before = 0; after = 240; }
    else if (line.startsWith('Q|')) { text = line.slice(2); size = 12; bold = true; color = '2631720'; before = 400; after = 80; }
    else if (line.startsWith('A|')) { text = line.slice(2); size = 12; bold = true; color = 'B8860B'; before = 400; after = 80; }
    else if (line.trim() === '') { text = ''; size = 6; before = 0; after = 0; }
    if (text === '') {
      out.push('<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>');
    } else {
      const boldXml = bold ? '<w:b/>' : '';
      out.push(
        `<w:p><w:pPr><w:spacing w:before="${before}" w:after="${after}"/><w:jc w:val="${align}"/></w:pPr>` +
        `<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>` +
        `${boldXml}<w:color w:val="${color}"/>` +
        `<w:sz w:val="${size * 2}"/><w:szCs w:val="${size * 2}"/></w:rPr>` +
        `<w:t xml:space="preserve">${esc(text)}</w:t></w:r></w:p>`);
    }
  }
  out.push('<w:sectPr><w:pgMar w:top="720" w:bottom="720" w:left="850" w:right="850" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>');
  out.push('</w:body></w:document>');
  return out.join('\n');
}

const _FILES = [
  ['_rels/.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">' +
    '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>' +
    '</Relationships>'],
  ['[Content_Types].xml',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">' +
    '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>' +
    '<Default Extension="xml" ContentType="application/xml"/>' +
    '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>' +
    '</Types>'],
  ['word/_rels/document.xml.rels',
    '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>'],
];

function buildZip(outPath, files) {
  // write each file to a temp dir (UTF-8), then zip with our own classic zip writer
  const dir = path.join(TMP, 'zipdir');
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  for (const [rel, content] of files) {
    const fp = path.join(dir, rel.replace(/\//g, path.sep));
    fs.mkdirSync(path.dirname(fp), { recursive: true });
    fs.writeFileSync(fp, content, 'utf8');
  }
  const zpath = path.join(TMP, 'tmp.zip');
  fs.rmSync(zpath, { force: true });
  execFileSync(process.execPath, [path.join(__dirname, 'zipwriter.js'), zpath, dir], { stdio: 'inherit' });
  fs.copyFileSync(zpath, outPath);
}

function verifyZip(p) {
  try {
    const listing = execFileSync('tar', ['-tf', p], { encoding: 'utf8' });
    return listing.includes('word/document.xml') && listing.includes('[Content_Types].xml') && listing.includes('_rels/.rels');
  } catch (e) { return false; }
}

fs.rmSync(TMP, { recursive: true, force: true });
fs.mkdirSync(TMP, { recursive: true });
fs.mkdirSync(OUT, { recursive: true });

const names = fs.readdirSync(SERI).filter(n => n.endsWith('.txt')).sort();
console.log('found ' + names.length + ' txt files');
let ok = 0;
for (const n of names) {
  const raw = fs.readFileSync(path.join(SERI, n), 'utf8');
  const marker = '---META---';
  const i = raw.indexOf(marker);
  if (i < 0) { console.log('SKIP (no marker): ' + n); continue; }
  const body = raw.slice(i + marker.length).replace(/^\r?\n+/, '').replace(/\r?\n+$/, '');
  const files = _FILES.concat([['word/document.xml', docXml(body)]]);
  const outPath = path.join(OUT, n.slice(0, -4) + '.docx');
  buildZip(outPath, files);
  if (!verifyZip(outPath)) { console.log('VERIFY FAIL: ' + n); process.exit(1); }
  ok++;
  console.log('OK ' + n);
}
console.log(`DONE ${ok} files in ${OUT}`);
