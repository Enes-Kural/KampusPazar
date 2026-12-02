// Self-contained zip64? No: classic zip writer with deflate (via zlib) — Node builtin.
// Writes a valid classic ZIP (local file headers, central directory, EOCD, UTF-8 names).
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const os = require('os');

function crc32(buf) {
  let table = crc32.table;
  if (!table) {
    table = crc32.table = new Int32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[n] = c;
    }
  }
  let crc = -1;
  for (let i = 0; i < buf.length; i++) crc = (crc >>> 8) ^ table[(crc ^ buf[i]) & 0xFF];
  return (crc ^ -1) >>> 0;
}

function buildZip(entries) {
  // entries: [{name, data(Buffer|string)}]
  const parts = [];
  const central = [];
  let offset = 0;
  for (const e of entries) {
    const data = Buffer.isBuffer(e.data) ? e.data : Buffer.from(e.data, 'utf8');
    const name = Buffer.from(e.name, 'utf8');
    const crc = crc32(data);
    const comp = zlib.deflateRawSync(data);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50, 0);
    local.writeUInt16LE(20, 4);            // version needed
    local.writeUInt16LE(0x0800, 6);        // flags: UTF-8 names
    local.writeUInt16LE(8, 8);             // method: deflate
    local.writeUInt16LE(0, 10);            // time
    local.writeUInt16LE(0x0021, 12);       // date
    local.writeUInt32LE(crc, 14);
    local.writeUInt32LE(comp.length, 18);
    local.writeUInt32LE(data.length, 22);
    local.writeUInt16LE(name.length, 26);
    local.writeUInt16LE(0, 28);            // extra len
    const localBuf = Buffer.concat([local, name, comp]);
    central.push({ name: e.name, crc, compLen: comp.length, uncompLen: data.length, offset, nameBuf: name });
    offset += localBuf.length;
    parts.push(localBuf);
  }
  const cdStart = offset;
  const cdBufs = [];
  for (const c of central) {
    const cd = Buffer.alloc(46);
    cd.writeUInt32LE(0x02014b50, 0);       // central header sig
    cd.writeUInt16LE(20, 4);               // version made by
    cd.writeUInt16LE(20, 6);               // version needed
    cd.writeUInt16LE(0x0800, 8);           // flags
    cd.writeUInt16LE(8, 10);               // method
    cd.writeUInt16LE(0, 12);               // time
    cd.writeUInt16LE(0x0021, 14);          // date
    cd.writeUInt32LE(c.crc, 16);
    cd.writeUInt32LE(c.compLen, 20);
    cd.writeUInt32LE(c.uncompLen, 24);
    cd.writeUInt16LE(c.nameBuf.length, 28);
    cd.writeUInt16LE(0, 30);               // extra
    cd.writeUInt16LE(0, 32);               // comment
    cd.writeUInt16LE(0, 34);               // disk start
    cd.writeUInt16LE(0, 36);               // internal attrs
    cd.writeUInt32LE(0, 38);               // external attrs
    cd.writeUInt32LE(c.offset, 42);
    cdBufs.push(Buffer.concat([cd, c.nameBuf]));
  }
  const cd = Buffer.concat(cdBufs);
  const eocd = Buffer.alloc(22);
  eocd.writeUInt32LE(0x06054b50, 0);
  eocd.writeUInt16LE(0, 4);
  eocd.writeUInt16LE(0, 6);
  eocd.writeUInt16LE(central.length, 8);
  eocd.writeUInt16LE(central.length, 10);
  eocd.writeUInt32LE(cd.length, 12);
  eocd.writeUInt32LE(cdStart, 16);
  eocd.writeUInt16LE(0, 20);
  return Buffer.concat([...parts, cd, eocd]);
}

const out = process.argv[2];
const dir = process.argv[3];
const entries = [];
function walk(d, prefix) {
  for (const f of fs.readdirSync(d).sort()) {
    const fp = path.join(d, f);
    const rel = prefix ? prefix + '/' + f : f;
    if (fs.statSync(fp).isDirectory()) walk(fp, rel);
    else entries.push({ name: rel, data: fs.readFileSync(fp) });
  }
}
walk(dir, '');
fs.writeFileSync(out, buildZip(entries));
console.log('built ' + out + ' with ' + entries.length + ' entries');
