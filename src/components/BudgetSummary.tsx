import React from "react";
import { Transaction } from "../types";
import { ArrowUpRight, ArrowDownRight, Wallet, Percent, ShieldCheck } from "lucide-react";

interface BudgetSummaryProps {
  transactions: Transaction[];
  isFallback: boolean;
}

export default function BudgetSummary({ transactions, isFallback }: BudgetSummaryProps) {
  // Calculations
  const totalPemasukan = transactions
    .filter((tx) => tx.type === "Pemasukan")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalPengeluaran = transactions
    .filter((tx) => tx.type === "Pengeluaran")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const saldo = totalPemasukan - totalPengeluaran;
  
  // Savings Rate: (Pemasukan - Pengeluaran) / Pemasukan
  const savingsRate = totalPemasukan > 0 ? ((totalPemasukan - totalPengeluaran) / totalPemasukan) * 100 : 0;

  // Currency Formatter
  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
      {/* Box 1: Total Saldo / Balance */}
      <div className="bg-[#121620] relative overflow-hidden border border-slate-800/80 rounded-2xl p-5 shadow-lg flex flex-col justify-between group hover:border-[#10b981]/30 transition-all">
        {/* Glow effect */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-emerald-500/10 transition-all"></div>
        
        <div className="flex items-center justify-between mb-4">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Saldo</span>
          <div className="p-2 bg-emerald-950/40 text-emerald-400 border border-emerald-900/40 rounded-xl">
            <Wallet className="w-4 h-4" />
          </div>
        </div>
        <div>
          <h3 className={`text-2xl font-bold tracking-tight font-sans ${
            saldo >= 0 ? "text-slate-100" : "text-rose-400"
          }`}>
            {formatRupiah(saldo)}
          </h3>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-400">
            <span className={`px-1.5 py-0.5 rounded font-bold uppercase ${
              saldo >= 0 ? "bg-emerald-950/50 text-emerald-400 border border-emerald-900/30" : "bg-rose-950/50 text-rose-400 border border-rose-900/30"
            }`}>
              {saldo >= 0 ? "Sehat" : "Overlimit"}
            </span>
            <span>Kas saat ini</span>
          </div>
        </div>
      </div>

      {/* Box 2: Total Pemasukan */}
      <div className="bg-[#121620] relative overflow-hidden border border-slate-800/80 rounded-2xl p-5 shadow-lg flex flex-col justify-between group hover:border-emerald-500/30 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-[#10b981]/5 rounded-full blur-2xl pointer-events-none group-hover:bg-[#10b981]/10 transition-all"></div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Pemasukan</span>
          <div className="p-2 bg-emerald-950/40 text-emerald-400 border border-emerald-950/80 rounded-xl">
            <ArrowUpRight className="w-4 h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-2xl font-bold tracking-tight text-slate-100 font-sans">
            {formatRupiah(totalPemasukan)}
          </h3>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-emerald-400 font-medium">
            <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-emerald-950/40 border border-emerald-900/30 text-[10px] font-bold">
              +{transactions.filter(t => t.type === 'Pemasukan').length}
            </span>
            <span className="text-slate-400">Transaksi masuk</span>
          </div>
        </div>
      </div>

      {/* Box 3: Total Pengeluaran */}
      <div className="bg-[#121620] relative overflow-hidden border border-slate-800/80 rounded-2xl p-5 shadow-lg flex flex-col justify-between group hover:border-rose-500/30 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-rose-500/10 transition-all"></div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Total Pengeluaran</span>
          <div className="p-2 bg-rose-950/40 text-rose-400 border border-rose-950/80 rounded-xl">
            <ArrowDownRight className="w-4 h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-2xl font-bold tracking-tight text-slate-100 font-sans">
            {formatRupiah(totalPengeluaran)}
          </h3>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-rose-400 font-medium">
            <span className="flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-rose-950/40 border border-rose-900/30 text-[10px] font-bold">
              -{transactions.filter(t => t.type === 'Pengeluaran').length}
            </span>
            <span className="text-slate-400">Transaksi keluar</span>
          </div>
        </div>
      </div>

      {/* Box 4: Savings Rate info */}
      <div className="bg-[#121620] relative overflow-hidden border border-slate-800/80 rounded-2xl p-5 shadow-lg flex flex-col justify-between group hover:border-purple-500/30 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl pointer-events-none group-hover:bg-purple-500/10 transition-all"></div>
        <div className="flex items-center justify-between mb-4">
          <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Rasio Tabungan</span>
          <div className="p-2 bg-purple-950/40 text-purple-400 border border-purple-950/80 rounded-xl">
            <Percent className="w-4 h-4" />
          </div>
        </div>
        <div>
          <h3 className="text-2xl font-bold tracking-tight text-slate-100 font-sans">
            {savingsRate >= 0 ? savingsRate.toFixed(1) : "0"}%
          </h3>
          <div className="flex items-center gap-1.5 mt-2 text-[11px] text-slate-400">
            <span className={`px-1.5 py-0.5 rounded font-bold uppercase text-[10px] ${
              savingsRate >= 40
                ? "bg-purple-950/50 text-purple-400 border border-purple-905/30"
                : "bg-slate-900 text-slate-500 border border-slate-800"
            }`}>
              {savingsRate >= 40 ? "Sangat Baik" : "Waspada"}
            </span>
            <span>Rasio sisa kas</span>
          </div>
        </div>
      </div>
    </div>
  );
}
