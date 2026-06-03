import React from "react";
import { TrendingUp, ShoppingBag, Scale, DollarSign, Award } from "lucide-react";
import { DashboardStats } from "../types";

interface MetricCardsProps {
  stats: DashboardStats;
}

export default function MetricCards({ stats }: MetricCardsProps) {
  return (
    <div id="metrics-grid" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 md:gap-5">
      
      {/* 1. Total Pendapatan */}
      <div id="metric-revenue" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex items-center justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase font-sans">Total Pendapatan</p>
          <h3 className="text-xl md:text-2xl font-bold text-slate-800">
            Rp {stats.totalRevenue.toLocaleString("id-ID")}
          </h3>
          <p className="text-xs text-emerald-600 flex items-center">
            <span className="flex items-center justify-center w-3.5 h-3.5 rounded-full bg-emerald-50 mr-1.5">&#9650;</span>
            omset kotor terakumulasi
          </p>
        </div>
        <div className="p-3.5 bg-emerald-50 text-emerald-600 rounded-2xl flex-shrink-0">
          <DollarSign className="w-6 h-6" />
        </div>
      </div>

      {/* 2. Total Volume */}
      <div id="metric-volume" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex items-center justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase font-sans">Volume Terjual</p>
          <h3 className="text-xl md:text-2xl font-bold text-slate-800">
            {stats.totalKg.toLocaleString("id-ID")} <span className="text-sm font-semibold text-slate-500">KG</span>
          </h3>
          <p className="text-xs text-blue-600 flex items-center">
            <span className="flex items-center justify-center w-3.5 h-3.5 rounded-full bg-blue-50 mr-1.5">&#9650;</span>
            total muat barang
          </p>
        </div>
        <div className="p-3.5 bg-blue-50 text-blue-600 rounded-2xl flex-shrink-0">
          <Scale className="w-6 h-6" />
        </div>
      </div>

      {/* 3. Jumlah Transaksi */}
      <div id="metric-transactions" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex items-center justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase font-sans">Jumlah Transaksi</p>
          <h3 className="text-xl md:text-2xl font-bold text-slate-800">
            {stats.transactionCount.toLocaleString("id-ID")} <span className="text-xs font-semibold text-slate-400">checkout</span>
          </h3>
          <p className="text-xs text-amber-600 flex items-center">
            <span className="flex items-center justify-center w-3.5 h-3.5 rounded-full bg-amber-50 mr-1.5">&#10003;</span>
            nota transaksi aktif
          </p>
        </div>
        <div className="p-3.5 bg-amber-50 text-amber-600 rounded-2xl flex-shrink-0">
          <ShoppingBag className="w-6 h-6" />
        </div>
      </div>

      {/* 4. Harga Rata-Rata */}
      <div id="metric-avg-price" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex items-center justify-between">
        <div className="space-y-1.5">
          <p className="text-xs font-semibold text-slate-400 tracking-wider uppercase font-sans">Rata-Rata Harga</p>
          <h3 className="text-xl md:text-2xl font-bold text-slate-800">
            Rp {stats.avgPricePerKg.toLocaleString("id-ID")}<span className="text-xs font-medium text-slate-400">/KG</span>
          </h3>
          <p className="text-xs text-purple-600 flex items-center">
            <span className="flex items-center justify-center w-3.5 h-3.5 rounded-full bg-purple-50 mr-1.5">&#10148;</span>
            bobot rata-rata produk
          </p>
        </div>
        <div className="p-3.5 bg-purple-50 text-purple-600 rounded-2xl flex-shrink-0">
          <TrendingUp className="w-6 h-6" />
        </div>
      </div>

    </div>
  );
}
