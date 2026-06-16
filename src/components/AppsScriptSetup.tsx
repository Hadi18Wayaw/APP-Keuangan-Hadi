import React, { useState } from "react";
import { Code, Check, Copy, ChevronDown, ChevronUp, AlertCircle, Info, Database } from "lucide-react";

export default function AppsScriptSetup() {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const appsScriptCode = `// KODE GOOGLE APPS SCRIPT (Copy-Paste ke Script Editor Anda)
// Digunakan untuk menghubungkan Aplikasi Keuangan Bento secara stabil dengan Google Sheets

function doGet(e) {
  var action = e.parameter.action;
  
  if (action === "getTransactions") {
    var data = getTransactions();
    return ContentService.createTextOutput(JSON.stringify({
      status: "success",
      message: "Data transaksi berhasil diambil",
      data: data
    })).setMimeType(ContentService.MimeType.JSON)
       .addHeader("Access-Control-Allow-Origin", "*");
  }
  
  return HtmlService.createHtmlOutput("<h3>API Manajemen Keuangan berjalan lancar!</h3><p>Gunakan endpoint ini di aplikasi Bento Anda.</p>");
}

function doPost(e) {
  var requestData;
  try {
    requestData = JSON.parse(e.postData.contents);
  } catch (err) {
    return ContentService.createTextOutput(JSON.stringify({
      status: "error",
      message: "Format JSON tidak valid: " + err.toString()
    })).setMimeType(ContentService.MimeType.JSON)
       .addHeader("Access-Control-Allow-Origin", "*");
  }
  
  var action = requestData.action;
  var result;
  
  if (action === "addTransaction") {
    result = addTransaction(requestData.data);
  } else if (action === "deleteTransaction") {
    result = deleteTransaction(requestData.id);
  } else if (action === "getTransactions") {
    result = { status: "success", data: getTransactions() };
  } else {
    result = { status: "error", message: "Aksi tidak dikenali" };
  }
  
  return ContentService.createTextOutput(JSON.stringify(result))
    .setMimeType(ContentService.MimeType.JSON)
    .addHeader("Access-Control-Allow-Origin", "*");
}

function getTransactions() {
  var sheet = getOrCreateSheet();
  var rows = sheet.getDataRange().getValues();
  if (rows.length <= 1) return [];
  
  var transactions = [];
  
  for (var i = 1; i < rows.length; i++) {
    var row = rows[i];
    if (!row[0]) continue;
    
    transactions.push({
      transactionId: row[0].toString(),
      date: formatDate(row[1]),
      type: row[2],
      category: row[3],
      amount: parseFloat(row[4]) || 0,
      description: row[5] || ""
    });
  }
  
  return transactions;
}

function addTransaction(data) {
  try {
    var sheet = getOrCreateSheet();
    var timestamp = new Date();
    
    sheet.appendRow([
      data.transactionId,
      data.date,
      data.type,
      data.category,
      parseFloat(data.amount) || 0,
      data.description || "",
      timestamp
    ]);
    
    return {
      status: "success",
      message: "Transaksi disimpan ke Google Sheets!",
      data: data
    };
  } catch (err) {
    return {
      status: "error",
      message: "Gagal menyimpan ke Google Sheets: " + err.toString()
    };
  }
}

function deleteTransaction(id) {
  try {
    var sheet = getOrCreateSheet();
    var rows = sheet.getDataRange().getValues();
    var foundIndex = -1;
    
    for (var i = 1; i < rows.length; i++) {
      if (rows[i][0].toString() === id.toString()) {
        foundIndex = i + 1;
        break;
      }
    }
    
    if (foundIndex !== -1) {
      sheet.deleteRow(foundIndex);
      return {
        status: "success",
        message: "Transaksi dihapus dari Google Sheets!"
      };
    } else {
      return {
        status: "error",
        message: "ID transaksi tidak ditemukan."
      };
    }
  } catch (err) {
    return {
      status: "error",
      message: "Gagal menghapus dari Google Sheets: " + err.toString()
    };
  }
}

function getOrCreateSheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName("Transaksi");
  if (!sheet) {
    sheet = ss.insertSheet("Transaksi");
    sheet.appendRow(["Transaction ID", "Tanggal", "Jenis", "Kategori", "Jumlah", "Keterangan", "Timestamp"]);
    sheet.getRange(1, 1, 1, 7).setFontWeight("bold").setBackground("#10b981").setFontColor("#ffffff");
  }
  return sheet;
}

function formatDate(dateVal) {
  if (dateVal instanceof Date) {
    var yyyy = dateVal.getFullYear();
    var mm = ("0" + (dateVal.getMonth() + 1)).slice(-2);
    var dd = ("0" + dateVal.getDate()).slice(-2);
    return yyyy + "-" + mm + "-" + dd;
  }
  return dateVal.toString();
}`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(appsScriptCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="bg-[#151922] border border-slate-800 rounded-2xl p-5 md:p-6 shadow-xl transition-all">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full text-left"
      >
        <div className="flex items-center gap-3">
          <div className="p-2 bg-emerald-950/40 border border-emerald-900/30 text-emerald-400 rounded-xl">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Panduan Sinkronisasi Google Sheets</h3>
            <p className="text-xs text-slate-400 mt-0.5">Langkah opsional untuk menghubungkan database spreadsheet Anda</p>
          </div>
        </div>
        <div className="text-slate-400 p-1 hover:bg-slate-800/40 rounded-lg transition-colors">
          {isOpen ? <ChevronUp className="w-5 h-5" /> : <ChevronDown className="w-5 h-5" />}
        </div>
      </button>

      {isOpen && (
        <div className="mt-6 pt-5 border-t border-slate-800/60 text-slate-300 text-xs md:text-sm space-y-4">
          <div className="bg-slate-900/60 p-4 rounded-xl border border-slate-800 flex gap-3 items-start">
            <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-slate-300">
              <span className="font-semibold text-slate-100">Catatan developer:</span>
              <p className="leading-relaxed">
                Aplikasi ini dilengkapi <b>Server Proxy</b> yang menangani integrasi Google Sheets. 
                Jika URL Apps Script Anda mengembalikan halaman HTML atau belum mendukung integrasi API secara langsung, 
                aplikasi akan otomatis menggunakan database memori server secara aman. Anda dapat menyelaraskan dengan melengkapi Apps Script Anda.
              </p>
            </div>
          </div>

          <h4 className="font-bold text-slate-200 text-sm flex items-center gap-2 mt-2">
            Cara Menyiapkan Google Sheets Database:
          </h4>
          <ol className="list-decimal pl-5 space-y-2 leading-relaxed text-slate-400">
            <li>Buka dokumen <b>Google Sheet</b> yang ingin digunakan sebagai database.</li>
            <li>Klik menu <b>Ekstensi</b> &gt; <b>Apps Script</b>.</li>
            <li>Hapus semua kode bawaan yang ada di editor, lalu salin dan tempel kode di bawah ini.</li>
            <li>Klik tombol <b>Simpan</b> (ikon disket) di bagian atas editor.</li>
            <li>Klik tombol <b>Terapkan (Deploy)</b> di kanan atas &gt; pilih <b>Penerapan baru (New deployment)</b>.</li>
            <li>Pilih Jenis sebagai <b>Aplikasi web (Web app)</b>.</li>
            <li>Atur deskripsi, pilih <i>Jalankan sebagai (Execute as)</i>: <b>Diri Anda (Me)</b>, dan <i>Siapa yang memiliki akses (Who has access)</i>: <b>Siapa saja (Anyone)</b>.</li>
            <li>Klik <b>Terapkan</b> dan berikan otorisasi jika diminta.</li>
            <li>Salin URL Aplikasi Web yang diberikan (URL ini persis seperti URL yang sudah dikonfigurasikan di sistem Anda!).</li>
          </ol>

          <div className="mt-4">
            <div className="flex justify-between items-center px-4 py-2 bg-slate-950 border-t border-r border-l border-slate-800 rounded-t-xl text-slate-400 font-mono text-xs">
              <span className="flex items-center gap-1.5"><Code className="w-4 h-4 text-emerald-400" /> code.gs</span>
              <button
                onClick={copyToClipboard}
                className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer bg-emerald-950/40 px-2 py-1 rounded border border-emerald-900/40 text-[11px]"
              >
                {copied ? (
                  <>
                    <Check className="w-3.5 h-3.5" /> Berhasil Disalin!
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5" /> Salin Kode
                  </>
                )}
              </button>
            </div>
            <pre className="p-4 bg-slate-950 border border-slate-800 rounded-b-xl overflow-x-auto text-xs font-mono text-slate-300 max-h-72 leading-relaxed select-all">
              {appsScriptCode}
            </pre>
          </div>
        </div>
      )}
    </div>
  );
}
