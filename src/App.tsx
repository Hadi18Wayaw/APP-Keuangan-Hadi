/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Info,
  AlertCircle,
  CheckCircle2,
  FileSpreadsheet,
  Database,
  HelpCircle,
  TrendingUp,
  Activity,
  DollarSign
} from "lucide-react";
import BudgetSummary from "./components/BudgetSummary";
import TransactionForm from "./components/TransactionForm";
import TransactionHistory from "./components/TransactionHistory";
import BentoChart from "./components/BentoChart";
import AppsScriptSetup from "./components/AppsScriptSetup";
import { Transaction, GoogleScriptResponse } from "./types";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  // Application states
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isFallback, setIsFallback] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    type: "success" | "error" | "info" | null;
  }>({ text: "", type: null });

  // Load transactions at start
  useEffect(() => {
    fetchTransactions();
  }, []);

  // Fetch transactions from Express backend
  const fetchTransactions = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/transactions");
      if (!res.ok) throw new Error("Gagal mengambil data dari server-side API");

      const responseData: GoogleScriptResponse = await res.json();
      
      if (responseData.status === "fallback") {
        setIsFallback(true);
        setTransactions(responseData.data || []);
        showStatus("Koneksi Google Sheets dialihkan ke cache lokal.", "info");
      } else if (responseData.status === "success") {
        setIsFallback(false);
        setTransactions(responseData.data || []);
      } else {
        setIsFallback(true);
        setTransactions(responseData.data || []);
      }
    } catch (err: any) {
      console.error(err);
      setIsFallback(true);
      showStatus("Gagal menyambung ke server. Menggunakan penyimpanan offline.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  // Add Transaction
  const addTransaction = async (data: Omit<Transaction, "transactionId">): Promise<boolean> => {
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(data),
      });

      if (!res.ok) throw new Error("Gagal mengirim data ke server proxy");

      const responseData = await res.json();

      if (responseData.status === "success_local") {
        setIsFallback(true);
        showStatus("Transaksi disimpan lokal! Hubungkan Apps Script Google Sheets Anda.", "info");
        // Re-fetch local cache
        fetchTransactions();
        return true;
      } else {
        showStatus("Transaksi berhasil disimpan ke Google Sheets!", "success");
        fetchTransactions();
        return true;
      }
    } catch (err: any) {
      showStatus(`Gagal menyimpan transaksi: ${err.message}`, "error");
      return false;
    }
  };

  // Delete Transaction
  const deleteTransaction = async (id: string): Promise<boolean> => {
    try {
      const res = await fetch(`/api/transactions/${id}`, {
        method: "DELETE",
      });

      if (!res.ok) throw new Error("Gagal menghapus data dari server proxy");

      const responseData = await res.json();
      showStatus(responseData.message || "Transaksi berhasil dihapus!", "success");
      fetchTransactions();
      return true;
    } catch (err: any) {
      showStatus(`Gagal menghapus transaksi: ${err.message}`, "error");
      return false;
    }
  };

  // Helper status notice display
  const showStatus = (text: string, type: "success" | "error" | "info") => {
    setStatusMessage({ text, type });
    setTimeout(() => {
      setStatusMessage((prev) => (prev.text === text ? { text: "", type: null } : prev));
    }, 6000);
  };

  return (
    <div className="min-h-screen bg-[#0b0f17] text-slate-100 font-sans selection:bg-emerald-500/20 selection:text-emerald-300">
      <div className="max-w-[1360px] mx-auto p-4 md:p-6 lg:p-8 space-y-6">
        
        {/* Modern Header Bento - Row 0 */}
        <header className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center bg-[#121620] border border-slate-800/80 p-5 rounded-3xl relative overflow-hidden shadow-2xl">
          {/* Subtle neon glowing accent */}
          <div className="absolute -top-10 left-1/3 w-72 h-40 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>
          
          <div className="md:col-span-2 space-y-1.5 z-10">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[10px] uppercase font-extrabold tracking-widest px-2.5 py-0.5 rounded-full bg-emerald-950/50 border border-emerald-900/40 text-emerald-400 flex items-center gap-1 shadow-[0_0_8px_rgba(16,185,129,0.1)]">
                <Activity className="w-3.5 h-3.5" /> Google Sheets DB
              </span>
              <span className={`text-[10px] uppercase font-extrabold tracking-widest px-2.5 py-0.5 rounded-full flex items-center gap-1 ${
                isFallback 
                  ? "bg-amber-950/50 border border-amber-900/40 text-amber-400"
                  : "bg-cyan-950/50 border border-cyan-900/40 text-cyan-400"
              }`}>
                <Database className="w-3.5 h-3.5" />
                {isFallback ? "Mode Backup Lokal" : "Google Sheets Sync"}
              </span>
            </div>
            <h1 className="text-xl md:text-2xl font-bold tracking-tight text-slate-100">
              Manajemen Keuangan <span className="bg-gradient-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent">Bento</span>
            </h1>
            <p className="text-xs text-slate-400 max-w-xl">
              Platform keuangan pribadi modern terintegrasi dengan Google Spreadsheet untuk database gratis, tangguh, dan transparan.
            </p>
          </div>

          {/* Connection status card box */}
          <div className="bg-[#151924] border border-slate-800 rounded-2xl p-4 flex items-center gap-3.5 shadow-md">
            <div className={`p-3 rounded-xl shrink-0 border ${
              isFallback 
                ? "bg-amber-950/40 border-amber-900/40 text-amber-400" 
                : "bg-emerald-950/40 border-emerald-900/40 text-emerald-400"
            }`}>
              <FileSpreadsheet className="w-5 h-5 animate-pulse" />
            </div>
            <div className="text-xs space-y-0.5">
              <p className="text-slate-400 font-bold uppercase tracking-wider text-[10px]">Database Status</p>
              <h4 className="text-slate-200 font-semibold text-sm">
                {isFallback ? "Penyimpanan Server" : "Terhubung Sheets"}
              </h4>
              <p className="text-slate-500 font-mono text-[9px] truncate max-w-[200px]">
                https://script.google.com/.../exec
              </p>
            </div>
          </div>
        </header>

        {/* Global Toast Alert Notification Panel */}
        <AnimatePresence>
          {statusMessage.type && (
            <motion.div
              initial={{ opacity: 0, y: -20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              className={`border p-4 rounded-2xl flex items-start gap-3 shadow-lg ${
                statusMessage.type === "success"
                  ? "bg-emerald-950/30 border-emerald-500/30 text-emerald-300"
                  : statusMessage.type === "error"
                  ? "bg-rose-950/30 border-rose-500/30 text-rose-300"
                  : "bg-amber-950/30 border-amber-500/30 text-amber-300"
              }`}
            >
              <div className="shrink-0 mt-0.5">
                {statusMessage.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 text-rose-400" />
                )}
              </div>
              <div className="flex-1 text-xs md:text-sm">
                <span className="font-semibold block text-slate-200 mb-0.5">
                  {statusMessage.type === "success" 
                    ? "Pemrosesan Berhasil" 
                    : statusMessage.type === "error" 
                    ? "Terjadi Gangguan" 
                    : "Status Informasi"}
                </span>
                {statusMessage.text}
              </div>
              <button
                onClick={() => setStatusMessage({ text: "", type: null })}
                className="text-slate-400 hover:text-slate-200 text-xs shrink-0 px-2 py-0.5 rounded hover:bg-slate-800/40 font-mono cursor-pointer"
              >
                Tutup
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Bento Board Layout */}
        <main className="space-y-5">
          {/* Bento Block 1: Financial Quick Stats */}
          <BudgetSummary transactions={transactions} isFallback={isFallback} />

          {/* Bento Block 2: Middle interactive grid (Form + Chart Dashboard) */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            {/* Form transaction column */}
            <div className="lg:col-span-1">
              <TransactionForm onAddTransaction={addTransaction} />
            </div>

            {/* Interactive charts visualizer column */}
            <div className="lg:col-span-2">
              <div className="bg-[#121620]/30 border border-slate-800/40 p-4 md:p-5 rounded-3xl h-full flex flex-col justify-between">
                <div className="mb-4">
                  <h3 className="text-sm font-semibold text-slate-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-emerald-400" /> Visualisasi Keuangan Bento
                  </h3>
                  <p className="text-[11px] text-slate-500 mt-0.5">Grafik perbandingan anggaran kas masuk, keluar, dan distribusi top kategori.</p>
                </div>
                <BentoChart transactions={transactions} />
              </div>
            </div>
          </div>

          {/* Bento Block 3: Bottom Full Row (Transaction Ledger History) */}
          <div className="grid grid-cols-1 gap-5">
            <TransactionHistory
              transactions={transactions}
              onDeleteTransaction={deleteTransaction}
              onRefresh={fetchTransactions}
              isLoading={isLoading}
              isFallback={isFallback}
            />
          </div>

          {/* Bento Block 4: Developer copy-paste code instructions drawer */}
          <AppsScriptSetup />
        </main>

        {/* Footer Area */}
        <footer className="pt-6 border-t border-slate-900 text-center text-[10px] text-slate-500 font-mono tracking-wider">
          <p>© {new Date().getFullYear()} Bento Keuangan — Dibuat dengan modern React + Tailwind CSS + Google Sheets Database gratis.</p>
          <p className="mt-1 text-[9px] text-[#10b981]/50">Developer status: API-ready • SSL/HTTPS • Server Proxy OK</p>
        </footer>

      </div>
    </div>
  );
}
