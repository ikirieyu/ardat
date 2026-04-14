"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Search, Image as ImageIcon, Grid, Upload, Check } from "lucide-react";
import { fetchGallery } from "@/lib/api";
import { SafeImage } from "@/components/SafeImage";

interface ImagePickerProps {
  onSelect: (input: File | string) => void;
  onClose: () => void;
  title?: string;
}

export function ImagePicker({ onSelect, onClose, title = "Pilih Gambar" }: ImagePickerProps) {
  const [gallery, setGallery] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [activeTab, setActiveTab] = useState<"gallery" | "upload">("gallery");
  const [selectedUrl, setSelectedUrl] = useState<string | null>(null);

  useEffect(() => {
    const load = async () => {
      try {
        const data = await fetchGallery();
        setGallery(data);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const filtered = gallery.filter(item => 
    item.title?.toLowerCase().includes(search.toLowerCase()) ||
    item.category?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0 }} 
      className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <motion.div 
        initial={{ y: "100%", opacity: 0 }} 
        animate={{ y: 0, opacity: 1 }} 
        exit={{ y: "100%", opacity: 0 }} 
        transition={{ type: "spring", damping: 25, stiffness: 200 }}
        onClick={(e) => e.stopPropagation()}
        className="bg-[var(--card-bg)] border-t sm:border border-[var(--border)] rounded-t-[2.5rem] sm:rounded-[2.5rem] w-full max-w-4xl max-h-[90vh] sm:max-h-[85vh] overflow-hidden flex flex-col shadow-2xl"
      >
        {/* Mobile handle */}
        <div className="w-12 h-1.5 bg-[var(--border)] rounded-full mx-auto mt-4 mb-2 sm:hidden" />

        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-[var(--border)]">
          <div>
            <h3 className="text-xl font-poppins font-bold bg-gradient-to-r from-[var(--foreground)] to-[var(--muted)] bg-clip-text text-transparent">
              {title}
            </h3>
            <p className="text-[10px] text-[var(--muted)] mt-1 tracking-[0.2em] uppercase font-bold">
              Koleksi Galeri ({gallery.length})
            </p>
          </div>
          <button 
            onClick={onClose} 
            className="w-11 h-11 flex items-center justify-center rounded-2xl bg-[var(--background)] border border-[var(--border)] hover:bg-red-500 hover:text-white transition-all shadow-sm active:scale-90"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Tabs */}
        <div className="p-4 sm:p-6 border-b border-[var(--border)] flex flex-col lg:flex-row gap-4 items-center bg-[var(--border)]/5">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-[var(--muted)]" />
            <input 
              type="text" 
              placeholder="Cari gambar..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-12 pr-4 py-3.5 rounded-2xl border border-[var(--border)] bg-[var(--background)] text-sm focus:outline-none focus:ring-4 focus:ring-teal-500/10 transition-all font-bold placeholder:font-normal"
            />
          </div>
          
          <div className="flex bg-[var(--border)]/20 p-1.5 rounded-2xl w-full lg:w-auto shadow-inner">
            <button 
              onClick={() => setActiveTab("gallery")}
              className={`flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-black transition-all uppercase tracking-wider ${activeTab === "gallery" ? "bg-teal-500 text-white shadow-xl shadow-teal-500/20" : "text-[var(--muted)] hover:text-[var(--foreground)]"}`}
            >
              <Grid className="w-4 h-4" /> Galeri
            </button>
            <button 
              onClick={() => setActiveTab("upload")}
              className={`flex-1 lg:flex-none flex items-center justify-center gap-2 px-6 py-3 rounded-xl text-xs font-black transition-all uppercase tracking-wider ${activeTab === "upload" ? "bg-teal-500 text-white shadow-xl shadow-teal-500/20" : "text-[var(--muted)] hover:text-[var(--foreground)]"}`}
            >
              <Upload className="w-4 h-4" /> Unggah Baru
            </button>
          </div>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 min-h-[350px] no-scrollbar">
          {activeTab === "gallery" ? (
            loading ? (
              <div className="h-full flex items-center justify-center py-20">
                <div className="flex flex-col items-center gap-4">
                  <div className="w-12 h-12 border-4 border-teal-500/20 border-t-teal-500 rounded-full animate-spin shadow-lg shadow-teal-500/10" />
                  <p className="text-sm font-black text-[var(--muted)] uppercase tracking-widest">Sinkronisasi Galeri...</p>
                </div>
              </div>
            ) : filtered.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3 sm:gap-4">
                {filtered.map((item) => (
                  <motion.div
                    key={item.id}
                    whileHover={{ scale: 1.05, y: -5 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setSelectedUrl(item.image_url || item.image)}
                    className={`relative aspect-square rounded-[1.5rem] overflow-hidden cursor-pointer border-4 transition-all group shadow-sm ${selectedUrl === (item.image_url || item.image) ? "border-teal-500 ring-8 ring-teal-500/10 shadow-2xl" : "border-transparent hover:border-teal-500/30"}`}
                  >
                    <SafeImage 
                      src={item.image_url || item.image} 
                      alt={item.title} 
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex items-end p-3">
                      <p className="text-[10px] text-white font-black leading-tight truncate w-full">{item.title || "Untitled"}</p>
                    </div>
                    {selectedUrl === (item.image_url || item.image) && (
                      <div className="absolute top-3 right-3 bg-teal-500 text-white p-1.5 rounded-full shadow-2xl animate-in zoom-in-50 duration-200">
                        <Check className="w-4 h-4 stroke-[3px]" />
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            ) : (
              <div className="h-full flex flex-col items-center justify-center py-20 text-[var(--muted)] text-center">
                <div className="w-24 h-24 bg-[var(--border)]/30 rounded-full flex items-center justify-center mb-6">
                   <ImageIcon className="w-12 h-12 opacity-30" />
                </div>
                <h4 className="text-lg font-bold text-[var(--foreground)]">Gambar tidak ditemukan</h4>
                <p className="text-sm mt-1 max-w-xs">{search ? `Tidak ada hasil untuk "${search}"` : "Katalog galeri Anda masih kosong."}</p>
              </div>
            )
          ) : (
            <div className="h-full flex items-center justify-center py-10 sm:py-20">
               <label className="w-full max-w-lg border-4 border-dashed border-[var(--border)] hover:border-teal-500/50 rounded-[2.5rem] p-10 sm:p-20 text-center cursor-pointer transition-all group bg-[var(--background)] hover:bg-teal-500/[0.02] shadow-inner">
                  <input 
                    type="file" 
                    accept="image/*" 
                    className="hidden" 
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      onSelect(file);
                      onClose();
                    }} 
                  />
                  <div className="w-20 h-20 bg-teal-500/10 rounded-3xl flex items-center justify-center mx-auto mb-8 group-hover:scale-110 group-hover:bg-teal-500/20 transition-all group-hover:rotate-6 shadow-xl shadow-teal-500/5">
                    <Upload className="w-10 h-10 text-teal-500" />
                  </div>
                  <h4 className="text-xl font-poppins font-black tracking-tight mb-2">Unggah dari Perangkat</h4>
                  <p className="text-sm text-[var(--muted)] max-w-xs mx-auto font-medium leading-relaxed">Tarik file ke sini atau klik untuk memilih gambar. <br/><span className="text-[10px] uppercase tracking-wider font-bold">Max 5MB • JPG, PNG, WEBP</span></p>
               </label>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-6 sm:p-8 border-t border-[var(--border)] flex flex-col sm:flex-row items-center justify-between gap-6 bg-[var(--card-bg)] shadow-[0_-10px_40px_rgba(0,0,0,0.05)]">
          <div className="flex flex-col items-center sm:items-start text-center sm:text-left">
            <p className="text-xs font-black text-[var(--muted)] uppercase tracking-wider mb-1">Status Seleksi</p>
            <p className="text-sm font-bold text-teal-500">
              {selectedUrl ? "✓ 1 Foto Terpilih" : "Silakan Pilih Foto..."}
            </p>
          </div>
          <div className="flex gap-3 w-full sm:w-auto">
            <button 
              onClick={onClose}
              className="flex-1 sm:flex-none px-8 py-4 rounded-2xl border border-[var(--border)] text-sm font-black transition-all hover:bg-[var(--border)]/50 active:scale-95"
            >
              Batal
            </button>
            <button 
              disabled={!selectedUrl}
              onClick={() => {
                if (selectedUrl) {
                  onSelect(selectedUrl);
                  onClose();
                }
              }}
              className="flex-[2] sm:flex-none px-10 py-4 bg-teal-500 hover:bg-teal-600 disabled:opacity-50 disabled:grayscale text-white text-sm font-black rounded-2xl transition-all shadow-2xl shadow-teal-500/30 flex items-center justify-center gap-3 active:scale-95"
            >
              Gunakan Foto
              <Check className="w-5 h-5 stroke-[3px]" />
            </button>
          </div>
        </div>
      </motion.div>
    </motion.div>

  );
}
