/* inti.js — panggilan server, cache data, sesi, router, dan pembantu tampilan. Halaman tidak pernah memanggil fetch langsung. */
var VERSI = '1.0.0';
var CFG = window.APP_CONFIG || {};
function $(s, r) { return (r || document).querySelector(s); }
function $$(s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); }
function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
function urlAman(u) { return /^https?:\/\//i.test(u || '') ? esc(u) : '#/'; }
function ik(n, k) { return '<svg class="ik ' + (k || '') + '" aria-hidden="true"><use href="#i-' + n + '"/></svg>'; }
function angka(n) { return Number(n || 0).toLocaleString('id-ID'); }
var BLN = ['Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun', 'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des'];
function tgl(s, pendek) { var m = String(s || '').match(/^(\d{4})-(\d\d)-(\d\d)(?:[ T](\d\d:\d\d))?/); return m ? +m[3] + ' ' + BLN[m[2] - 1] + (pendek ? '' : ' ' + m[1]) + (m[4] ? ', ' + m[4] : '') : '–'; }
function blnNama(s) { return BLN[+s.slice(5, 7) - 1]; }
function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
function ukuran(b) { return !b ? '–' : b < 1048576 ? angka(Math.max(1, Math.round(b / 1024))) + ' KB' : (b / 1048576).toFixed(1).replace('.', ',') + ' MB'; }
function debounce(f, ms) { var t; return function () { var a = arguments; clearTimeout(t); t = setTimeout(function () { f.apply(null, a); }, ms); }; }
function jeda(ms) { return new Promise(function (ok) { setTimeout(ok, ms); }); }
function toko(jenis) { try { return window[jenis]; } catch (e) { return null; } }
function baca(j, k) { try { return JSON.parse(toko(j).getItem(k)); } catch (e) { return null; } }
function tulis(j, k, v) { try { if (v == null) toko(j).removeItem(k); else toko(j).setItem(k, JSON.stringify(v)); } catch (e) { } }

var tToast; function toast(teks, jenis) { var t = $('#toast'); t.textContent = teks; t.className = 'ada ' + (jenis || ''); clearTimeout(tToast); tToast = setTimeout(function () { t.className = jenis || ''; }, jenis === 'er' ? 5000 : 2800); }
var Muat = { n: 0, mulai: function () { this.n++; $('#bilah').className = 'jalan'; }, selesai: function () { if (--this.n <= 0) { this.n = 0; $('#bilah').className = ''; } } };

/* ---------- Panggilan server */
function Galat(kode, pesan) { this.code = kode || 'SERVER'; this.message = pesan || 'Terjadi kesalahan.'; } Galat.prototype = Object.create(Error.prototype);
function aksiBaca(a) { return a === 'batch' || /^(publik\.(boot|demo|berkas)|auth\.saya|admin\.(ringkasan|template|kategori|pengguna|iklan|log|laporan|setelan|gambarIklan))$/.test(a); }
var API = {
  panggil: function (aksi, isi, o) {
    o = o || {}; var p = Object.assign({}, isi || {}); if (o.sesudah) p._sesudah = o.sesudah;
    if (!o.diam) Muat.mulai();
    return this._kirim({ action: aksi, token: Sesi.token, payload: p }, 0).then(function (r) {
      if (!o.diam) Muat.selesai();
      if (!r.ok) { var e = r.error || {}; if (e.code === 'AUTH' && !/^auth\.(google|darurat)$/.test(aksi)) { Sesi.berakhir(); e.code = 'SESI'; } throw new Galat(e.code, e.message); }
      if (!aksiBaca(aksi) && !o.tanpaBasi) Data.setelahTulis(o.sesudah, r.sesudah);
      return r.data;
    }, function (e) { if (!o.diam) Muat.selesai(); throw e; });
  },
  _kirim: function (req, coba) {
    var self = this, bolehUlang = aksiBaca(req.action);
    var ulang = function () { return jeda(700 * (coba + 1)).then(function () { return self._kirim(req, coba + 1); }); };
    var kirim = CFG.kirim ? CFG.kirim(req) : this._jaringan(req, /Simpan|iklanKirim|berkas|unduh/i.test(req.action) ? 120000 : 45000);
    return kirim.then(function (r) { luring(false); return !r.ok && r.error && r.error.code === 'SIBUK' && coba < 2 ? ulang() : r; },
      function (e) { if (bolehUlang && coba < 2) return ulang(); luring(true); throw e instanceof Galat ? e : new Galat('JARINGAN', 'Tidak dapat terhubung ke server. Periksa koneksi internet Anda.'); });
  },
  _jaringan: function (req, batas) {
    if (!/^https:\/\/script\.google\.com\/.+\/exec$|^http:\/\/localhost/.test(CFG.GAS_URL || '')) return Promise.reject(new Galat('SETUP', 'Alamat server belum diisi di js/config.js.'));
    var c = new AbortController(), t = setTimeout(function () { c.abort(); }, batas);
    return fetch(CFG.GAS_URL, { method: 'POST', headers: { 'Content-Type': 'text/plain;charset=utf-8' }, body: JSON.stringify(req), redirect: 'follow', signal: c.signal })   // text/plain: tanpa preflight CORS
      .then(function (r) { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); }).then(function (j) { clearTimeout(t); return j; }, function (e) { clearTimeout(t); throw e; });
  }
};
function luring(ya) { var d = $('#putus'); if (ya && !d) { d = document.createElement('div'); d.id = 'putus'; d.className = 'putus'; d.textContent = 'Koneksi ke server terputus. Yang tampil adalah data terakhir.'; $('#isi').before(d); } else if (!ya && d) d.remove(); }

