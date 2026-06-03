import { SalesRecord } from "./types";

// Generates a random ID for records
export const generateId = () => Math.random().toString(36).substring(2, 9);

// Rich demo data modeled after the user's business screenshot
export const INITIAL_DEMO_DATA: SalesRecord[] = [
  // 1 Mei 2026
  {
    id: "demo-1",
    tanggal: "01/05/2026",
    namaUser: "Seblak Kuring",
    namaProduk: "Bawang Putih Kating Bersih",
    harga: 33850,
    fggSales: "Rihendra Mukti",
    paymentType: "QRIS",
    areaManager: "Jaja Dastona",
    kg: 3,
    total: 101550,
  },
  {
    id: "demo-2",
    tanggal: "01/05/2026",
    namaUser: "SADAPUR CITAPEN",
    namaProduk: "Bawang Putih Kating Bersih",
    harga: 33850,
    fggSales: "Rihendra Mukti",
    paymentType: "QRIS",
    areaManager: "Jaja Dastona",
    kg: 2,
    total: 67700,
  },
  {
    id: "demo-3",
    tanggal: "01/05/2026",
    namaUser: "Sate Mas Adam",
    namaProduk: "Bawang Putih Honam",
    harga: 32300,
    fggSales: "casana",
    paymentType: "QRIS",
    areaManager: "Abunawan",
    kg: 1,
    total: 32300,
  },
  {
    id: "demo-4",
    tanggal: "01/05/2026",
    namaUser: "Seblak Ratu",
    namaProduk: "Bawang Putih Kating Kupas",
    harga: 34900,
    fggSales: "casana",
    paymentType: "QRIS",
    areaManager: "Abunawan",
    kg: 12,
    total: 418800,
  },
  {
    id: "demo-5",
    tanggal: "01/05/2026",
    namaUser: "Ayam Goreng Citra",
    namaProduk: "Bawang Merah Jawa",
    harga: 31000,
    fggSales: "Wandi Moton",
    paymentType: "Transfer",
    areaManager: "Wandi Moton",
    kg: 10,
    total: 310000,
  },

  // 2 Mei 2026
  {
    id: "demo-6",
    tanggal: "02/05/2026",
    namaUser: "SADAPUR CITAPEN",
    namaProduk: "Bawang Putih Kating Kupas",
    harga: 34900,
    fggSales: "Rihendra Mukti",
    paymentType: "QRIS",
    areaManager: "Jaja Dastona",
    kg: 5,
    total: 174500,
  },
  {
    id: "demo-7",
    tanggal: "02/05/2026",
    namaUser: "Nasi Goreng Gila",
    namaProduk: "Bawang Putih Honam",
    harga: 32300,
    fggSales: "casana",
    paymentType: "Cash",
    areaManager: "Abunawan",
    kg: 3,
    total: 96900,
  },
  {
    id: "demo-8",
    tanggal: "02/05/2026",
    namaUser: "Warung Bu Sri",
    namaProduk: "Cabai Rawit Merah",
    harga: 42000,
    fggSales: "Rian Sanjaya",
    paymentType: "QRIS",
    areaManager: "Jaja Dastona",
    kg: 4,
    total: 168000,
  },
  {
    id: "demo-9",
    tanggal: "02/05/2026",
    namaUser: "Sate Mas Adam",
    namaProduk: "Bawang Merah Jawa",
    harga: 31000,
    fggSales: "casana",
    paymentType: "Transfer",
    areaManager: "Abunawan",
    kg: 5,
    total: 155000,
  },

  // 3 Mei 2026
  {
    id: "demo-10",
    tanggal: "03/05/2026",
    namaUser: "Seblak Kuring",
    namaProduk: "Bawang Putih Kating Kupas",
    harga: 34900,
    fggSales: "Rihendra Mukti",
    paymentType: "QRIS",
    areaManager: "Jaja Dastona",
    kg: 8,
    total: 279200,
  },
  {
    id: "demo-11",
    tanggal: "03/05/2026",
    namaUser: "Bubur Ayam Berkah",
    namaProduk: "Bawang Putih Honam",
    harga: 32300,
    fggSales: "Rian Sanjaya",
    paymentType: "Cash",
    areaManager: "Jaja Dastona",
    kg: 2,
    total: 64600,
  },
  {
    id: "demo-12",
    tanggal: "03/05/2026",
    namaUser: "Martabak Joyo",
    namaProduk: "Bawang Merah Jawa",
    harga: 31000,
    fggSales: "Wandi Moton",
    paymentType: "Transfer",
    areaManager: "Wandi Moton",
    kg: 15,
    total: 465000,
  },

  // 4 Mei 2026
  {
    id: "demo-13",
    tanggal: "04/05/2026",
    namaUser: "Seblak Ratu",
    namaProduk: "Bawang Putih Kating Bersih",
    harga: 33850,
    fggSales: "casana",
    paymentType: "QRIS",
    areaManager: "Abunawan",
    kg: 6,
    total: 203100,
  },
  {
    id: "demo-14",
    tanggal: "04/05/2026",
    namaUser: "Warung Bu Sri",
    namaProduk: "Bawang Putih Honam",
    harga: 32300,
    fggSales: "Wandi Moton",
    paymentType: "Cash",
    areaManager: "Wandi Moton",
    kg: 8,
    total: 258400,
  },
  {
    id: "demo-15",
    tanggal: "04/05/2026",
    namaUser: "Bakso Wonogiri",
    namaProduk: "Bawang Putih Kating Kupas",
    harga: 34900,
    fggSales: "Rian Sanjaya",
    paymentType: "QRIS",
    areaManager: "Jaja Dastona",
    kg: 10,
    total: 349000,
  },

  // 5 Mei 2026
  {
    id: "demo-16",
    tanggal: "05/05/2026",
    namaUser: "Ayam Goreng Citra",
    namaProduk: "Bawang Putih Kating Bersih",
    harga: 33850,
    fggSales: "Wandi Moton",
    paymentType: "Transfer",
    areaManager: "Wandi Moton",
    kg: 12,
    total: 406200,
  },
  {
    id: "demo-17",
    tanggal: "05/05/2026",
    namaUser: "Seblak Kuring",
    namaProduk: "Cabai Rawit Merah",
    harga: 42000,
    fggSales: "Rihendra Mukti",
    paymentType: "QRIS",
    areaManager: "Jaja Dastona",
    kg: 5,
    total: 210000,
  },
  {
    id: "demo-18",
    tanggal: "05/05/2026",
    namaUser: "Nasi Goreng Gila",
    namaProduk: "Bawang Merah Jawa",
    harga: 31000,
    fggSales: "casana",
    paymentType: "Cash",
    areaManager: "Abunawan",
    kg: 6,
    total: 186000,
  },
];

