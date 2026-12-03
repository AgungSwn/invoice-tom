/**
 * APLIKASI INVOICE - Google Apps Script
 * File: Code.gs  (pasangannya: Index.html)
 *
 * Fitur server: nomor invoice otomatis, simpan riwayat ke Google Sheet,
 * daftar riwayat, dan buka kembali invoice lama.
 */

const NAMA_SHEET = 'Riwayat Invoice';
const HEADER = ['Nomor', 'Tanggal', 'Toko', 'Kepada', 'Jumlah Item', 'Subtotal', 'Diskon', 'Total', 'Info Pembayaran', 'Data (JSON)', 'Status'];

function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
    .setTitle('Aplikasi Invoice')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

/** Ambil sheet riwayat. Spreadsheet dibuat otomatis jika belum ada. */
function getSheet_() {
  const props = PropertiesService.getScriptProperties();
  let ss = null;
  const id = props.getProperty('SS_ID');
  if (id) {
    try { ss = SpreadsheetApp.openById(id); } catch (e) { ss = null; }
  }
  if (!ss) {
    ss = SpreadsheetApp.getActiveSpreadsheet() || SpreadsheetApp.create('Data Invoice');
    props.setProperty('SS_ID', ss.getId());
  }
  let sh = ss.getSheetByName(NAMA_SHEET);
  if (!sh) {
    sh = ss.insertSheet(NAMA_SHEET);
    sh.getRange(1, 1, 1, HEADER.length).setValues([HEADER]).setFontWeight('bold');
    sh.setFrozenRows(1);
  }
  if (sh.getRange(1, 11).getValue() === '') sh.getRange(1, 11).setValue('Status').setFontWeight('bold');
  return sh;
}

/** Format nomor: INV/2026/12/001 (urut per bulan) */
function nomorBerikutnya() {
  const sh = getSheet_();
  const tz = Session.getScriptTimeZone();
  const prefix = 'INV/' + Utilities.formatDate(new Date(), tz, 'yyyy/MM') + '/';
  const last = sh.getLastRow();
  let maks = 0;
  if (last > 1) {
    const nomor = sh.getRange(2, 1, last - 1, 1).getValues();
    nomor.forEach(function (r) {
      const n = String(r[0]);
      if (n.indexOf(prefix) === 0) {
        const urut = parseInt(n.substring(prefix.length), 10);
        if (urut > maks) maks = urut;
      }
    });
  }
  return prefix + ('00' + (maks + 1)).slice(-3);
}

/** Simpan invoice. Jika nomor sudah ada, barisnya diperbarui. */
function simpanInvoice(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = getSheet_();
    let nomor = d.nomor;
    let baris = -1;
    const last = sh.getLastRow();
    if (nomor && last > 1) {
      const daftar = sh.getRange(2, 1, last - 1, 1).getValues();
      for (let i = 0; i < daftar.length; i++) {
        if (String(daftar[i][0]) === nomor) { baris = i + 2; break; }
      }
    }
    if (!nomor) nomor = nomorBerikutnya();

    const data = {
      toko: d.toko, nomor: nomor, tanggal: d.tanggal, kepada: d.kepada,
      items: d.items, diskon: d.diskon, tipe: d.tipe, bayar: d.bayar, ttdNama: d.ttdNama,
      bank: d.bank, noRek: d.noRek, namaRek: d.namaRek, catatan: d.catatan, status: d.status
    };
    const sub = d.items.reduce(function (a, it) { return a + (Number(it.q) || 0) * (Number(it.h) || 0); }, 0);
    const disk = d.tipe === 'persen' ? sub * Math.min(Number(d.diskon) || 0, 100) / 100 : Math.min(Number(d.diskon) || 0, sub);
    const row = [nomor, d.tanggal, d.toko, d.kepada, d.items.length, sub, Math.round(disk), Math.round(sub - disk), d.bayar, JSON.stringify(data), d.status === 'lunas' ? 'Lunas' : (d.status === 'belum' ? 'Belum bayar' : '')];

    if (baris === -1) baris = sh.getLastRow() + 1;
    sh.getRange(baris, 1, 1, 4).setNumberFormat('@');
    sh.getRange(baris, 1, 1, row.length).setValues([row]);
    return { ok: true, nomor: nomor, baris: baris };
  } finally {
    lock.releaseLock();
  }
}

function sudahAda_(sh, nomor) {
  const last = sh.getLastRow();
  if (last < 2) return false;
  return sh.getRange(2, 1, last - 1, 1).getValues().some(function (r) { return String(r[0]) === nomor; });
}

/** 30 invoice terakhir (terbaru di atas) */
function daftarRiwayat() {
  const sh = getSheet_();
  const last = sh.getLastRow();
  if (last < 2) return [];
  const mulai = Math.max(2, last - 29);
  const v = sh.getRange(mulai, 1, last - mulai + 1, 8).getValues();
  return v.map(function (r) {
    return { nomor: String(r[0]), tanggal: String(r[1]), kepada: String(r[3]), total: Number(r[7]) || 0 };
  }).reverse();
}

/** Ambil data lengkap satu invoice untuk dibuka kembali */
function bukaInvoice(nomor) {
  const sh = getSheet_();
  const last = sh.getLastRow();
  if (last < 2) return null;
  const v = sh.getRange(2, 1, last - 1, HEADER.length).getValues();
  for (let i = 0; i < v.length; i++) {
    if (String(v[i][0]) === nomor) return JSON.parse(v[i][9]);
  }
  return null;
}
