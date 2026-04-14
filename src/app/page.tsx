"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
   Calendar, Image as ImageIcon, Briefcase, Zap, ArrowUpRight,
   Search, Flag, MessageCircle, Star, Target, Shield, Heart, Clock
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// --- API & STORES ---
import {
   fetchEvents, fetchNews, fetchGallery, fetchFinanceSummary,
   fetchIuran, fetchSponsors, fetchExpenses, fetchMembers
} from "@/lib/api";
import { useSettings } from "@/lib/settings-store";
import { SafeImage } from "@/components/SafeImage";
import { cn } from "@/lib/utils";

const MangaButton = ({ children, variant = 'primary', className = '', ...props }: any) => {
   const variants = {
      primary: "bg-[#2b7b82] text-white shadow-[4px_4px_0px_#2f2f2f] dark:shadow-[4px_4px_0px_white]",
      accent: "bg-[#00be9c] text-[#2f2f2f] shadow-[4px_4px_0px_#2f2f2f]",
      outline: "bg-white dark:bg-[#3a3a3a] border-4 border-[#2f2f2f] text-[#2f2f2f] dark:text-white shadow-[4px_4px_0px_#2f2f2f] hover:bg-gray-50",
      danger: "bg-[#923524] text-white shadow-[4px_4px_0px_#2f2f2f]"
   };

   return (
      <button className={cn(
         "px-8 py-3 font-black uppercase text-sm italic tracking-tighter border-4 border-[#2f2f2f] dark:border-white/10 transition-all active:translate-x-1 active:translate-y-1 active:shadow-none",
         variants[variant as keyof typeof variants],
         className
      )} {...props}>
         {children}
      </button>
   );
};

