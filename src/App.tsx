import React, { useState, useEffect, useRef } from "react";
import {
  RefreshCw,
  Search,
  Filter,
  Plus,
  FileSpreadsheet,
  Download,
  RotateCcw,
  AlertCircle,
  Database,
  Calendar,
  Layers,
  ArrowUpDown,
  TrendingUp,
} from "lucide-react";
import { SalesRecord, FilterState, DashboardStats } from "./types";
import {
  INITIAL_DEMO_DATA,
  parseCSV,
  convertCsvToRecords,
  extractSpreadsheetId,
  buildGSheetCsvUrl,
} from "./data";
import MetricCards from "./components/MetricCards";
import AnalyticsCharts from "./components/AnalyticsCharts";
import AddRecordModal from "./components/AddRecordModal";
import CsvInstructions from "./components/CsvInstructions";
import {
  initAuth,
  googleSignIn,
  logout,
  getAccessToken,
  fetchGoogleSheetSecurely,
} from "./lib/googleAuth";
import { User } from "firebase/auth";

export default function App() {
  // Source State: "demo" | "gsheet"
  const [dataSource, setDataSource] = useState<"demo" | "gsheet">("demo");
  
  // All records (either initial demo or fetched from GSheet)
  const [allRecords, setAllRecords] = useState<SalesRecord[]>(INITIAL_DEMO_DATA);
  const [localManualRecords, setLocalManualRecords] = useState<SalesRecord[]>([]);

  // Google Authentication Session
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [authChecking, setAuthChecking] = useState(true);

  // Google Sheet integration configs
  // Default URL to show a quick guideline / user can type their own share url
  const [gsheetUrl, setGsheetUrl] = useState("");
  const [sheetName, setSheetName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [lastSynced, setLastSynced] = useState<string | null>(null);

  // Auto-refresh configuration (real-time interval in seconds: 0 = Off, 30, 60, 300)
  const [refreshInterval, setRefreshInterval] = useState<number>(0);
  const [countdown, setCountdown] = useState<number>(0);
  const refreshTimerRef = useRef<NodeJS.Timeout | null>(null);
  const countdownTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Modal active
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Sort columns in table
  const [sortField, setSortField] = useState<keyof SalesRecord>("tanggal");
  const [sortAsc, setSortAsc] = useState(false);

  // Filter States
  const [filters, setFilters] = useState<FilterState>({
    startDate: "",
    endDate: "",
    namaProduk: "",
    fggSales: "",
    paymentType: "",
    areaManager: "",
    searchQuery: "",
  });

  // Unique options for filter select dropdowns (derived from all available items)
  const [filterOptions, setFilterOptions] = useState<{
    products: string[];
    sales: string[];
    managers: string[];
    payments: string[];
  }>({
    products: [],
    sales: [],
    managers: [],
    payments: [],
  });

  // Calculate unique filter selections when all records / manual records change
  useEffect(() => {
    const combined = [...allRecords, ...localManualRecords];
    const products = Array.from(new Set(combined.map((r) => r.namaProduk).filter(Boolean))).sort();
    const sales = Array.from(new Set(combined.map((r) => r.fggSales).filter(Boolean))).sort();
    const managers = Array.from(new Set(combined.map((r) => r.areaManager).filter(Boolean))).sort();
    const payments = Array.from(new Set(combined.map((r) => r.paymentType || "Cash").filter(Boolean))).sort();

    setFilterOptions({ products, sales, managers, payments });
  }, [allRecords, localManualRecords]);

  // Initialize Auth state on mount
  useEffect(() => {
    const unsubscribe = initAuth(
      (user, token) => {
        setGoogleUser(user);
        setAuthChecking(false);
      },
      () => {
        setGoogleUser(null);
        setAuthChecking(false);
      }
    );
    return () => {
      unsubscribe();
    };
  }, []);

  const handleGoogleSignIn = async () => {
    setIsLoading(true);
    setFetchError(null);
    try {
      const result = await googleSignIn();
      if (result) {
        setGoogleUser(result.user);
        // If they already have a gsheet url entered, sync it automatically
        if (gsheetUrl.trim()) {
          setTimeout(() => fetchGoogleSheetData(true), 300);
        }
      }
    } catch (err: any) {
      setFetchError(err?.message || "Gagal masuk dengan Google.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignOut = async () => {
    try {
      await logout();
      setGoogleUser(null);
    } catch (err: any) {
      console.error(err);
    }
  };

  // Core Google Sheet fetch worker
  const fetchGoogleSheetData = async (shouldShowLoader = true) => {
    if (!gsheetUrl.trim()) {
      setFetchError("Silakan tempelkan URL browser Google Sheet Anda terlebih dahulu.");
      return;
    }

    const info = extractSpreadsheetId(gsheetUrl);
    if (!info) {
      setFetchError(
        "URL Google Sheet tidak valid. Pastikan menyalin URL edit spreadsheet, contoh: https://docs.google.com/spreadsheets/d/.../edit"
      );
      return;
    }

    if (shouldShowLoader) {
      setIsLoading(true);
    }
    setFetchError(null);

    try {
      let records: SalesRecord[] = [];
      const token = getAccessToken();

      if (token) {
        // Clean Authenticated access via Sheets API v4
        const result = await fetchGoogleSheetSecurely(info.id, sheetName);
        const values = result.values;
        if (values.length < 2) {
          throw new Error(`Spreadsheet "${result.sheetTitle}" kosong atau tidak memiliki baris data header.`);
        }
        records = convertCsvToRecords(values);
      } else {
        // Fallback to Public CSV Endpoint
        const csvEndpoint = buildGSheetCsvUrl(info.id, sheetName.trim() || info.sheetName);
        const response = await fetch(csvEndpoint);
        if (!response.ok) {
          throw new Error(
            `Gagal mengambil data: HTTP ${response.status}. Jika spreadsheet Anda dibatasi (Private), silakan klik tombol "Masuk dengan Google" di atas!`
          );
        }
        const csvText = await response.text();
        const parsedRows = parseCSV(csvText);
        if (parsedRows.length < 2) {
          throw new Error("Spreadsheet kosong atau tidak memiliki baris data header.");
        }
        records = convertCsvToRecords(parsedRows);
      }

      if (records.length === 0) {
        throw new Error(
          "Gagal memetakan data kolom. Pastikan nama kolom sesuai panduan di bawah."
        );
      }

      setAllRecords(records);
      setDataSource("gsheet");
      setLastSynced(new Date().toLocaleTimeString("id-ID"));
      setCountdown(refreshInterval); // reset countdown
    } catch (err: any) {
      console.error(err);
      setFetchError(err?.message || "Kesalahan saat mengambil data Google Sheet.");
    } finally {
      setIsLoading(false);
    }
  };

  // Set up auto-refresh timer loop
  useEffect(() => {
    // Clear any existing registers
    if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
    if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);

    if (refreshInterval > 0 && dataSource === "gsheet" && gsheetUrl) {
      setCountdown(refreshInterval);
      
      // Background worker fetch interval
      refreshTimerRef.current = setInterval(() => {
        fetchGoogleSheetData(false);
      }, refreshInterval * 1000);

      // UI countdown ticker
      countdownTimerRef.current = setInterval(() => {
        setCountdown((prev) => (prev > 1 ? prev - 1 : refreshInterval));
      }, 1000);
    }

    return () => {
      if (refreshTimerRef.current) clearInterval(refreshTimerRef.current);
      if (countdownTimerRef.current) clearInterval(countdownTimerRef.current);
    };
  }, [refreshInterval, dataSource, gsheetUrl, sheetName]);

  // Handle manual additions
  const handleAddNewManualRecord = (record: SalesRecord) => {
    setLocalManualRecords((prev) => [record, ...prev]);
  };

  // Convert "DD/MM/YYYY" to sortable timestamp or Date object
  const parseRowDate = (dStr: string): Date => {
    try {
      const parts = dStr.split("/");
      if (parts.length === 3) {
        return new Date(parseInt(parts[2]), parseInt(parts[1]) - 1, parseInt(parts[0]));
      }
      return new Date(dStr);
    } catch {
      return new Date();
    }
  };

  // Reset Filters
  const handleResetFilters = () => {
    setFilters({
      startDate: "",
      endDate: "",
      namaProduk: "",
      fggSales: "",
      paymentType: "",
      areaManager: "",
      searchQuery: "",
    });
  };

  // Export Filtered Dataset to CSV file (Indonesian local layout)
  const handleExportFilteredCSV = () => {
    const dataToExport = filteredRecords;
    if (dataToExport.length === 0) return;

    const headers = [
      "Tanggal",
      "Nama User",
      "Nama Produk",
      "Harga",
      "FGG Sales",
      "Payment Type",
      "Area Manager",
      "KG",
      "Total",
    ];

    const rows = dataToExport.map((r) => [
      r.tanggal,
      `"${r.namaUser.replace(/"/g, '""')}"`,
      `"${r.namaProduk.replace(/"/g, '""')}"`,
      r.harga,
      `"${r.fggSales.replace(/"/g, '""')}"`,
      r.paymentType,
      `"${r.areaManager.replace(/"/g, '""')}"`,
      r.kg,
      r.total,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8," +
      [headers.join(","), ...rows.map((row) => row.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `penjualan_filtered_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter and sort records
  const getFilteredAndSortedRecords = (): SalesRecord[] => {
    const combined = [...allRecords, ...localManualRecords];
    
    // 1. Filter elements
    const result = combined.filter((r) => {
      // Date Range Match
      if (filters.startDate) {
        const rowDate = parseRowDate(r.tanggal);
        const filterStart = new Date(filters.startDate);
        filterStart.setHours(0, 0, 0, 0);
        if (rowDate < filterStart) return false;
      }
      if (filters.endDate) {
        const rowDate = parseRowDate(r.tanggal);
        const filterEnd = new Date(filters.endDate);
        filterEnd.setHours(23, 59, 59, 999);
        if (rowDate > filterEnd) return false;
      }

      // Dropdown matchers (exact if provided)
      if (filters.namaProduk && r.namaProduk !== filters.namaProduk) return false;
      if (filters.fggSales && r.fggSales !== filters.fggSales) return false;
      if (filters.paymentType && r.paymentType !== filters.paymentType) return false;
      if (filters.areaManager && r.areaManager !== filters.areaManager) return false;

      // Text/Fuzzy Search Query matches User, Product, or Sales
      if (filters.searchQuery) {
        const q = filters.searchQuery.toLowerCase();
        const matchesUser = r.namaUser.toLowerCase().includes(q);
        const matchesProduct = r.namaProduk.toLowerCase().includes(q);
        const matchesSales = r.fggSales.toLowerCase().includes(q);
        const matchesManager = r.areaManager.toLowerCase().includes(q);
        if (!matchesUser && !matchesProduct && !matchesSales && !matchesManager) return false;
      }

      return true;
    });

    // 2. Sort elements
    return result.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (sortField === "tanggal") {
        const tA = parseRowDate(a.tanggal).getTime();
        const tB = parseRowDate(b.tanggal).getTime();
        return sortAsc ? tA - tB : tB - tA;
      }

      if (typeof valA === "string") {
        const sA = (valA as string).toLowerCase();
        const sB = (valB as string).toLowerCase();
        return sortAsc ? sA.localeCompare(sB) : sB.localeCompare(sA);
      } else {
        const nA = valA as number;
        const nB = valB as number;
        return sortAsc ? nA - nB : nB - nA;
      }
    });
  };

  const filteredRecords = getFilteredAndSortedRecords();

  // Compute Core Summary Statistics from active filtered set
  const getStats = (): DashboardStats => {
    let totalRevenue = 0;
    let totalKg = 0;
    const transactionCount = filteredRecords.length;

    filteredRecords.forEach((r) => {
      totalRevenue += r.total;
      totalKg += r.kg;
    });

    const avgPricePerKg = totalKg > 0 ? Math.round(totalRevenue / totalKg) : 0;

    return {
      totalRevenue,
      totalKg: Math.round(totalKg * 10) / 10,
      transactionCount,
      avgPricePerKg,
    };
  };

  const stats = getStats();

  const toggleSort = (field: keyof SalesRecord) => {
    if (sortField === field) {
      setSortAsc(!sortAsc);
    } else {
      setSortField(field);
      setSortAsc(true);
    }
  };

  const handleSwitchToDemo = () => {
    setDataSource("demo");
    setAllRecords(INITIAL_DEMO_DATA);
    setFetchError(null);
  };

  return (
    <div id="app-root-container" className="min-h-screen flex flex-col font-sans text-slate-800 bg-[#f8fafc]">
      
      {/* Dynamic Nav-Header */}
      <header id="main-header" className="sticky top-0 bg-white/80 backdrop-blur-md border-b border-slate-100 z-40 px-4 py-3 md:py-4 transition-all">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          
          {/* Logo Brand Title */}
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-600 text-white rounded-2xl shadow-md flex-shrink-0 animate-scale-in">
              <FileSpreadsheet className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <span className="font-display font-bold text-slate-900 tracking-tight text-lg md:text-xl">FGG Sales Dashboard</span>
                {dataSource === "demo" ? (
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-amber-50 text-amber-700 border border-amber-200/50 rounded-full">Demo Mode</span>
                ) : (
                  <span className="text-[10px] font-bold px-2 py-0.5 bg-green-50 text-green-700 border border-green-200/50 rounded-full">Live GSheet</span>
                )}
              </div>
              <p className="text-xs text-slate-500">Pemantauan analisis performa penjualan real-time</p>
            </div>
          </div>

          {/* Quick manual and download Actions */}
          <div className="flex items-center flex-wrap gap-2 sm:self-center">
            
            {dataSource === "gsheet" && (
              <button
                id="btn-switch-to-demo"
                onClick={handleSwitchToDemo}
                className="px-3.5 py-1.5 border border-slate-200 hover:border-slate-300 rounded-xl text-xs font-semibold text-slate-600 bg-white hover:bg-slate-50 focus:outline-none transition-colors"
              >
                Gunakan Demo Data
              </button>
            )}

            <button
              id="btn-open-form-modal"
              onClick={() => setIsModalOpen(true)}
              className="px-3.5 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-semibold shadow-sm flex items-center space-x-1.5 focus:outline-none transition-all active:scale-98"
            >
              <Plus className="w-4 h-4" />
              <span>Input Transaksi</span>
            </button>
          </div>

        </div>
      </header>

      {/* Main Content Body */}
      <main id="main-content" className="flex-1 w-full max-w-7xl mx-auto p-4 md:p-6 space-y-6">
        
        {/* Row 1: GSheet Connection Config Hub */}
        <section id="gsheet-hub" className="bg-white border border-slate-100 rounded-2xl p-4 md:p-5 shadow-xs space-y-4">
          
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-slate-100">
            <div className="flex items-center space-x-2">
              <Database className="w-5 h-5 text-blue-600" />
              <h2 className="font-sans font-bold text-slate-800 text-sm md:text-base">Monev Sumber Data Google Sheets</h2>
            </div>
            
            <div className="flex flex-wrap items-center gap-2">
              {/* Google Authentication Status */}
              {authChecking ? (
                <div className="text-xs text-slate-400 font-medium">Memeriksa status Google...</div>
              ) : googleUser ? (
                <div className="flex items-center space-x-2 bg-emerald-50 text-emerald-800 border border-emerald-100 px-2.5 py-1 rounded-xl text-xs font-semibold animate-fade-in shadow-2xs">
                  {googleUser.photoURL ? (
                    <img
                      src={googleUser.photoURL}
                      alt="Google Avatar"
                      className="w-4.5 h-4.5 rounded-full"
                      referrerPolicy="no-referrer"
                    />
                  ) : (
                    <div className="w-4.5 h-4.5 rounded-full bg-emerald-600 text-white flex items-center justify-center font-bold text-[10px]">
                      G
                    </div>
                  )}
                  <span className="max-w-[140px] md:max-w-[200px] truncate">
                    Terhubung: <strong className="text-emerald-900">{googleUser.displayName || googleUser.email}</strong>
                  </span>
                  <button
                    onClick={handleGoogleSignOut}
                    className="ml-1 px-1.5 py-0.5 bg-emerald-100 hover:bg-red-50 text-emerald-800 hover:text-red-700 hover:border-red-200 border border-emerald-250/20 rounded-md text-[10px] font-bold transition-all cursor-pointer"
                  >
                    Keluar
                  </button>
                </div>
              ) : (
                <button
                  id="btn-google-login-sheet"
                  onClick={handleGoogleSignIn}
                  className="flex items-center space-x-2 px-3 py-1.5 bg-white hover:bg-slate-50 border border-slate-200 hover:border-slate-300 rounded-xl shadow-3xs text-xs font-bold text-slate-700 transition-all active:scale-98 cursor-pointer"
                >
                  <svg className="w-4 h-4 flex-shrink-0" viewBox="0 0 48 48">
                    <path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"></path>
                    <path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.18 7.09-10.36 7.09-17.65z"></path>
                    <path fill="#FBBC05" d="M10.53 28.59c-.48-1.45-.76-2.99-.76-4.59s.27-3.14.76-4.59l-7.98-6.19C.92 16.46 0 20.12 0 24c0 3.88.92 7.54 2.56 10.78l7.97-6.19z"></path>
                    <path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.89-5.81l-7.73-6c-2.15 1.45-4.92 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"></path>
                  </svg>
                  <span>Masuk dengan Google (GSheet Privat)</span>
                </button>
              )}

              {lastSynced && dataSource === "gsheet" && (
                <div className="text-[11px] text-slate-500 flex items-center bg-slate-50 border border-slate-100 px-2.5 py-1 rounded-lg">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-1.5 animate-pulse" />
                  Terakhir: <strong className="ml-1 text-slate-700">{lastSynced}</strong>
                  {refreshInterval > 0 && (
                    <span className="ml-1.5 pl-1.5 border-l border-slate-200 text-blue-600 font-mono text-[10px]">
                      {countdown}s
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-3">
            
            {/* Input URL */}
            <div className="lg:col-span-6">
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Tautan Google Sheets Browser</label>
              <input
                id="input-gsheet-url"
                type="text"
                value={gsheetUrl}
                onChange={(e) => setGsheetUrl(e.target.value)}
                placeholder="Tempel link share Google Sheet Anda (e.g. edit#gid=0)..."
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
              />
            </div>

            {/* Input Sheet Tab Name */}
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Nama GSheet Tab (Opsional)</label>
              <input
                id="input-gsheet-tab"
                type="text"
                value={sheetName}
                onChange={(e) => setSheetName(e.target.value)}
                placeholder="Contoh: Sheet1"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
              />
            </div>

            {/* Auto Refresh timer */}
            <div className="lg:col-span-2">
              <label className="block text-[11px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Interval Real-Time</label>
              <select
                id="select-refresh-interval"
                value={refreshInterval}
                onChange={(e) => setRefreshInterval(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-slate-700"
              >
                <option value={0}>Refresh Manual</option>
                <option value={30}>Setiap 30 Detik</option>
                <option value={60}>Setiap 1 Menit</option>
                <option value={300}>Setiap 5 Menit</option>
              </select>
            </div>

            {/* Hubungkan button */}
            <div className="lg:col-span-2 flex items-end">
              <button
                id="btn-sync-gsheet"
                onClick={() => fetchGoogleSheetData(true)}
                disabled={isLoading}
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 disabled:bg-slate-300 text-white rounded-xl text-sm font-semibold transition-colors flex items-center justify-center space-x-1.5 shadow-5xs"
              >
                <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
                <span>{isLoading ? "Sinkronisasi..." : "Sinkronkan GSheet"}</span>
              </button>
            </div>
          </div>

          {/* Feedback error alert panel */}
          {fetchError && (
            <div id="sync-error-banner" className="p-3 bg-red-50 border border-red-150 rounded-xl flex items-start space-x-2.5 animate-fade-in text-xs md:text-sm text-red-800">
              <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="block font-semibold mb-0.5 text-red-900">Gagal Membaca Spreadsheet</strong>
                {fetchError}
              </div>
            </div>
          )}

          {/* Guidelines on linking */}
          <CsvInstructions />

        </section>

        {/* Row 2: Global Date Filter Panel */}
        <div id="global-date-filter" className="bg-white border border-slate-100 rounded-2xl p-4 md:p-5 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl">
              <Calendar className="w-5 h-5" />
            </div>
            <div>
              <h4 className="font-sans font-bold text-slate-800 text-sm">Filter Periode Transaksi</h4>
              <p className="text-xs text-slate-500">Pilih rentang tanggal untuk menyaring seluruh data dan grafik keuangan</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Start Date */}
            <div className="w-full sm:w-auto">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Mulai Tanggal</label>
              <div className="relative">
                <input
                  type="date"
                  value={filters.startDate}
                  onChange={(e) => setFilters({ ...filters, startDate: e.target.value })}
                  className="w-full sm:w-44 pl-8 pr-2.5 py-1.5 bg-slate-50 hover:bg-slate-100/75 border border-slate-200 hover:border-slate-300 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 text-slate-700 transition-all"
                />
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              </div>
            </div>

            {/* End Date */}
            <div className="w-full sm:w-auto">
              <label className="block text-[10px] font-bold text-slate-400 uppercase mb-1 tracking-wider">Akhir Tanggal</label>
              <div className="relative">
                <input
                  type="date"
                  value={filters.endDate}
                  onChange={(e) => setFilters({ ...filters, endDate: e.target.value })}
                  className="w-full sm:w-44 pl-8 pr-2.5 py-1.5 bg-slate-50 hover:bg-slate-100/75 border border-slate-200 hover:border-slate-300 rounded-lg text-xs font-medium focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 text-slate-700 transition-all"
                />
                <Calendar className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2.5 pointer-events-none" />
              </div>
            </div>

            {/* Clear date filter button */}
            {(filters.startDate || filters.endDate) && (
              <button
                id="btn-clear-date-filter"
                onClick={() => setFilters({ ...filters, startDate: "", endDate: "" })}
                className="self-end px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-lg text-xs font-semibold flex items-center space-x-1.5 transition-all h-[34px] mt-4 sm:mt-0"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reset Tanggal</span>
              </button>
            )}
          </div>
        </div>

        {/* Row 3: Summary Metric Badges */}
        <MetricCards stats={stats} />

        {/* Row 3: Live Visualizations */}
        <AnalyticsCharts records={filteredRecords} />

        {/* Row 4: Filters Console & Data Table Ledger */}
        <section id="table-ledger-section" className="bg-white border border-slate-100 rounded-2xl shadow-xs overflow-hidden flex flex-col">
          
          {/* Section Header */}
          <div className="px-5 py-4 border-b border-slate-100 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h3 className="font-sans font-bold text-slate-800 text-sm md:text-base">Catatan Mutasi Transaksi Terarsip</h3>
              <p className="text-xs text-slate-500">Mencakup {filteredRecords.length} dari {allRecords.length + localManualRecords.length} transaksi penjualan aktif</p>
            </div>
            
            <div className="flex items-center flex-wrap gap-2.5">
              <button
                id="btn-export-csv"
                onClick={handleExportFilteredCSV}
                disabled={filteredRecords.length === 0}
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 flex items-center space-x-1.5 focus:outline-none disabled:bg-slate-50 disabled:text-slate-400"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Ekspor CSV</span>
              </button>

              <button
                id="btn-reset-filters"
                onClick={handleResetFilters}
                className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-lg text-xs font-semibold text-slate-700 flex items-center space-x-1.5 focus:outline-none"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Atur Ulang Filter</span>
              </button>
            </div>
          </div>

          {/* Filters Control Box */}
          <div className="p-5 bg-slate-50/50 border-b border-slate-100 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3.5">
            
            {/* Search Query */}
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-slate-500 mb-1">Cari Kata Kunci</label>
              <div className="relative">
                <input
                  type="text"
                  value={filters.searchQuery}
                  onChange={(e) => setFilters({ ...filters, searchQuery: e.target.value })}
                  placeholder="Cari user, produk, sales, AM..."
                  className="w-full pl-9 pr-3 py-1.5 bg-white border border-slate-200 rounded-lg text-xs md:text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 text-slate-700"
                />
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
              </div>
            </div>

            {/* Nama Produk Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Filter Produk</label>
              <select
                value={filters.namaProduk}
                onChange={(e) => setFilters({ ...filters, namaProduk: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 text-slate-700 truncate"
              >
                <option value="">Semua Produk</option>
                {filterOptions.products.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

            {/* FGG Sales Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Filter FGG Sales</label>
              <select
                value={filters.fggSales}
                onChange={(e) => setFilters({ ...filters, fggSales: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 text-slate-700"
              >
                <option value="">Semua Sales</option>
                {filterOptions.sales.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Area Manager Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Filter Area Manager</label>
              <select
                value={filters.areaManager}
                onChange={(e) => setFilters({ ...filters, areaManager: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 text-slate-700"
              >
                <option value="">Semua Manager</option>
                {filterOptions.managers.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Type Dropdown */}
            <div>
              <label className="block text-xs font-semibold text-slate-500 mb-1">Metode Bayar</label>
              <select
                value={filters.paymentType}
                onChange={(e) => setFilters({ ...filters, paymentType: e.target.value })}
                className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/25 focus:border-blue-500 text-slate-700"
              >
                <option value="">Semua Metode</option>
                {filterOptions.payments.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* ledger table container */}
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left font-sans text-xs md:text-sm border-collapse">
              <thead>
                <tr className="bg-slate-50/75 border-b border-slate-100 text-[11px] font-bold text-slate-400 uppercase tracking-widest">
                  
                  {/* Tanggal */}
                  <th
                    onClick={() => toggleSort("tanggal")}
                    className="p-4 cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center space-x-1 select-none">
                      <span>Tanggal</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>

                  {/* Nama User */}
                  <th
                    onClick={() => toggleSort("namaUser")}
                    className="p-4 cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center space-x-1 select-none">
                      <span>Nama User</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>

                  {/* Produk */}
                  <th
                    onClick={() => toggleSort("namaProduk")}
                    className="p-4 cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center space-x-1 select-none">
                      <span>Nama Produk</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>

                  {/* Harga */}
                  <th
                    onClick={() => toggleSort("harga")}
                    className="p-4 text-right cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center justify-end space-x-1 select-none">
                      <span>Harga</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>

                  {/* KG */}
                  <th
                    onClick={() => toggleSort("kg")}
                    className="p-4 text-right cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center justify-end space-x-1 select-none">
                      <span>KG</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>

                  {/* Total */}
                  <th
                    onClick={() => toggleSort("total")}
                    className="p-4 text-right cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center justify-end space-x-1 select-none">
                      <span>Total</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>

                  {/* FGG Sales */}
                  <th
                    onClick={() => toggleSort("fggSales")}
                    className="p-4 cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center space-x-1 select-none">
                      <span>FGG Sales</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>

                  {/* Area Manager */}
                  <th
                    onClick={() => toggleSort("areaManager")}
                    className="p-4 cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center space-x-1 select-none">
                      <span>Area Manager</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>

                  {/* Payment Type */}
                  <th
                    onClick={() => toggleSort("paymentType")}
                    className="p-4 cursor-pointer hover:bg-slate-100 transition-colors"
                  >
                    <div className="flex items-center space-x-1 select-none">
                      <span>Pembayaran</span>
                      <ArrowUpDown className="w-3 h-3 text-slate-400" />
                    </div>
                  </th>

                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filteredRecords.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="p-12 text-center text-slate-400 text-sm">
                      <div className="flex flex-col items-center justify-center space-y-2">
                        <AlertCircle className="w-8 h-8 text-slate-300" />
                        <p className="font-semibold text-slate-600">Tidak ada penjualan yang cocok.</p>
                        <p className="text-xs text-slate-400">Coba ubah kata kunci pencarian atau sesuaikan rentang filter Anda.</p>
                        <button
                          id="btn-retry-filters"
                          onClick={handleResetFilters}
                          className="mt-2.5 px-4 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-lg transition-colors focus:outline-none"
                        >
                          Atur Ulang Filter
                        </button>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredRecords.map((item) => (
                    <tr
                      key={item.id}
                      className="hover:bg-slate-50/50 transition-colors duration-150 odd:bg-slate-50/15"
                    >
                      {/* Tanggal */}
                      <td className="p-4 font-mono font-medium text-slate-600 whitespace-nowrap">
                        {item.tanggal}
                      </td>

                      {/* Nama User */}
                      <td className="p-4 font-semibold text-slate-800 whitespace-nowrap truncate max-w-[160px]" title={item.namaUser}>
                        {item.namaUser}
                      </td>

                      {/* Nama Produk */}
                      <td className="p-4 text-slate-700 font-medium whitespace-nowrap truncate max-w-[180px]" title={item.namaProduk}>
                        {item.namaProduk}
                      </td>

                      {/* Harga per kg */}
                      <td className="p-4 text-right font-mono text-slate-500 whitespace-nowrap">
                        Rp {item.harga.toLocaleString("id-ID")}
                      </td>

                      {/* KG weight */}
                      <td className="p-4 text-right font-semibold text-slate-800 whitespace-nowrap">
                        {item.kg.toLocaleString("id-ID")}
                      </td>

                      {/* Total cost */}
                      <td className="p-4 text-right font-bold text-blue-700 whitespace-nowrap">
                        Rp {item.total.toLocaleString("id-ID")}
                      </td>

                      {/* FGG Sales */}
                      <td className="p-4 text-slate-700 whitespace-nowrap truncate max-w-[140px]" title={item.fggSales}>
                        {item.fggSales}
                      </td>

                      {/* Area Manager */}
                      <td className="p-4 text-slate-600 text-xs whitespace-nowrap truncate max-w-[140px]" title={item.areaManager}>
                        {item.areaManager}
                      </td>

                      {/* Payment Type Badge */}
                      <td className="p-4 whitespace-nowrap">
                        {item.paymentType === "QRIS" ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-100">
                            QRIS
                          </span>
                        ) : item.paymentType === "Transfer" ? (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-100">
                            Transfer
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-750 border border-slate-200">
                            Cash
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Small ledger footer */}
          <div className="px-5 py-3 border-t border-slate-100 bg-slate-50/30 flex items-center justify-between text-xs text-slate-400">
            <span>Diatensi dengan akurasi 100% dari ledger operasional</span>
            <span className="font-mono text-[10px]">TOTAL OMSET: Rp {stats.totalRevenue.toLocaleString("id-ID")}</span>
          </div>

        </section>

      </main>

      {/* Footer Branding Area */}
      <footer id="main-footer" className="mt-12 bg-white border-t border-slate-150 py-6 px-4 text-center text-xs text-slate-400">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center md:justify-between whitespace-nowrap gap-4">
          <p className="text-slate-500 font-sans">
            &copy; 2026 Operasional FGC Nusantara. Semua hak dilindungi.
          </p>
          <div className="flex items-center justify-center space-x-3.5">
            <span className="flex items-center"><span className="w-2 h-2 rounded-full bg-emerald-500 label mr-1.5" /> Core VM Online</span>
            <span>Vite SPA Production Node</span>
          </div>
        </div>
      </footer>

      {/* Side drawer modals / entry form */}
      <AddRecordModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onAdd={handleAddNewManualRecord}
      />

    </div>
  );
}
