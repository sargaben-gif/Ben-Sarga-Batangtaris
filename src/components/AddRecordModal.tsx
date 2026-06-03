import React, { useState, useEffect } from "react";
import { X, Plus, Calculator, Check } from "lucide-react";
import { SalesRecord } from "../types";
import { generateId } from "../data";

interface AddRecordModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (record: SalesRecord) => void;
}

// Preset options to ease user data input to match standard data items
const PRODUCT_PRESETS = [
  { name: "Bawang Putih Kating Bersih", price: 33850 },
  { name: "Bawang Putih Honam", price: 32300 },
  { name: "Bawang Putih Kating Kupas", price: 34900 },
  { name: "Bawang Merah Jawa", price: 31000 },
  { name: "Cabai Rawit Merah", price: 42000 },
];

const SALES_PRESETS = ["Rihendra Mukti", "casana", "Wandi Moton", "Rian Sanjaya"];
const MANAGER_PRESETS = ["Jaja Dastona", "Abunawan", "Wandi Moton", "Hendri"];
const PAYMENT_PRESETS = ["QRIS", "Cash", "Transfer"];

// Help auto-map FGG Sales to Area Managers to save time
const SALES_TO_MANAGER: { [key: string]: string } = {
  "Rihendra Mukti": "Jaja Dastona",
  "casana": "Abunawan",
  "Wandi Moton": "Wandi Moton",
  "Rian Sanjaya": "Jaja Dastona",
};