/* ---------- Data: tampilkan cache seketika, segarkan di latar, gabungkan permintaan yang bersamaan */
function sidik(d) { var s = JSON.stringify(d), h = 5381; for (var i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return h; }
var Data = {
  c: {}, jalan: {}, epoch: 0, antre: null, SEGAR: 45000,
  kunci: function (a, p) { return a + '|' + JSON.stringify(p || {}); },
  ada: function (a, p) { var e = this.c[this.kunci(a, p)]; return e && !e.wajib ? e.d : null; },
  ambil: function (a, p) {
    var k = this.kunci(a, p), e = this.c[k];
    if (e && !e.wajib) { if (e.basi || Date.now() - e.t > this.SEGAR) this._ambil(a, p, k, true); return Promise.resolve(e.d); }
    return this._ambil(a, p, k, false);
  },
  _ambil: function (a, p, k, latar) {
    var self = this, ep = this.epoch; if (this.jalan[k] && this.jalan[k].ep === ep) return this.jalan[k];
    var pr = new Promise(function (ok, gagal) {
      if (!self.antre) { self.antre = []; setTimeout(function () { self._kirim(); }, 0); }
      self.antre.push({ a: a, p: p || {}, ok: ok, gagal: gagal, diam: latar });
    }).then(function (d) {
      if (self.jalan[k] === pr) delete self.jalan[k]; if (ep !== self.epoch && latar) return d;
      var lama = self.c[k], h = sidik(d); self.c[k] = { d: d, t: Date.now(), h: h }; self.simpan(a, d);
      if (latar && lama && lama.h !== h) Router.segarkanDiam(k);
      return d;
    }, function (e) { if (self.jalan[k] === pr) delete self.jalan[k]; if (latar) return null; throw e; });
    pr.ep = ep; this.jalan[k] = pr; return pr;
  },
  _kirim: function () {
    var q = this.antre; this.antre = null;
    while (q && q.length) (function (paket) {
      var diam = paket.every(function (j) { return j.diam; });
      if (paket.length === 1) { API.panggil(paket[0].a, paket[0].p, { diam: diam }).then(paket[0].ok, paket[0].gagal); return; }
      API.panggil('batch', { calls: paket.map(function (j) { return { action: j.a, payload: j.p }; }) }, { diam: diam }).then(function (h) {
        paket.forEach(function (j, i) { var r = h[i] || {}; if (r.ok) j.ok(r.data); else { var e = r.error || {}; if (e.code === 'AUTH') { Sesi.berakhir(); e.code = 'SESI'; } j.gagal(new Galat(e.code, e.message)); } });
      }, function (e) { paket.forEach(function (j) { j.gagal(e); }); });
    })(q.splice(0, 10));
  },
  setelahTulis: function (minta, hasil) {                           // setelah menyimpan, data lama tidak boleh tampil lagi
    var c = this.c, self = this; this.epoch++; Object.keys(c).forEach(function (k) { if (k.indexOf('publik.') === 0) c[k].basi = true; else c[k].wajib = true; });
    (hasil || []).forEach(function (r, i) { if (r && r.ok) self.c[self.kunci(minta[i][0], minta[i][1])] = { d: r.data, t: Date.now(), h: sidik(r.data) }; });
  },
  prefetch: function (daftar) { var self = this; daftar.forEach(function (x) { var k = self.kunci(x[0], x[1]), e = self.c[k]; if ((!e || e.wajib) && !self.jalan[k]) self._ambil(x[0], x[1], k, true); }); },
  simpan: function (a, d) { if (a === 'publik.boot') tulis('localStorage', 'hth_katalog', { v: VERSI, d: d }); },   // hanya katalog publik; data admin tidak disimpan ke perangkat
  pulihkan: function () { var k = baca('localStorage', 'hth_katalog'); if (k && k.v === VERSI && k.d) this.c[this.kunci('publik.boot')] = { d: k.d, t: 0, h: sidik(k.d), basi: true }; }
};
function Q(a, p) { return Data.ambil(a, p); }
function T(a, p, sesudah, o) { return API.panggil(a, p, Object.assign({ sesudah: sesudah }, o || {})); }

/* ---------- Sesi */
var Sesi = {
  token: '', saya: null,
  mulai: function () { var s = baca('sessionStorage', 'hth_sesi') || baca('localStorage', 'hth_sesi'); if (s && s.token) { this.token = s.token; this.saya = s.saya; } },
  simpan: function (d, sementara) { this.token = d.token; this.saya = d.saya; tulis('sessionStorage', 'hth_sesi', sementara ? d : null); tulis('localStorage', 'hth_sesi', sementara ? null : d); },
  perbarui: function (saya) { this.saya = saya; ['sessionStorage', 'localStorage'].forEach(function (j) { var s = baca(j, 'hth_sesi'); if (s) { s.saya = saya; tulis(j, 'hth_sesi', s); } }); },
  hapus: function () { this.token = ''; this.saya = null; tulis('sessionStorage', 'hth_sesi', null); tulis('localStorage', 'hth_sesi', null); Data.epoch++; Object.keys(Data.c).forEach(function (k) { if (k.indexOf('publik.') !== 0) delete Data.c[k]; }); Data.jalan = {}; },
  berakhir: function () { if (!this.token) return; this.hapus(); toast('Sesi berakhir. Silakan masuk lagi.', 'er'); tutupDialog(); if (/^#\/admin/.test(location.hash)) { tulis('sessionStorage', 'hth_tuju', location.hash); location.hash = '#/masuk'; } else Router.ulang(); }
};

/* ---------- Router */
var Halaman = {};
var Router = {
  seq: 0, kini: null, q: {}, param: '',
  urai: function () { var h = location.hash.replace(/^#\/?/, ''), b = h.split('?'), s = b[0].split('/'), id = s[0] || 'galeri'; if (id === 'admin') id = 'admin/' + (s[1] || 'ringkasan'); return { id: id, param: decodeURIComponent((id.indexOf('admin') === 0 ? s[2] : s[1]) || '') }; },
  tampilkan: function (diam) {
    var u = this.urai(), self = this, seq = ++this.seq;
    if (u.id.indexOf('admin/') === 0 && !(Sesi.saya && Sesi.saya.admin)) { tulis('sessionStorage', 'hth_tuju', location.hash); location.replace('#/masuk'); return; }
    if (u.id.indexOf('admin/') === 0 && !window.ADMIN_SIAP) { muatSkrip('js/admin.js').then(function () { self.tampilkan(diam); }, function () { toast('Halaman admin gagal dimuat. Muat ulang halaman.', 'er'); }); return; }
    var h = Halaman[u.id]; if (!h) { location.replace('#/'); return; }
    var pindah = !this.kini || this.kini.id !== u.id || this.param !== u.param; this.kini = { id: u.id, h: h }; this.param = u.param;
    Kerangka.gambar(u.id);
    var isi = $('#isi'), daftar = h.muat ? h.muat(u.param) : [], siap = daftar.map(function (x) { return Data.ada(x[0], x[1]); });
    document.body.classList.toggle('diam', !!diam);
    var pasang = function (d) {
      if (seq !== self.seq) return; var y = window.scrollY; Kerangka.gambar(u.id);
      isi.innerHTML = '<div class="hal">' + h.html(d, u.param) + '</div>'; document.title = (h.judul ? (typeof h.judul === 'function' ? h.judul(d, u.param) : h.judul) + ' — ' : '') + 'Hotspot Template Hub';
      if (pindah && !diam) window.scrollTo(0, 0); else window.scrollTo(0, y);
      if (h.siap) h.siap(isi, d, u.param);
    };
    if (siap.every(function (x) { return x !== null; })) { pasang(siap); daftar.forEach(function (x) { Q(x[0], x[1]); }); return; }   // sudah ada di cache: tampil di bingkai yang sama
    var tk = pindah ? setTimeout(function () { if (seq === self.seq) { isi.innerHTML = '<div class="hal" aria-busy="true"><span class="sr">Memuat…</span>' + (h.kerangka || KerangkaMuat)() + '</div>'; window.scrollTo(0, 0); } }, 90) : 0;
    Promise.all(daftar.map(function (x) { return Q(x[0], x[1]); })).then(function (d) { clearTimeout(tk); pasang(d); }, function (e) {
      clearTimeout(tk); if (seq !== self.seq || e.code === 'SESI') return;
      isi.innerHTML = '<div class="hal"><div class="kt kosong">' + ik('triangle-alert') + '<h2>Data belum bisa dimuat</h2><p>' + esc(e.message) + '</p><button class="t u" data-aksi="ulang">Coba lagi</button></div></div>';
    });
  },
  ulang: function () { this.tampilkan(true); },
  segarkanDiam: debounce(function () { var f = document.activeElement; if (document.querySelector('dialog[open]') || (f && /^(INPUT|TEXTAREA|SELECT)$/.test(f.tagName)) || (Router.kini && Router.kini.h.jangan)) return; Router.tampilkan(true); }, 150)
};
function KerangkaMuat() { return '<div class="sk" style="height:40px;width:50%"></div><div class="sk" style="height:90px"></div><div class="sk" style="height:320px"></div>'; }
function muatSkrip(src) { muatSkrip.p = muatSkrip.p || {}; return muatSkrip.p[src] || (muatSkrip.p[src] = new Promise(function (ok, no) { var s = document.createElement('script'); s.src = /^https/.test(src) ? src : src + '?v=' + VERSI; s.onload = ok; s.onerror = function () { delete muatSkrip.p[src]; s.remove(); no(new Error('gagal memuat')); }; document.head.appendChild(s); })); }

/* ---------- Dialog, konfirmasi, tombol sibuk */
function tutupDialog() { $$('dialog').forEach(function (d) { d.close(); d.remove(); }); }
function buka(html, kelas) { var d = document.createElement('dialog'); d.className = kelas; d.innerHTML = html; document.body.appendChild(d); d.addEventListener('close', function () { d.remove(); }); d.addEventListener('click', function (e) { if (e.target.closest('[data-tutup]')) d.close(); }); d.showModal(); return d; }
function tanya(judul, teks, tombol, bahaya) {
  return new Promise(function (ok) { var d = buka('<h2>' + esc(judul) + '</h2><p>' + esc(teks) + '</p><div><button class="t n" data-tutup>Batal</button><button class="t ' + (bahaya ? 'bb' : 'u') + '" data-ya>' + esc(tombol) + '</button></div>', 'tanya'), y = false; $('[data-ya]', d).onclick = function () { y = true; d.close(); }; d.addEventListener('close', function () { ok(y); }); });
}
function sibuk(b, p, teks) { if (!b) return p; var l = b.innerHTML; b.disabled = true; b.classList.add('sibuk'); if (teks) b.textContent = teks; var pulih = function () { b.disabled = false; b.classList.remove('sibuk'); b.innerHTML = l; }; p.then(pulih, pulih); return p; }
function gagal(e) { if (e && e.code !== 'SESI') toast(e.message || 'Terjadi kesalahan.', 'er'); }

/* ---------- Berkas: baca & kecilkan gambar di peramban agar unggah cepat */
function bacaBerkas(f) { return new Promise(function (ok, no) { var r = new FileReader(); r.onload = function () { ok(r.result.slice(r.result.indexOf(',') + 1)); }; r.onerror = function () { no(new Error('Berkas tidak bisa dibaca.')); }; r.readAsDataURL(f); }); }
function siapkanGambar(f, lebar) {
  if (!/^image\/(png|jpeg|webp)$/.test(f.type)) return Promise.reject(new Error('Gambar harus PNG, JPG, atau WebP.'));
  if (f.size > 15728640) return Promise.reject(new Error('Gambar terlalu besar. Pilih yang di bawah 15 MB.'));
  return new Promise(function (ok, no) {
    var u = URL.createObjectURL(f), i = new Image(); i.onerror = function () { no(new Error('Gambar rusak atau tidak bisa dibuka.')); };
    i.onload = function () { var s = Math.min(1, lebar / i.naturalWidth), c = document.createElement('canvas'); c.width = Math.max(1, Math.round(i.naturalWidth * s)); c.height = Math.max(1, Math.round(i.naturalHeight * s)); var x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(i, 0, 0, c.width, c.height); URL.revokeObjectURL(u); var d = c.toDataURL('image/jpeg', .86); ok({ b64: d.slice(d.indexOf(',') + 1), url: d }); };
    i.src = u;
  });
}
function simpanBerkas(blob, nama) { var u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = nama; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(u); }, 30000); }
function b64Blob(b, mime) { var s = atob(b), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return new Blob([u], { type: mime }); }
/* Kotak unggah: el.berkas berisi File terpilih */
function kotakUnggah(el, pilih) {
  var inp = $('input', el), pakai = function (f) { if (f) pilih(f, el); };
  inp.onchange = function () { pakai(inp.files[0]); };
  ['dragover', 'dragleave', 'drop'].forEach(function (n) { el.addEventListener(n, function (e) { e.preventDefault(); el.classList.toggle('di', n === 'dragover'); if (n === 'drop') pakai(e.dataTransfer.files[0]); }); });
}

/* ---------- Grafik */
var WARNA = ['var(--teal)', 'var(--sky)', 'var(--ungu)', 'var(--oranye)', 'var(--biru)'];
function batang(d, atas) { var m = Math.max.apply(null, d.map(function (x) { return x.n; }).concat(1)); return d.length ? '<ul class="btg' + (atas ? ' atas' : '') + '">' + d.map(function (x, i) { var r = '<div class="rl"><i style="width:' + (x.n / m * 100).toFixed(1) + '%;background:' + WARNA[i % 5] + '"></i></div>', b = '<b class="angka">' + angka(x.n) + '</b>'; return '<li><span>' + esc(x.t) + '</span>' + (atas ? b + r : r + b) + '</li>'; }).join('') + '</ul>' : '<p class="redup" style="margin-top:12px">Belum ada data.</p>'; }
function garis(d, label) {
  var m = Math.max.apply(null, d.map(function (x) { return x.n; }).concat(1)), n = d.length, x = function (i) { return n < 2 ? 50 : i / (n - 1) * 100; }, y = function (v) { return 100 - v / m * 88; }, jarang = Math.ceil(n / 7);
  return '<div class="grs" role="img" aria-label="' + esc(label + ': ' + d.map(function (p) { return p.t + ' ' + p.n; }).join(', ')) + '"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 100H100M0 56H100M0 12H100" stroke="#e2e8f0" vector-effect="non-scaling-stroke"/><path d="' + d.map(function (p, i) { return (i ? 'L' : 'M') + x(i).toFixed(2) + ' ' + y(p.n).toFixed(2); }).join('') + '" fill="none" stroke="#0d9488" stroke-width="2.5" stroke-linejoin="round" vector-effect="non-scaling-stroke"/></svg>' +
    d.map(function (p, i) { return '<i class="ttk' + (i === n - 1 ? ' kini' : '') + '" style="left:' + x(i) + '%;top:' + y(p.n) + '%">' + (n <= 12 ? '<span class="angka">' + angka(p.n) + '</span>' : '') + '</i>' + ((n - 1 - i) % jarang ? '' : '<span class="sb" style="left:' + x(i) + '%">' + esc(p.t) + '</span>'); }).join('') + '</div>';
}
function donat(a, b, na, nb) { var j = a + b, p = j ? Math.round(a / j * 100) : 0, k = 2 * Math.PI * 38; return j ? '<div class="dnt"><svg viewBox="0 0 100 100" role="img" aria-label="' + na + ' ' + p + '%, ' + nb + ' ' + (100 - p) + '%"><g fill="none" stroke-width="16" transform="rotate(-90 50 50)"><circle cx="50" cy="50" r="38" stroke="#7c3aed"/><circle cx="50" cy="50" r="38" stroke="#0d9488" stroke-dasharray="' + (a / j * k) + ' ' + k + '"/></g></svg><ul><li style="--c:var(--teal)">' + na + ' ' + p + '% (' + angka(a) + ')</li><li style="--c:var(--ungu)">' + nb + ' ' + (100 - p) + '% (' + angka(b) + ')</li></ul></div>' : '<p class="redup" style="margin-top:12px">Belum ada unduhan pada rentang ini.</p>'; }
function halaman(kini, total) { if (total < 2) return ''; var b = [], i; for (i = 1; i <= total; i++) if (i === 1 || i === total || Math.abs(i - kini) < 2) b.push(i); else if (b[b.length - 1] !== 0) b.push(0); return '<nav class="hlm" aria-label="Halaman"><button data-aksi="hlm" data-n="' + (kini - 1) + '"' + (kini < 2 ? ' disabled' : '') + '>Sebelumnya</button>' + b.map(function (n) { return n ? '<button class="angka" data-aksi="hlm" data-n="' + n + '"' + (n === kini ? ' aria-current="page"' : '') + '>' + n + '</button>' : '<span aria-hidden="true">…</span>'; }).join('') + '<button data-aksi="hlm" data-n="' + (kini + 1) + '"' + (kini >= total ? ' disabled' : '') + '>Berikutnya</button></nav>'; }
