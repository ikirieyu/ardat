"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { MapPin, MessageCircle, Mail, Phone, Send, CheckCircle, AlertCircle, Sparkles, Zap, ArrowRight, User, AtSign, MessageSquare, Target, Shield, Radio, ChevronRight } from "lucide-react";
import { useSettings } from "@/lib/settings-store";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export default function KontakPage() {
  const { settings, mounted } = useSettings();
  const [form, setForm] = useState({ nama: "", email: "", pesan: "" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const { error: submitError } = await supabase
        .from("messages")
        .insert([
          { 
            nama: form.nama, 
            email: form.email, 
            pesan: form.pesan 
          }
        ]);

      if (submitError) throw submitError;
      setSubmitted(true);
    } catch (err: any) {
      console.error("Error submitting message:", err);
      setError("Gagal mengirim pesan. Silakan coba lagi nanti.");
    } finally {
      setLoading(false);
    }
  };

  if (!mounted) return null;

  const { footerContent } = settings;

  const contactInfo = [
    {
      icon: <MapPin size={24} />,
      label: "LOKASI_MARKAS",
      title: "Pusat Ardat",
      value: footerContent?.address || "Jl. Raya Daracana No. 1, Tugujaya.",
      color: "bg-[#2b7b82]"
    },
    {
      icon: <MessageCircle size={24} />,
      label: "RESPON_CEPAT",
      title: "WhatsApp Respon",
      value: footerContent?.phone || "+62 812-3456-7890",
      href: `https://wa.me/${(footerContent?.phone || "6281234567890").replace(/\D/g,'')}`,
      color: "bg-[#00be9c]"
    },
    {
      icon: <Mail size={24} />,
      label: "JALUR_RESMI",
      title: "Email Komando",
      value: footerContent?.email || "info@ardat.org",
      href: `mailto:${footerContent?.email || "info@ardat.org"}`,
      color: "bg-[#923524]"
    }
  ];

  return (
    <div className="min-h-screen bg-[#fff9e5] dark:bg-[#2f2f2f] pt-40 pb-40 overflow-hidden">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />

      <section className="page-container relative z-10 text-center mb-20 md:mb-32 px-4">
        <motion.div initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}>
          <span className="bg-[#923524] text-white px-6 md:px-8 py-2 border-4 border-black font-black italic uppercase text-[9px] md:text-[10px] tracking-widest -skew-x-12 shadow-[4px_4px_0px_#2f2f2f] mb-6 md:mb-10 inline-block">
             HUBUNGI_KOMANDO_UPLINK
          </span>
          <h1 className="text-4xl md:text-9xl font-black italic tracking-tighter uppercase leading-[0.85] md:leading-[0.75] text-[#2f2f2f] dark:text-white mb-6 md:mb-10">
            CONNECT & <br className="hidden md:block" /> <span className="text-[#2b7b82]">INFILTRATE</span>
          </h1>
          <p className="max-w-2xl mx-auto font-black italic uppercase text-[10px] md:text-xs text-gray-400 tracking-[0.2em] md:tracking-[0.3em] leading-relaxed px-4">
            Punya gagasan inovatif atau ingin menjadi bagian dari skuad ARDAT? Kami siap mendengarkan setiap transmisi aspirasimu.
          </p>
        </motion.div>
      </section>

      <section className="page-container relative z-10 px-4 md:px-6">
        <div className="grid lg:grid-cols-12 gap-10 md:gap-20 items-start">
          
          {/* Left: Tactical Info Tiles */}
          <div className="lg:col-span-5 space-y-8 md:space-y-12">
             <div className="space-y-4 md:space-y-6">
                <h2 className="text-3xl md:text-5xl font-black italic uppercase tracking-tighter text-[#2f2f2f] dark:text-white">TITIK <span className="text-[#2b7b82]">AKSES</span></h2>
                <div className="h-1.5 md:h-2 w-20 md:w-32 bg-[#2f2f2f]/10" />
             </div>

             <div className="space-y-6 md:space-y-8">
                {contactInfo.map((info, i) => (
                  <motion.div key={i} initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.1 }} viewport={{ once: true }}>
                    <div className="group relative bg-white dark:bg-[#3a3a3a] border-4 border-black p-5 md:p-8 shadow-[6px_6px_0px_#2f2f2f] md:shadow-[10px_10px_0px_#2f2f2f] hover:shadow-[12px_12px_0px_#2b7b82] md:hover:shadow-[14px_14px_0px_#2b7b82] hover:-translate-y-1 transition-all flex items-center gap-5 md:gap-8 overflow-hidden">
                       <div className={cn("w-14 h-14 md:w-20 md:h-20 border-4 border-black flex items-center justify-center text-white shadow-[4px_4px_0px_#000] md:shadow-[6px_6px_0px_#000] shrink-0 group-hover:rotate-12 transition-transform", info.color)}>
                          <div className="scale-75 md:scale-100">{info.icon}</div>
                       </div>
                       <div className="space-y-0.5 md:space-y-1 overflow-hidden">
                          <p className="text-[8px] md:text-[10px] font-black text-[#2b7b82] uppercase tracking-[0.2em]">{info.label}</p>
                          <h4 className="text-xl md:text-2xl font-black italic uppercase tracking-tighter text-[#2f2f2f] dark:text-white truncate">{info.title}</h4>
                          {info.href ? (
                            <a href={info.href} target="_blank" rel="noopener noreferrer" className="block text-[9px] md:text-xs font-bold text-gray-400 uppercase tracking-widest hover:text-[#923524] transition-colors truncate">
                              {info.value}
                            </a>
                          ) : (
                            <p className="text-[9px] md:text-xs font-bold text-gray-400 uppercase tracking-widest leading-relaxed line-clamp-1">{info.value}</p>
                          )}
                       </div>
                    </div>
                  </motion.div>
                ))}
             </div>

             {/* Emergency Broadcast Tile */}
             <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} className="p-8 md:p-10 bg-[#2f2f2f] text-white border-8 border-black shadow-[12px_12px_0px_#00be9c] md:shadow-[16px_16px_0px_#00be9c] relative overflow-hidden group">
                <div className="absolute top-0 right-0 w-24 h-24 halftone opacity-20" />
                <Radio className="text-[#00be9c] mb-4 md:mb-6 animate-pulse size-10 md:size-12" />
                <h3 className="text-2xl md:text-3xl font-black italic uppercase tracking-tighter mb-4 text-white">RESPON CEPAT</h3>
                <p className="text-[9px] md:text-[10px] font-bold text-gray-400 uppercase tracking-widest leading-relaxed mb-8">Butuh bantuan darurat atau info misi mendesak? Kirim transmisi WhatsApp sekarang.</p>
                <a
                  href={`https://wa.me/${(footerContent?.phone || "6281234567890").replace(/\D/g,'')}`} target="_blank" rel="noopener noreferrer"
                  className="inline-flex items-center gap-4 bg-[#00be9c] text-white px-6 md:px-8 py-3 md:py-4 border-4 border-black font-black italic uppercase text-[10px] md:text-xs shadow-[4px_4px_0px_#000] md:shadow-[6px_6px_0px_#000] hover:bg-[#2b7b82] transition-all"
                >
                   KIRIM SINYAL SEKARANG <ChevronRight size={18} />
                </a>
             </motion.div>
          </div>

          {/* Right: Message Terminal */}
          <div className="lg:col-span-7 mt-10 lg:mt-0">
             <motion.div initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} className="bg-white dark:bg-[#3a3a3a] border-8 border-black shadow-[14px_14px_0px_#2f2f2f] md:shadow-[20px_20px_0px_#2f2f2f] p-8 md:p-16 relative">
                <div className="absolute top-0 right-0 w-32 h-32 bg-[#2b7b82]/5 halftone opacity-10 pointer-events-none" />

                <AnimatePresence mode="wait">
                  {submitted ? (
                    <motion.div key="success" initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="py-16 md:py-24 text-center space-y-6 md:space-y-8">
                       <div className="w-16 h-16 md:w-24 md:h-24 bg-[#00be9c] border-4 border-black flex items-center justify-center mx-auto shadow-[6px_6px_0px_#000] md:shadow-[10px_10px_0px_#000] rotate-12">
                          <CheckCircle className="text-white w-8 h-8 md:w-12 md:h-12" />
                       </div>
                       <div className="space-y-3 md:space-y-4">
                          <h3 className="text-3xl md:text-5xl font-black italic skew-x-[-10deg] tracking-tighter text-[#2f2f2f] dark:text-white">SINYAL_DITERIMA!</h3>
                          <p className="text-[9px] md:text-xs font-black italic text-gray-400 uppercase tracking-widest max-w-xs mx-auto">Kami telah mengunci sinyalmu. Estimasi respon dalam waktu 24 jam operasional.</p>
                       </div>
                       <button
                         onClick={() => { setSubmitted(false); setForm({ nama: "", email: "", pesan: "" }); }}
                         className="px-8 md:px-10 py-4 md:py-5 bg-[#2f2f2f] text-white border-4 border-black font-black italic uppercase text-[10px] md:text-xs shadow-[6px_6px_0px_#00be9c] md:shadow-[8px_8px_0px_#00be9c] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                       >
                         KIRIM SINYAL BARU
                       </button>
                    </motion.div>
                  ) : (
                    <form onSubmit={handleSubmit} className="space-y-8 md:space-y-12">
                       <div className="flex items-center justify-between border-b-4 border-black pb-8 md:pb-10 mb-8 md:mb-10">
                          <div>
                              <h3 className="text-2xl md:text-4xl font-black italic uppercase tracking-tighter text-[#2f2f2f] dark:text-white">KIRIM <span className="text-[#2b7b82]">PESAN</span></h3>
                             <p className="text-[8px] md:text-[10px] font-black italic uppercase text-gray-400 tracking-widest mt-1 md:mt-2">{loading ? "Menghubungkan sinkronisasi..." : "// MENGAKSES MODUL KOMUNIKASI"}</p>
                          </div>
                          <Shield className="text-[#2b7b82]/20 w-10 h-10 md:w-12 md:h-12" />
                       </div>

                       {error && (
                         <div className="p-4 md:p-6 bg-[#923524] text-white border-4 border-black flex items-center gap-3 md:gap-4 font-black italic uppercase text-[9px] md:text-[10px]">
                            <AlertCircle className="w-[18px] h-[18px] md:w-5 md:h-5" /> {error}
                         </div>
                       )}

                       <div className="grid md:grid-cols-2 gap-6 md:gap-10">
                          <div className="space-y-3 md:space-y-4">
                             <label className="text-[9px] md:text-[10px] font-black italic text-[#2b7b82] uppercase tracking-[0.2em] md:tracking-[0.3em] flex items-center gap-2">
                                <User className="w-3 h-3 md:w-[14px] md:h-[14px]" /> ID / NAMA_LENGKAP
                             </label>
                             <input
                               type="text" required value={form.nama} onChange={(e) => setForm({ ...form, nama: e.target.value })}
                               placeholder="IDENTIFIKASI DIRI..."
                               className="w-full bg-[#fff9e5] border-4 border-black px-5 md:px-6 py-4 md:py-5 font-black italic uppercase text-[10px] md:text-xs focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] md:shadow-[6px_6px_0px_#000] focus:shadow-none transition-all placeholder:text-gray-300 text-[#2f2f2f]"
                             />
                          </div>
                          <div className="space-y-3 md:space-y-4">
                             <label className="text-[9px] md:text-[10px] font-black italic text-[#2b7b82] uppercase tracking-[0.2em] md:tracking-[0.3em] flex items-center gap-2">
                                <AtSign className="w-3 h-3 md:w-[14px] md:h-[14px]" /> ALAMAT / EMAIL
                             </label>
                             <input
                               type="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                               placeholder="ALAMAT SINYAL BALIK..."
                               className="w-full bg-[#fff9e5] border-4 border-black px-5 md:px-6 py-4 md:py-5 font-black italic uppercase text-[10px] md:text-xs focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] md:shadow-[6px_6px_0px_#000] focus:shadow-none transition-all placeholder:text-gray-300 text-[#2f2f2f]"
                             />
                          </div>
                       </div>

                       <div className="space-y-3 md:space-y-4">
                          <label className="text-[9px] md:text-[10px] font-black italic text-[#2b7b82] uppercase tracking-[0.2em] md:tracking-[0.3em] flex items-center gap-2">
                             <MessageSquare className="w-3 h-3 md:w-[14px] md:h-[14px]" /> KONTEN TRANSMISI
                          </label>
                          <textarea
                            required rows={4} value={form.pesan} onChange={(e) => setForm({ ...form, pesan: e.target.value })}
                            placeholder="INPUT DATA PESAN DI SINI..."
                            className="w-full bg-[#fff9e5] border-4 border-black p-6 md:p-8 font-black italic uppercase text-[10px] md:text-xs focus:outline-none focus:border-[#00be9c] shadow-[6px_6px_0px_#000] md:shadow-[8px_8px_0px_#000] focus:shadow-none transition-all placeholder:text-gray-300 resize-none text-[#2f2f2f]"
                          />
                       </div>

                       <button
                         type="submit" disabled={loading}
                         className="w-full py-5 md:py-6 bg-[#2b7b82] text-white border-8 border-black font-black italic uppercase text-xs md:text-sm tracking-widest shadow-[8px_8px_0px_#000] md:shadow-[12px_12px_0px_#000] hover:bg-[#2f2f2f] hover:shadow-[12px_12px_0px_#00be9c] md:hover:shadow-[16px_16px_0px_#00be9c] hover:-translate-y-1 transition-all flex items-center justify-center gap-4 md:gap-6 disabled:opacity-50"
                       >
                          {loading ? "MENGIRIM..." : (
                            <>
                               DEPLOIL MODUL PESAN <Target className="w-5 h-5 md:w-6 md:h-6" />
                            </>
                          )}
                       </button>
                    </form>
                  )}
                </AnimatePresence>
             </motion.div>
          </div>
        </div>
      </section>

      {/* Map Section: Strategic LZ */}
      {footerContent?.mapUrl && (
        <section className="page-container mt-24 md:mt-40 px-4">
           <div className="relative border-8 border-black shadow-[16px_16px_0px_#2b7b82] md:shadow-[24px_24px_0px_#2b7b82] overflow-hidden group h-[400px] md:h-[500px]">
              <iframe
                src={footerContent.mapUrl} width="100%" height="100%" style={{ border: 0 }} allowFullScreen={true}
                className="absolute inset-0 grayscale hover:grayscale-0 transition-all duration-1000 contrast-125"
              />
              <div className="absolute inset-0 bg-[#2b7b82]/10 pointer-events-none mix-blend-multiply" />
              
              <div className="absolute bottom-4 left-4 right-4 md:bottom-10 md:left-10 p-6 md:p-10 bg-white border-8 border-black shadow-[8px_8px_0px_#000] md:shadow-[12px_12px_0px_#000] md:max-w-sm">
                 <div className="flex items-center gap-4 mb-4 md:mb-6">
                    <div className="w-10 h-10 md:w-14 md:h-14 bg-[#923524] border-4 border-black flex items-center justify-center text-white shadow-[3px_3px_0px_#2f2f2f] md:shadow-[4px_4px_0px_#2f2f2f]">
                       <MapPin className="w-6 h-6 md:w-7 md:h-7" />
                    </div>
                    <span className="text-xl md:text-2xl font-black italic uppercase tracking-tighter">TITIK_MARKAS</span>
                 </div>
                 <p className="text-[9px] md:text-[10px] font-black italic uppercase text-gray-400 tracking-[0.1em] md:tracking-[0.2em] leading-relaxed">
                    MARKAS ARDAT BERLOKASI DI JALUR UTAMA. SINKRONKAN NAVIGASI ANDA UNTUK PERTEMUAN LAPANGAN.
                 </p>
              </div>
           </div>
        </section>
      )}
    </div>
  );
}
