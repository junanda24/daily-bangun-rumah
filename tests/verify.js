/* Independent verification harness for BANGUN RUMAH! (2026-12-08-bangun-rumah).
 * Loads the exported artifact HTML in jsdom, then drives the full app:
 * RAB default math -> preset 70 -> arsitek toggle -> lantai 2 -> wilayah ->
 * tanah warning -> Dana (nabung mode + target mode + tahap) -> Timeline
 * (fase klik + denah) -> Checklist (centang + persist reload) -> Skenario
 * (simpan 5, penuh, muat, hapus) -> tabs -> jebakan biaya.
 * Asserts zero console/jsdom errors throughout. Numbers are recomputed
 * independently in this file from the spec (not copied from the app).
 */
const fs = require('fs');
const { JSDOM, VirtualConsole } = require('/home/hatch/workspace/tagihkandulu/node_modules/jsdom');

const HTML_PATH = '/home/hatch/workspace/daily-webs/2026-12-08-bangun-rumah/src/index.html';
const raw = fs.readFileSync(HTML_PATH, 'utf8');

let pass = 0, fail = 0;
function check(name, cond, extra) {
  if (cond) { pass++; console.log('PASS  ' + name); }
  else { fail++; console.log('FAIL  ' + name + (extra ? ' — ' + extra : '')); }
}
const sleep = ms => new Promise(r => setTimeout(r, ms));
async function waitFor(fn, timeout, label) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeout) { if (fn()) return true; await sleep(25); }
  console.log('TIMEOUT waiting for: ' + label);
  return false;
}

/* Independent spec math (mirrors spec.md, NOT the app code). */
const round1000 = n => Math.round(n / 1000) * 1000;
const KELAS = { ekonomis: [3850000, 3500000, 4500000], standar: [4500000, 4000000, 5000000], menengah: [5500000, 5500000, 7000000], premium: [8500000, 7500000, 10000000] };
function specTotal(luas, lantai, kelas, wilayah, arsitek) {
  const fL = lantai === 2 ? 1.12 : 1;
  const fW = { jabodetabek: 1, jawa: 0.93, luar: 1.05 }[wilayah];
  const sub = round1000(luas * KELAS[kelas][0] * fL * fW);
  const cad = round1000(sub * 0.10);
  const ars = arsitek ? round1000(sub * 0.04) : 0;
  return { sub, cad, ars, total: sub + cad + ars + 3500000,
    low: round1000(luas * KELAS[kelas][1] * fL * fW) + round1000(round1000(luas * KELAS[kelas][1] * fL * fW) * 0.10) + 3500000,
    high: round1000(luas * KELAS[kelas][2] * fL * fW) + round1000(round1000(luas * KELAS[kelas][2] * fL * fW) * 0.10) + 3500000 };
}
const fmtRp = n => 'Rp ' + Math.round(n).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.');

const errors = [];
const vc = new VirtualConsole();
vc.on('jsdomError', e => errors.push('jsdomError: ' + (e.detail || e.message || e)));
vc.on('error', (...a) => errors.push('console.error: ' + a.join(' ')));
vc.on('warn', (...a) => { /* ignore warnings */ });

function makeDom(seedStorage) {
  return new JSDOM(raw, {
    url: 'https://localhost/',
    runScripts: 'dangerously',
    pretendToBeVisual: true,
    virtualConsole: vc,
    beforeParse(window) {
      let ts = 0;
      window.requestAnimationFrame = cb => setTimeout(() => cb(ts += 16), 16);
      window.cancelAnimationFrame = id => clearTimeout(id);
      window.matchMedia = () => ({ matches: false, addEventListener() {}, addListener() {}, removeEventListener() {}, removeListener() {} });
      window.scrollTo = () => {};
      window.Element.prototype.scrollIntoView = function () {};
      if (seedStorage) {
        for (const [k, v] of Object.entries(seedStorage)) window.localStorage.setItem(k, v);
      }
    }
  });
}

const dom = makeDom();
const { window } = dom;
const { document } = window;
const $ = id => document.getElementById(id);
function click(el) { el.dispatchEvent(new window.MouseEvent('click', { bubbles: true, cancelable: true })); }
function input(el, value) {
  el.value = value;
  el.dispatchEvent(new window.Event('input', { bubbles: true, cancelable: true }));
}
function change(el, value) {
  el.value = value;
  el.dispatchEvent(new window.Event('change', { bubbles: true, cancelable: true }));
}
function parseRp(txt) { const m = String(txt).match(/Rp ([\d.]+)/); return m ? Number(m[1].replace(/\./g, '')) : null; }

