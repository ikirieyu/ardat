"use client";

import { use, useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import { Calendar, MapPin, Users, Trophy, ArrowLeft, Share2, Loader2, Target, Zap, Shield, ChevronRight } from "lucide-react";
import { findEventBySlug } from "@/lib/api";
import { formatDate, cn } from "@/lib/utils";
import { notFound } from "next/navigation";
import { SafeImage } from "@/components/SafeImage";

const statusConfig: Record<string, { label: string; color: string }> = {
   upcoming: { label: "AKAN DATANG", color: "bg-[#00be9c]" },
   completed: { label: "SELESAI", color: "bg-[#2f2f2f]" },
   ongoing: { label: "SEDANG BERLANGSUNG", color: "bg-[#923524]" },
};

export default function EventDetailPage({ params }: { params: Promise<{ slug: string }> }) {
   const { slug } = use(params);
   const [event, setEvent] = useState<any>(null);
   const [isLoading, setIsLoading] = useState(true);

   useEffect(() => {
      async function loadData() {
         try {
            const data = await findEventBySlug(slug);
            if (data) setEvent(data);
         } catch (err) {
            console.error("Event detail load error:", err);
         } finally {
            setIsLoading(false);
         }
      }
      loadData();
   }, [slug]);

   if (isLoading) {
      return (
         <div className="min-h-screen bg-[#fff9e5] flex flex-col items-center justify-center gap-6">
            <Target size={48} className="animate-spin text-[#2b7b82]" />
            <p className="font-black italic uppercase tracking-[0.3em] text-xs">Memuat Data...</p>
         </div>
      );
   }

   if (!event) return notFound();

   const config = statusConfig[event.status || "upcoming"] || statusConfig.upcoming;

   return (
      <div className="min-h-screen bg-[#fff9e5] dark:bg-[#2f2f2f] pt-32 pb-32 overflow-hidden relative">
         <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />

         <div className="page-container max-w-5xl relative z-10 px-6">
            {/* Back Link */}
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
               <Link
                  href="/kegiatan"
                  className="inline-flex items-center gap-2 bg-[#2f2f2f] text-white px-6 py-2 border-2 border-black font-black italic uppercase text-[10px] -skew-x-12 shadow-[4px_4px_0px_#2b7b82] mb-12 hover:translate-x-2 transition-transform"
               >
                  <ArrowLeft size={14} className="skew-x-12" /> KEMBALI KE MENU
               </Link>
            </motion.div>

            {/* Mission Briefing Header */}
            <section className="space-y-12">
               <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} className="relative">
                  {/* Mission Cover */}
                  <div className="aspect-video md:aspect-[21/9] border-8 border-[#2f2f2f] shadow-[16px_16px_0px_#2f2f2f] overflow-hidden relative">
                     <SafeImage src={event.poster || event.image || event.image_url} alt={event.title} className="w-full h-full object-cover grayscale-[0.3] hover:grayscale-0 transition-all duration-700" />
                     <div className="absolute inset-0 bg-gradient-to-t from-[#2f2f2f] via-transparent to-transparent opacity-60" />

                     {/* Floating Badges */}
                     <div className="absolute top-8 left-8 flex flex-col gap-4 scale-90 md:scale-100 origin-top-left">
                        <div className="bg-[#2b7b82] text-white px-6 py-2 border-4 border-black font-black italic uppercase text-xs -skew-x-12 shadow-[6px_6px_0px_#000]">
                           {event.category}
                        </div>
                        <div className={cn("text-white px-6 py-2 border-4 border-black font-black italic uppercase text-xs -skew-x-12 shadow-[6px_6px_0px_#000]", config.color)}>
                           {config.label}
                        </div>
                     </div>

                     {event.prize && (
                        <div className="absolute bottom-8 right-8 bg-[#dfb277] border-8 border-[#2f2f2f] p-6 shadow-[8px_8px_0px_#000] rotate-3 hover:rotate-0 transition-transform hidden md:flex flex-col items-center gap-2">
                           <Trophy size={32} className="text-[#2f2f2f]" />
                           <p className="font-black italic uppercase text-sm tracking-tighter">{event.prize}</p>
                           <p className="text-[9px] font-black uppercase text-gray-500">PEMENANG</p>
                        </div>
                     )}
                  </div>
               </motion.div>

               {/* Title & Share */}
               <div className="flex flex-col lg:flex-row justify-between items-start gap-10">
                  <div className="flex-1 space-y-4">
                     <h1 className="text-5xl md:text-7xl font-black italic tracking-tighter uppercase leading-[0.85] text-[#2f2f2f] dark:text-white">
                        {event.title}
                     </h1>
                     <div className="flex items-center gap-4 text-xs font-black uppercase italic text-[#2b7b82]">
                        <Target size={14} /> Kegiatan Berhasil
                     </div>
                  </div>
                  <button className="px-8 py-3 bg-white text-[#2f2f2f] border-4 border-[#2f2f2f] shadow-[6px_6px_0px_#2f2f2f] font-black italic uppercase text-xs flex items-center gap-3 hover:bg-[#fff9e5] transition-colors active:translate-y-1 active:shadow-none">
                     <Share2 size={16} /> Bagikan Misi Ini
                  </button>
               </div>

               {/* Grid Info: Data Matrix */}
               <div className="grid md:grid-cols-3 gap-8">
                  {[
                     { icon: <Calendar size={24} />, label: "TANGGAL", value: formatDate(event.date), color: "text-[#2b7b82]" },
                     { icon: <MapPin size={24} />, label: "LOKASI", value: event.location, color: "text-[#00be9c]" },
                     { icon: <Users size={24} />, label: "JUMLAH PESERTA", value: `${event.participants} Units`, color: "text-[#923524]" },
                  ].map((info, i) => (
                     <motion.div
                        key={i}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: 0.2 + i * 0.1 }}
                        className="p-8 bg-white dark:bg-[#3a3a3a] border-4 border-[#2f2f2f] shadow-[8px_8px_0px_#2f2f2f]"
                     >
                        <div className={cn("mb-4", info.color)}>{info.icon}</div>
                        <p className="text-[10px] font-black uppercase text-[#2f2f2f]/40 dark:text-gray-400 mb-1 tracking-widest">{info.label}</p>
                        <p className="text-xl font-black italic uppercase tracking-tighter">{info.value}</p>
                     </motion.div>
                  ))}
               </div>

               {/* Content Sections: Briefing */}
               <div className="grid lg:grid-cols-3 gap-16">
                  <div className="lg:col-span-2 space-y-10">
                     <div className="space-y-6">
                        <div className="flex items-center gap-6">
                           <h3 className="text-3xl font-black italic uppercase tracking-tighter">KEGIATAN <span className="text-[#2b7b82]">BERHASIL</span></h3>
                           <div className="h-2 flex-1 bg-[#2f2f2f]/10" />
                        </div>
                        <div className="p-10 bg-white/50 dark:bg-black/5 border-4 border-[#2f2f2f] border-dashed relative group">
                           <div className="absolute top-4 left-4 opacity-10 group-hover:opacity-20 transition-opacity">
                              <BookOpen size={64} />
                           </div>
                           <p className="text-lg font-bold italic text-gray-600 dark:text-gray-300 leading-relaxed whitespace-pre-wrap relative z-10">
                              {event.description}
                           </p>
                        </div>
                     </div>
                  </div>

                  {/* Sidebar: Tactical CTA */}
                  {(event.status === "upcoming" || event.status === "ongoing") && (
                     <div className="space-y-8">
                        <div className="p-8 bg-[#2f2f2f] text-white border-4 border-black shadow-[10px_10px_0px_#00be9c] relative overflow-hidden">
                           <div className="absolute top-0 right-0 w-16 h-16 halftone opacity-20" />
                           <h4 className="text-2xl font-black italic uppercase mb-4 flex items-center gap-3">
                              <Zap className="text-[#00be9c]" /> DAFTAR SEKARANG
                           </h4>
                           <p className="text-xs font-bold text-gray-400 mb-8 uppercase leading-relaxed tracking-wider">
                              Pendaftaran masih dibuka. Hubungi komando pusat untuk verifikasi tim dan penugasan.
                           </p>
                           <a
                              href="https://wa.me/6281234567890"
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-full py-4 bg-[#00be9c] text-white font-black italic uppercase text-xs border-4 border-black shadow-[6px_6px_0px_#000] hover:bg-[#2b7b82] transition-all flex items-center justify-center gap-3 active:translate-y-1 active:shadow-none"
                           >
                              HUBUNGI VIA WHATSAPP <ChevronRight size={16} />
                           </a>
                        </div>

                        <div className="p-6 border-4 border-dashed border-[#2f2f2f]/20 flex flex-col items-center text-center gap-4">
                           <Shield size={32} className="text-gray-300" />
                           <p className="text-[10px] font-black uppercase text-gray-400">Persyaratan: Terdaftar sebagai anggota ARDAT</p>
                        </div>
                     </div>
                  )}
               </div>
            </section>
         </div>
      </div>
   );
}

function BookOpen(props: any) {
   return (
      <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" /><path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" /></svg>
   )
}
