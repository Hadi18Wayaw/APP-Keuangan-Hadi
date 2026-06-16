import React from "react";
import { Transaction } from "../types";
import { BarChart3, PieChart, Sparkles, TrendingUp, TrendingDown } from "lucide-react";

interface BentoChartProps {
  transactions: Transaction[];
}

export default function BentoChart({ transactions }: BentoChartProps) {
  // 1. Calculate stats
  const totalPemasukan = transactions
    .filter((tx) => tx.type === "Pemasukan")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalPengeluaran = transactions
    .filter((tx) => tx.type === "Pengeluaran")
    .reduce((sum, tx) => sum + tx.amount, 0);

  const totalAll = totalPemasukan + totalPengeluaran;
  
  const pemasukanPercentage = totalAll > 0 ? (totalPemasukan / totalAll) * 100 : 0;
  const pengeluaranPercentage = totalAll > 0 ? (totalPengeluaran / totalAll) * 100 : 0;

  // 2. Category distributions
  const categoriesMap: { [key: string]: { Pemasukan: number; Pengeluaran: number } } = {};
  transactions.forEach((tx) => {
    const cat = tx.category.trim();
    if (!categoriesMap[cat]) {
      categoriesMap[cat] = { Pemasukan: 0, Pengeluaran: 0 };
    }
    if (tx.type === "Pemasukan") {
      categoriesMap[cat].Pemasukan += tx.amount;
    } else {
      categoriesMap[cat].Pengeluaran += tx.amount;
    }
  });

  const categoriesSorted = Object.entries(categoriesMap)
    .map(([name, val]) => ({
      name,
      total: val.Pemasukan + val.Pengeluaran,
      pemasukan: val.Pemasukan,
      pengeluaran: val.Pengeluaran,
    }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 5); // top 5 categories

  const maxCategoryAmount = categoriesSorted.length > 0 ? Math.max(...categoriesSorted.map((c) => c.total)) : 1;

  // Formatting currency
  const formatRupiah = (num: number) => {
    return new Intl.NumberFormat("id-ID", {
      style: "currency",
      currency: "IDR",
      maximumFractionDigits: 0,
    }).format(num);
  };

  // SVG calculations for a clean donut/pie chart
  const radius = 35;
  const circumference = 2 * Math.PI * radius;
  const strokePemasukan = (pemasukanPercentage / 100) * circumference;
  const strokePengeluaran = (pengeluaranPercentage / 100) * circumference;

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
      {/* Box 1: Donut Summary Chart */}
      <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
        <div className="flex items-center justify-between mb-4">
          <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
            <PieChart className="w-4 h-4 text-cyan-400" /> Rasio Cashflow
          </h4>
          <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full">
            Proporsi
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 py-2">
          {totalAll === 0 ? (
            <div className="w-32 h-32 rounded-full border border-dashed border-slate-800 flex items-center justify-center text-center p-3">
              <span className="text-xs text-slate-500">Belum ada data untuk ditampilkan</span>
            </div>
          ) : (
            <div className="relative w-32 h-32 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                {/* Background arc */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="transparent"
                  stroke="#1e293b"
                  strokeWidth="8"
                />
                {/* Pemasukan arc */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="transparent"
                  stroke="url(#pemasukanGrad)"
                  strokeWidth="10"
                  strokeDasharray={`${strokePemasukan} ${circumference}`}
                  strokeLinecap="round"
                />
                {/* Pengeluaran arc */}
                <circle
                  cx="50"
                  cy="50"
                  r={radius}
                  fill="transparent"
                  stroke="url(#pengeluaranGrad)"
                  strokeWidth="10"
                  strokeDasharray={`${strokePengeluaran} ${circumference}`}
                  strokeDashoffset={-strokePemasukan}
                  strokeLinecap="round"
                />

                {/* SVG Definitions for Gradients */}
                <defs>
                  <linearGradient id="pemasukanGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#10b981" />
                    <stop offset="100%" stopColor="#059669" />
                  </linearGradient>
                  <linearGradient id="pengeluaranGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" stopColor="#ef4444" />
                    <stop offset="100%" stopColor="#dc2626" />
                  </linearGradient>
                </defs>
              </svg>
              {/* Inner details */}
              <div className="absolute flex flex-col items-center">
                <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">Net</span>
                <span className={`text-xs font-bold ${
                  totalPemasukan - totalPengeluaran >= 0 ? "text-emerald-400" : "text-rose-400"
                }`}>
                  {totalPemasukan - totalPengeluaran >= 0 ? "+" : ""}
                  {Math.round(((totalPemasukan - totalPengeluaran) / (totalAll || 1)) * 100)}%
                </span>
              </div>
            </div>
          )}

          <div className="flex-1 w-full space-y-3.5">
            <div>
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block shadow-[0_0_6px_rgba(16,185,129,0.4)]"></span>
                  Pemasukan
                </span>
                <span className="text-emerald-400 font-semibold">{pemasukanPercentage.toFixed(0)}%</span>
              </div>
              <p className="text-sm font-bold text-slate-200">{formatRupiah(totalPemasukan)}</p>
            </div>

            <div className="pt-2 border-t border-slate-900">
              <div className="flex justify-between items-center text-xs mb-1">
                <span className="text-slate-400 flex items-center gap-1.5 font-medium">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block shadow-[0_0_6px_rgba(239,68,68,0.4)]"></span>
                  Pengeluaran
                </span>
                <span className="text-rose-400 font-semibold">{pengeluaranPercentage.toFixed(0)}%</span>
              </div>
              <p className="text-sm font-bold text-slate-200">{formatRupiah(totalPengeluaran)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Box 2: Category Breakdown Bar Chart */}
      <div className="bg-[#121620] border border-slate-800/80 rounded-2xl p-5 shadow-lg flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between mb-4">
            <h4 className="flex items-center gap-2 text-sm font-semibold text-slate-200">
              <BarChart3 className="w-4 h-4 text-purple-400" /> Kategori Terpopuler
            </h4>
            <span className="text-[10px] uppercase font-bold text-slate-500 tracking-wider bg-slate-900 border border-slate-800 px-2 py-0.5 rounded-full flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-yellow-400" /> Distribusi
            </span>
          </div>

          {categoriesSorted.length === 0 ? (
            <div className="h-32 border border-dashed border-slate-800 rounded-xl flex items-center justify-center text-slate-500 text-xs">
              Belum ada data kategori
            </div>
          ) : (
            <div className="space-y-4 py-1">
              {categoriesSorted.map((cat, idx) => {
                const percentage = (cat.total / maxCategoryAmount) * 100;
                return (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between items-center text-xs">
                      <span className="text-slate-300 font-medium capitalize">{cat.name}</span>
                      <span className="text-slate-400 font-mono text-[11px]">
                        {formatRupiah(cat.total)}
                      </span>
                    </div>
                    <div className="w-full bg-slate-900 h-2.5 rounded-full overflow-hidden border border-slate-800/40 relative">
                      {/* Split visual bar reflecting income vs expense if both exist */}
                      <div className="flex h-full w-full">
                        {cat.pemasukan > 0 && (
                          <div
                            style={{ width: `${(cat.pemasukan / cat.total) * percentage}%` }}
                            className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full rounded-l-full shadow-[0_0_4px_rgba(16,185,129,0.3)]"
                          ></div>
                        )}
                        {cat.pengeluaran > 0 && (
                          <div
                            style={{ width: `${(cat.pengeluaran / cat.total) * percentage}%` }}
                            className={`bg-gradient-to-r from-rose-500 to-pink-500 h-full shadow-[0_0_4px_rgba(239,68,68,0.3)] ${
                              cat.pemasukan === 0 ? "rounded-l-full" : ""
                            } rounded-r-full`}
                          ></div>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
