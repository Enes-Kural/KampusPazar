// Extract text from all docx in a dir into individual .txt files
const fs = require('fs');
const path = require('path');
const os = require('os');
const { execFileSync } = require('child_process');

const DIR = process.argv[2];
const OUT = path.join(os.tmpdir(), 'kp_extract');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

const files = fs.readdirSync(DIR).filter(f => f.toLowerCase().endsWith('.docx')).sort();
console.log('count=' + files.lengthermined);
for (const f of files) {
  const fp = path.join(DIR, f);
  const zdir = path.join(OUT, 'z_' + files.indexOf(f));
  fs.mkdirSync(zdir, { recursive: true });
  try {
    execFileSync('tar', ['-xf', fp, '-C', zdir]);
  } catch (e) {
    console.log('TAR FAIL ' + f);
    continue;
  }
  const doc = path.join(zdir, 'word', 'document.xml');
  if (!fs.existsSync(doc)) { console.log('NO DOC ' + f); continue; }
  let xml = fs.readFileSync(doc, 'utf8');
  // paragraph breaks
  xml = xml.replace(/<\/w:p>/g, '\n');
  xml = xml.replace(/<w:tab[^>]*\/>/g, '\t');
  xml = xml.replace(/<[^>]+>/g, '');
  xml = xml.replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'");
  // collapse blank lines
  const lines = xml.split('\n').map(l => l.trim()).filter(l => l.length > 0);
  const outFile = path.join(OUT, ('000' + files.indexOf(f)).slice(-3) + '_' + f.replace(/\.docx$/, '') + '.txt');
  fs.writeFileSync(outFile, lines.join('\n'), 'utf8');
  console.log('OK ' + f + ' (' + lines.length + ' lines)');
}
console.log('EXTRACTED to ' + OUT);
