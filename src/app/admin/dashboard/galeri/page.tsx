"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Masonry from "react-masonry-css";
import {
  ImagePlus, Trash2, Image as ImageIcon, X, FolderOpen,
  Pencil, Plus, Eye, Calendar, Upload, Layers, Search,
  Loader2, Check, GripVertical, Sparkles
} from "lucide-react";
import { cn, formatDate } from "@/lib/utils";
import { fetchGallery, addGallery, deleteGallery, uploadImageToStorage } from "@/lib/api";
import { toast } from "react-hot-toast";
import { useSettings } from "@/lib/settings-store";

/* ── Types ────────────────────────────────────────────── */

type CategoryItem = { id: string; name: string };

/* ── Masonry breakpoints ─────────────────────────────── */

const masonryBreakpoints = {
  default: 4,
  1280: 4,
  1024: 3,
  768: 2,
  500: 2,
};

/* ── Page ─────────────────────────────────────────────── */

// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden transition-all";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export default function AdminGaleriPage() {
  const { settings, saveSettings } = useSettings();
  const [photos, setPhotos] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState<CategoryItem[]>([]);

  // Sync with settings
  useEffect(() => {
    if (settings.galleryCategories) {
      setCategories(settings.galleryCategories);
    }
  }, [settings.galleryCategories]);

  const [activeCategory, setActiveCategory] = useState("Semua");
  const [activeYear, setActiveYear] = useState("Semua");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [showCatModal, setShowCatModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [previewPhoto, setPreviewPhoto] = useState<any | null>(null);

  /* ── Load gallery ─────────────────────────────────── */

  const loadGallery = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchGallery();
      setPhotos(data);
    } catch (err) {
      toast.error("DATA_RETRIEVAL_FAILURE");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGallery();
  }, [loadGallery]);

  /* ── Filtered photos ──────────────────────────────── */

  const filtered = useMemo(() => {
    return photos.filter((g) => {
      const matchCat = activeCategory === "Semua" || g.category === activeCategory;
      const date = g.upload_date || g.uploadDate || "";
      const matchYear = activeYear === "Semua" || date.startsWith(activeYear);
      return matchCat && matchYear;
    });
  }, [photos, activeCategory, activeYear]);

  const yearList = useMemo(() => {
    const ys = [...new Set(
      photos.map((g) => {
        const d = g.upload_date || g.uploadDate || "";
        return d.slice(0, 4);
      }).filter((y: string) => y.length === 4)
    )].sort((a: string, b: string) => b.localeCompare(a));
    return ["Semua", ...ys];
  }, [photos]);

  /* ── Upload state ─────────────────────────────────── */

  const [uploadForm, setUploadForm] = useState({ title: "", category: "" });
  const [previewUrls, setPreviewUrls] = useState<{ file: File; url: string; name: string }[]>([]);
  const [uploadingBatch, setUploadingBatch] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const loadingToast = toast.loading("PROCESSING_VISUAL_INTEL...");

    const compressImage = async (file: File): Promise<{ file: File; url: string; name: string }> => {
      return new Promise((resolve) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
          const img = new Image();
          img.src = event.target?.result as string;
          img.onload = () => {
            const canvas = document.createElement("canvas");
            const ctx = canvas.getContext("2d") as CanvasRenderingContext2D | null;

            const MAX_WIDTH = 1200;
            const MAX_HEIGHT = 1200;
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > MAX_WIDTH) {
                height = Math.round((height * MAX_WIDTH) / width);
                width = MAX_WIDTH;
              }
            } else {
              if (height > MAX_HEIGHT) {
                width = Math.round((width * MAX_HEIGHT) / height);
                height = MAX_HEIGHT;
              }
            }

            canvas.width = width;
            canvas.height = height;
            ctx?.drawImage(img, 0, 0, width, height);

            const dataUrl = canvas.toDataURL("image/webp", 0.75);
            resolve({ file, url: dataUrl, name: file.name.split(".")[0] });
          };
        };
      });
    };

    const results: { file: File; url: string; name: string }[] = [];
    for (const file of files) {
      results.push(await compressImage(file));
    }

    setPreviewUrls((prev) => [...prev, ...results]);
    toast.dismiss(loadingToast);
    e.target.value = "";
  };

  const removePreview = (index: number) => {
    setPreviewUrls((prev) => prev.filter((_, i) => i !== index));
  };

  const handleUpload = async () => {
    if (previewUrls.length === 0) return;
    setUploadingBatch(true);
    let successCount = 0;

    try {
      const cat = uploadForm.category || categories[0]?.name || "Umum";

      const dataURLtoBlob = (dataurl: string) => {
        const arr = dataurl.split(",");
        const mime = arr[0].match(/:(.*?);/)![1];
        const bstr = atob(arr[1]);
        let n = bstr.length;
        const u8arr = new Uint8Array(n);
        while (n--) {
          u8arr[n] = bstr.charCodeAt(n);
        }
        return new Blob([u8arr], { type: mime });
      };

      for (let i = 0; i < previewUrls.length; i++) {
        const item = previewUrls[i];
        const itemTitle = uploadForm.title
          ? previewUrls.length > 1
            ? `${uploadForm.title} ${i + 1}`
            : uploadForm.title
          : item.name;

        const imageBlob = dataURLtoBlob(item.url);
        const fileName = `${Date.now()}-${i}.webp`;
        const publicUrl = await uploadImageToStorage(imageBlob, fileName);

        await addGallery({
          title: itemTitle,
          category: cat,
          image: publicUrl,
          upload_date: new Date().toISOString().slice(0, 10),
        });
        successCount++;
      }

      toast.success(`${successCount}_VISUALS_UPLOADED`);
      loadGallery();
      setShowUploadModal(false);
      setUploadForm({ title: "", category: "" });
      setPreviewUrls([]);
    } catch (err) {
      toast.error(`UPLOAD_FAILURE: ${successCount}_SUCCESSFUL`);
    } finally {
      setUploadingBatch(false);
    }
  };

  /* ── Delete ───────────────────────────────────────── */

  const handleDelete = async (id: string) => {
    try {
      await deleteGallery(id);
      toast.success("INTEL_PURGED");
      loadGallery();
      setDeleteId(null);
    } catch (err) {
      toast.error("PURGE_FAILURE");
    }
  };

  /* ── Category management ──────────────────────────── */

  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState("");
  const [newCatName, setNewCatName] = useState("");

  const startEditCat = (cat: CategoryItem) => {
    setEditingCatId(cat.id);
    setCatForm(cat.name);
  };

  const saveEditCat = async () => {
    if (!catForm.trim()) return;
    const oldName = categories.find((c) => c.id === editingCatId)?.name || "";
    const newCategories = categories.map((c) =>
      c.id === editingCatId ? { ...c, name: catForm.trim() } : c
    );

    await saveSettings({ ...settings, galleryCategories: newCategories });
    toast.success("SECTOR_TITLE_UPDATED");

    setPhotos((p) =>
      p.map((g) => (g.category === oldName ? { ...g, category: catForm.trim() } : g))
    );
    if (activeCategory === oldName) setActiveCategory(catForm.trim());
    setEditingCatId(null);
  };

  const addCategory = async () => {
    if (!newCatName.trim()) return;
    const newCategories = [...categories, { id: String(Date.now()), name: newCatName.trim() }];
    await saveSettings({ ...settings, galleryCategories: newCategories });
    toast.success("NEW_SECTOR_INITIALIZED");
    setNewCatName("");
  };

  const deleteCategory = async (id: string) => {
    const name = categories.find((c) => c.id === id)?.name || "";
    const newCategories = categories.filter((c) => c.id !== id);
    await saveSettings({ ...settings, galleryCategories: newCategories });
    toast.success("SECTOR_DECOMMISSIONED");

    setPhotos((p) => p.map((g) => (g.category === name ? { ...g, category: "Umum" } : g)));
    if (activeCategory === name) setActiveCategory("Semua");
  };

  /* ── Render ───────────────────────────────────────── */

  const tacticalModalClass = "relative w-full max-w-2xl bg-[#2a2a2a] border-8 border-black shadow-[24px_24px_0px_#000] overflow-hidden p-0";

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white p-6 md:p-10 -m-6 lg:-m-10 relative">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10">
        
        {/* Header: Tactical Control */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 border-b-8 border-black pb-12">
          <div className="space-y-4">
            <span className="bg-[#2b7b82] text-white px-8 py-2 border-4 border-black font-black italic uppercase text-[10px] tracking-widest -skew-x-12 shadow-[6px_6px_0px_#000]">
               VISUAL_ASSET_ARCHIVE
            </span>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.75] text-white">
               GALERI <span className="text-[#00be9c]">ARDAT</span>
            </h1>
            <p className="max-w-xl font-black italic uppercase text-xs text-gray-500 tracking-[0.3em] leading-relaxed">
               Repositori dokumentasi visual dan arsip kegiatan operasional Karang Taruna ARDAT Tugujaya.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-6 w-full md:w-auto">
            <button 
              onClick={() => setShowCatModal(true)}
              className="w-full sm:w-auto px-8 py-4 bg-[#2a2a2a] text-white border-4 border-black font-black italic uppercase text-xs tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-3 group"
            >
              <Layers className="w-5 h-5 text-[#2b7b82]" />
              <span>MANAGE_SECTORS</span>
            </button>
            <button 
              onClick={() => setShowUploadModal(true)}
              className="w-full sm:w-auto px-10 py-5 bg-[#00be9c] text-white border-8 border-black font-black italic uppercase text-sm tracking-widest shadow-[12px_12px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 group"
            >
              <ImagePlus className="w-6 h-6 border-2 border-white/20 p-1" />
              <span>UPLOAD_VISUAL_INTEL</span>
            </button>
          </div>
        </header>

        {/* Filters Terminal */}
        <div className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] relative overflow-hidden group">
          <div className="flex flex-col lg:flex-row gap-10 items-center">
            {/* Category pills */}
            <div className="flex-1 overflow-x-auto scrollbar-hide w-full">
              <div className="flex gap-4">
                <button
                  onClick={() => setActiveCategory("Semua")}
                  className={cn(
                    "px-8 py-3 border-4 border-black font-black italic uppercase text-[10px] tracking-widest transition-all shrink-0 shadow-[6px_6px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
                    activeCategory === "Semua"
                      ? "bg-[#00be9c] text-white" 
                      : "bg-[#1a1a1a] text-gray-500 hover:text-white"
                  )}
                >
                  ALL_SECTORS
                </button>
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.name)}
                    className={cn(
                      "px-8 py-3 border-4 border-black font-black italic uppercase text-[10px] tracking-widest transition-all shrink-0 shadow-[6px_6px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
                      activeCategory === cat.name
                        ? "bg-[#00be9c] text-white" 
                        : "bg-[#1a1a1a] text-gray-500 hover:text-white"
                    )}
                  >
                    {cat.name.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Year selector */}
            <div className="w-full lg:w-64 shrink-0">
               <select
                 value={activeYear}
                 onChange={(e) => setActiveYear(e.target.value)}
                 className="w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-[#00be9c] focus:outline-none shadow-[6px_6px_0px_#000] cursor-pointer"
               >
                 {yearList.map((yr: string) => (
                   <option key={yr} value={yr} className="bg-[#1a1a1a]">
                     {yr === "Semua" ? "CHRONO: ALL_TIME" : `YEAR: ${yr}`}
                   </option>
                 ))}
               </select>
            </div>
          </div>
        </div>

        {/* Masonry Grid */}
        {loading ? (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="aspect-square bg-[#2a2a2a] border-8 border-black shadow-[8px_8px_0px_#000] animate-pulse" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="bg-[#2a2a2a] border-8 border-black p-24 text-center shadow-[16px_16px_0px_#000]">
            <ImageIcon className="w-20 h-20 text-gray-800 mx-auto mb-6" />
            <h3 className="text-2xl font-black italic text-gray-700 uppercase tracking-widest">NO_VISUAL_INTEL_ARCHIVED</h3>
            <p className="text-xs font-black text-gray-600 uppercase tracking-tighter mt-2 italic">Begin upload procedure to initialize the grid.</p>
          </div>
        ) : (
          <Masonry
            breakpointCols={masonryBreakpoints}
            className="flex -ml-8"
            columnClassName="pl-8"
          >
            {filtered.map((photo, i) => (
              <motion.div
                key={photo.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className="group relative bg-[#2a2a2a] border-8 border-black shadow-[12px_12px_0px_#000] overflow-hidden mb-8 hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all cursor-pointer"
                onClick={() => setPreviewPhoto(photo)}
              >
                {/* Image */}
                <div className="relative bg-black h-fit overflow-hidden">
                  <img
                    src={photo.image}
                    alt={photo.title}
                    className="w-full h-auto block grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                    loading="lazy"
                  />
                  {/* Hover overlay */}
                  <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-end p-6 gap-4">
                     <div className="flex gap-4 mb-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setPreviewPhoto(photo);
                          }}
                          className="w-14 h-14 bg-[#00be9c] border-4 border-black flex items-center justify-center text-white hover:bg-white hover:text-black transition-all shadow-[4px_4px_0px_#000]"
                        >
                          <Eye size={24} />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setDeleteId(photo.id);
                          }}
                          className="w-14 h-14 bg-[#923524] border-4 border-black flex items-center justify-center text-white hover:bg-white hover:text-black transition-all shadow-[4px_4px_0px_#000]"
                        >
                          <Trash2 size={24} />
                        </button>
                     </div>
                  </div>
                  {/* Category badge */}
                  <div className="absolute top-4 left-4 bg-[#00be9c] text-white border-4 border-black px-4 py-1 text-[9px] font-black italic uppercase tracking-widest -skew-x-12 shadow-[4px_4px_0px_#000]">
                    {photo.category}
                  </div>
                </div>

                {/* Info */}
                <div className="p-6 bg-[#1a1a1a]">
                  <h4 className="text-sm font-black text-white italic truncate uppercase tracking-tighter group-hover:text-[#00be9c] transition-colors">{photo.title}</h4>
                  <div className="flex items-center justify-between mt-3 opacity-40 group-hover:opacity-100 transition-opacity border-t border-white/5 pt-3">
                     <div className="flex items-center gap-2">
                        <Calendar size={12} className="text-[#00be9c]" />
                        <span className="text-[9px] font-black italic uppercase tracking-widest leading-none">
                           {formatDate(photo.upload_date || photo.uploadDate || "")}
                        </span>
                     </div>
                     <span className="text-[9px] font-black italic uppercase text-gray-700">INDEX: {photo.id.slice(0, 4)}</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </Masonry>
        )}

      </div>

      {/* ── Upload Modal ───────────────────────────── */}
      <AnimatePresence>
        {showUploadModal && (
          <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowUploadModal(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 30 }} 
              animate={{ opacity: 1, scale: 1, y: 0 }} 
              exit={{ opacity: 0, scale: 0.9, y: 30 }} 
              className={ tacticalModalClass }
            >
              <div className="p-10 border-b-8 border-black bg-[#1a1a1a] flex items-center justify-between relative">
                 <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
                 <div className="flex items-center gap-6 relative z-10">
                    <div className="w-16 h-16 bg-black border-4 border-[#00be9c] flex items-center justify-center shrink-0 rotate-6 shadow-[8px_8px_0px_#000]">
                       <Upload size={32} className="text-[#00be9c]" />
                    </div>
                    <div>
                       <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">UPLOAD_SIGNAL</h3>
                       <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.4em]">Visual Intel Acquisition</p>
                    </div>
                 </div>
                 <button onClick={() => setShowUploadModal(false)} className="w-12 h-12 bg-black flex items-center justify-center text-gray-700 hover:text-[#923524] transition-colors border-2 border-black z-10">
                    <X size={24} />
                 </button>
              </div>

              <div className="p-10 space-y-8 max-h-[70vh] overflow-y-auto scrollbar-hide">
                {previewUrls.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    {previewUrls.map((p, i) => (
                      <div key={i} className="relative aspect-square border-4 border-black bg-black group overflow-hidden">
                        <img src={p.url} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all" alt="preview" />
                        <button
                          onClick={() => removePreview(i)}
                          className="absolute inset-0 bg-[#923524]/80 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white"
                        >
                          <Trash2 size={24} />
                        </button>
                      </div>
                    ))}
                    <label className="aspect-square border-4 border-black border-dashed bg-black/40 flex items-center justify-center cursor-pointer hover:bg-black transition-all">
                      <input type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />
                      <Plus size={32} className="text-[#00be9c]" />
                    </label>
                  </div>
                ) : (
                  <label className="w-full h-64 border-8 border-black border-dashed bg-black/20 flex flex-col items-center justify-center gap-6 cursor-pointer hover:bg-black/40 transition-all group">
                    <input type="file" accept="image/*" multiple className="hidden" onChange={handleFileChange} />
                    <div className="w-20 h-20 bg-black border-4 border-gray-800 flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform">
                       < ImageIcon size={40} className="text-gray-700" />
                    </div>
                    <div className="text-center">
                      <p className="text-sm font-black italic uppercase tracking-widest text-[#00be9c]">SELECT_INTEL_STREAM</p>
                      <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.2em] mt-2">Mendukung multi-file batch upload</p>
                    </div>
                  </label>
                )}

                <div className="grid sm:grid-cols-2 gap-8">
                  <div className="space-y-2">
                    <label className={labelClass}>STREAM_TITLE_BASE</label>
                    <input
                      value={uploadForm.title}
                      onChange={(e) => setUploadForm({ ...uploadForm, title: e.target.value })}
                      className={inputClass}
                      placeholder="MISSION_NAME (OPTIONAL)"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className={labelClass}>SECTOR_TARGET</label>
                    <select
                      value={uploadForm.category}
                      onChange={(e) => setUploadForm({ ...uploadForm, category: e.target.value })}
                      className={inputClass}
                    >
                      <option value="" className="bg-[#1a1a1a]">SELECT_SECTOR...</option>
                      {categories.map((c) => (
                        <option key={c.id} value={c.name} className="bg-[#1a1a1a]">
                          {c.name.toUpperCase()}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex gap-6 pt-10 border-t-8 border-black">
                  <button
                    onClick={() => {
                      setShowUploadModal(false);
                      setPreviewUrls([]);
                    }}
                    className="flex-1 py-6 bg-[#1a1a1a] border-4 border-black text-white font-black italic uppercase text-xs tracking-[0.3em] hover:bg-black transition-all"
                  >
                    ABORT_STREAM
                  </button>
                  <button
                    onClick={handleUpload}
                    disabled={previewUrls.length === 0 || uploadingBatch}
                    className="flex-[2] py-6 bg-[#00be9c] border-4 border-black text-white font-black italic uppercase text-xs tracking-[0.3em] shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none disabled:opacity-30 disabled:grayscale transition-all flex items-center justify-center gap-4"
                  >
                    {uploadingBatch ? <Loader2 className="animate-spin" /> : <Upload className="w-5 h-5" />}
                    <span>INITIALIZE_BATCH_UPLOAD {previewUrls.length > 0 ? `(${previewUrls.length})` : ""}</span>
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Category Modal ─────────────────────────── */}
      <AnimatePresence>
        {showCatModal && (
          <div className="fixed inset-0 z-[160] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCatModal(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }} 
               animate={{ opacity: 1, scale: 1 }} 
               exit={{ opacity: 0, scale: 0.9 }} 
               className={ tacticalModalClass }
            >
              <div className="p-10 border-b-8 border-black bg-[#1a1a1a] flex items-center justify-between relative">
                 <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
                 <div className="flex items-center gap-6 relative z-10">
                    <div className="w-16 h-16 bg-black border-4 border-[#2b7b82] flex items-center justify-center shrink-0 -rotate-6 shadow-[8px_8px_0px_#000]">
                       <Layers size={32} className="text-[#2b7b82]" />
                    </div>
                    <div>
                       <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">SECTOR_MANAGEMENT</h3>
                       <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.4em]">Territorial Logic Configuration</p>
                    </div>
                 </div>
                 <button onClick={() => setShowCatModal(false)} className="w-12 h-12 bg-black flex items-center justify-center text-gray-700 hover:text-[#923524] transition-colors border-2 border-black z-10">
                    <X size={24} />
                 </button>
              </div>

              <div className="p-10 space-y-8">
                <div className="flex gap-4">
                  <input
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="ENTER_NEW_SECTOR_IDENTIFIER..."
                    onKeyDown={(e) => e.key === "Enter" && addCategory()}
                    className={cn(inputClass, "flex-1")}
                  />
                  <button onClick={addCategory} disabled={!newCatName.trim()} className="px-8 bg-[#2b7b82] border-4 border-black font-black flex items-center justify-center text-white hover:bg-white hover:text-black transition-all shadow-[4px_4px_0px_#000]">
                    <Plus size={24} />
                  </button>
                </div>

                <div className="space-y-4 max-h-80 overflow-y-auto scrollbar-hide pr-2">
                  {categories.map((cat) => (
                    <div key={cat.id} className="flex items-center justify-between p-6 bg-black/40 border-4 border-black group">
                      {editingCatId === cat.id ? (
                        <input
                          value={catForm}
                          onChange={(e) => setCatForm(e.target.value)}
                          onKeyDown={(e) => e.key === "Enter" && saveEditCat()}
                          className={cn(inputClass, "px-4 py-2 border-2")}
                          autoFocus
                        />
                      ) : (
                        <span className="text-lg font-black italic uppercase tracking-tighter text-white group-hover:text-[#2b7b82] transition-colors">{cat.name}</span>
                      )}
                      <div className="flex items-center gap-4">
                        {editingCatId === cat.id ? (
                          <button onClick={saveEditCat} className="text-[#00be9c] hover:text-white transition-colors">
                            <Check size={20} />
                          </button>
                        ) : (
                          <button onClick={() => startEditCat(cat)} className="text-gray-600 hover:text-[#dfb277] transition-colors">
                            <Pencil size={20} />
                          </button>
                        )}
                        <button onClick={() => deleteCategory(cat.id)} className="text-gray-600 hover:text-[#923524] transition-colors">
                          <Trash2 size={20} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Delete Confirmation ────────────────────── */}
      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-[170] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteId(null)} className="absolute inset-0 bg-black/90 backdrop-blur-sm" />
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }} 
               animate={{ opacity: 1, scale: 1 }} 
               exit={{ opacity: 0, scale: 0.9 }} 
               className="relative w-full max-w-md bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] p-10 space-y-8"
            >
              <div className="text-center space-y-4">
                 <div className="w-20 h-20 bg-black border-4 border-[#923524] flex items-center justify-center mx-auto rotate-6">
                    <Trash2 size={40} className="text-[#923524]" />
                 </div>
                 <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white">PURGE_DATA?</h3>
                 <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.2em]">Visual intel will be permanently decommissioned from the archive.</p>
              </div>

              <div className="flex gap-6">
                <button onClick={() => setDeleteId(null)} className="flex-1 py-4 bg-[#1a1a1a] border-4 border-black text-white font-black italic uppercase text-xs tracking-widest hover:bg-black transition-all">
                  ABORT
                </button>
                <button onClick={() => deleteId && handleDelete(deleteId)} className="flex-1 py-4 bg-[#923524] border-4 border-black text-white font-black italic uppercase text-xs tracking-widest shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">
                  PURGE
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ── Photo Preview Modal ────────────────────── */}
      <AnimatePresence>
        {previewPhoto && (
          <div className="fixed inset-0 z-[180] flex items-center justify-center p-4 md:p-10">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setPreviewPhoto(null)} className="absolute inset-0 bg-black/95 backdrop-blur-xl" />
            <motion.div 
               initial={{ opacity: 0, y: 100 }} 
               animate={{ opacity: 1, y: 0 }} 
               exit={{ opacity: 0, y: 100 }} 
               className="relative w-full max-w-6xl h-full flex flex-col md:flex-row bg-[#2a2a2a] border-8 border-black shadow-[32px_32px_0px_#000] overflow-hidden"
            >
              {/* Image side */}
              <div className="flex-1 bg-black relative flex items-center justify-center overflow-hidden">
                 <div className="absolute inset-0 halftone opacity-10 pointer-events-none" />
                 <img
                   src={previewPhoto.image}
                   alt={previewPhoto.title}
                   className="relative z-10 max-w-full max-h-full object-contain"
                 />
                 <button onClick={() => setPreviewPhoto(null)} className="absolute top-6 right-6 w-14 h-14 bg-black border-4 border-white/10 flex items-center justify-center text-white hover:text-[#923524] transition-all z-20">
                    <X size={32} />
                 </button>
              </div>

              {/* Sidebar side */}
              <div className="w-full md:w-80 bg-[#1a1a1a] border-t-8 md:border-t-0 md:border-l-8 border-black p-8 flex flex-col justify-between">
                 <div className="space-y-8">
                    <div className="space-y-2">
                       <span className="bg-[#00be9c] text-white px-4 py-1 border-2 border-black font-black italic uppercase text-[9px] tracking-widest -skew-x-12 inline-block">
                          {previewPhoto.category.toUpperCase()}
                       </span>
                       <h2 className="text-3xl font-black italic uppercase tracking-tighter text-white break-words">{previewPhoto.title}</h2>
                    </div>

                    <div className="space-y-6 border-y-4 border-black py-8">
                       <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black italic text-gray-700 uppercase tracking-widest">CHRONO_STAMP</span>
                          <span className="text-[11px] font-black italic text-[#00be9c] uppercase tracking-widest">
                             {formatDate(previewPhoto.upload_date || previewPhoto.uploadDate || "")}
                          </span>
                       </div>
                       <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black italic text-gray-700 uppercase tracking-widest">ASSET_ID</span>
                          <span className="text-[11px] font-black italic text-white uppercase tracking-widest">{previewPhoto.id.slice(0, 8)}</span>
                       </div>
                    </div>
                 </div>

                 <button 
                   onClick={() => {
                     const id = previewPhoto.id;
                     setPreviewPhoto(null);
                     setDeleteId(id);
                   }}
                   className="w-full py-6 bg-[#923524]/20 border-4 border-[#923524] text-[#923524] font-black italic uppercase text-xs tracking-[0.3em] hover:bg-[#923524] hover:text-white transition-all flex items-center justify-center gap-4"
                 >
                    <Trash2 size={20} />
                    <span>PURGE_ASSET</span>
                 </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