(async () => {
  await sleep(1200); // count-up animation settles

  /* ---------- RAB-01: default 45 m2 Standar 1 lantai Jabodetabek ---------- */
  const t0 = specTotal(45, 1, 'standar', 'jabodetabek', false);
  check('RAB-01 default subtotal 202.500.000', $('totalNote').textContent.includes('Rp 20.250.000'), $('totalNote').textContent);
  check('RAB-01 default total 226.250.000 (hero)', $('heroTotal').textContent === 'Rp 226.250.000', $('heroTotal').textContent);
  check('RAB-01 default total 226.250.000 (count-up)', $('totalVal').textContent === 'Rp 226.250.000', $('totalVal').textContent);
  check('RAB-01 total cocok hitungan spec', parseRp($('heroTotal').textContent) === t0.total, 'expected ' + t0.total);

  /* ---------- RAB-02: kisaran ---------- */
  check('RAB-02 kisaran 201.500.000–251.000.000', $('totalRange').textContent === 'Rp 201.500.000 – Rp 251.000.000', $('totalRange').textContent);
  check('RAB-02 kisaran cocok hitungan spec', $('totalRange').textContent.includes(fmtRp(t0.low)) && $('totalRange').textContent.includes(fmtRp(t0.high)));

  /* ---------- RAB-04: breakdown 13 kelompok, jumlah = subtotal ---------- */
  const bdRows = [...$('breakdownList').querySelectorAll('.bd-row')].filter(r => !r.classList.contains('subtotal') && !r.classList.contains('extra'));
  check('RAB-04 ada 13 kelompok pekerjaan', bdRows.length === 13, 'dapat ' + bdRows.length);
  const bdSum = bdRows.reduce((s, r) => s + (parseRp(r.querySelector('.bd-val').textContent) || 0), 0);
  check('RAB-04 jumlah rincian = subtotal', bdSum === t0.sub, 'jumlah ' + bdSum + ' vs subtotal ' + t0.sub);
  const firstName = bdRows[0].querySelector('.bd-name').textContent;
  check('RAB-04 urutan terbesar dulu (Struktur beton)', firstName.includes('Struktur beton'), firstName);
  check('RAB-04 Struktur beton = 17% subtotal', parseRp(bdRows.find(r => r.textContent.includes('Struktur beton')).querySelector('.bd-val').textContent) === round1000(t0.sub * 0.17));

  /* ---------- RAB-03: preset Tipe 70 ---------- */
  click(document.querySelector('[data-preset="70"]'));
  await sleep(100);
  const t70 = specTotal(70, 1, 'standar', 'jabodetabek', false);
  check('RAB-03 preset Tipe 70 -> total 350.000.000', $('heroTotal').textContent === 'Rp 350.000.000', $('heroTotal').textContent);
  check('RAB-03 preset cocok hitungan spec', parseRp($('heroTotal').textContent) === t70.total);
  click(document.querySelector('[data-preset="45"]'));
  await sleep(100);

  /* ---------- RAB-05: toggle arsitek ---------- */
  const ars = $('arsitekToggle');
  ars.checked = true;
  ars.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(100);
  const tArs = specTotal(45, 1, 'standar', 'jabodetabek', true);
  check('RAB-05 arsitek ON -> total 234.350.000', $('heroTotal').textContent === 'Rp 234.350.000', $('heroTotal').textContent);
  check('RAB-05 arsitek cocok hitungan spec', parseRp($('heroTotal').textContent) === tArs.total);
  check('RAB-05 baris jasa arsitek muncul', $('breakdownList').textContent.includes('Jasa arsitek'));
  ars.checked = false;
  ars.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(100);

  /* ---------- lantai 2 ---------- */
  click(document.querySelector('[data-lantai="2"]'));
  await sleep(100);
  const t2 = specTotal(45, 2, 'standar', 'jabodetabek', false);
  check('Lantai 2 -> total 252.980.000', $('heroTotal').textContent === 'Rp 252.980.000', $('heroTotal').textContent);
  check('Lantai 2 cocok hitungan spec', parseRp($('heroTotal').textContent) === t2.total);
  click(document.querySelector('[data-lantai="1"]'));
  await sleep(100);

  /* ---------- wilayah Luar Jawa ---------- */
  click(document.querySelector('[data-wilayah="luarjawa"]'));
  await sleep(100);
  const tLuar = specTotal(45, 1, 'standar', 'luar', false);
  check('Wilayah Luar Jawa -> total 237.388.000', $('heroTotal').textContent === 'Rp 237.388.000', $('heroTotal').textContent);
  check('Wilayah cocok hitungan spec', parseRp($('heroTotal').textContent) === tLuar.total);
  click(document.querySelector('[data-wilayah="jabodetabek"]'));
  await sleep(100);
  check('Kembali Jabodetabek -> 226.250.000', $('heroTotal').textContent === 'Rp 226.250.000');

  /* ---------- RAB-05: toggle tanah ---------- */
  const tnh = $('tanahToggle');
  tnh.checked = false;
  tnh.dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(50);
  check('Tanah OFF -> peringatan BELUM tampil', $('tanahWarn').classList.contains('show') && $('tanahWarn').textContent.includes('BELUM'), $('tanahWarn').textContent);
  tnh.checked = true;
  tnh.dispatchEvent(new window.Event('change', { bubbles: true }));

  /* ---------- Tabs ---------- */
  click(document.querySelector('[data-tab="dana"]'));
  await sleep(50);
  check('Tab Dana aktif', $('panel-dana').classList.contains('show') && !$('panel-rab').classList.contains('show'));

  /* ---------- DANA-01: nabung mode ---------- */
  input($('danaAdaInput'), '50000000');
  input($('nabungInput'), '5000000');
  await sleep(100);
  check('DANA-01 dana terformat 50.000.000', $('danaAdaInput').value === '50.000.000', $('danaAdaInput').value);
  check('DANA-01 nabung terformat 5.000.000', $('nabungInput').value === '5.000.000', $('nabungInput').value);
  check('DANA-01 terkumpul 36 bulan', $('planMonths').textContent.includes('36 bulan'), $('planMonths').textContent);
  check('DANA-01 tanggal Desember 2029', $('planDate').textContent.includes('Desember 2029'), $('planDate').textContent);
  check('DANA-01 progres 22,1%', $('danaProgTxt').textContent.includes('22,1%'), $('danaProgTxt').textContent);

  /* ---------- DANA-03: tahap bertahap ---------- */
  const stages = [...$('stageList').querySelectorAll('.stage')];
  check('DANA-03 ada 3 tahap', stages.length === 3, 'dapat ' + stages.length);
  check('DANA-03 tahap 1 = Rp 124.438.000 (55%)', stages[0].textContent.includes('Rp 124.438.000'), stages[0].textContent);
  check('DANA-03 tahap 1 tanggal Maret 2028', stages[0].textContent.includes('Maret 2028'), stages[0].textContent);
  check('DANA-03 tahap 3 = Rp 45.250.000 (20%)', stages[2].textContent.includes('Rp 45.250.000'), stages[2].textContent);

  /* ---------- DANA-02: mode target ---------- */
  click([...$('modeSeg').querySelectorAll('button')].find(b => b.getAttribute('data-mode') === 'target'));
  await sleep(100);
  check('DANA-02 target Des 2027 -> wajib nabung Rp 14.688.000/bln', $('targetResult').textContent.includes('Rp 14.688.000'), $('targetResult').textContent);
  check('DANA-02 targetDesc 12 bulan lagi', $('targetDesc').textContent.includes('12 bulan lagi'), $('targetDesc').textContent);

  /* ---------- DANA-01: dana cukup & macet ---------- */
  click([...$('modeSeg').querySelectorAll('button')].find(b => b.getAttribute('data-mode') === 'nabung'));
  input($('danaAdaInput'), '300000000');
  await sleep(100);
  check('DANA-01 dana >= total -> sudah cukup', $('planStatus').textContent.includes('bisa mulai kapan saja'), $('planStatus').textContent);
  input($('danaAdaInput'), '50000000');
  input($('nabungInput'), '0');
  await sleep(100);
  check('DANA-01 nabung 0 -> rencana belum jalan', $('planMonths').textContent.includes('Rencana belum jalan'), $('planMonths').textContent);
  check('DANA-01 nabung 0 -> pesan jujur', $('planStatus').textContent.includes('tidak akan pernah terkumpul'), $('planStatus').textContent);
  input($('nabungInput'), '5000000');

  /* ---------- TIME-01/02: timeline + denah ---------- */
  click(document.querySelector('[data-tab="timeline"]'));
  await sleep(100);
  check('TIME-01 45m2 -> ± 5,8 bulan (25 minggu)', $('tlTotal').textContent === '± 5,8 bulan (25 minggu)', $('tlTotal').textContent);
  const phaseBtns = [...$('phaseList').querySelectorAll('[data-phase]')];
  check('TIME-01 ada 8 fase', phaseBtns.length === 8, 'dapat ' + phaseBtns.length);
  click(phaseBtns.find(b => b.getAttribute('data-phase') === 'atap'));
  await sleep(50);
  check('TIME-02 klik Atap -> detail tampil', $('phaseDetail').textContent.includes('Atap') && $('phaseDetail').textContent.includes('Kemiringan'), $('phaseDetail').textContent.slice(0, 80));
  check('TIME-02 layer denah atap aktif', document.querySelector('.plan-layer[data-layer="atap"]').classList.contains('active'));
  check('TIME-02 layer lain tidak aktif', !document.querySelector('.plan-layer[data-layer="pondasi"]').classList.contains('active'));

  /* ---------- CHECK-01: checklist ---------- */
  click(document.querySelector('[data-tab="checklist"]'));
  await sleep(50);
  const checkItems = [...$('checkList').querySelectorAll('[data-check]')];
  check('CHECK-01 ada 12 item checklist', checkItems.length === 12, 'dapat ' + checkItems.length);
  check('CHECK-01 awal 0%', $('ringTxt').textContent === '0%', $('ringTxt').textContent);
  checkItems[0].checked = true;
  checkItems[0].dispatchEvent(new window.Event('change', { bubbles: true }));
  await sleep(50);
  check('CHECK-01 centang 1 -> 8%', $('ringTxt').textContent === '8%', $('ringTxt').textContent);
  const savedChecks = window.localStorage.getItem('bangunrumah.checklist');
  check('CHECK-01 tersimpan di localStorage', savedChecks && JSON.parse(savedChecks)['0'] === true, savedChecks);
  // reload simulation: fresh DOM seeded with saved storage
  const dom2 = makeDom({ 'bangunrumah.checklist': savedChecks });
  await sleep(800);
  const doc2 = dom2.window.document;
  check('CHECK-01 bertahan setelah reload', doc2.getElementById('ringTxt').textContent === '8%', doc2.getElementById('ringTxt').textContent);
  dom2.window.close();

  /* ---------- SKEN-01: skenario ---------- */
  click(document.querySelector('[data-tab="rab"]'));
  await sleep(100);
  $('scenName').value = 'Rumah pertama';
  click($('scenSave'));
  await sleep(50);
  check('SKEN-01 skenario tersimpan', $('scenList').textContent.includes('Rumah pertama') && $('scenList').textContent.includes('Rp 226.250.000'), $('scenList').textContent.slice(0, 120));
  for (const n of ['Skenario 2', 'Skenario 3', 'Skenario 4', 'Skenario 5']) {
    $('scenName').value = n;
    click($('scenSave'));
    await sleep(30);
  }
  check('SKEN-01 5 skenario tersimpan', document.querySelectorAll('.scen-item').length === 5, 'dapat ' + document.querySelectorAll('.scen-item').length);
  $('scenName').value = 'Skenario 6';
  click($('scenSave'));
  await sleep(30);
  check('SKEN-01 ke-6 ditolak (penuh)', $('scenMsg').textContent.includes('penuh'), $('scenMsg').textContent);
  check('SKEN-01 tetap 5 skenario', document.querySelectorAll('.scen-item').length === 5);
  // muat skenario: ubah luas dulu, lalu muat skenario pertama (45 m2)
  click(document.querySelector('[data-preset="120"]'));
  await sleep(100);
  check('SKEN-01 luas berubah ke 120 dulu', $('luasInput').value === '120');
  click(document.querySelector('[data-load="0"]'));
  await sleep(150);
  check('SKEN-01 muat skenario -> luas kembali 45', $('luasInput').value === '45', $('luasInput').value);
  check('SKEN-01 muat skenario -> total 226.250.000', $('heroTotal').textContent === 'Rp 226.250.000');
  // hapus
  click(document.querySelector('[data-del="4"]'));
  await sleep(50);
  check('SKEN-01 hapus -> tinggal 4', document.querySelectorAll('.scen-item').length === 4);
  const savedScen = window.localStorage.getItem('bangunrumah.scenarios');
  check('SKEN-01 skenario tersimpan di localStorage', savedScen && JSON.parse(savedScen).length === 4, savedScen);

  /* ---------- Jebakan biaya ---------- */
  const traps = [...$('trapGrid').querySelectorAll('.trap')];
  check('Jebakan biaya ada 6 kartu', traps.length === 6, 'dapat ' + traps.length);
  check('Jebakan biaya ada Pagar', $('trapGrid').textContent.includes('Pagar'));

  /* ---------- UMUM-01 ---------- */
  check('UMUM-01 tanpa lorem ipsum', !document.body.textContent.toLowerCase().includes('lorem'));
  check('UMUM-01 footer disclaimer estimasi', document.body.textContent.includes('bukan penawaran resmi'));
  check('UMUM-01 footer sumber data', document.body.textContent.includes('ljsstudio.id') && document.body.textContent.includes('builder.id'));
  check('UMUM-01 preset 36/90/120 ada', !!document.querySelector('[data-preset="36"]') && !!document.querySelector('[data-preset="90"]') && !!document.querySelector('[data-preset="120"]'));
  check('UMUM-01 nol error console/jsdom', errors.length === 0, errors.slice(0, 3).join(' | '));

  console.log('\n==== HASIL: ' + pass + ' lolos, ' + fail + ' gagal ====');
  process.exit(fail ? 1 : 0);
})().catch(e => { console.error('HARNESS ERROR', e); process.exit(2); });