/**
 * Parses simple CSV rows. Supports quotes and typical delimiters (comma or semicolon).
 */
export function parseCSV(csvContent: string): string[][] {
  const lines: string[][] = [];
  const rows = csvContent.split(/\r?\n/);
  
  for (let i = 0; i < rows.length; i++) {
    const row = rows[i].trim();
    if (!row) continue;
    
    // Simple CSV tokenizer to handle optional quotes
    const cols: string[] = [];
    let insideQuote = false;
    let currentCol = "";
    
    // Choose delimiter based on occurrence (generally commas in standard export, semicolons in some locales)
    const delimiter = row.includes(";") && !row.includes(",") ? ";" : ",";
    
    for (let c = 0; c < row.length; c++) {
      const char = row[c];
      if (char === '"') {
        insideQuote = !insideQuote;
      } else if (char === delimiter && !insideQuote) {
        cols.push(currentCol.trim());
        currentCol = "";
      } else {
        currentCol += char;
      }
    }
    cols.push(currentCol.trim());
    lines.push(cols);
  }
  
  return lines;
}

/**
 * Fuzzy header matcher to find column index from possible label translations
 */
function findHeaderIndex(headers: string[], possibleNames: string[]): number {
  return headers.findIndex((h) => {
    const cleanHeader = h.toLowerCase().replace(/[^a-z0-9]/g, "");
    return possibleNames.some((pName) => {
      const cleanP = pName.toLowerCase().replace(/[^a-z0-9]/g, "");
      return cleanHeader.includes(cleanP) || cleanP.includes(cleanHeader);
    });
  });
}

/**
 * Sanitizes and cleans currency text or numbers represented as e.g. "33.850" or "Rp 33,850"
 */
function parseNumericValue(val: string): number {
  if (!val) return 0;
  // Strip non-digits except comma/dot
  const clean = val.replace(/[^\d.,-]/g, "");
  // Deal with Indonesian/European separation model where dot represents thousands
  // and comma represents decimals
  if (clean.includes(",") && clean.includes(".")) {
    // Has both decimal and thousands separator. Strip thousands, swap decimal
    const normalized = clean.replace(/\./g, "").replace(/,/g, ".");
    return parseFloat(normalized) || 0;
  }
  
  // Decide if the last separator is decimal or thousand.
  // If dot is followed by exactly 3 digits, and there is no other separator, it's likely a thousands separator (Indonesian currency).
  const matchesThousands = val.match(/\.(\d{3})$/);
  if (matchesThousands) {
    return parseFloat(clean.replace(/\./g, "")) || 0;
  }
  
  // Base case: replacing standard separator representation
  const parsed = parseFloat(clean.replace(/,/g, ".")) || 0;
  return parsed;
}

