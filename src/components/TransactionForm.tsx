import React, { useState } from "react";
import { PlusCircle, Calendar, Tag, CreditCard, FileText, ArrowUpCircle, ArrowDownCircle, Sparkles } from "lucide-react";
import { Transaction } from "../types";

interface TransactionFormProps {
  onAddTransaction: (data: Omit<Transaction, "transactionId">) => Promise<boolean>;
}

export default function TransactionForm({ onAddTransaction }: TransactionFormProps) {
  // State variables for form fields
  const [date, setDate] = useState<string>(new Date().toISOString().split("T")[0]);
  const [type, setType] = useState<"Pemasukan" | "Pengeluaran">("Pengeluaran");
  const [category, setCategory] = useState<string>("");
  const [amount, setAmount] = useState<string>("");
  const [description, setDescription] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);

  // Quick categories recommendation
  const quickCategories = [
    { name: "Gaji", type: "Pemasukan", color: "bg-emerald-950/40 text-emerald-400 border-emerald-900/40" },
    { name: "Bonus", type: "Pemasukan", color: "bg-teal-950/40 text-teal-400 border-teal-900/40" },
    { name: "Investasi", type: "Pemasukan", color: "bg-cyan-950/40 text-cyan-400 border-cyan-900/40" },
    { name: "Makanan", type: "Pengeluaran", color: "bg-rose-950/40 text-rose-400 border-rose-900/40" },
    { name: "Transportasi", type: "Pengeluaran", color: "bg-amber-950/40 text-rose-300 border-amber-900/40" },
    { name: "Gaya Hidup", type: "Pengeluaran", color: "bg-fuchsia-950/40 text-fuchsia-400 border-fuchsia-900/40" },
    { name: "Tabungan", type: "Pengeluaran", color: "bg-indigo-950/40 text-indigo-400 border-indigo-900/40" },
    { name: "Kesehatan", type: "Pengeluaran", color: "bg-sky-950/40 text-sky-400 border-sky-900/40" },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!category.trim() || !amount) return;

    setIsLoading(true);
    const success = await onAddTransaction({
      date,
      type,
      category: category.trim(),
      amount: parseFloat(amount),
      description: description.trim(),
    });

    setIsLoading(false);

    if (success) {
      // Reset form (except date)
      setCategory("");
      setAmount("");
      setDescription("");
    }
  };

  return (
    <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-5 shadow-lg flex flex-col justify-between h-full hover:border-slate-800 transition-all">
      <div>
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-800/60">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <PlusCircle className="w-4 h-4 text-emerald-400" /> Tambah Transaksi
          </h4>
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider">Formulir</span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* 1. Transaction Type Toggle */}
          <div className="grid grid-cols-2 gap-3.5">
            <button
              type="button"
              onClick={() => setType("Pemasukan")}
              className={`flex items-center justify-center gap-2 py-2 px-3 border rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                type === "Pemasukan"
                  ? "bg-emerald-950/30 border-emerald-500/50 text-emerald-400 shadow-[0_0_10px_rgba(16,185,129,0.1)]"
                  : "bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-300 hover:bg-slate-800/40"
              }`}
            >
              <ArrowUpCircle className={`w-4 h-4 ${type === "Pemasukan" ? "text-emerald-400" : "text-slate-400"}`} />
              Pemasukan
            </button>
            <button
              type="button"
              onClick={() => setType("Pengeluaran")}
              className={`flex items-center justify-center gap-2 py-2 px-3 border rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                type === "Pengeluaran"
                  ? "bg-rose-950/30 border-rose-500/50 text-rose-400 shadow-[0_0_10px_rgba(239,68,68,0.1)]"
                  : "bg-slate-900/60 border-slate-800/80 text-slate-400 hover:text-slate-300 hover:bg-slate-800/40"
              }`}
            >
              <ArrowDownCircle className={`w-4 h-4 ${type === "Pengeluaran" ? "text-rose-400" : "text-slate-400"}`} />
              Pengeluaran
            </button>
          </div>

          {/* 2. Group Inputs */}
          <div className="space-y-3">
            {/* Tanggal */}
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Tanggal</label>
              <div className="relative">
                <Calendar className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800/80 focus:border-emerald-500/60 rounded-xl py-2 pl-9.5 pr-4 text-sm text-slate-100 outline-none transition-all placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500/10"
                />
              </div>
            </div>

            {/* Jumlah */}
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Jumlah (Rp)</label>
              <div className="relative">
                <CreditCard className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="number"
                  placeholder="Contoh: 100000"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  min="1"
                  className="w-full bg-slate-950 border border-slate-800/80 focus:border-emerald-500/60 rounded-xl py-2 pl-9.5 pr-4 text-sm text-slate-100 outline-none transition-all placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500/10"
                />
              </div>
            </div>

            {/* Kategori */}
            <div>
              <div className="flex justify-between items-center mb-1">
                <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Kategori</label>
                <span className="text-[10px] text-slate-500 flex items-center gap-1"><Sparkles className="w-3 h-3 text-emerald-400" /> Klik cepat</span>
              </div>
              <div className="relative mb-2">
                <Tag className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Contoh: Makanan, Gaji, Tabungan"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  required
                  className="w-full bg-slate-950 border border-slate-800/80 focus:border-emerald-500/60 rounded-xl py-2 pl-9.5 pr-4 text-sm text-slate-100 outline-none transition-all placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500/10"
                />
              </div>

              {/* Quick Suggestion Pills */}
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {quickCategories
                  .filter((item) => item.type === type)
                  .map((item, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setCategory(item.name)}
                      className={`text-[10px] font-bold px-2 py-1 rounded-lg border cursor-pointer hover:brightness-110 active:scale-95 transition-all ${item.color}`}
                    >
                      {item.name}
                    </button>
                  ))}
              </div>
            </div>

            {/* Keterangan */}
            <div>
              <label className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-1 block">Keterangan (Opsional)</label>
              <div className="relative">
                <FileText className="absolute left-3.5 top-2.5 w-4 h-4 text-slate-500" />
                <input
                  type="text"
                  placeholder="Catatan tambahan..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800/80 focus:border-emerald-500/60 rounded-xl py-2 pl-9.5 pr-4 text-sm text-slate-100 outline-none transition-all placeholder:text-slate-600 focus:ring-1 focus:ring-emerald-500/10"
                />
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isLoading}
            className={`w-full mt-2 font-bold text-sm text-white py-2.5 px-4 rounded-xl shadow-lg border border-transparent flex items-center justify-center gap-2 cursor-pointer transition-all ${
              isLoading
                ? "bg-slate-800 text-slate-400 border-slate-700 cursor-not-allowed"
                : type === "Pemasukan"
                ? "bg-emerald-600 hover:bg-emerald-500 active:scale-[98%] shadow-emerald-500/10 hover:shadow-emerald-500/20"
                : "bg-rose-600 hover:bg-rose-500 active:scale-[98%] shadow-rose-500/10 hover:shadow-rose-500/20"
            }`}
          >
            {isLoading ? (
              <>
                <svg className="animate-spin h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                </svg>
                Memproses...
              </>
            ) : (
              "Simpan Transaksi"
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
