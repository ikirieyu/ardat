"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Filter, X, Loader2, Image as ImageIcon, LayoutGrid, Calendar, ZoomIn, Info, Download, ChevronLeft, ChevronRight, Zap, Target, Search } from "lucide-react";
import { fetchGallery } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useSettings } from "@/lib/settings-store";
import { SafeImage } from "@/components/SafeImage";

/* ── Types ─────────────────────────────────────────────── */

interface Photo {
  id: string;
  title: string;
  category: string;
  image: string;
  image_url?: string;
  upload_date?: string;
  uploadDate?: string;
  description?: string;
}

/* ── Page ──────────────────────────────────────────────── */

export default function GaleriPage() {
  const { settings } = useSettings();
  const categories = ["ALL LOGS", ...(settings.galleryCategories?.map((c: any) => c.name.toUpperCase()) || [])];
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [activeYear, setActiveYear] = useState("Semua");
  const [activeCategory, setActiveCategory] = useState("ALL LOGS");
  const [selectedPhoto, setSelectedPhoto] = useState<Photo | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 12; // Adjusted for 4-6 rows depending on grid

  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchGallery();
        setPhotos(data);
      } catch (err) {
        console.error("Gallery load error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, activeYear]);

  const yearList = useMemo(() => {
    const ys = [...new Set(
      photos
        .map((g) => (g.upload_date || g.uploadDate || "").slice(0, 4))
        .filter((y) => y.length === 4)
    )].sort((a, b) => b.localeCompare(a));
    return ["Semua", ...ys];
  }, [photos]);

  const filtered = useMemo(() => {
    return photos.filter((photo) => {
      const photoYear = (photo.upload_date || photo.uploadDate || "").slice(0, 4);
      const yearMatch = activeYear === "Semua" || photoYear === activeYear;
      const catMatch = activeCategory === "ALL LOGS" || photo.category.toUpperCase() === activeCategory;
      return yearMatch && catMatch;
    });
  }, [photos, activeYear, activeCategory]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedPhotos = useMemo(() => {
    const start = (currentPage - 1) * ITEMS_PER_PAGE;
    return filtered.slice(start, start + ITEMS_PER_PAGE);
  }, [filtered, currentPage]);

  const groupedPhotos = useMemo(() => {
    const groups: Record<string, Photo[]> = {};
    paginatedPhotos.forEach((photo) => {
      const dateStr = photo.upload_date || photo.uploadDate || "";
      const date = new Date(dateStr);
      const label = date.toLocaleDateString("id-ID", { month: "long", year: "numeric" }).toUpperCase();
      if (!groups[label]) groups[label] = [];
      groups[label].push(photo);
    });
    return Object.entries(groups)
      .map(([label, photos]) => ({ label, photos }))
      .sort((a, b) => {
        const dateA = new Date(a.photos[0]?.upload_date || a.photos[0]?.uploadDate || "");
        const dateB = new Date(b.photos[0]?.upload_date || b.photos[0]?.uploadDate || "");
        return dateB.getTime() - dateA.getTime();
      });
  }, [paginatedPhotos]);

  /* ── Lightbox Logic ───────────────────────────── */
  const currentPhotoIndex = useMemo(() => {
    if (!selectedPhoto) return -1;
    return filtered.findIndex((p) => p.id === selectedPhoto.id);
  }, [selectedPhoto, filtered]);

  const handlePrev = () => {
    if (currentPhotoIndex > 0) setSelectedPhoto(filtered[currentPhotoIndex - 1]);
    else setSelectedPhoto(filtered[filtered.length - 1]);
  };
  const handleNext = () => {
    if (currentPhotoIndex < filtered.length - 1) setSelectedPhoto(filtered[currentPhotoIndex + 1]);
    else setSelectedPhoto(filtered[0]);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#fff9e5] flex flex-col items-center justify-center gap-6">
        <LayoutGrid size={48} className="animate-pulse text-[#2b7b82]" />
        <p className="font-black italic uppercase tracking-[0.3em] text-[10px]">Accessing Vault Logs...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fff9e5] dark:bg-[#2f2f2f] pt-40 pb-32">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />

      <section className="page-container relative z-10 px-6">
        {/* Gallery Header */}
        <header className="text-center mb-16 md:mb-32 space-y-6 md:space-y-8">
           <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
              <span className="bg-[#2b7b82] text-white px-6 md:px-8 py-2 border-4 border-black font-black italic uppercase text-[9px] md:text-[10px] tracking-widest -skew-x-12 shadow-[4px_4px_0px_#2f2f2f] md:shadow-[6px_6px_0px_#923524]">
                 MISSION DOCUMENTATION
              </span>
           </motion.div>
           <h1 className="text-5xl md:text-9xl font-black italic tracking-tighter uppercase leading-[0.85] md:leading-[0.75] text-[#2f2f2f] dark:text-white">
              VISUAL <span className="text-[#00be9c]">LOGS</span>
           </h1>
           <p className="max-w-xl mx-auto font-black italic uppercase text-[10px] md:text-xs text-gray-400 tracking-[0.2em] md:tracking-[0.3em] leading-relaxed px-4">
              Arsip digital memori dan operasi ARDAT. Bukti nyata dari setiap literasi dan aksi lapangan.
           </p>
        </header>

        {/* Tactical Filters */}
        <div className="mb-16 md:mb-24 space-y-6 md:space-y-10">
           <div className="flex overflow-x-auto pb-4 -mx-6 px-6 no-scrollbar md:flex-wrap md:justify-center gap-3 md:gap-4">
              {categories.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setActiveCategory(cat)}
                  className={cn(
                    "px-6 py-2 border-4 border-black font-black italic uppercase text-[10px] md:text-xs transition-all whitespace-nowrap",
                    activeCategory === cat
                      ? "bg-[#00be9c] text-white shadow-[4px_4px_0px_#000] -translate-y-1"
                      : "bg-white text-gray-400 hover:text-black hover:border-[#2b7b82]"
                  )}
                >
                  {cat}
                </button>
              ))}
              
              <div className="relative group shrink-0">
                 <select
                    value={activeYear}
                    onChange={(e) => setActiveYear(e.target.value)}
                    className="appearance-none px-6 py-2 border-4 border-black bg-white dark:bg-black text-black dark:text-white font-black italic uppercase text-[10px] md:text-xs cursor-pointer focus:outline-none hover:border-[#923524] pr-12 transition-all"
                 >
                    {yearList.map((yr) => (
                      <option key={yr} value={yr} className="bg-white dark:bg-black text-black dark:text-white">
                        {yr === "Semua" ? "ALL YEARS" : yr}
                      </option>
                    ))}
                 </select>
                 <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none">
                    <Zap size={14} className="text-[#923524]" />
                 </div>
              </div>
           </div>
        </div>

        {/* High Density Grid Area */}
        {filtered.length === 0 ? (
          <div className="text-center py-32 md:py-40 bg-white/30 border-4 border-black border-dashed">
             <Target size={48} className="mx-auto mb-6 text-gray-300" />
             <p className="font-black italic uppercase text-gray-400">No Mission Data Found</p>
          </div>
        ) : (
          <div className="space-y-20 md:space-y-32">
             {groupedPhotos.map((group) => (
               <div key={group.label} className="space-y-8 md:space-y-10">
                  <div className="flex items-center gap-4 md:gap-6">
                     <h2 className="text-2xl md:text-4xl font-black italic tracking-tighter uppercase text-[#2f2f2f] dark:text-white">
                        {group.label}
                     </h2>
                     <div className="h-1 md:h-2 flex-1 bg-[#2f2f2f]/10" />
                     <span className="text-[8px] md:text-[10px] font-black italic uppercase text-gray-400 whitespace-nowrap">LOGS: {group.photos.length}</span>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
                     {group.photos.map((photo, i) => (
                       <motion.div
                         key={photo.id}
                         initial={{ opacity: 0, scale: 0.9 }}
                         whileInView={{ opacity: 1, scale: 1 }}
                         viewport={{ once: true }}
                         transition={{ delay: i * 0.05 }}
                         onClick={() => setSelectedPhoto(photo)}
                         className="group relative cursor-pointer"
                       >
                          <div className="aspect-square border-4 border-black bg-white overflow-hidden shadow-[4px_4px_0px_#2f2f2f] md:shadow-[10px_10px_0px_#2b7b82] group-hover:-translate-x-1 group-hover:-translate-y-1 transition-all duration-300 relative">
                             <SafeImage
                               src={photo.image || photo.image_url}
                               alt={photo.title}
                               className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-700"
                             />
                             <div className="absolute inset-0 bg-[#2b7b82]/10 opacity-0 group-hover:opacity-100 transition-opacity" />
                             
                             {/* Tactical Overlay */}
                             <div className="absolute inset-x-0 bottom-0 p-2 md:p-3 bg-black/80 translate-y-full group-hover:translate-y-0 transition-transform">
                                <p className="text-[7px] md:text-[9px] font-black italic uppercase text-[#00be9c] truncate">{photo.title}</p>
                             </div>
                             
                             <div className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity hidden md:block">
                                <div className="w-8 h-8 bg-white border-2 border-black flex items-center justify-center">
                                   <ZoomIn size={14} />
                                </div>
                             </div>
                          </div>
                       </motion.div>
                     ))}
                  </div>
                </div>
             ))}

             {/* Tactical Pagination Terminal */}
             {totalPages > 1 && (
               <div className="pt-20 flex flex-col items-center gap-8">
                  <div className="flex items-center gap-3">
                     <button 
                        disabled={currentPage === 1}
                        onClick={() => { setCurrentPage(p => Math.max(1, p - 1)); window.scrollTo({ top: 400, behavior: 'smooth' }); }}
                        className="w-12 h-12 md:w-14 md:h-14 border-4 border-black flex items-center justify-center bg-white hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_#000] disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-black cursor-pointer disabled:cursor-not-allowed"
                     >
                        <ChevronLeft size={24} strokeWidth={3} />
                     </button>

                     <div className="flex items-center gap-2">
                        {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => (
                           <button
                              key={pageNum}
                              onClick={() => { setCurrentPage(pageNum); window.scrollTo({ top: 400, behavior: 'smooth' }); }}
                              className={cn(
                                 "w-10 h-10 md:w-12 md:h-12 border-4 border-black flex items-center justify-center font-black italic transition-all shadow-[4px_4px_0px_#000]",
                                 currentPage === pageNum 
                                    ? "bg-[#00be9c] text-white -translate-y-1 shadow-[6px_6px_0px_#000]" 
                                    : "bg-white text-gray-400 hover:text-black"
                              )}
                           >
                              {pageNum}
                           </button>
                        ))}
                     </div>

                     <button 
                        disabled={currentPage === totalPages}
                        onClick={() => { setCurrentPage(p => Math.min(totalPages, p + 1)); window.scrollTo({ top: 400, behavior: 'smooth' }); }}
                        className="w-12 h-12 md:w-14 md:h-14 border-4 border-black flex items-center justify-center bg-white hover:bg-black hover:text-white transition-all shadow-[4px_4px_0px_#000] disabled:opacity-30 disabled:hover:bg-white disabled:hover:text-black cursor-pointer disabled:cursor-not-allowed"
                     >
                        <ChevronRight size={24} strokeWidth={3} />
                     </button>
                  </div>
                  <span className="text-[10px] font-black italic uppercase text-gray-400 tracking-widest">
                     VAULT_SECTOR_PAGINATION: {currentPage} / {totalPages}
                  </span>
               </div>
             )}
          </div>
        )}
      </section>

      {/* Anime Lightbox */}
      <AnimatePresence>
        {selectedPhoto && (
          <motion.div
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[150] bg-black/95 backdrop-blur-2xl flex items-center justify-center p-4 md:p-10 cursor-zoom-out"
            onClick={() => setSelectedPhoto(null)}
          >
            <div className="absolute inset-0 halftone opacity-20 pointer-events-none" />
            
            <button 
              onClick={(e) => { e.stopPropagation(); setSelectedPhoto(null); }} 
              className="absolute top-8 right-8 text-white/50 hover:text-white hover:rotate-90 transition-all duration-500 z-[160] cursor-pointer"
            >
               <X size={48} strokeWidth={3} />
            </button>

            <div 
              className="relative w-full h-full flex items-center justify-center cursor-default"
              onClick={() => setSelectedPhoto(null)}
            >
               <motion.div 
                 initial={{ scale: 0.9, y: 20 }} 
                 animate={{ scale: 1, y: 0 }}
                 className="relative border-[10px] border-black shadow-[24px_24px_0px_#000] bg-black overflow-hidden m-4 cursor-auto"
                 onClick={(e) => e.stopPropagation()}
               >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img 
                    src={selectedPhoto.image_url || selectedPhoto.image} 
                    alt={selectedPhoto.title} 
                    className="max-w-full max-h-[75vh] object-contain mx-auto" 
                  />
               </motion.div>

               {/* Absolute Bottom Tactical Navigation */}
               <div 
                 className="absolute bottom-10 left-1/2 -translate-x-1/2 flex gap-8 z-[160]"
                 onClick={(e) => e.stopPropagation()}
               >
                  <button 
                    onClick={(e) => { e.stopPropagation(); handlePrev(); }} 
                    className="w-14 h-14 bg-black text-white border-4 border-[#2b7b82] flex items-center justify-center hover:bg-[#2b7b82] transition-all shadow-[6px_6px_0px_#000] active:translate-y-1 active:shadow-none"
                  >
                    <ChevronLeft size={24} strokeWidth={3} />
                  </button>
                  <button 
                    onClick={(e) => { e.stopPropagation(); handleNext(); }} 
                    className="w-14 h-14 bg-black text-white border-4 border-[#00be9c] flex items-center justify-center hover:bg-[#00be9c] transition-all shadow-[6px_6px_0px_#000] active:translate-y-1 active:shadow-none"
                  >
                    <ChevronRight size={24} strokeWidth={3} />
                  </button>
               </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