export default function AddRecordModal({ isOpen, onClose, onAdd }: AddRecordModalProps) {
  // Get current date formatted as DD/MM/YYYY
  const getTodayFormatted = () => {
    const today = new Date();
    const d = String(today.getDate()).padStart(2, "0");
    const m = String(today.getMonth() + 1).padStart(2, "0");
    const y = today.getFullYear();
    return `${d}/${m}/${y}`;
  };

  const [tanggal, setTanggal] = useState("");
  const [namaUser, setNamaUser] = useState("");
  const [selectedProduct, setSelectedProduct] = useState(PRODUCT_PRESETS[0].name);
  const [namaProdukManual, setNamaProdukManual] = useState("");
  const [useProductManual, setUseProductManual] = useState(false);
  const [harga, setHarga] = useState(PRODUCT_PRESETS[0].price);
  const [fggSales, setFggSales] = useState(SALES_PRESETS[0]);
  const [paymentType, setPaymentType] = useState(PAYMENT_PRESETS[0]);
  const [areaManager, setAreaManager] = useState(MANAGER_PRESETS[0]);
  const [kg, setKg] = useState(5);
  const [total, setTotal] = useState(0);

  // Initialize fields on open
  useEffect(() => {
    if (isOpen) {
      setTanggal(getTodayFormatted());
      setNamaUser("");
      setSelectedProduct(PRODUCT_PRESETS[0].name);
      setNamaProdukManual("");
      setUseProductManual(false);
      setHarga(PRODUCT_PRESETS[0].price);
      setFggSales(SALES_PRESETS[0]);
      setPaymentType(PAYMENT_PRESETS[0]);
      setAreaManager(SALES_TO_MANAGER[SALES_PRESETS[0]] || MANAGER_PRESETS[0]);
      setKg(5);
    }
  }, [isOpen]);

  // Handle preset product change
  const handleProductChange = (prodName: string) => {
    setSelectedProduct(prodName);
    const preset = PRODUCT_PRESETS.find((p) => p.name === prodName);
    if (preset) {
      setHarga(preset.price);
    }
  };

  // Handle Sales change and auto-map Area Manager
  const handleSalesChange = (salesName: string) => {
    setFggSales(salesName);
    const mappedManager = SALES_TO_MANAGER[salesName];
    if (mappedManager) {
      setAreaManager(mappedManager);
    }
  };

  // Recalculate Total
  useEffect(() => {
    setTotal(harga * kg);
  }, [harga, kg]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaUser.trim()) {
      alert("Silakan masukkan nama user / pembeli!");
      return;
    }

    const finalProduk = useProductManual ? namaProdukManual.trim() : selectedProduct;
    if (!finalProduk) {
      alert("Silakan masukkan nama produk!");
      return;
    }

    const newRecord: SalesRecord = {
      id: `manual-${generateId()}`,
      tanggal,
      namaUser: namaUser.trim(),
      namaProduk: finalProduk,
      harga,
      fggSales,
      paymentType,
      areaManager,
      kg,
      total,
    };

    onAdd(newRecord);
    onClose();
  };

  return (
    <div id="add-modal-overlay" className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto">
      <div id="add-modal-content" className="bg-white rounded-2xl shadow-xl w-full max-w-xl overflow-hidden border border-slate-100 flex flex-col my-8 animate-scale-in">
        
        {/* Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center space-x-2.5">
            <div className="p-2 bg-blue-50 text-blue-600 rounded-xl">
              <Plus className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-sans font-semibold text-slate-800 text-lg">Input Transaksi Penjualan</h3>
              <p className="text-xs text-slate-500">Mencatat transaksi secara instan ke dashboard</p>
            </div>
          </div>
          <button
            id="btn-close-modal"
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4 flex-1">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Tanggal */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Tanggal Transaksi (DD/MM/YYYY)</label>
              <input
                type="text"
                required
                value={tanggal}
                onChange={(e) => setTanggal(e.target.value)}
                placeholder="Contoh: 01/05/2026"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            {/* Nama User */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Nama User / Pembeli</label>
              <input
                type="text"
                required
                value={namaUser}
                onChange={(e) => setNamaUser(e.target.value)}
                placeholder="Contoh: Seblak Kuring"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          {/* Produk */}
          <div className="border border-slate-100 p-3 rounded-xl bg-slate-50/55">
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-medium text-slate-600">Nama Produk</label>
              <button
                type="button"
                id="btn-toggle-custom-product"
                onClick={() => setUseProductManual(!useProductManual)}
                className="text-xs text-blue-600 hover:underline hover:text-blue-700"
              >
                {useProductManual ? "Gunakan Preset Produk" : "Ketik Manual"}
              </button>
            </div>

            {useProductManual ? (
              <input
                type="text"
                required
                value={namaProdukManual}
                onChange={(e) => setNamaProdukManual(e.target.value)}
                placeholder="Masukkan produk kustom..."
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            ) : (
              <select
                value={selectedProduct}
                onChange={(e) => handleProductChange(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {PRODUCT_PRESETS.map((p) => (
                  <option key={p.name} value={p.name}>
                    {p.name}
                  </option>
                ))}
              </select>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Harga & Volume */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Harga per KG (Rp)</label>
              <input
                type="number"
                required
                min="0"
                value={harga}
                onChange={(e) => setHarga(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Volume (KG)</label>
              <input
                type="number"
                required
                min="0.1"
                step="0.1"
                value={kg}
                onChange={(e) => setKg(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            
            {/* Sales */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">FGG Sales</label>
              <select
                value={fggSales}
                onChange={(e) => handleSalesChange(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {SALES_PRESETS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>

            {/* Area Manager */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Area Manager</label>
              <select
                value={areaManager}
                onChange={(e) => setAreaManager(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {MANAGER_PRESETS.map((m) => (
                  <option key={m} value={m}>
                    {m}
                  </option>
                ))}
              </select>
            </div>

            {/* Payment Type */}
            <div>
              <label className="block text-xs font-medium text-slate-600 mb-1">Tipe Pembayaran</label>
              <select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                className="w-full px-2.5 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500"
              >
                {PAYMENT_PRESETS.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Subtotal preview */}
          <div className="mt-4 p-4 rounded-xl bg-blue-50/50 border border-blue-100 flex items-center justify-between">
            <span className="text-xs font-medium text-slate-500 flex items-center">
              <Calculator className="w-4 h-4 text-slate-400 mr-1.5" />
              Subtotal Kalkulator
            </span>
            <div className="text-right">
              <div className="text-xs text-slate-400 font-sans font-medium">Rp {harga.toLocaleString("id-ID")} x {kg} kg</div>
              <div className="text-lg font-bold text-blue-700">Rp {total.toLocaleString("id-ID")}</div>
            </div>
          </div>

          {/* Footer buttons */}
          <div className="pt-4 flex items-center justify-end space-x-3 border-t border-slate-100">
            <button
              type="button"
              id="btn-cancel-modal"
              onClick={onClose}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl text-sm font-medium hover:bg-slate-50 hover:text-slate-800 transition-colors focus:outline-none"
            >
              Batal
            </button>
            <button
              type="submit"
              id="btn-submit-modal"
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-sm font-medium transition-colors shadow-sm inline-flex items-center space-x-1.5 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <Check className="w-4 h-4" />
              <span>Simpan Transaksi</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
