import React, { useState } from "react";
import { Transaction } from "../types";
import { RefreshCw, Search, Trash2, Calendar, FileText, ArrowUpRight, ArrowDownRight, Filter, AlertTriangle } from "lucide-react";

interface TransactionHistoryProps {
  transactions: Transaction[];
  onDeleteTransaction: (id: string) => Promise<boolean>;
  onRefresh: () => void;
  isLoading: boolean;
  isFallback: boolean;
}

export default function TransactionHistory({
  transactions,
  onDeleteTransaction,
  onRefresh,
  isLoading,
  isFallback,
}: TransactionHistoryProps) {
  const [searchTerm, setSearchTerm] = useState("");
  const [filterType, setFilterType] = useState<"Semua" | "Pemasukan" | "Pengeluaran">("Semua");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Formatting currency
  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  // Convert date format "YYYY-MM-DD" into Indonesian readable locale string
  const formatReadableDate = (dateStr: string) => {
    try {
      const parts = dateStr.split("-");
      if (parts.length === 3) {
        const year = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const day = parseInt(parts[2], 10);
        const dateObj = new Date(year, month, day);
        return dateObj.toLocaleDateString("id-ID", {
          day: "numeric",
          month: "short",
          year: "numeric",
        });
      }
      return new Date(dateStr).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
      });
    } catch (e) {
      return dateStr;
    }
  };

  // Filtration logic
  const filteredTransactions = transactions.filter((tx) => {
    const matchesSearch =
      tx.category.toLowerCase().includes(searchTerm.toLowerCase()) ||
      tx.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = filterType === "Semua" || tx.type === filterType;
    return matchesSearch && matchesType;
  });

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
  };

  const confirmDelete = async (id: string) => {
    await onDeleteTransaction(id);
    setDeletingId(null);
  };

  const cancelDelete = () => {
    setDeletingId(null);
  };

  return (
    <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-5 md:p-6 shadow-lg flex flex-col justify-between h-full hover:border-slate-800 transition-all">
      <div>
        {/* Header Options */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80 mb-5">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold text-slate-200">Riwayat Transaksi</h3>
            {isFallback && (
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-950/40 text-amber-400 border border-amber-900/40 font-bold">
                Local Cache
              </span>
            )}
          </div>
          
          <button
            onClick={onRefresh}
            disabled={isLoading}
            className="flex items-center justify-center gap-1.5 bg-slate-900 border border-slate-800 text-slate-300 hover:text-white hover:bg-slate-800/60 transition-all text-xs font-semibold py-1.5 px-3 rounded-xl disabled:opacity-50 cursor-pointer w-full sm:w-auto"
          >
            <RefreshCw className={`w-3.5 h-3.5 text-emerald-400 ${isLoading ? "animate-spin" : ""}`} />
            Muat Ulang
          </button>
        </div>

        {/* Filters and Search Bar Container */}
        <div className="flex flex-col sm:flex-row gap-3 mb-4">
          {/* Search input */}
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
            <input
              type="text"
              placeholder="Cari kategori atau catatan..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800/80 focus:border-emerald-500/60 rounded-xl py-2 pl-9.5 pr-4 text-xs text-slate-100 outline-none transition-all placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500/10"
            />
          </div>

          {/* Type filters tabs */}
          <div className="flex bg-slate-950/60 border border-slate-800/80 rounded-xl p-1 gap-1 shrink-0">
            {(["Semua", "Pemasukan", "Pengeluaran"] as const).map((type) => (
              <button
                key={type}
                onClick={() => setFilterType(type)}
                className={`text-[11px] font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  filterType === type
                    ? "bg-slate-800 text-slate-100 shadow-sm"
                    : "text-slate-500 hover:text-slate-300"
                }`}
              >
                {type}
              </button>
            ))}
          </div>
        </div>

        {/* List & Table area */}
        <div className="relative overflow-x-auto rounded-xl">
          {isLoading && transactions.length === 0 ? (
            <div className="py-12 text-center text-slate-500 flex flex-col items-center justify-center gap-2">
              <svg className="animate-spin h-6 w-6 text-emerald-400" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
              </svg>
              <span className="text-xs">Menyinkronkan data dengan Google Sheets...</span>
            </div>
          ) : filteredTransactions.length === 0 ? (
            <div className="py-12 text-center border border-dashed border-slate-800/80 rounded-xl">
              <p className="text-xs text-slate-500">Tidak ada transaksi yang cocok atau data kosong.</p>
            </div>
          ) : (
            <>
              {/* Desktop View Table */}
              <table className="w-full text-left border-collapse hidden md:table">
                <thead>
                  <tr className="border-b border-slate-800 text-[11px] uppercase tracking-wider text-slate-500 font-bold">
                    <th className="py-3 px-4">Tanggal</th>
                    <th className="py-3 px-4">Jenis</th>
                    <th className="py-3 px-4">Kategori</th>
                    <th className="py-3 px-4">Keterangan</th>
                    <th className="py-3 px-4 text-right">Jumlah</th>
                    <th className="py-3 px-4 text-center">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/65 text-slate-300 text-xs">
                  {filteredTransactions.map((row) => (
                    <tr
                      key={row.transactionId}
                      className="hover:bg-slate-900/30 transition-colors"
                    >
                      <td className="py-3 px-4 whitespace-nowrap font-medium text-slate-400">
                        {formatReadableDate(row.date)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                          row.type === "Pemasukan"
                            ? "bg-emerald-950/40 text-emerald-400 border border-emerald-900/30 shadow-[0_0_8px_rgba(16,185,129,0.1)]"
                            : "bg-rose-950/40 text-rose-400 border border-rose-900/30 shadow-[0_0_8px_rgba(239,68,68,0.1)]"
                        }`}>
                          {row.type === "Pemasukan" ? (
                            <ArrowUpRight className="w-3 h-3" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3" />
                          )}
                          {row.type}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-semibold text-slate-200 capitalize">
                        {row.category}
                      </td>
                      <td className="py-3 px-4 max-w-xs truncate text-slate-400 italic">
                        {row.description || "-"}
                      </td>
                      <td className={`py-3 px-4 text-right font-bold whitespace-nowrap text-sm ${
                        row.type === "Pemasukan" ? "text-emerald-400" : "text-rose-400"
                      }`}>
                        {row.type === "Pemasukan" ? "+" : "-"}
                        {formatRupiah(row.amount)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {deletingId === row.transactionId ? (
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => confirmDelete(row.transactionId)}
                              className="bg-rose-600 hover:bg-rose-500 text-white rounded px-2 py-1 text-[10px] font-bold transition-all cursor-pointer"
                            >
                              Ya
                            </button>
                            <button
                              onClick={cancelDelete}
                              className="bg-slate-800 hover:bg-slate-700 text-slate-300 rounded px-2 py-1 text-[10px] font-bold transition-all cursor-pointer"
                            >
                              Gak
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={() => handleDeleteClick(row.transactionId)}
                            className="p-1.5 text-slate-500 hover:text-rose-400 hover:bg-rose-950/30 rounded-lg border border-transparent hover:border-rose-900/40 transition-all cursor-pointer inline-block"
                            title="Hapus"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {/* Mobile Card Stack View */}
              <div className="grid grid-cols-1 gap-3 md:hidden">
                {filteredTransactions.map((row) => (
                  <div
                    key={row.transactionId}
                    className="p-4 bg-slate-900/40 border border-slate-850 rounded-xl space-y-3 relative overflow-hidden"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-slate-400 text-[10px] font-medium">
                            {formatReadableDate(row.date)}
                          </span>
                          <span className={`inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-full text-[9px] font-bold ${
                            row.type === "Pemasukan"
                              ? "bg-emerald-950/40 text-emerald-400"
                              : "bg-rose-950/40 text-rose-400"
                          }`}>
                            {row.type}
                          </span>
                        </div>
                        <h4 className="font-bold text-slate-200 capitalize mt-1 text-sm">{row.category}</h4>
                      </div>

                      <div className="text-right">
                        <p className={`font-bold text-sm ${
                          row.type === "Pemasukan" ? "text-emerald-400" : "text-rose-400"
                        }`}>
                          {row.type === "Pemasukan" ? "+" : "-"}
                          {formatRupiah(row.amount)}
                        </p>
                      </div>
                    </div>

                    {row.description && (
                      <p className="text-[11px] text-slate-500 italic bg-slate-950/40 p-2 rounded-lg border border-slate-800/40">
                        {row.description}
                      </p>
                    )}

                    <div className="flex justify-end pt-2 border-t border-slate-800/40">
                      {deletingId === row.transactionId ? (
                        <div className="flex items-center gap-2 bg-rose-950/20 px-3 py-1 rounded-lg border border-rose-900/30">
                          <AlertTriangle className="w-3.5 h-3.5 text-rose-400" />
                          <span className="text-[10px] text-rose-400 font-bold">Hapus?</span>
                          <button
                            onClick={() => confirmDelete(row.transactionId)}
                            className="bg-rose-600 hover:bg-rose-500 text-white rounded px-2.5 py-1 text-[10px] font-bold min-h-[40px] px-3 flex items-center cursor-pointer"
                          >
                            Hapus
                          </button>
                          <button
                            onClick={cancelDelete}
                            className="bg-slate-800 hover:bg-slate-700 text-slate-300 rounded px-2.5 py-1 text-[10px] font-bold min-h-[40px] px-3 flex items-center cursor-pointer"
                          >
                            Batal
                          </button>
                        </div>
                      ) : (
                        <button
                          onClick={() => handleDeleteClick(row.transactionId)}
                          className="flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-400 p-1.5 cursor-pointer min-h-[44px] px-3.5 hover:bg-rose-950/20 rounded-xl transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Hapus
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
