import React, { useState } from "react";
import { BookOpen, ChevronDown, ChevronUp, Copy, ExternalLink, HardDrive } from "lucide-react";

export default function CsvInstructions() {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const sampleHeaders = `Tanggal, Nama User, Nama Produk, Harga, FGG Sales, Payment Type, Area Manager, KG, Total`;

  const copyToClipboard = () => {
    navigator.clipboard.writeText(sampleHeaders);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div id="instructions-container" className="bg-slate-50 border border-slate-200 rounded-xl p-4 transition-all duration-200">
      <button
        id="btn-toggle-instructions"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center justify-between w-full text-left font-sans font-medium text-slate-800 focus:outline-none"
      >
        <div className="flex items-center space-x-3">
          <div className="p-1.5 bg-blue-100 rounded-lg text-blue-600">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-slate-800 text-sm md:text-base">Panduan Menghubungkan Google Sheet Anda</h3>
            <p className="text-xs text-slate-500 font-normal">Hubungkan spreadsheet nyata Anda agar diperbarui secara real-time</p>
          </div>
        </div>
        {isOpen ? (
          <ChevronUp className="w-5 h-5 text-slate-400" />
        ) : (
          <ChevronDown className="w-5 h-5 text-slate-400" />
        )}
      </button>

      {isOpen && (
        <div id="instructions-body" className="mt-4 pt-4 border-t border-slate-200 text-xs md:text-sm text-slate-600 space-y-4 animate-fade-in">
          <div>
            <h4 className="font-semibold text-slate-800 flex items-center mb-1">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs mr-2">1</span>
              Siapkan Sheet dengan Kolom yang Benar
            </h4>
            <p className="ml-7 text-slate-500 text-xs mb-2">
              Pastikan sheet Anda memiliki nama kolom di baris pertama yang cocok (tidak harus berurutan atau peka huruf besar/kecil):
            </p>
            <div className="ml-7 flex items-center justify-between bg-white border border-slate-200 rounded-lg p-2 font-mono text-[11px] text-slate-600">
              <span className="overflow-x-auto whitespace-nowrap block mr-2">{sampleHeaders}</span>
              <button
                id="btn-copy-template"
                onClick={copyToClipboard}
                title="Salin ke papan klip"
                className="text-slate-400 hover:text-blue-500 p-1 flex-shrink-0"
              >
                {copied ? (
                  <span className="text-green-500 font-sans text-xs">Tersalin!</span>
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-slate-800 flex items-center mb-1">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs mr-2">2</span>
              Atur Akses Google Sheets (Aman atau Publik)
            </h4>
            <div className="ml-7 text-slate-500 text-xs space-y-1.5">
              <p>
                Anda sekarang memiliki dua cara fleksibel untuk membaca data spreadsheet Anda:
              </p>
              <ul className="list-disc pl-4 space-y-1 text-[11px]">
                <li>
                  <strong className="text-emerald-700">Metode 1 (Sangat Direkomendasikan):</strong> Klik tombol <strong>"Masuk dengan Google (GSheet Privat)"</strong> di atas. Setelah masuk, sistem kami dapat membaca Google Sheet privat/tertutup milik Anda secara aman tanpa perlu mengubah visibilitas file Anda menjadi publik.
                </li>
                <li>
                  <strong className="text-slate-600">Metode 2 (Tanpa Autentikasi):</strong> Ubah pengaturan berbagi spreadsheet di Google Drive dari <strong className="text-slate-700">"Dibatasi" (Restricted)</strong> menjadi <strong className="text-blue-600">"Siapa saja yang memiliki link" (Anyone with the link)</strong> sebagai Viewer (Penglihat).
                </li>
              </ul>
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-slate-800 flex items-center mb-1">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs mr-2">3</span>
              Salin URL Spreadsheet Anda
            </h4>
            <p className="ml-7 text-slate-500 text-xs">
              Salin link URL browser Google Sheet Anda sepenuhnya. Contoh format URL:
              <span className="block mt-1 font-mono text-[11px] text-slate-400 overflow-x-auto whitespace-nowrap bg-white border border-slate-200 rounded p-1.5 p">
                https://docs.google.com/spreadsheets/d/ID_SPREADSHEET_ANDA/edit#gid=0
              </span>
            </p>
          </div>

          <div>
            <h4 className="font-semibold text-slate-800 flex items-center mb-1">
              <span className="w-5 h-5 rounded-full bg-slate-200 text-slate-700 flex items-center justify-center text-xs mr-2">4</span>
              Hubungkan ke Dashboard
            </h4>
            <p className="ml-7 text-slate-500 text-xs shadow-none">
              Tempelkan URL tersebut ke input yang disediakan di atas dashboard, tambahkan nama sheet jika data bukan di sheet pertama (opsional), lalu tekan tombol <strong className="text-blue-600">"Sinkronkan GSheet"</strong>.
            </p>
          </div>

          <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 ml-7 flex items-start space-x-2.5">
            <span className="text-blue-500 font-bold mt-0.5" style={{ fontSize: "16px" }}>&iexcl;</span>
            <div className="text-xs text-blue-800">
              <strong className="block mb-0.5 text-blue-900">Tips Real-Time Otomatis:</strong>
              Anda dapat mengaktifkan fitur <strong className="text-blue-900">Auto-Refresh</strong> (setiap 30 detik atau 1 menit) di samping kolom entri URL untuk membuat dashboard ini secara otomatis menarik pembaruan langsung dari Google Sheet saat diisi oleh tim lapangan!
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
