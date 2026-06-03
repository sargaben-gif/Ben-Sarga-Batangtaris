import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  Cell,
  PieChart,
  Pie,
} from "recharts";
import { SalesRecord } from "../types";
import { TrendingUp, Award, BarChart3, PieChartIcon, Target } from "lucide-react";

interface AnalyticsChartsProps {
  records: SalesRecord[];
}

// Colors for Pie and Bar charts - a modern, cohesive professional palette
const CHART_COLORS = [
  "#2563eb", // Blue 600
  "#10b981", // Emerald 500
  "#f59e0b", // Amber 500
  "#8b5cf6", // Violet 500
  "#ec4899", // Pink 500
  "#14b8a6", // Teal 500
];

export default function AnalyticsCharts({ records }: AnalyticsChartsProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "products" | "agents">("overview");

  // Helper: parse Indonesian date DD/MM/YYYY to numeric timestamp for sorting
  const parseDateStr = (dateStr: string): number => {
    try {
      const parts = dateStr.split("/");
      if (parts.length === 3) {
        return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0])).getTime();
      }
      const test = new Date(dateStr).getTime();
      return isNaN(test) ? 0 : test;
    } catch {
      return 0;
    }
  };

  // Helper: Format large Rupiah amounts
  const formatRupiahSimple = (val: number) => {
    if (val >= 1000000) {
      return `Rp ${(val / 1000000).toFixed(1)}M`;
    }
    if (val >= 1000) {
      return `Rp ${(val / 1000).toFixed(0)}rb`;
    }
    return `Rp ${val}`;
  };

  // 1. DATA AGGREGATION: Tren Penjualan Harian
  const dailyDataMap: { [date: string]: { revenue: number; kg: number } } = {};
  records.forEach((r) => {
    const key = r.tanggal;
    if (!dailyDataMap[key]) {
      dailyDataMap[key] = { revenue: 0, kg: 0 };
    }
    dailyDataMap[key].revenue += r.total;
    dailyDataMap[key].kg += r.kg;
  });

  // Sort dates chronologically
  const sortedDates = Object.keys(dailyDataMap).sort((a, b) => parseDateStr(a) - parseDateStr(b));
  const dailyTrendData = sortedDates.map((date) => ({
    tanggal: date,
    "Total Pendapatan (Rp)": dailyDataMap[date].revenue,
    "Volume Terjual (KG)": dailyDataMap[date].kg,
  }));

  // 2. DATA AGGREGATION: Kontribusi Produk Terbanyak
  const productDataMap: { [name: string]: { revenue: number; kg: number } } = {};
  records.forEach((r) => {
    const key = r.namaProduk;
    if (!productDataMap[key]) {
      productDataMap[key] = { revenue: 0, kg: 0 };
    }
    productDataMap[key].revenue += r.total;
    productDataMap[key].kg += r.kg;
  });

  const productData = Object.keys(productDataMap)
    .map((name) => ({
      name,
      revenue: productDataMap[name].revenue,
      kg: Math.round(productDataMap[name].kg * 10) / 10,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  const productVolumeData = [...productData].sort((a, b) => b.kg - a.kg);

  // 3. DATA AGGREGATION: Kinerja FGG Sales Agent
  const salesMap: { [name: string]: { revenue: number; kg: number; txCount: number } } = {};
  records.forEach((r) => {
    const key = r.fggSales;
    if (!salesMap[key]) {
      salesMap[key] = { revenue: 0, kg: 0, txCount: 0 };
    }
    salesMap[key].revenue += r.total;
    salesMap[key].kg += r.kg;
    salesMap[key].txCount += 1;
  });

  const salesAgentData = Object.keys(salesMap)
    .map((name) => ({
      name,
      revenue: salesMap[name].revenue,
      kg: Math.round(salesMap[name].kg * 10) / 10,
      transaksi: salesMap[name].txCount,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  // 4. DATA AGGREGATION: Rasio Metode Pembayaran
  const paymentMap: { [type: string]: number } = {};
  records.forEach((r) => {
    const key = r.paymentType || "Cash";
    paymentMap[key] = (paymentMap[key] || 0) + r.total;
  });

  const paymentData = Object.keys(paymentMap).map((type) => ({
    name: type,
    value: paymentMap[type],
  }));

  // 5. DATA AGGREGATION: Performa Area Manager
  const managerMap: { [name: string]: number } = {};
  records.forEach((r) => {
    const key = r.areaManager || "Default AM";
    managerMap[key] = (managerMap[key] || 0) + r.total;
  });

  const managerData = Object.keys(managerMap).map((name) => ({
    name,
    revenue: managerMap[name],
  })).sort((a, b) => b.revenue - a.revenue);

  // Custom tooltips to present clean information nicely
  const CustomAreaTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-800 text-white p-3 rounded-lg shadow-lg text-xs space-y-1">
          <p className="font-semibold text-slate-300">{label}</p>
          <p className="text-emerald-400">
            Pendapatan: <span className="font-bold">Rp {payload[0].value?.toLocaleString("id-ID")}</span>
          </p>
          {payload[1] && (
            <p className="text-blue-400">
              Volume: <span className="font-bold">{payload[1].value?.toLocaleString("id-ID")} KG</span>
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  const CustomBarTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      const data = payload[0].payload;
      return (
        <div className="bg-slate-900 border border-slate-800 text-white p-3 rounded-lg shadow-lg text-xs space-y-1">
          <p className="font-semibold text-slate-200">{data.name}</p>
          <p className="text-blue-400">
            Pendapatan: <span className="font-bold">Rp {data.revenue?.toLocaleString("id-ID")}</span>
          </p>
          <p className="text-violet-400">
            Volume: <span className="font-bold">{data.kg?.toLocaleString("id-ID")} KG</span>
          </p>
          {data.transaksi !== undefined && (
            <p className="text-amber-400">
              Transaksi: <span className="font-bold">{data.transaksi}</span>
            </p>
          )}
        </div>
      );
    }
    return null;
  };

  const CustomPieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-800 text-white p-2.5 rounded-lg shadow-lg text-xs">
          <p className="font-semibold">{payload[0].name}</p>
          <p className="text-emerald-400 font-bold mt-0.5">
            Rp {payload[0].value?.toLocaleString("id-ID")}
          </p>
        </div>
      );
    }
    return null;
  };

  const CustomPieVolumeTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-slate-900 border border-slate-800 text-white p-2.5 rounded-lg shadow-lg text-xs">
          <p className="font-semibold">{payload[0].name}</p>
          <p className="text-blue-400 font-bold mt-0.5">
            {payload[0].value?.toLocaleString("id-ID")} KG
          </p>
        </div>
      );
    }
    return null;
  };

  return (
    <div id="analytics-sections" className="space-y-6">
      
      {/* Tab navigation */}
      <div id="chart-tabs" className="flex border-b border-slate-100 bg-white rounded-xl p-1.5 shadow-5xs inline-flex w-full sm:w-auto">
        <button
          id="btn-tab-overview"
          onClick={() => setActiveTab("overview")}
          className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-150 flex items-center justify-center space-x-1.5 focus:outline-none ${
            activeTab === "overview"
              ? "bg-blue-50 text-blue-600 shadow-5xs"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <TrendingUp className="w-4 h-4" />
          <span>Tren & Rasio</span>
        </button>
        <button
          id="btn-tab-products"
          onClick={() => setActiveTab("products")}
          className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-150 flex items-center justify-center space-x-1.5 focus:outline-none ${
            activeTab === "products"
              ? "bg-blue-50 text-blue-600 shadow-5xs"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <BarChart3 className="w-4 h-4" />
          <span>Performa Produk</span>
        </button>
        <button
          id="btn-tab-agents"
          onClick={() => setActiveTab("agents")}
          className={`flex-1 sm:flex-initial px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all duration-150 flex items-center justify-center space-x-1.5 focus:outline-none ${
            activeTab === "agents"
              ? "bg-blue-50 text-blue-600 shadow-5xs"
              : "text-slate-500 hover:text-slate-800 hover:bg-slate-50"
          }`}
        >
          <Award className="w-4 h-4" />
          <span>Kinerja Sales</span>
        </button>
      </div>

      {records.length === 0 ? (
        <div className="bg-white border border-slate-100 rounded-2xl p-12 text-center text-slate-400">
          Belum ada data untuk ditampilkan pada grafik.
        </div>
      ) : (
        <div id="active-tab-container">
          
          {/* TAB 1: OVERVIEW (Daily Trend + Payment split) */}
          {activeTab === "overview" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Daily Trend Area Chart */}
              <div id="trend-card" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs lg:col-span-2 space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-sans font-semibold text-slate-800 text-sm md:text-base">Tren Penjualan Harian</h3>
                    <p className="text-xs text-slate-400">Pendapatan dan volume produk terakumulasi per tanggal</p>
                  </div>
                  <TrendingUp className="w-5 h-5 text-slate-300" />
                </div>
                <div className="h-68 sm:h-76 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={dailyTrendData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
                        </linearGradient>
                        <linearGradient id="colorKg" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#2563eb" stopOpacity={0.25} />
                          <stop offset="95%" stopColor="#2563eb" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                      <XAxis dataKey="tanggal" stroke="#94a3b8" fontSize={11} tickLine={false} axisLine={false} />
                      <YAxis
                        yAxisId="left"
                        stroke="#10b981"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={formatRupiahSimple}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        stroke="#2563eb"
                        fontSize={11}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `${v} kg`}
                      />
                      <Tooltip content={<CustomAreaTooltip />} />
                      <Legend verticalAlign="top" height={36} iconType="circle" wrapperStyle={{ fontSize: "11px" }} />
                      <Area
                        yAxisId="left"
                        type="monotone"
                        dataKey="Total Pendapatan (Rp)"
                        stroke="#10b981"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorRevenue)"
                      />
                      <Area
                        yAxisId="right"
                        type="monotone"
                        dataKey="Volume Terjual (KG)"
                        stroke="#2563eb"
                        strokeWidth={2}
                        fillOpacity={1}
                        fill="url(#colorKg)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Payment Type Ratios */}
              <div id="payment-card" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-sans font-semibold text-slate-800 text-sm md:text-base">Metode Pembayaran</h3>
                    <p className="text-xs text-slate-400">Kontribusi nilai transaksi (Rupiah)</p>
                  </div>
                  <PieChartIcon className="w-5 h-5 text-slate-300" />
                </div>
                <div className="h-52 w-full flex items-center justify-center relative">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={paymentData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {paymentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<CustomPieTooltip />} />
                    </PieChart>
                  </ResponsiveContainer>
                  {/* Center metrics overlay */}
                  <div className="absolute inset-x-0 inset-y-0 flex flex-col items-center justify-center pointer-events-none">
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold font-sans">Payment</span>
                    <span className="text-xs text-slate-500 font-medium">Metode Aktif</span>
                  </div>
                </div>

                <div className="space-y-2 mt-2">
                  {paymentData.map((item, index) => {
                    const totalRevenue = paymentData.reduce((acc, curr) => acc + curr.value, 0);
                    const pct = totalRevenue > 0 ? ((item.value / totalRevenue) * 100).toFixed(0) : "0";
                    return (
                      <div key={item.name} className="flex items-center justify-between text-xs text-slate-600">
                        <div className="flex items-center space-x-2">
                          <span
                            className="w-2.5 h-2.5 rounded-full block-inline"
                            style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                          />
                          <span className="font-semibold text-slate-700">{item.name}</span>
                        </div>
                        <span className="text-slate-500">
                          Rp {item.value.toLocaleString("id-ID")} ({pct}%)
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: PRODUCTS (Revenue and Volume Analysis) */}
          {activeTab === "products" && (
            <div className="space-y-6">
              {/* Row 1: Revenue rankings and details */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Product Revenue Bar Chart */}
                <div id="product-chart-card" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-sans font-semibold text-slate-800 text-sm md:text-base">Peringkat Omset Produk</h3>
                      <p className="text-xs text-slate-400">Visualisasi 5 produk dengan nilai transaksi tertinggi (Rupiah)</p>
                    </div>
                    <BarChart3 className="w-5 h-5 text-slate-300" />
                  </div>
                  <div className="h-72 sm:h-80 w-full animate-fade-in">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={productData.slice(0, 5)} margin={{ top: 10, right: 10, left: -15, bottom: 20 }} barSize={35}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis
                          dataKey="name"
                          stroke="#64748b"
                          fontSize={10}
                          tickLine={false}
                          axisLine={false}
                          angle={-10}
                          textAnchor="end"
                        />
                        <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={formatRupiahSimple} />
                        <Tooltip content={<CustomBarTooltip />} />
                        <Bar dataKey="revenue" fill="#2563eb" radius={[5, 5, 0, 0]}>
                          {productData.slice(0, 5).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Top Products detailed Table List */}
                <div id="product-table-card" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-sans font-semibold text-slate-800 text-sm md:text-base">Kontribusi Rincian Produk</h3>
                      <p className="text-xs text-slate-400">Rincian nilai omset dan volume (KG)</p>
                    </div>
                    <Award className="w-5 h-5 text-slate-300" />
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-3 pr-1 max-h-80 text-xs md:text-sm">
                    {productData.map((item, idx) => (
                      <div key={item.name} className="flex flex-col border-b border-slate-50 last:border-b-0 pb-2.5 last:pb-0">
                        <div className="flex justify-between font-semibold text-slate-800 mb-1">
                          <span className="truncate max-w-[180px]" title={item.name}>{idx + 1}. {item.name}</span>
                          <span className="text-blue-700">Rp {item.revenue.toLocaleString("id-ID")}</span>
                        </div>
                        <div className="flex justify-between text-xs text-slate-500">
                          <span>Volume: {item.kg.toLocaleString("id-ID")} KG</span>
                          <span>Rata-Rata: Rp {Math.round(item.revenue / (item.kg || 1)).toLocaleString("id-ID")}/KG</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Row 2: Volume distribution and volume comparison bar chart */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Product Volume Donut Chart */}
                <div id="product-volume-donut-card" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs flex flex-col justify-between space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-sans font-semibold text-slate-800 text-sm md:text-base">Proporsi Volume Produk</h3>
                      <p className="text-xs text-slate-400">Kontribusi volume penjualan produk (KG)</p>
                    </div>
                    <PieChartIcon className="w-5 h-5 text-slate-300" />
                  </div>
                  <div className="h-52 w-full flex items-center justify-center relative">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={productVolumeData.slice(0, 6)}
                          cx="50%"
                          cy="50%"
                          innerRadius={55}
                          outerRadius={75}
                          paddingAngle={4}
                          dataKey="kg"
                        >
                          {productVolumeData.slice(0, 6).map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip content={<CustomPieVolumeTooltip />} />
                      </PieChart>
                    </ResponsiveContainer>
                    {/* Center metrics overlay */}
                    <div className="absolute inset-x-0 inset-y-0 flex flex-col items-center justify-center pointer-events-none">
                      <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold font-sans">Volume</span>
                      <span className="text-xs text-slate-500 font-medium">Distribusi KG</span>
                    </div>
                  </div>

                  <div className="space-y-2 mt-2">
                    {productVolumeData.slice(0, 5).map((item, index) => {
                      const totalVolumeKg = productVolumeData.reduce((acc, curr) => acc + curr.kg, 0);
                      const pct = totalVolumeKg > 0 ? ((item.kg / totalVolumeKg) * 100).toFixed(0) : "0";
                      return (
                        <div key={item.name} className="flex items-center justify-between text-xs text-slate-600">
                          <div className="flex items-center space-x-2">
                            <span
                              className="w-2.5 h-2.5 rounded-full block-inline"
                              style={{ backgroundColor: CHART_COLORS[index % CHART_COLORS.length] }}
                            />
                            <span className="font-semibold text-slate-700 truncate max-w-[120px]" title={item.name}>{item.name}</span>
                          </div>
                          <span className="text-slate-500 font-mono">
                            {item.kg.toLocaleString("id-ID")} KG ({pct}%)
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Product Volume Bar Chart */}
                <div id="product-volume-bar-card" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs lg:col-span-2 space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="font-sans font-semibold text-slate-800 text-sm md:text-base">Grafik Volume Terjual (KG)</h3>
                      <p className="text-xs text-slate-400 font-normal">Perbandingan total berat produk terjual dalam satuan kilogram (KG)</p>
                    </div>
                    <BarChart3 className="w-5 h-5 text-slate-300" />
                  </div>
                  <div className="h-72 sm:h-80 w-full animate-fade-in">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={productVolumeData} margin={{ top: 10, right: 10, left: -15, bottom: 20 }} barSize={35}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                        <XAxis
                          dataKey="name"
                          stroke="#64748b"
                          fontSize={10}
                          tickLine={false}
                          axisLine={false}
                          angle={-10}
                          textAnchor="end"
                        />
                        <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={(v) => `${v} kg`} />
                        <Tooltip content={<CustomBarTooltip />} />
                        <Bar dataKey="kg" fill="#3b82f6" radius={[5, 5, 0, 0]}>
                          {productVolumeData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={CHART_COLORS[(index + 1) % CHART_COLORS.length]} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AGENTS (Sales leaderboards & AM contribution) */}
          {activeTab === "agents" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Sales Agents Rankings */}
              <div id="agents-rank-card" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-sans font-semibold text-slate-800 text-sm md:text-base">Kinerja FGG Sales</h3>
                    <p className="text-xs text-slate-400">Total nilai omset per agen penjualan</p>
                  </div>
                  <Target className="w-5 h-5 text-slate-300" />
                </div>
                <div className="h-68 w-full animate-fade-in">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={salesAgentData} layout="vertical" margin={{ top: 10, right: 10, left: 10, bottom: 10 }} barSize={16}>
                      <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                      <XAxis type="number" stroke="#64748b" fontSize={11} tickLine={false} axisLine={false} tickFormatter={formatRupiahSimple} />
                      <YAxis dataKey="name" type="category" stroke="#1e293b" fontSize={11} tickLine={false} axisLine={false} width={100} />
                      <Tooltip content={<CustomBarTooltip />} />
                      <Bar dataKey="revenue" fill="#10b981" radius={[0, 4, 4, 0]}>
                        {salesAgentData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={CHART_COLORS[(index + 1) % CHART_COLORS.length]} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Area Manager Performance */}
              <div id="manager-card" className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="font-sans font-semibold text-slate-800 text-sm md:text-base">Klaster Area Manager</h3>
                    <p className="text-xs text-slate-400">Total transaksi yang diarsip per wilayah manager</p>
                  </div>
                  <Target className="w-5 h-5 text-slate-300" />
                </div>
                
                <div className="space-y-4 mt-2">
                  {managerData.map((item, idx) => {
                    const totalAM = managerData.reduce((acc, curr) => acc + curr.revenue, 0);
                    const pct = totalAM > 0 ? (item.revenue / totalAM) * 100 : 0;
                    return (
                      <div key={item.name} className="space-y-1.5">
                        <div className="flex items-center justify-between text-xs text-slate-700">
                          <span className="font-semibold text-slate-800 flex items-center">
                            <span className="w-4 h-4 rounded-full bg-slate-100 text-slate-600 flex items-center justify-center text-[10px] font-bold mr-1.5">
                              {idx + 1}
                            </span>
                            {item.name}
                          </span>
                          <span className="font-semibold text-blue-700">
                            Rp {item.revenue.toLocaleString("id-ID")} ({pct.toFixed(0)}%)
                          </span>
                        </div>
                        
                        {/* Custom progress bar */}
                        <div className="w-full h-2.5 bg-slate-150 rounded-full overflow-hidden">
                          <div
                            className="h-full rounded-full bg-blue-600 transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

            </div>
          )}

        </div>
      )}

    </div>
  );
}