export default function Home() {
   const { settings, mounted: settingsMounted } = useSettings();
   const [events, setEvents] = useState<any[]>([]);
   const [news, setNews] = useState<any[]>([]);
   const [gallery, setGallery] = useState<any[]>([]);
   const [finance, setFinance] = useState({ saldo: 0, expenses: 0, history: [] as any[] });
   const [memberCount, setMemberCount] = useState(0);
   const [mounted, setMounted] = useState(false);
   const [fetching, setFetching] = useState(true);

   useEffect(() => {
      setMounted(true);
      async function loadData() {
         try {
            const [e, n, g, fSummary, iList, sList, xList, mList] = await Promise.all([
               fetchEvents(6), fetchNews(3), fetchGallery(8),
               fetchFinanceSummary(),
               fetchIuran(), fetchSponsors(), fetchExpenses(),
               fetchMembers()
            ]);
            setEvents(e);
            setNews(n);
            setGallery(g);
            setMemberCount(mList.length);

            const combined = [
               ...iList.map(i => ({ desc: `Iuran: ${i.warga?.name || 'KAS'}`, val: i.jumlah_bayar, date: i.tanggal, type: 'in' })),
               ...sList.map(s => ({ desc: `Sponsor: ${s.nama_sponsor}`, val: s.jumlah, date: s.tanggal, type: 'in' })),
               ...xList.map(x => ({ desc: x.keperluan, val: x.jumlah, date: x.tanggal, type: 'out' })),
            ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

            setFinance({
               saldo: fSummary.saldo,
               expenses: fSummary.totalExpenses,
               history: combined.slice(0, 4)
            });
         } catch (error) { console.error(error); } finally { setFetching(false); }
      }
      loadData();
   }, []);

   if (!mounted || !settingsMounted) return null;

   const hc = settings.homeContent;
   const heroTitle = hc?.heroTitle || "Pusat Sinergi Remaja Tugujaya";

   return (
      <div className="min-h-screen bg-[#fff9e5] dark:bg-[#2f2f2f] text-[#2f2f2f] dark:text-[#fff9e5] overflow-x-hidden selection:bg-[#00be9c]/30 pt-16 md:pt-20">

         {/* Hero: Manga Burst Theme */}
         <section className="relative py-20 md:py-32 px-6 overflow-hidden">
            {/* Background Patterns */}
            <div className="absolute inset-0 halftone opacity-[0.03] pointer-events-none" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-[#2b7b82]/5 rounded-full blur-[150px] -z-10" />

            <div className="max-w-7xl mx-auto text-center relative z-10">
               <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="mb-8">
                  <span className="inline-block bg-[#923524] text-white px-6 py-2 border-4 border-[#2f2f2f] font-black italic -skew-x-12 uppercase text-xs">
                     ASOSIASI REMAJA DARACANA & TUGUJAYA
                  </span>
               </motion.div>

               <motion.h1
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-5xl md:text-8xl lg:text-9xl font-black italic tracking-tighter uppercase leading-[0.85] md:leading-[0.8] mb-8 md:mb-10"
               >
                  {heroTitle.split(',').map((part, i) => (
                     <span key={i} className={cn(
                        "block uppercase tracking-tighter",
                        i === 0 ? "text-white drop-shadow-[4px_4px_0px_rgba(0,0,0,0.5)]" : "text-[#2b7b82] dark:text-[#00be9c] mt-2 md:mt-4"
                     )}>
                        {part}
                     </span>
                  ))}
               </motion.h1>

               <p className="max-w-xl mx-auto text-sm md:text-xl font-bold italic mb-10 md:mb-12 text-gray-500 px-4 md:px-0">
                  "{hc?.heroSubtitle || "Wadah kolaborasi pemuda untuk pembangunan Tugujaya yang progresif."}"
               </p>

               <div className="flex flex-wrap gap-6 justify-center">
                  <Link href="/kontak"><MangaButton className="bg-[#2b7b82] text-white">GABUNG</MangaButton></Link>
                  <Link href="/tentang"><MangaButton variant="outline">PELAJARI</MangaButton></Link>
               </div>
            </div>
         </section>

         {/* Events: Manga Panels Layout */}
         <section className="py-20 md:py-32 px-6 border-y-8 border-[#2f2f2f] bg-white dark:bg-[#3a3a3a]">
            <div className="max-w-7xl mx-auto">
               <div className="flex flex-col md:flex-row justify-between items-center md:items-end mb-16 md:mb-20 gap-6 md:gap-8 text-center md:text-left">
                  <div className="relative">
                     <h2 className="text-4xl md:text-7xl font-black italic tracking-tighter uppercase">
                        ARSIP <span className="text-[#923524]">KEGIATAN</span>
                     </h2>
                     <div className="absolute -bottom-2 md:-bottom-4 left-1/2 -translate-x-1/2 md:left-0 w-24 md:w-32 h-1.5 md:h-2 bg-[#00be9c]" />
                  </div>
                  <p className="max-w-xs text-gray-400 font-black uppercase text-[10px] md:text-xs italic tracking-widest md:text-right">
                     Explore the latest operations and social programs carried out by the ARDAT squad.
                  </p>
               </div>

               <div className="flex overflow-x-auto snap-x snap-mandatory pb-8 md:grid md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-10 no-scrollbar -mx-6 px-6 md:mx-0 md:px-0">
                  {events.slice(0, 3).map((ev, i) => (
                     <Link href={`/kegiatan/${ev.slug}`} key={ev.id} className="block group flex-shrink-0 w-[75vw] sm:w-[45vw] md:w-auto snap-center">
                        <motion.div
                           whileHover={{ rotate: 1, scale: 1.02 }}
                           className="manga-card-teal flex flex-col overflow-hidden h-full"
                        >
                           <div className="aspect-[4/3] relative bg-gray-200 overflow-hidden border-b-4 border-[#2f2f2f]">
                              <SafeImage src={ev.poster || ev.image || ev.image_url || ev.cover} alt={ev.title} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 grayscale-[0.3] group-hover:grayscale-0" />
                              <div className="absolute top-4 left-4 bg-[#2f2f2f] text-white px-4 py-1 text-[10px] font-black italic uppercase">Rank: {ev.priority || 'A'}</div>
                           </div>
                           <div className="p-8 space-y-4 bg-white dark:bg-[#3a3a3a]">
                              <div className="text-[10px] font-black uppercase text-[#00be9c] flex items-center gap-2">
                                 <Clock size={14} /> {new Date(ev.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long' })}
                              </div>
                              <h3 className="text-2xl font-black italic tracking-tighter uppercase line-clamp-2 leading-none group-hover:text-[#2b7b82] transition-colors">{ev.title}</h3>
                              <div className="pt-4 flex justify-between items-center border-t border-gray-100 dark:border-white/5">
                                 <span className="text-[10px] font-black italic text-[#923524] uppercase">Status: {ev.status}</span>
                                 <ArrowUpRight size={20} className="group-hover:text-[#00be9c] transition-all" />
                              </div>
                           </div>
                        </motion.div>
                     </Link>
                  ))}
               </div>

               <div className="mt-16 md:mt-20 text-center">
                  <Link href="/kegiatan">
                     <MangaButton variant="outline" className="w-full md:w-auto">
                        LIHAT SEMUA KEGIATAN <ArrowUpRight className="inline-block ml-2 w-5 h-5" />
                     </MangaButton>
                  </Link>
               </div>
            </div>
         </section>

         {/* Finance: Data Display Theme */}
         <section className="py-20 md:py-32 px-6">
            <div className="max-w-7xl mx-auto">
               <div className="grid lg:grid-cols-2 gap-20 items-center">
                  <div className="space-y-10">
                     <div className="bg-[#2f2f2f] text-white p-8 md:p-12 shadow-[12px_12px_0px_#2b7b82] md:shadow-[16px_16px_0px_#2b7b82] relative overflow-hidden">
                        <div className="absolute inset-0 halftone opacity-5" />
                        <h2 className="text-3xl md:text-4xl font-black italic mb-2 tracking-tighter uppercase relative z-10">TRANSPARANSI <span className="text-[#00be9c]">KEUANGAN</span></h2>
                        <p className="text-gray-400 font-bold mb-8 md:mb-10 uppercase text-[9px] md:text-[10px] tracking-[0.2em] relative z-10">TRANSPARANSI REALTIME KEUANGAN.</p>

                        <div className="space-y-4 relative z-10">
                           <div className="flex justify-between items-center border-b-2 border-white/10 pb-4">
                              <span className="font-black italic text-[10px] md:text-xs uppercase text-gray-300">TOTAL</span>
                              <span className="text-2xl md:text-4xl font-black text-[#00be9c] tracking-tighter">Rp {finance.saldo.toLocaleString('id-ID')}</span>
                           </div>
                           <div className="flex justify-between items-center pb-4">
                              <span className="font-black italic text-[10px] md:text-xs uppercase text-gray-300">PENGELUARAN</span>
                              <span className="text-xl md:text-2xl font-black text-orange-500 tracking-tighter">Rp {finance.expenses.toLocaleString('id-ID')}</span>
                           </div>
                        </div>
                     </div>
                     <div className="pt-4 px-4">
                        <Link href="/keuangan"><MangaButton variant="outline" className="w-full">LIHAT DETAIL</MangaButton></Link>
                     </div>
                  </div>

                  <div className="hidden md:grid grid-cols-1 gap-6">
                     <h3 className="text-lg font-black italic mb-4 uppercase flex items-center gap-4">
                        <div className="w-8 h-8 bg-[#923524] border-2 border-[#2f2f2f]" /> Latest Logs
                     </h3>
                     {finance.history.map((log, i) => (
                        <motion.div
                           key={i}
                           className="p-6 bg-white dark:bg-[#3a3a3a] border-4 border-[#2f2f2f] shadow-[6px_6px_0px_#2f2f2f] dark:shadow-[6px_6px_0px_white] flex justify-between items-center group"
                        >
                           <div>
                              <p className="text-sm font-black italic tracking-tighter uppercase group-hover:text-[#2b7b82] transition-colors">{log.desc}</p>
                              <p className="text-[10px] font-bold text-gray-400 uppercase">{new Date(log.date).toLocaleDateString()}</p>
                           </div>
                           <div className={cn("text-xl font-black tracking-tighter", log.type === 'in' ? 'text-[#00be9c]' : 'text-orange-500')}>
                              {log.type === 'in' ? '+' : '-'} {Number(log.val).toLocaleString('id-ID')}
                           </div>
                        </motion.div>
                     ))}
                  </div>
               </div>
            </div>
         </section>

         {/* Gallery & News: Flat Grid Theme */}
         <section className="py-20 md:py-32 px-6 border-t-8 border-[#2f2f2f] bg-[#fff9e5] dark:bg-[#2f2f2f]">
            <div className="max-w-7xl mx-auto space-y-32">
               <div>
                  <div className="flex items-center gap-6 mb-12 md:mb-16">
                     <h2 className="text-4xl md:text-5xl font-black italic uppercase tracking-tighter">GALERI</h2>
                     <div className="h-1 flex-1 bg-[#2f2f2f]/10" />
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                     {gallery.slice(0, 4).map((g, i) => (
                        <div key={i} className="aspect-square manga-card-red p-1 group cursor-pointer relative">
                           <SafeImage src={g.image} alt="G" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                           <div className="absolute inset-0 halftone opacity-[0.05] pointer-events-none" />
                        </div>
                     ))}
                  </div>
                  <div className="mt-12 text-center">
                     <Link href="/galeri">
                        <MangaButton variant="outline" className="w-full md:w-auto">
                           LIHAT SEMUA GALERI <ArrowUpRight className="inline-block ml-2 w-5 h-5" />
                        </MangaButton>
                     </Link>
                  </div>
               </div>

               <div className="grid lg:grid-cols-3 gap-12">
                  <div className="lg:col-span-1 space-y-6 md:space-y-8 text-center lg:text-left flex flex-col items-center lg:items-start">
                     <h2 className="text-4xl md:text-6xl font-black italic uppercase text-[#2b7b82] dark:text-[#00be9c] tracking-tighter">SEPUTAR<br />BERITA</h2>
                     <p className="font-bold text-gray-500 italic text-sm md:text-base">"Suara Lantang dari Selatan, Program Kerja dan Berita Terbaru dari Karang Taruna ARDAT."</p>
                     <Link href="/berita" className="w-full md:w-auto"><MangaButton variant="outline" className="w-full md:w-auto">Browse Files</MangaButton></Link>
                  </div>
                  <div className="lg:col-span-2 space-y-6">
                     {news.map((item, i) => (
                        <Link href={`/berita/${item.slug}`} key={i} className="block group">
                           <motion.div className="p-6 md:p-8 border-l-8 border-[#2f2f2f] hover:bg-[#2b7b82]/5 dark:hover:bg-white/5 transition-colors cursor-pointer">
                              <div className="flex gap-4 text-[9px] md:text-[10px] font-bold uppercase text-gray-400 mb-2">
                                 <span>{item.category}</span>
                                 <span>-</span>
                                 <span>{new Date(item.created_at).toLocaleDateString()}</span>
                              </div>
                              <h3 className="text-xl md:text-3xl font-black italic tracking-tight group-hover:translate-x-2 transition-transform uppercase group-hover:text-[#2b7b82] dark:group-hover:text-[#00be9c]">{item.title}</h3>
                           </motion.div>
                        </Link>
                     ))}
                  </div>
               </div>
            </div>
         </section>

         {/* Footer Callout */}
         <section className="py-24 px-6 text-center bg-[#2f2f2f] text-white relative overflow-hidden">
            <div className="absolute inset-0 halftone opacity-10 pointer-events-none" />
            <div className="relative z-10 max-w-4xl mx-auto space-y-10">
               <Shield size={64} className="mx-auto text-[#00be9c] animate-pulse" />
               <h2 className="text-4xl md:text-7xl font-black italic tracking-tighter uppercase leading-none">KRITIK <span className="text-[#00be9c]">DAN</span> SARAN</h2>
               <Link href="/kontak"><MangaButton className="bg-[#fff9e5] text-[#2f2f2f] hover:bg-white w-full md:w-auto">HUBUNGI</MangaButton></Link>
            </div>
         </section>

      </div>
   );
}
