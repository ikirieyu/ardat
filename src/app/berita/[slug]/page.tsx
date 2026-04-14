"use client";

import { use, useEffect, useState } from "react";
import { motion } from "framer-motion";
import Link from "next/link";
import { Calendar, User, Tag, ArrowLeft, Share2, Loader2, Image as ImageIcon, Newspaper, ArrowUpRight } from "lucide-react";
import { findNewsBySlug, fetchNews } from "@/lib/api";
import { formatDate, cn } from "@/lib/utils";
import { notFound } from "next/navigation";
import { SafeImage } from "@/components/SafeImage";

const categoryColors: Record<string, string> = {
  Prestasi: "bg-blue-500/15 text-blue-500",
  Kegiatan: "bg-teal-500/15 text-teal-500",
  Pengumuman: "bg-purple-500/15 text-purple-500",
};

export default function NewsDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = use(params);
  const [news, setNews] = useState<any>(null);
  const [otherNews, setOtherNews] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [data, allNews] = await Promise.all([
          findNewsBySlug(slug),
          fetchNews()
        ]);

        if (!data) return;
        setNews(data);
        setOtherNews(allNews.filter((n: any) => n.id !== data.id).slice(0, 2));
      } catch (err) {
        console.error("Detail news load error:", err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, [slug]);

  if (isLoading) {
    return (
      <div className="min-h-screen pt-40 flex flex-col items-center justify-center gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-teal-500" />
        <p className="text-[var(--muted)] font-medium">Memuat artikel...</p>
      </div>
    );
  }

  if (!news) return notFound();

  return (
    <div className="min-h-screen bg-[#fff9e5] dark:bg-[#2f2f2f] pt-32 pb-32 overflow-hidden relative selection:bg-[#00be9c]/30">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />

      <div className="page-container max-w-4xl relative z-10 px-6">
        {/* Back Link */}
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
          <Link
            href="/berita"
            className="inline-flex items-center gap-2 bg-[#2f2f2f] text-white px-6 py-2 border-2 border-black font-black italic uppercase text-[10px] -skew-x-12 shadow-[4px_4px_0px_#2b7b82] mb-12 hover:translate-x-2 transition-transform"
          >
            <ArrowLeft className="w-4 h-4 skew-x-12" />
            Kembali ke Berita
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          {/* Meta Tactical Header */}
          <div className="flex items-center gap-3 mb-6 flex-wrap">
            <span className={cn("px-3 py-1 border-2 border-black font-black italic uppercase text-[9px] shadow-[2px_2px_0px_#000] -skew-x-12", "bg-[#2b7b82] text-white")}>
              {news.category}
            </span>
            <div className="flex items-center gap-3 text-[9px] font-black italic uppercase text-[#2f2f2f]/60 dark:text-white/40 tracking-widest">
              <span className="flex items-center gap-1.5"><Calendar className="w-3 h-3" /> {formatDate(news.date)}</span>
              <span className="flex items-center gap-1.5"><User className="w-3 h-3" /> {news.author || "Admin"}</span>
            </div>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 md:gap-10 mb-8 md:mb-12">
            <h1 className="font-poppins font-black text-3xl md:text-6xl italic tracking-tighter uppercase leading-[0.9] text-[#2f2f2f] dark:text-white flex-1">{news.title}</h1>
            <button
              aria-label="Share article"
              className="w-full md:w-auto px-6 py-3 bg-white text-[#2f2f2f] border-4 border-black shadow-[4px_4px_0px_#2f2f2f] font-black italic uppercase text-[10px] flex items-center justify-center gap-2 hover:bg-[#fff9e5] transition-colors active:translate-y-1 active:shadow-none shrink-0"
            >
              <Share2 size={14} />
              Bagikan Intelejen
            </button>
          </div>

          {/* Cover: High-Impact Frame */}
          <div className="aspect-video md:aspect-[21/9] border-4 md:border-8 border-black shadow-[8px_8px_0px_#2f2f2f] md:shadow-[16px_16px_0px_#2f2f2f] overflow-hidden relative mb-12 md:mb-16">
            {(news.cover || news.image) ? (
              <SafeImage src={news.cover || news.image} alt={news.title} className="w-full h-full object-cover grayscale-[0.3] hover:grayscale-0 transition-all duration-700" iconClassName="w-16 h-16 text-teal-500 opacity-20" />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gray-100 dark:bg-[#3a3a3a] halftone opacity-30">
                <Newspaper size={48} className="text-[#2f2f2f]" />
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#2f2f2f]/60 to-transparent pointer-events-none" />
          </div>

          {/* Content: Mission Transmission */}
          <article className="max-w-none mb-20 relative">
            <div className="absolute -left-4 md:-left-16 top-0 bottom-0 w-1 md:w-2 bg-[#2b7b82]/10 hidden md:block" />
            <p className="text-[#2f2f2f] dark:text-white/90 leading-[1.4] text-lg md:text-2xl font-bold italic mb-10 border-l-4 md:border-l-8 border-[#923524] pl-5 md:pl-8">
              {news.excerpt}
            </p>
            <div
              className="text-[#2f2f2f]/80 dark:text-white/60 leading-relaxed font-bold italic text-base md:text-lg space-y-6 news-content"
              dangerouslySetInnerHTML={{ __html: news.content }}
            />
          </article>

          {/* Tags */}
          {news.tags && news.tags.length > 0 && (
            <div className="flex flex-wrap gap-3 mt-12 pt-8 border-t-4 border-black border-dashed">
              {news.tags.map((tag: string) => (
                <span key={tag} className="flex items-center gap-2 px-4 py-1.5 bg-[#2f2f2f] text-white font-black italic uppercase text-[10px] skew-x-12 shadow-[4px_4px_0px_#dfb277]">
                  <Tag className="w-3 h-3 -skew-x-12" />
                  <span className="-skew-x-12">{tag}</span>
                </span>
              ))}
            </div>
          )}

          {/* Other news: Intel Matrix */}
          {otherNews.length > 0 && (
            <div className="mt-24 pt-12 border-t-8 border-black">
              <h3 className="text-3xl font-black italic uppercase tracking-tighter mb-12">BERITA <span className="text-[#2b7b82]">LAINNYA</span></h3>
              <div className="flex overflow-x-auto pb-8 -mx-6 px-6 no-scrollbar md:grid md:grid-cols-2 gap-4 lg:gap-8">
                {otherNews.map((item) => (
                  <Link
                    key={item.id}
                    href={`/berita/${item.slug}`}
                    className="group flex bg-white dark:bg-[#3a3a3a] border-4 border-black shadow-[6px_6px_0px_#2f2f2f] hover:shadow-[10px_10px_0px_#2b7b82] hover:-translate-y-1 transition-all duration-300 relative overflow-hidden shrink-0 w-[85%] md:w-auto"
                  >
                    <div className="w-1/3 md:w-2/5 bg-[#86a2ae] flex items-center justify-center overflow-hidden border-r-4 border-black shrink-0 aspect-square">
                      {(item.image || item.cover || item.image_url || item.poster) ? (
                        <SafeImage src={item.image || item.cover || item.image_url || item.poster} alt="" className="w-full h-full object-cover grayscale-[0.5] group-hover:grayscale-0 transition-all duration-500" />
                      ) : (
                        <Newspaper size={24} className="opacity-20" />
                      )}
                    </div>
                    <div className="p-3 md:p-5 space-y-2 md:space-y-4 flex-1 flex flex-col justify-center">
                      <p className="text-[7px] md:text-[9px] font-black italic uppercase text-[#2f2f2f]/40 dark:text-gray-400">{formatDate(item.date)}</p>
                      <p className="text-[10px] md:text-sm lg:text-base font-black italic uppercase tracking-tighter leading-tight group-hover:text-[#2b7b82] transition-colors line-clamp-3">
                        {item.title}
                      </p>
                      <div className="mt-auto hidden md:flex items-center justify-between pt-2">
                        <span className="text-[8px] font-black italic uppercase tracking-widest opacity-30">Intel Log</span>
                        <ArrowUpRight size={12} className="text-[#2b7b82]" />
                      </div>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
}
