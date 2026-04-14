"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Calendar, Tag, ArrowRight, Image as ImageIcon, Loader2, Newspaper, Zap, Target, ArrowUpRight } from "lucide-react";
import { fetchNews } from "@/lib/api";
import { formatDate, cn } from "@/lib/utils";
import { SafeImage } from "@/components/SafeImage";

const categoryColors: Record<string, { bg: string; text: string; label: string }> = {
  Prestasi: { bg: "bg-[#00be9c]", text: "text-white", label: "ACHIEVEMENT" },
  Kegiatan: { bg: "bg-[#2b7b82]", text: "text-white", label: "MISSION LOG" },
  Pengumuman: { bg: "bg-[#923524]", text: "text-white", label: "INTEL" },
};

export default function BeritaPage() {
  const [newsList, setNewsList] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchNews();
        setNewsList(data);
      } catch (err) {
        console.error("Berita load error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#fff9e5] flex flex-col items-center justify-center gap-6">
        <Newspaper size={48} className="animate-spin text-[#2b7b82]" />
        <p className="font-black italic uppercase tracking-[0.3em] text-[10px]">Accessing Voice Files...</p>
      </div>
    );
  }

  if (newsList.length === 0) {
    return (
      <div className="min-h-screen bg-[#fff9e5] pt-40 flex flex-col items-center justify-center text-center p-6">
        <div className="w-20 h-20 bg-[#2f2f2f] border-4 border-black rotate-12 flex items-center justify-center mb-10 shadow-[8px_8px_0px_#923524]">
          <Target className="w-10 h-10 text-white" />
        </div>
        <h1 className="text-4xl font-black italic uppercase mb-4 text-[#2f2f2f] tracking-tighter">SILENCE DETECTED</h1>
        <p className="font-bold italic text-gray-500 max-w-md uppercase text-xs tracking-widest leading-relaxed">Saat ini jaringan transmisi belum mendeteksi berita atau laporan baru dari sektor ARDAT.</p>
      </div>
    );
  }

  const [featured, ...rest] = newsList;

  return (
    <div className="min-h-screen bg-[#fff9e5] dark:bg-[#2f2f2f] pt-40 pb-32 overflow-hidden selection:bg-[#00be9c]/30">
       <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />

       <div className="px-3 md:px-6 relative z-10 max-w-7xl mx-auto">
        {/* Editorial Header */}
         <header className="text-center mb-16 md:mb-32 space-y-6 md:space-y-8">
            <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }}>
               <span className="bg-[#923524] text-white px-6 md:px-8 py-2 border-4 border-black font-black italic uppercase text-[9px] md:text-[10px] tracking-widest -skew-x-12 shadow-[4px_4px_0px_#2f2f2f] md:shadow-[6px_6px_0px_#2f2f2f]">
                  ARDAT VOICE TERMINAL
               </span>
            </motion.div>
            <h1 className="text-5xl md:text-8xl lg:text-[9rem] font-black italic tracking-tighter uppercase leading-[0.8] md:leading-[0.75] text-[#2f2f2f] dark:text-white">
               DAILY <span className="text-[#2b7b82]">INTEL</span>
            </h1>
            <p className="max-w-xl mx-auto font-black italic uppercase text-[10px] md:text-xs text-gray-400 tracking-[0.2em] md:tracking-[0.3em] leading-relaxed px-4">
               Laporan terverifikasi mengenai operasi, prestasi, dan transmisi publik sektor Tugujaya & Daracana.
            </p>
         </header>

         {/* News Matrix: High Density Grid */}
         <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-10">
           {newsList.map((news, i) => {
              const cat = categoryColors[news.category] || { bg: "bg-[#2f2f2f]", text: "text-white", label: "DATA" };
              return (
                <motion.div 
                  key={news.id} 
                  initial={{ opacity: 0, y: 30 }} 
                  whileInView={{ opacity: 1, y: 0 }} 
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.05 }}
                >
                   <Link 
                      href={`/berita/${news.slug}`}
                      className="group block bg-white dark:bg-[#3a3a3a] border-4 border-black shadow-[8px_8px_0px_#2f2f2f] hover:shadow-[12px_12px_0px_#2b7b82] hover:-translate-y-2 transition-all duration-300 relative overflow-hidden h-full flex flex-col"
                   >
                      <div className="aspect-[4/3] relative overflow-hidden border-b-4 border-black">
                         <SafeImage src={news.image || news.cover || news.image_url || news.poster} alt={news.title} className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-500" />
                         <div className="absolute top-2 left-2 scale-75 md:scale-100 origin-top-left">
                            <span className={cn("px-3 py-1 border-2 border-black font-black italic uppercase text-[7px] shadow-[3px_3px_0px_#000]", cat.bg, cat.text)}>
                               {cat.label}
                            </span>
                         </div>
                      </div>
                       <div className="p-4 md:p-6 space-y-3 md:space-y-4 flex-1 flex flex-col">
                          <div className="flex items-center gap-2 text-[7px] md:text-[8px] font-black italic uppercase tracking-widest text-gray-400">
                             <Calendar size={10} /> {formatDate(news.date)}
                          </div>
                          <h3 className="text-sm md:text-lg font-black italic tracking-tighter uppercase leading-[0.9] md:leading-none group-hover:text-[#2b7b82] transition-colors line-clamp-2">
                             {news.title}
                          </h3>
                          <p className="text-[9px] md:text-xs font-bold italic text-gray-400 line-clamp-2 uppercase leading-snug">
                             {news.excerpt || news.description}
                          </p>
                          <div className="mt-auto pt-2 md:pt-3 border-t-2 border-dashed border-gray-100 flex items-center justify-between group-hover:border-[#2b7b82]/20 transition-colors">
                             <span className="text-[8px] md:text-[9px] font-black italic uppercase tracking-[0.1em] md:tracking-[0.2em]">Intel</span>
                             <div className="w-6 h-6 md:w-8 md:h-8 rounded-full border-2 border-black flex items-center justify-center group-hover:bg-[#2b7b82] group-hover:text-white transition-all scale-75 md:scale-100">
                                <ArrowUpRight size={12} className="md:size-[14px]" />
                             </div>
                          </div>
                       </div>
                   </Link>
                </motion.div>
              );
           })}
        </div>
      </div>
    </div>
  );
}