/**
 * Converts CSV rows to typed SalesRecord array with header mapping
 */
export function convertCsvToRecords(csvData: string[][]): SalesRecord[] {
  if (csvData.length < 2) return [];
  
  const rawHeaders = csvData[0];
  
  // Match index using rich possibilities
  const dateIdx = findHeaderIndex(rawHeaders, ["tanggal", "date", "tgl", "time"]);
  const userIdx = findHeaderIndex(rawHeaders, ["user", "nama user", "customer", "pembeli", "nama pembeli", "client"]);
  const productIdx = findHeaderIndex(rawHeaders, ["produk", "nama produk", "product", "barang", "nama barang", "item"]);
  const priceIdx = findHeaderIndex(rawHeaders, ["harga", "price", "unit price"]);
  const salesIdx = findHeaderIndex(rawHeaders, ["sales", "fgg sales", "penjual", "salesman", "salesagent"]);
  const paymentIdx = findHeaderIndex(rawHeaders, ["payment", "payment type", "tipe pembayaran", "metode bayar", "bayar"]);
  const managerIdx = findHeaderIndex(rawHeaders, ["manager", "area manager", "am", "pimpinan"]);
  const kgIdx = findHeaderIndex(rawHeaders, ["kg", "qty", "quantity", "berat", "volume", "kilogram"]);
  const totalIdx = findHeaderIndex(rawHeaders, ["total", "subtotal", "jumlah total", "omset", "revenue"]);

  const records: SalesRecord[] = [];
  
  // Parse rows (skip header row)
  for (let i = 1; i < csvData.length; i++) {
    const row = csvData[i];
    // Skip incomplete or empty rows
    if (row.length < 3) continue;

    const recordId = `csv-${i}-${generateId()}`;
    const tanggal = dateIdx !== -1 ? row[dateIdx] || "" : new Date().toLocaleDateString("id-ID");
    const namaUser = userIdx !== -1 ? row[userIdx] || "Pelanggan Umum" : "Pelanggan Umum";
    const namaProduk = productIdx !== -1 ? row[productIdx] || "Produk Umum" : "Produk Umum";
    
    const harga = priceIdx !== -1 ? parseNumericValue(row[priceIdx]) : 0;
    const kg = kgIdx !== -1 ? parseNumericValue(row[kgIdx]) : 1;
    
    // If total column is provided, use it, otherwise calculate total as (harga * kg)
    const rawTotal = totalIdx !== -1 ? parseNumericValue(row[totalIdx]) : 0;
    const total = rawTotal > 0 ? rawTotal : (harga * kg);

    const fggSales = salesIdx !== -1 ? row[salesIdx] || "Tanpa Sales" : "Tanpa Sales";
    const paymentType = paymentIdx !== -1 ? row[paymentTypeIdx(row, paymentIdx)] || "Cash" : "Cash";
    const areaManager = managerIdx !== -1 ? row[managerIdx] || "Default Area" : "Default Area";

    records.push({
      id: recordId,
      tanggal,
      namaUser,
      namaProduk,
      harga,
      fggSales,
      paymentType,
      areaManager,
      kg,
      total,
    });
  }

  // Helper validation for bounds
  function paymentTypeIdx(row: string[], originalIndex: number): number {
    return originalIndex < row.length ? originalIndex : 0;
  }

  return records;
}

/**
 * Extracts list of GSheet ID from typical Google Sheets share URL
 */
export function extractSpreadsheetId(url: string): { id: string; sheetName: string | null } | null {
  if (!url) return null;
  
  // Match patterns like docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit
  const matchId = url.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (!matchId) return null;
  
  const id = matchId[1];
  let sheetName: string | null = null;
  
  // Check if grid column edit is there, otherwise we can assume 'gid=X'
  const matchGid = url.match(/[#&]gid=([0-9]+)/);
  
  // Note: For custom fetching, the best is referencing by Sheet Name. If URL contains sheet parameter, we extract.
  // Generally, Google Sheet URL contains a gid we cannot easily map to Sheet Name without sheets.get metadata.
  // However, in our system, we support reading spreadsheet via the public /gviz/tq?tqx=out:csv link.
  // It loads the first sheet by default. If they specify a sheet name, we use it.
  const sheetNameMatch = url.match(/sheet=([^&#]+)/);
  if (sheetNameMatch) {
    sheetName = decodeURIComponent(sheetNameMatch[1]);
  }

  return { id, sheetName };
}

/**
 * Builds the URL used to retrieve the GSheet public CSV endpoint
 */
export function buildGSheetCsvUrl(sheetId: string, sheetName: string | null): string {
  let endpoint = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv`;
  if (sheetName) {
    endpoint += `&sheet=${encodeURIComponent(sheetName)}`;
  }
  return endpoint;
}
