# Maker: build docx files for the Kampüs Pazar series
import sys, os, re, zipfile, time, shutil

SERI = r"C:/Users/PC/.abacusai-bot/session-home/kampus_pazar/seri"
OUT  = r"C:/Users/PC/.abacusai-bot/session-home/kampus_pazar/kampus_pazar_docx"

TMP = os.path.join(os.environ.get("TMPDIR", os.environ.get("TEMP", ".")), "kp_make")

def esc(t):
    return (t.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;"))

def doc_xml(body):
    out = []
    out.append('<?xml version="1.0" encoding="UTF-8" standalone="yes"?>')
    out.append('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">')
    out.append('<w:body>')
    lines = body.split("\n")
    for line in lines:
        line = line.rstrip("\r")
        size, bold, color, before, after, align, text = 11, False, "2631720", 40, 120, 0, line
        if line.startswith("H1|"):
            text, size, bold, color, before, after, align = line[3:], 20, True, "990012", 0, 80, 1
        elif line.startswith("H2|"):
            text, size, bold, color, before, after, align = line[3:], 13, True, "7B2D8E", 240, 80, 1
        elif line.startswith("H3|"):
            text, size, bold, color, before, after, align = line[3:], 13, True, "DBA400", 400, 80, 0
        elif line.startswith("LEAD|"):
            text, size, bold, color, before, after = line[5:], 11, False, "596275", 0, 200, 0
        elif line.startswith("Q|"):
            text, size, bold, color, before, after = line[2:], 12, True, "2631720", 400, 80, 0
        elif line.startswith("A|"):
            text, size, bold, color, before, after = line[2:], 12, True, "DBA400", 400, 80, 0
        elif line.strip() == "":
            text, size, before, after = "", 6, 0, 0
        if text == "":
            out.append('<w:p><w:pPr><w:spacing w:before="0" w:after="0"/></w:pPr></w:p>')
        else:
            boldxml = '<w:b/>' if bold else ''
            out.append(
                '<w:p><w:pPr><w:spacing w:before="%d" w:after="%d"/>'
                '<w:jc w:val="%s"/></w:pPr>'
                '<w:r><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri"/>'
                '<w:sz w:val="%d"/><w:szCs w:val="%d"/>%s<w:color w:val="%s"/></w:rPr>'
                '<w:t xml:space="preserve">%s</w:t></w:r></w:p>'
                % (before, after, ("center" if align == 1 else "left"),
                   size * 2, size * 2, boldxml, color, esc(text)))
    out.append('<w:sectPr><w:pgMar w:top="720" w:bottom="720" w:left="850" w:right="850" '
               'w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>')
    out.append('</w:body></w:document>')
    return "\n".join(out)

def write_zip(path, files):
    # build a zip with tar (bsdtar) which stores UTF-8 names and is zip-compatible
    d = os.path.join(TMP, "zipdir")
    if os.path.exists(d):
        shutil.rmtree(d)
    os.makedirs(d)
    for rel, content in files:
        fp = os.path.join(d, rel)
        os.makedirs(os.path.dirname(fp), exist_ok=True)
        with open(fp, "w", encoding="utf-8") as f:
            f.write(content)
    zpath = os.path.join(TMP, "tmp.zip")
    if os.path.exists(zpath):
        os.remove(zpath)
    rc = os.system('tar -a -cf "%s" -C "%s" .' % (zpath, d))
    if rc != 0:
        raise RuntimeError("tar zip failed rc=%s" % rc)
    import shutil as _s
    _s.copyfile(zpath, path)
    # verify
    if not verify_zip(path):
        raise RuntimeError("zip verify failed for " + path)

def verify_zip(path):
    try:
        with zipfile.ZipFile(path) as z:
            names = z.namelist()
            return ("word/document.xml" in names and
                    "[Content_Types].xml" in names and
                    "_rels/.rels" in names and
                    "word/_rels/document.xml.rels" in names)
    except Exception as e:
        print("verify err", e)
        return False

_FILES = [("_rels/.rels",
           '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
           '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'
           '<Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>'
           '</Relationships>'),
          ("[Content_Types].xml",
           '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
           '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">'
           '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>'
           '<Default Extension="xml" ContentType="application/xml"/>'
           '<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>'
           '</Types>'),
          ("word/_rels/document.xml.rels",
           '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
           '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"/>')]

def main():
    os.makedirs(OUT, exist_ok=True)
    names = sorted(f for f in os.listdir(SERI) if f.endswith(".txt"))
    print("found %d txt files" % len(names))
    for n in names:
        with open(os.path.join(SERI, n), encoding="utf-8") as f:
            raw = f.read()
        marker = "---META---"
        i = raw.find(marker)
        if i < 0:
            print("SKIP (no marker):", n)
            continue
        body = raw[i + len(marker):].strip("\r\n")
        doc = doc_xml(body)
        docx_name = n[:-4] + ".docx"
        files = list(_FILES) + [("word/document.xml", doc)]
        path = os.path.join(OUT, docx_name)
        write_zip(path, files)
        print("OK", docx_name)
    print("DONE %d files in %s" % (len(names), OUT))

if __name__ == "__main__":
    main()
