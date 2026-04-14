"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { User, X, Zap, Target, ArrowUpRight, Star } from "lucide-react";
import { useSettings } from "@/lib/settings-store";
import { fetchOrgMembers } from "@/lib/api";
import { SafeImage } from "@/components/SafeImage";
import { cn } from "@/lib/utils";

interface Member {
  id: string;
  name: string;
  position: string;
  level: number;
  dusun: string;
  rt: string;
  period: string;
  quote: string;
  photo: string;
  group_name?: string | null;
  sort_order?: number;
}

export default function TentangPage() {
  const { settings, mounted: settingsMounted } = useSettings();
  const [members, setMembers] = useState<Member[]>([]);
  const [selectedMember, setSelectedMember] = useState<Member | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    async function loadMembers() {
      try {
        const data = await fetchOrgMembers();
        const normalized = data.map((m: any) => ({
          id: m.id,
          name: m.member?.name || "Member",
          position: m.position,
          level: m.level,
          dusun: m.member?.dusun || "Tugujaya",
          rt: m.member?.rt || "00",
          period: m.period || settings.orgPeriod || "2024-2026",
          quote: m.quote,
          photo: m.photo || m.member?.photo,
          group_name: m.group_name,
          sort_order: m.sort_order // PENTING UNTUK URUTAN INDIVIDUAL
        }));
        setMembers(normalized);
      } catch (err) { console.error(err); }
    }
    loadMembers();
  }, [settings.orgPeriod]);

  if (!mounted || !settingsMounted) return null;

  return (
    <div className="min-h-screen bg-[#fff9e5] dark:bg-[#2f2f2f] text-[#2f2f2f] dark:text-[#fff9e5] selection:bg-[#00be9c]/30 pt-20">

      {/* Hero */}
      <section className="relative py-20 md:py-32 px-6 overflow-hidden">
        <div className="absolute inset-0 halftone opacity-[0.03] pointer-events-none" />
        <div className="page-container relative z-10 text-center">
          <motion.div initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} className="max-w-4xl mx-auto">
            <span className="inline-block bg-[#2b7b82] text-white px-6 py-2 border-4 border-[#2f2f2f] font-black italic -skew-x-12 uppercase text-[9px] md:text-[10px] mb-8 shadow-[4px_4px_0px_#2b7b82] md:shadow-[6px_6px_0px_#2b7b82]">Strategic Report</span>
            <h1 className="font-poppins font-black text-5xl md:text-8xl lg:text-9xl tracking-tighter italic uppercase leading-[0.85] md:leading-[0.8] mb-8 md:mb-10">
              TENTANG <span className="text-[#2b7b82] dark:text-[#00be9c]">ARDAT</span>
            </h1>
            <p className="text-lg md:text-2xl font-black italic text-gray-400 max-w-2xl mx-auto uppercase leading-tight px-4 md:px-0">
              "Membangun harmoni pemuda Tugujaya melalui kolaborasi strategis dan operasional yang transparan."
            </p>
          </motion.div>
        </div>
      </section>

      {/* History & Vision */}
      <section className="py-16 md:py-24 px-6 border-y-8 border-[#2f2f2f] bg-white dark:bg-[#3a3a3a]">
        <div className="page-container">
          <div className="grid lg:grid-cols-2 gap-20 items-stretch">
            <motion.div initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} className="space-y-10 flex flex-col">
              <div className="flex items-center gap-6">
                <h2 className="text-4xl md:text-5xl font-black italic tracking-tighter">SEJARAH <span className="text-[#923524]">ARDAT</span></h2>
                <div className="h-2 flex-1 bg-[#2f2f2f]/10" />
              </div>
              <div className="aspect-video border-8 border-[#2f2f2f] shadow-[12px_12px_0px_#2b7b82] overflow-hidden group relative">
                <SafeImage src={settings.aboutContent?.historyImage || ""} alt="H" className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                <div className="absolute inset-0 halftone opacity-20 pointer-events-none" />
              </div>
              <div className="flex-1 space-y-6 font-bold text-gray-500 italic leading-relaxed">
                <p>{settings.aboutContent?.historyDescription1}</p>
                <p>{settings.aboutContent?.historyDescription2}</p>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} className="space-y-10 md:space-y-12 mt-16 lg:mt-0">
              <div className="flex items-center gap-6">
                <h2 className="text-4xl md:text-5xl font-black italic tracking-tighter">VISI & <span className="text-[#00be9c]">MISI</span></h2>
                <div className="h-1 md:h-2 flex-1 bg-[#2f2f2f]/10" />
              </div>

              <div className="p-8 md:p-10 bg-[#2f2f2f] text-white border-4 border-black relative shadow-[8px_8px_0px_#2b7b82] md:shadow-[10px_10px_0px_#2b7b82]">
                <h3 className="text-xl md:text-2xl font-black italic uppercase mb-6 flex items-center gap-4">
                  <Target className="text-[#00be9c]" /> VISI
                </h3>
                <p className="text-xl md:text-2xl font-black italic tracking-tighter text-[#00be9c] leading-tight uppercase">
                  "{settings.aboutContent?.vision || "Menjadi organisasi kepemudaan yang aktif, solid, dan berdampak positif bagi masyarakat."}"
                </p>
              </div>

              <div className="space-y-6">
                <h3 className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">MISI</h3>
                <div className="grid gap-4">
                  {(settings.aboutContent?.missions || [
                    "Mempererat tali silaturahmi antar warga melalui kegiatan yang bermakna",
                    "Menumbuhkan semangat olahraga dan sportivitas di kalangan pemuda",
                    "Mendorong kepedulian sosial and kontribusi nyata bagi masyarakat",
                    "Mencetak pemuda yang berkarakter, kreatif, dan bertanggung jawab"
                  ]).map((m: string, i: number) => (
                    <div key={i} className="p-4 md:p-6 bg-[#fff9e5] dark:bg-white/5 border-4 border-[#2f2f2f] flex gap-4 md:gap-6 items-start hover:bg-[#2b7b82]/5 transition-colors group">
                      <div className="w-8 h-8 md:w-10 md:h-10 bg-[#2f2f2f] flex items-center justify-center shrink-0 border-2 border-[#00be9c] rotate-6 group-hover:rotate-0 transition-transform">
                        <Zap className="text-[#00be9c]" size={16} />
                      </div>
                      <p className="font-bold italic text-[11px] md:text-sm">{m}</p>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Organizational Structure */}
      <section className="py-20 md:py-32 px-6">
        <div className="page-container">
          <div className="text-center mb-16 md:mb-32 space-y-4 md:space-y-6">
            <h2 className="text-4xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.9] md:leading-none">
              STRUKTUR <span className="text-[#923524]">ORGANISASI</span>
            </h2>
            <p className="font-black italic uppercase text-[10px] md:text-xs tracking-[0.25em] md:tracking-[0.4em] text-gray-400">Periode {settings.orgPeriod || "2024 - 2026"}</p>
            <div className="w-24 md:w-32 h-3 md:h-4 bg-[#2f2f2f] mx-auto halftone opacity-10" />
          </div>

          <div className="space-y-24 md:space-y-48 relative">
            {/* Tactical Vertical Pipeline */}
            <div className="absolute left-1/2 top-0 bottom-0 w-1.5 bg-white/10 -translate-x-1/2 z-0" />
            <div className="absolute left-1/2 top-0 bottom-0 w-px border-l-2 border-dashed border-white/60 -translate-x-1/2 z-0" />

            {settings.orgLevels?.sort((a: any, b: any) => a.level - b.level).map((level: any, idx: number) => {
              const levelMembers = members.filter(m => m.level === level.level);
              if (levelMembers.length === 0) return null;

              // NEW LOGIC: Group by Position to ensure they are separated and ordered
              const levelPositions = settings.orgPositions
                ?.filter((p: any) => p.level === level.level)
                .sort((a: any, b: any) => (a.sort_order ?? 0) - (b.sort_order ?? 0)) || [];

              return (
                <div key={level.level} className="space-y-16 md:space-y-24">
                  <div className="flex items-center gap-4 md:gap-10">
                    <div className="h-1 flex-1 bg-[#2f2f2f]/10" />
                    <div className="relative z-10 bg-[#2f2f2f] text-white px-6 md:px-8 py-2 md:py-3 border-4 border-black font-black italic uppercase text-[10px] md:text-xs skew-x-12 shadow-[4px_4px_0px_#923524] md:shadow-[6px_6px_0px_#923524]">
                      {level.label}
                    </div>
                    <div className="h-1 flex-1 bg-[#2f2f2f]/10" />
                  </div>

                  <div className="space-y-20 md:space-y-32">
                    {levelPositions.map((lp: any) => {
                      const posMembers = levelMembers
                        .filter(m => m.position === lp.title)
                        .sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));

                      if (posMembers.length === 0) return null;

                      return (
                        <div key={lp.id} className="space-y-12">
                          <div className="flex justify-center">
                            <h4 className="relative z-10 text-[9px] md:text-[10px] font-black bg-white dark:bg-[#3a3a3a] px-4 md:px-6 py-2 border-2 border-[#2f2f2f] uppercase italic tracking-[0.2em] shadow-[4px_4px_0px_#2b7b82]">
                              {lp.title}
                            </h4>
                          </div>
                          <div className="flex flex-wrap justify-center gap-6 md:gap-10">
                            {posMembers.map((m) => (
                              <OrgCard
                                key={m.id}
                                member={m}
                                onClick={() => setSelectedMember(m)}
                                isLeader={level.level === 1}
                              />
                            ))}
                          </div>
                        </div>
                      );
                    })}

                    {/* Fallback for members whose positions are not in settings */}
                    {levelMembers.filter(m => !levelPositions.some(lp => lp.title === m.position)).length > 0 && (
                      <div className="space-y-12">
                        <div className="flex justify-center">
                          <h4 className="relative z-10 text-[9px] md:text-[10px] font-black bg-white dark:bg-[#3a3a3a] px-4 md:px-6 py-2 border-2 border-[#2f2f2f] uppercase italic tracking-[0.2em] shadow-[4px_4px_0px_#923524]">
                            UNASSIGNED / RESERVE UNIT
                          </h4>
                        </div>
                        <div className="flex flex-wrap justify-center gap-6 md:gap-10">
                          {levelMembers
                            .filter(m => !levelPositions.some(lp => lp.title === m.position))
                            .map((m) => (
                              <OrgCard key={m.id} member={m} onClick={() => setSelectedMember(m)} isLeader={level.level === 1} />
                            ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Modal Profile */}
      <AnimatePresence>
        {selectedMember && (
          <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            onClick={() => setSelectedMember(null)}
            className="fixed inset-0 z-50 bg-[#2f2f2f]/95 backdrop-blur-lg flex items-center justify-center p-4 cursor-crosshair overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.9 }} animate={{ scale: 1 }} exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white dark:bg-[#3a3a3a] border-8 border-[#2f2f2f] w-full max-w-2xl relative shadow-[20px_20px_0px_#2b7b82] flex flex-col md:flex-row overflow-hidden"
            >
              <div className="w-full md:w-1/2 aspect-square md:aspect-auto relative bg-[#f4ceaa] border-b-8 md:border-b-0 md:border-r-8 border-[#2f2f2f]">
                <SafeImage src={selectedMember.photo} alt={selectedMember.name} className="w-full h-full object-cover grayscale-[0.5] hover:grayscale-0 transition-all duration-500" />
                <div className="absolute inset-0 halftone opacity-10 pointer-events-none" />
              </div>

              <div className="flex-1 p-10 space-y-10 relative">
                <button onClick={() => setSelectedMember(null)} className="absolute top-6 right-6 text-[#2f2f2f] dark:text-white hover:rotate-180 transition-all duration-500"><X size={32} /></button>
                <div>
                  <h3 className="text-4xl font-black italic tracking-tighter uppercase leading-none mb-2">{selectedMember.name}</h3>
                  <p className="text-[#00be9c] font-black uppercase text-xs tracking-widest">{selectedMember.position}</p>
                  {selectedMember.group_name && <p className="text-[10px] font-black uppercase text-gray-400 mt-2 tracking-widest italic">// {selectedMember.group_name} UNIT</p>}
                </div>
                <div className="flex flex-col gap-4">
                  <div className="p-5 bg-[#fff9e5] border-4 border-[#2f2f2f] shadow-[6px_6px_0px_#2f2f2f] flex justify-between items-center group/box">
                    <span className="text-[11px] font-black uppercase text-gray-400 group-hover/box:text-[#2b7b82] transition-colors">Dusun</span>
                    <span className="font-black text-xl md:text-2xl italic text-[#2f2f2f] tracking-tighter uppercase">{selectedMember.dusun || '-'}</span>
                  </div>
                  <div className="p-5 bg-[#fff9e5] border-4 border-[#2f2f2f] shadow-[6px_6px_0px_#2f2f2f] flex justify-between items-center group/box">
                    <span className="text-[11px] font-black uppercase text-gray-400 group-hover/box:text-[#00be9c] transition-colors">RT</span>
                    <span className="font-black text-xl md:text-2xl italic text-[#2f2f2f] tracking-tighter uppercase">
                      {(!selectedMember.rt || selectedMember.rt === '00' || selectedMember.rt === '00/00') ? '-' : selectedMember.rt}
                    </span>
                  </div>
                </div>
                {selectedMember.quote && (
                  <div className="p-6 bg-[#2f2f2f] text-white border-2 border-black relative">
                    <p className="italic font-bold text-sm leading-relaxed">"{selectedMember.quote}"</p>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}

function OrgCard({ member, onClick, isLeader }: any) {
  return (
    <motion.div
      whileHover={{ y: -8, rotate: 1 }}
      onClick={onClick}
      className={cn(
        "group relative z-10 cursor-pointer border-4 border-[#2f2f2f] bg-white dark:bg-[#3a3a3a] overflow-hidden flex flex-col items-center",
        isLeader ? "w-44 md:w-52 shadow-[8px_8px_0px_#923524]" : "w-28 md:w-36 shadow-[5px_5px_0px_#2b7b82]"
      )}
    >
      <div className="relative aspect-[3/4] w-full bg-[#86a2ae] border-b-4 border-[#2f2f2f] overflow-hidden">
        {member.photo ? (
          <SafeImage src={member.photo} alt={member.name} className="w-full h-full object-cover grayscale-[0.2] transition-transform duration-700 group-hover:scale-110" />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-white/20"><User size={isLeader ? 40 : 28} /></div>
        )}
        <div className="absolute inset-x-0 bottom-0 p-2 bg-gradient-to-t from-black/80 to-transparent">
          <h4 className="text-white font-black italic uppercase text-[9px] md:text-[10px] leading-tight truncate">{member.name}</h4>
        </div>
      </div>
      <div className="w-full p-2 bg-[#fff9e5] text-center border-t-2 border-[#2f2f2f]/5">
        <p className="text-[#2b7b82] font-black text-[8px] md:text-[9px] uppercase truncate px-1">{member.position}</p>
      </div>
    </motion.div>
  );
}
