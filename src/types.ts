export interface SalesRecord {
  id: string; // generated uniquely for reactive keys
  tanggal: string; // Format e.g., "01/05/2026"
  namaUser: string; // Customer name
  namaProduk: string; // Product name
  harga: number; // Unit price
  fggSales: string; // Salesperson
  paymentType: string; // QRIS, Cash, etc.
  areaManager: string; // Area Manager
  kg: number; // Weight in KG
  total: number; // Total price (harga * kg)
}

export interface FilterState {
  startDate: string;
  endDate: string;
  namaProduk: string;
  fggSales: string;
  paymentType: string;
  areaManager: string;
  searchQuery: string;
}

export interface DashboardStats {
  totalRevenue: number;
  totalKg: number;
  transactionCount: number;
  avgPricePerKg: number;
}
