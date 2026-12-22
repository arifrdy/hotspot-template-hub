/* ekspor.js — membuat berkas Excel (.xlsx) dan PDF langsung di peramban, tanpa pustaka luar. */
var Ekspor = (function () {
  var enc = new TextEncoder(), TB = null;
  function crc(u) { if (!TB) { TB = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; TB[n] = c >>> 0; } } var r = -1; for (var i = 0; i < u.length; i++) r = TB[(r ^ u[i]) & 255] ^ (r >>> 8); return (r ^ -1) >>> 0; }
  function zip(isi) {                                              // ZIP tanpa kompresi: cukup untuk xlsx
    var bag = [], pusat = [], pos = 0, n = 0;
    Object.keys(isi).forEach(function (nm) {
      var d = enc.encode(isi[nm]), f = enc.encode(nm), h = new DataView(new ArrayBuffer(30)), c = new DataView(new ArrayBuffer(46)), x = crc(d);
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x800, true); h.setUint16(12, 0x21, true); h.setUint32(14, x, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, f.length, true);
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x800, true); c.setUint16(14, 0x21, true); c.setUint32(16, x, true); c.setUint32(20, d.length, true); c.setUint32(24, d.length, true); c.setUint16(28, f.length, true); c.setUint32(42, pos, true);
      bag.push(h.buffer, f, d); pusat.push(c.buffer, f); pos += 30 + f.length + d.length; n++;
    });
    var uk = pusat.reduce(function (s, p) { return s + p.byteLength; }, 0), e = new DataView(new ArrayBuffer(22)); e.setUint32(0, 0x06054b50, true); e.setUint16(8, n, true); e.setUint16(10, n, true); e.setUint32(12, uk, true); e.setUint32(16, pos, true);
    return new Blob(bag.concat(pusat, [e.buffer]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }
  function x(s) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '').replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function kol(i) { return i < 26 ? String.fromCharCode(65 + i) : kol(Math.floor(i / 26) - 1) + kol(i % 26); }
  /* lembar: [{ nama, kepala:[…], baris:[[…]] }] */
  function xlsx(lembar, nama) {
    var X = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', NS = 'http://schemas.openxmlformats.org/', M = 'xmlns="' + NS + 'spreadsheetml/2006/main"', R = NS + 'officeDocument/2006/relationships', isi = {};
    isi['[Content_Types].xml'] = X + '<Types xmlns="' + NS + 'package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' + lembar.map(function (l, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>';
    isi['_rels/.rels'] = X + '<Relationships xmlns="' + NS + 'package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="xl/workbook.xml"/></Relationships>';
    isi['xl/workbook.xml'] = X + '<workbook ' + M + ' xmlns:r="' + R + '"><sheets>' + lembar.map(function (l, i) { return '<sheet name="' + x(l.nama) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 1) + '"/>'; }).join('') + '</sheets></workbook>';
    isi['xl/_rels/workbook.xml.rels'] = X + '<Relationships xmlns="' + NS + 'package/2006/relationships">' + lembar.map(function (l, i) { return '<Relationship Id="rId' + (i + 1) + '" Type="' + R + '/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '<Relationship Id="rId99" Type="' + R + '/styles" Target="styles.xml"/></Relationships>';
    isi['xl/styles.xml'] = X + '<styleSheet ' + M + '><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FFCCFBF1"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="3"><xf xfId="0"/><xf xfId="0" fontId="1" fillId="2" applyFont="1" applyFill="1"/><xf xfId="0" numFmtId="3" applyNumberFormat="1"/></cellXfs></styleSheet>';
    lembar.forEach(function (l, i) {
      var semua = [l.kepala].concat(l.baris), w = l.kepala.map(function (_, c) { return Math.min(60, Math.max.apply(null, semua.slice(0, 500).map(function (r) { return String(r[c] == null ? '' : r[c]).length; })) + 3); });
      isi['xl/worksheets/sheet' + (i + 1) + '.xml'] = X + '<worksheet ' + M + '><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>' + w.map(function (v, c) { return '<col min="' + (c + 1) + '" max="' + (c + 1) + '" width="' + v + '" customWidth="1"/>'; }).join('') + '</cols><sheetData>' + semua.map(function (r, n) { return '<row r="' + (n + 1) + '">' + r.map(function (v, c) { var a = kol(c) + (n + 1); return typeof v === 'number' ? '<c r="' + a + '" s="2"><v>' + v + '</v></c>' : '<c r="' + a + '" t="inlineStr"' + (n ? '' : ' s="1"') + '><is><t xml:space="preserve">' + x(v) + '</t></is></c>'; }).join('') + '</row>'; }).join('') + '</sheetData>' + (l.baris.length ? '<autoFilter ref="A1:' + kol(l.kepala.length - 1) + semua.length + '"/>' : '') + '</worksheet>';
    });
    simpanBerkas(zip(isi), nama + '.xlsx');
  }
  /* PDF A4: judul, keterangan, lalu tabel-tabel. kolom.w = lebar pt; angka rata kanan */
  function lat(s) { return String(s == null ? '' : s).replace(/[–—]/g, '-').replace(/[^\x20-\x7e\xa0-\xff]/g, '?').replace(/[\\()]/g, '\\$&'); }
  var LB = { ' ': 278, i: 222, l: 222, j: 222, I: 278, t: 278, f: 278, '.': 278, ',': 278, r: 333, '-': 333, m: 833, w: 722, M: 833, W: 944 };
  function lebar(s, z) { var t = 0; for (var i = 0; i < s.length; i++) t += LB[s[i]] || (/[A-Z]/.test(s[i]) ? 690 : 556); return t * z / 1000; }
  function potong(s, w, z) { s = String(s == null ? '' : s); if (lebar(s, z) <= w) return s; while (s && lebar(s + '...', z) > w) s = s.slice(0, -1); return s + '...'; }
  function pdf(d, nama) {
    var hal = [], o, y, KI = 42, KA = 553;
    var teks = function (s, px, py, z, tebal, w) { o.push('BT /F' + (tebal ? 2 : 1) + ' ' + z + ' Tf ' + (w || '.12 .16 .23') + ' rg ' + px.toFixed(1) + ' ' + py.toFixed(1) + ' Td (' + lat(s) + ') Tj ET'); };
    var baru = function () { o = []; hal.push(o); y = 800; }; baru();
    teks(d.judul, KI, y, 18, 1); y -= 18; teks(d.ket, KI, y, 10, 0, '.36 .42 .51'); y -= 26;
    (d.ringkas || []).forEach(function (r, i) { var w = (KA - KI) / d.ringkas.length, px = KI + i * w; o.push('.9 .98 .96 rg ' + px + ' ' + (y - 30) + ' ' + (w - 8) + ' 42 re f'); teks(r[0], px + 10, y, 9, 0, '.36 .42 .51'); teks(r[1], px + 10, y - 20, 15, 1); }); if (d.ringkas) y -= 60;
    d.tabel.forEach(function (t) {
      if (y < 130) baru(); teks(t.judul, KI, y, 12, 1); y -= 20;
      var kepala = function () { o.push('.8 .98 .95 rg ' + KI + ' ' + (y - 6) + ' ' + (KA - KI) + ' 20 re f'); brs(t.kolom.map(function (k) { return k.n; }), 1); };
      var brs = function (r, tb) { var px = KI + 6; r.forEach(function (v, i) { var k = t.kolom[i], s = potong(typeof v === 'number' ? angka(v) : v, k.w - 10, 9.5); teks(s, k.kn ? px + k.w - 12 - lebar(s, 9.5) : px, y, 9.5, tb); px += k.w; }); y -= 20; };
      kepala(); t.baris.forEach(function (r) { if (y < 56) { baru(); kepala(); } brs(r); o.push('.89 .91 .94 RG .5 w ' + KI + ' ' + (y + 13) + ' m ' + KA + ' ' + (y + 13) + ' l S'); }); if (!t.baris.length) { teks('Belum ada data.', KI + 6, y, 9.5); y -= 20; } y -= 16;
    });
    hal.forEach(function (h, i) { o = h; teks('Halaman ' + (i + 1) + ' dari ' + hal.length, KI, 28, 8.5, 0, '.36 .42 .51'); });
    var ob = ['<</Type/Catalog/Pages 2 0 R>>', '<</Type/Pages/Count ' + hal.length + '/Kids[' + hal.map(function (_, i) { return (5 + i * 2) + ' 0 R'; }).join(' ') + ']>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>'];
    hal.forEach(function (h, i) { var s = h.join('\n'); ob.push('<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F1 3 0 R/F2 4 0 R>>>>/Contents ' + (6 + i * 2) + ' 0 R>>', '<</Length ' + s.length + '>>\nstream\n' + s + '\nendstream'); });
    var f = '%PDF-1.4\n', ps = []; ob.forEach(function (b, i) { ps.push(f.length); f += (i + 1) + ' 0 obj\n' + b + '\nendobj\n'; }); var xr = f.length; f += 'xref\n0 ' + (ob.length + 1) + '\n0000000000 65535 f \n' + ps.map(function (p) { return ('0000000000' + p).slice(-10) + ' 00000 n \n'; }).join('') + 'trailer\n<</Size ' + (ob.length + 1) + '/Root 1 0 R>>\nstartxref\n' + xr + '\n%%EOF';
    var u = new Uint8Array(f.length); for (var i = 0; i < f.length; i++) u[i] = f.charCodeAt(i); simpanBerkas(new Blob([u], { type: 'application/pdf' }), nama + '.pdf');
  }
  return { xlsx: xlsx, pdf: pdf };
})();
