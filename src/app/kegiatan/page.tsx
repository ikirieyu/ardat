"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Calendar, MapPin, Users, Trophy, Loader2, Image as ImageIcon, Zap, Target, ArrowUpRight } from "lucide-react";
import { fetchEvents } from "@/lib/api";
import { formatDate, cn } from "@/lib/utils";
import { SafeImage } from "@/components/SafeImage";
import { useSettings } from "@/lib/settings-store";

const statusConfig: Record<string, { label: string; color: string }> = {
  upcoming: { label: "INCOMING MISSION", color: "bg-[#00be9c] text-white" },
  completed: { label: "MISSION COMPLETED", color: "bg-[#2f2f2f] text-white" },
  ongoing: { label: "ACTIVE OPERATION", color: "bg-[#923524] text-white" },
};

export default function KegiatanPage() {
  const { settings } = useSettings();
  const [activeCategory, setActiveCategory] = useState("ALL MISSIONS");
  const [events, setEvents] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const categories = ["ALL MISSIONS", ...(settings.eventCategories?.map((c: any) => c.name.toUpperCase()) || [])];

  useEffect(() => {
    async function loadData() {
      try {
        const data = await fetchEvents();
        setEvents(data);
      } catch (err) {
        console.error("Kegiatan load error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  const filtered =
    activeCategory === "ALL MISSIONS"
      ? events
      : events.filter((e) => e.category.toUpperCase() === activeCategory);

  if (isLoading) return (
     <div className="h-screen bg-[#fff9e5] flex flex-col items-center justify-center gap-6">
        <Target size={48} className="animate-spin text-[#2b7b82]" />
        <p className="font-black italic uppercase tracking-[0.3em] text-xs">Scanning Grid...</p>
     </div>
  );

  return (
    <div className="min-h-screen bg-[#fff9e5] dark:bg-[#2f2f2f] selection:bg-[#00be9c]/30 pt-20">
      
      {/* Hero: Tactical Briefing */}
      <section className="relative py-20 md:py-32 px-1.5 md:px-6 overflow-hidden">
        <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
        <div className="page-container relative z-10 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="max-w-4xl mx-auto"
          >
            <span className="inline-block bg-[#923524] text-white px-8 py-2 border-4 border-[#2f2f2f] font-black italic -skew-x-12 uppercase text-xs mb-8 shadow-[6px_6px_0px_#2f2f2f]">
               Operational Logbook
            </span>
            <h1 className="font-poppins font-black text-5xl md:text-8xl lg:text-9xl tracking-tighter italic uppercase leading-[0.85] md:leading-[0.8] mb-8 md:mb-10">
               <span className="text-white">ARDAT</span> <span className="text-[#2b7b82] dark:text-[#00be9c]">OPS</span>
            </h1>
            <p className="text-lg md:text-2xl font-black italic text-gray-400 dark:text-[#fff9e5]/50 max-w-2xl mx-auto uppercase leading-tight px-4 md:px-0">
               "From social initiatives to tactical tournaments, explore our field operations history."
            </p>
          </motion.div>
        </div>
      </section>

      {/* Filter Board */}
      <section className="pb-24 px-1.5 md:px-6">
        <div className="page-container">
          <div className="flex overflow-x-auto pb-6 -mx-6 px-6 no-scrollbar md:flex-wrap md:justify-center gap-3 md:gap-4 mb-16 md:mb-24">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setActiveCategory(cat)}
                className={cn(
                  "px-6 md:px-8 py-2 md:py-3 border-4 border-[#2f2f2f] font-black italic uppercase text-[10px] md:text-xs transition-all active:translate-y-1 active:shadow-none whitespace-nowrap",
                  activeCategory === cat
                    ? "bg-[#2b7b82] text-white shadow-[4px_4px_0px_#2f2f2f] md:shadow-[6px_6px_0px_#2f2f2f] -translate-y-1"
                    : "bg-white text-[#2f2f2f] hover:bg-[#00be9c]/10"
                )}
              >
                {cat}
              </button>
            ))}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-2 md:gap-8"
            >
              {filtered.map((event, i) => {
                const config = statusConfig[event.status] || { label: "UNKNOWN", color: "bg-gray-400" };
                return (
                  <Link href={`/kegiatan/${event.slug}`} key={event.id} className="group">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      className="group block bg-white dark:bg-[#3a3a3a] border-4 border-black shadow-[8px_8px_0px_#2f2f2f] hover:shadow-[12px_12px_0px_#2b7b82] hover:-translate-y-2 transition-all duration-300 relative overflow-hidden h-full flex flex-col"
                    >
                       {/* Poster Grid */}
                       <div className="aspect-[4/3] relative bg-[#86a2ae] overflow-hidden border-b-4 border-black">
                          {event.poster || event.image || event.image_url || event.cover ? (
                            <SafeImage
                              src={event.poster || event.image || event.image_url || event.cover}
                              alt={event.title}
                              className="w-full h-full object-cover grayscale-[0.3] group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center halftone opacity-20">
                               <ImageIcon size={64} className="text-white/30" />
                            </div>
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-[#2f2f2f]/60 to-transparent pointer-events-none" />
                          
                          {/* Tactical Badges */}
                          <div className="absolute top-2 left-2 md:top-6 md:left-6 flex flex-col gap-1 md:gap-2 scale-[0.6] md:scale-90 origin-top-left">
                             <div className="bg-[#2f2f2f] text-white px-3 md:px-4 py-1 md:py-1.5 font-black italic uppercase text-[10px] border-2 border-white shadow-[3px_3px_0px_#2b7b82] md:shadow-[4px_4px_0px_#2b7b82]">
                                {event.category}
                             </div>
                             <div className={cn("px-3 md:px-4 py-1 md:py-1.5 font-black italic uppercase text-[10px] border-2 border-[#2f2f2f] shadow-[3px_3px_0px_#2f2f2f] md:shadow-[4px_4px_0px_#2f2f2f]", config.color)}>
                                {config.label}
                             </div>
                          </div>

                          {event.prize && (
                            <div className="absolute bottom-4 right-4 md:bottom-6 md:right-6 bg-[#dfb277] border-4 border-[#2f2f2f] px-4 md:px-6 py-1.5 md:py-2 font-black italic -skew-x-12 flex items-center gap-2 text-[10px] md:text-xs">
                               <Trophy size={14} /> {event.prize}
                            </div>
                          )}
                       </div>

                       {/* Briefing Data */}
                       <div className="p-5 md:p-6 space-y-4 md:space-y-4 flex-1 flex flex-col">
                          <div className="flex flex-wrap gap-2 text-[9px] md:text-[8px] font-black uppercase tracking-widest text-[#2b7b82] dark:text-[#00be9c]">
                             <div className="flex items-center gap-1"><Calendar size={10} className="md:size-[10px]" /> {new Date(event.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}</div>
                             <div className="flex items-center gap-1"><MapPin size={10} className="md:size-[10px]" /> {event.location}</div>
                          </div>

                          <h2 className="text-base md:text-xl font-black italic tracking-tighter uppercase leading-[0.9] md:leading-none text-[#2f2f2f] dark:text-white group-hover:translate-x-1 transition-transform line-clamp-2">
                             {event.title}
                          </h2>

                          <p className="text-[11px] md:text-xs text-gray-500 font-bold italic leading-tight md:leading-relaxed line-clamp-2">
                             {event.description}
                          </p>

                          <div className="mt-auto pt-3 md:pt-4 border-t-2 border-dashed border-gray-100 dark:border-white/5 flex items-center justify-between">
                             <div className="flex items-center gap-1 md:gap-2 font-black uppercase text-[8px] md:text-[8px] italic">
                                <Users size={12} className="text-[#923524] md:size-[12px]" />
                                <span className="hidden xs:inline">{event.participants} SQUAD</span>
                             </div>
                             <div className="w-8 h-8 md:w-8 md:h-8 rounded-full border-2 border-black flex items-center justify-center group-hover:bg-[#2b7b82] group-hover:text-white transition-all scale-100 md:scale-100">
                                <ArrowUpRight size={14} className="md:size-[14px]" />
                             </div>
                          </div>
                       </div>
                    </motion.div>
                  </Link>
                );
              })}
            </motion.div>
          </AnimatePresence>

          {filtered.length === 0 && (
            <div className="text-center py-40 bg-white/50 border-8 border-dashed border-gray-100 dark:border-white/5">
              <Zap size={64} className="mx-auto text-gray-300 mb-6" />
              <p className="font-black italic uppercase tracking-[0.2em] text-gray-400">NO ACTIVE OPERATIONS DETECTED IN THIS GRID.</p>
            </div>
          )}
        </div>
      </section>

      {/* Footer Decoration */}
      <div className="h-24 bg-[#2f2f2f] halftone opacity-10" />
    </div>
  );
}

function Clock(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
  )
}
