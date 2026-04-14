"use client";

import { useState, useEffect } from "react";
import {
   Banknote,
   TrendingUp,
   TrendingDown,
   CalendarDays,
   History,
   Lock,
   ArrowRight,
   ArrowUpRight,
   Briefcase,
   DollarSign,
   Activity,
   ArrowDownRight,
   FileText,
   Search,
   Zap,
   Target,
   Shield,
   ChevronRight
} from "lucide-react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSettings } from "@/lib/settings-store";
import { useFinanceStore } from "@/lib/finance-store";
import { fetchIuran, fetchSponsors, fetchExpenses, fetchFinanceSummary, fetchKas } from "@/lib/api";

export default function PublicFinancePage() {
   const { settings, mounted } = useSettings();
   const { periods, loadPeriods } = useFinanceStore();
   const [loading, setLoading] = useState(true);
   const [activePeriodId, setActivePeriodId] = useState<string | null>(null);

   const [totals, setTotals] = useState({ saldo: 0, pengeluaran: 0 });
   const [allTrx, setAllTrx] = useState<any[]>([]);
   const [searchTerm, setSearchTerm] = useState("");
   const [isManifestOpen, setIsManifestOpen] = useState(false);
   const [ledgerPage, setLedgerPage] = useState(1);
   const LEDGER_PER_PAGE = 10;

   useEffect(() => { loadPeriods(); }, [loadPeriods]);

   useEffect(() => {
      if (periods.length > 0) {
         const active = periods.find(p => p.is_active) || periods[0];
         setActivePeriodId(active.id);
      }
   }, [periods]);

   useEffect(() => {
      async function loadStats() {
         if (!activePeriodId) return;
         setLoading(true);
         try {
            const [summary, iuran, sponsors, expenses, kas] = await Promise.all([
               fetchFinanceSummary(activePeriodId),
               fetchIuran(activePeriodId),
               fetchSponsors(activePeriodId),
               fetchExpenses(activePeriodId),
               fetchKas(activePeriodId)
            ]);
            setTotals({ saldo: summary.saldo, pengeluaran: summary.totalExpenses });
            const combined = [
               ...iuran.filter((i: any) => i.status === "lunas" || i.status === "cicil")
                  .map((i: any) => ({ desc: `Iuran: ${i.warga?.name || 'KAS'}`, val: i.jumlah_bayar, date: i.tanggal, type: 'in', cat: 'CITIZEN FUND' })),
               ...sponsors.map((s: any) => ({ desc: `Sponsor: ${s.nama_sponsor}`, val: s.jumlah, date: s.tanggal, type: 'in', cat: 'SPONSORSHIP' })),
               ...kas.map((k: any) => ({ desc: k.nama_kas, val: k.jumlah, date: k.tanggal, type: 'in', cat: 'KAS_UNIT' })),
               ...expenses.map((x: any) => ({ desc: x.nama_pengeluaran, val: x.jumlah, date: x.tanggal, type: 'out', cat: 'EXPENSE' })),
            ].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            setAllTrx(combined);
         } catch (e) { console.error(e); }
         setLoading(false);
      }
      loadStats();
   }, [activePeriodId]);

   const filteredTrx = allTrx.filter(t =>
      (t.desc?.toLowerCase() || "").includes(searchTerm.toLowerCase()) ||
      (t.cat?.toLowerCase() || "").includes(searchTerm.toLowerCase())
   );

   useEffect(() => {
      setLedgerPage(1);
   }, [searchTerm, activePeriodId]);

   const totalLedgerPages = Math.ceil(filteredTrx.length / LEDGER_PER_PAGE);
   const paginatedTrx = filteredTrx.slice((ledgerPage - 1) * LEDGER_PER_PAGE, ledgerPage * LEDGER_PER_PAGE);

   if (!mounted) return null;

   if (!settings.finance.showOnWebsite) {
      return (
         <div className="min-h-screen flex flex-col items-center justify-center bg-[#2f2f2f] p-6 text-white text-center">
            <div className="w-20 h-20 bg-black border-4 border-[#923524] flex items-center justify-center mb-10 rotate-12 shadow-[10px_10px_0px_#923524]">
               <Lock size={40} className="text-[#923524]" />
            </div>
            <h1 className="text-4xl font-black italic uppercase mb-4 tracking-tighter">VAULT_LOCKED</h1>
            <p className="text-gray-400 font-bold italic text-xs uppercase tracking-widest leading-relaxed mb-10">Data keuangan terenkripsi. Publikasi tidak diizinkan oleh administrator.</p>
            <Link href="/" className="px-10 py-4 bg-white text-black border-4 border-black shadow-[8px_8px_0px_#2f2f2f] font-black italic uppercase text-xs hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">
               EXIT TERMINAL
            </Link>
         </div>
      );
   }

   return (
      <div className="min-h-screen bg-[#fff9e5] dark:bg-[#2f2f2f] pt-40 pb-40 px-6 overflow-hidden selection:bg-[#00be9c]/30">
         <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />

         <div className="max-w-7xl mx-auto relative z-10">

            {/* Header: Tactical Command */}
            <header className="mb-16 md:mb-24 space-y-6 md:space-y-8 text-center lg:text-left">
               <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
                  <span className="bg-[#2b7b82] text-white px-6 md:px-8 py-2 border-4 border-black font-black italic uppercase text-[9px] md:text-[10px] tracking-widest -skew-x-12 shadow-[4px_4px_0px_#2f2f2f]">
                     INFORMASI KEUANGAN
                  </span>
               </motion.div>
               <h1 className="text-4xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.85] md:leading-[0.75] text-[#2f2f2f] dark:text-white">
                  TRANSPARANSI <span className="text-[#00be9c]">KEUANGAN</span>
               </h1>
               <p className="max-w-xl font-black italic uppercase text-[10px] md:text-xs text-gray-400 tracking-[0.2em] md:tracking-[0.3em] leading-relaxed mx-auto lg:mx-0 px-4">
                  Membangun integritas melalui transparansi modal operasional. Setiap rupiah terverifikasi dalam rantai komando.
               </p>
            </header>

            <div className="grid lg:grid-cols-2 gap-10 md:gap-16 items-start mb-24 md:mb-32">

               {/* Left: Summary Cards */}
               <div className="grid grid-cols-1 gap-6">
                  <div className="p-6 md:p-10 bg-white dark:bg-[#3a3a3a] border-8 border-black shadow-[12px_12px_0px_#00be9c] md:shadow-[16px_16px_0px_#00be9c] -rotate-1 hover:rotate-0 transition-transform flex flex-col items-center justify-center text-center relative overflow-hidden group">
                     <div className="absolute -top-4 -right-4 text-[#00be9c]/10 group-hover:text-[#00be9c]/20 transition-colors"><Zap size={140} className="hidden md:block" /><Zap size={80} className="md:hidden" /></div>
                     <p className="text-[8px] md:text-[10px] font-black uppercase text-gray-500 mb-2 md:mb-4 tracking-widest italic">SALDO</p>
                     <h2 className="text-4xl md:text-7xl font-black italic tracking-tighter text-[#2f2f2f] dark:text-white leading-none">
                        Rp {totals.saldo.toLocaleString('id-ID')}
                     </h2>
                     <div className="w-16 md:w-20 h-1.5 md:h-2 bg-[#00be9c] mt-4 md:mt-6" />
                  </div>

                  <div className="p-6 md:p-10 bg-white dark:bg-[#3a3a3a] border-8 border-black shadow-[12px_12px_0px_#923524] md:shadow-[16px_16px_0px_#923524] rotate-1 hover:rotate-0 transition-transform flex flex-col items-center justify-center text-center relative overflow-hidden group">
                     <div className="absolute -bottom-4 -left-4 text-[#923524]/10 group-hover:text-[#923524]/20 transition-colors"><Target size={140} className="hidden md:block" /><Target size={80} className="md:hidden" /></div>
                     <p className="text-[8px] md:text-[10px] font-black uppercase text-gray-500 mb-2 md:mb-4 tracking-widest italic">TOTAL PENGELUARAN</p>
                     <h2 className="text-4xl md:text-7xl font-black italic tracking-tighter text-[#923524] leading-none">
                        Rp {totals.pengeluaran.toLocaleString('id-ID')}
                     </h2>
                     <div className="w-16 md:w-20 h-1.5 md:h-2 bg-[#923524] mt-4 md:mt-6" />
                  </div>
               </div>

               {/* Right: Operational History Snapshot */}
               <div className="bg-[#2f2f2f] p-6 md:p-10 border-8 border-black shadow-[14px_14px_0px_rgba(0,0,0,0.3)] relative overflow-hidden flex flex-col">
                  <div className="absolute top-0 right-0 w-24 md:w-32 h-24 md:h-32 halftone opacity-20 pointer-events-none" />
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between mb-8 md:mb-12 gap-4">
                     <button
                        onClick={() => setIsManifestOpen(!isManifestOpen)}
                        className="w-full sm:w-auto flex items-center justify-between sm:justify-start gap-3 text-lg md:text-xl font-black text-white italic tracking-tighter group/btn"
                     >
                        <div className="flex items-center gap-3">
                           <Activity size={20} className="text-[#00be9c] md:size-6 group-hover/btn:animate-pulse" />
                           RIWAYAT OPERASIONAL
                        </div>
                        <div className={cn("md:hidden transition-transform duration-500", isManifestOpen ? "rotate-90" : "-rotate-90")}>
                           <ChevronRight size={20} className="text-gray-500" />
                        </div>
                     </button>

                     {/* Tactical Period Selector */}
                     <div className="relative group shrink-0 w-full sm:w-auto">
                        <select
                           value={activePeriodId || ""}
                           onChange={(e) => setActivePeriodId(e.target.value)}
                           className="appearance-none bg-black/60 text-white px-6 py-2 border-2 border-white/10 font-black italic uppercase text-[8px] md:text-[9px] tracking-widest focus:outline-none focus:border-[#00be9c] hover:bg-black transition-all cursor-pointer pr-10 w-full"
                        >
                           {periods.map(p => (
                              <option key={p.id} value={p.id} className="bg-[#2f2f2f] text-white uppercase italic">
                                 PERIODE: {p.tahun}
                              </option>
                           ))}
                        </select>
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                           <Zap size={10} className="text-[#00be9c]" />
                        </div>
                     </div>
                  </div>

                  <div className={cn(
                     "space-y-4 md:space-y-6 transition-all duration-500 overflow-hidden",
                     isManifestOpen ? "max-h-[1000px] opacity-100 mt-0" : "max-h-0 md:max-h-none opacity-0 md:opacity-100"
                  )}>
                     {loading ? (
                        <div className="py-20 flex flex-col items-center gap-6 text-gray-400">
                           <div className="w-10 md:w-12 h-10 md:h-12 border-4 border-dashed border-[#00be9c] animate-spin" />
                           <span className="text-[9px] md:text-[10px] font-black tracking-widest uppercase italic">Memuat Data...</span>
                        </div>
                     ) : allTrx.length > 0 ? allTrx.slice(0, 6).map((item, i) => (
                        <div key={i} className="flex items-center justify-between group border-b border-dashed border-white/10 pb-4 last:border-0 hover:bg-white/5 transition-colors p-2">
                           <div className="space-y-1 overflow-hidden pr-4">
                              <p className="text-[11px] md:text-sm font-black text-white uppercase italic tracking-[0.05em] truncate">{item.desc}</p>
                              <p className="text-[8px] md:text-[9px] font-black text-gray-500 uppercase tracking-widest italic">
                            // {new Date(item.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                              </p>
                           </div>
                           <div className={cn(
                              "text-lg md:text-xl font-black italic tracking-tighter shrink-0",
                              item.type === 'in' ? "text-[#00be9c]" : "text-[#923524]"
                           )}>
                              {item.type === 'in' ? '+' : '-'} {Number(item.val).toLocaleString('id-ID')}
                           </div>
                        </div>
                     )) : (
                        <div className="py-20 text-center text-gray-500 font-extrabold italic text-sm border-2 border-white/5 border-dashed uppercase tracking-widest">DATA KOSONG</div>
                     )}
                  </div>
               </div>
            </div>

            {/* Tactical Ledger: Full Reports */}
            <section className="space-y-8 md:space-y-12">
               <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-8 md:gap-10">
                  <div className="space-y-3 md:space-y-4">
                     <h2 className="text-3xl md:text-5xl font-black italic tracking-tighter uppercase text-[#2f2f2f] dark:text-white flex items-center gap-4">
                        <FileText size={28} className="text-[#00be9c] md:size-8" /> SEMUA RIWAYAT OPERASIONAL
                     </h2>
                     <p className="text-[10px] md:text-xs font-black italic text-gray-400 uppercase tracking-[0.2em] md:tracking-widest leading-relaxed">
                        Arsip lengkap setiap transaksi sektor Tugujaya & Daracana.
                     </p>
                  </div>

                  <div className="relative group">
                     <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-[#2b7b82] group-hover:scale-110 transition-transform" size={18} />
                     <input
                        type="text"
                        placeholder="SCAN LEDGER DATA //"
                        className="bg-white dark:bg-[#3a3a3a] border-4 border-black px-14 md:px-16 py-3 md:py-4 font-black italic uppercase text-[10px] md:text-xs focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#2f2f2f] md:shadow-[6px_6px_0px_#2f2f2f] transition-all w-full lg:w-96 placeholder:text-gray-300"
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                     />
                  </div>
               </div>

               {/* Tactical Data Grid: Universal Ledger */}
               <div className="bg-white dark:bg-[#3a3a3a] border-4 md:border-8 border-black shadow-[10px_10px_0px_#2f2f2f] md:shadow-[16px_16px_0px_#2f2f2f] overflow-hidden">
                  <div className="overflow-x-auto">
                     <table className="w-full min-w-[320px]">
                        <thead>
                           <tr className="border-b-4 md:border-b-8 border-black bg-[#2f2f2f] text-white text-[7px] md:text-[10px] font-black italic uppercase tracking-[0.2em] md:tracking-[0.3em]">
                              <th className="px-3 md:px-8 py-4 md:py-6 text-left">TANGGAL</th>
                              <th className="px-3 md:px-8 py-4 md:py-6 text-left">DESKRIPSI</th>
                              <th className="px-3 md:px-8 py-4 md:py-6 text-left hidden sm:table-cell">KATEGORI</th>
                              <th className="px-3 md:px-8 py-4 md:py-6 text-right">JUMLAH (IDR)</th>
                           </tr>
                        </thead>
                        <tbody className="divide-y-2 md:divide-y-4 divide-black">
                           {loading ? (
                              <tr><td colSpan={4} className="py-20 text-center text-[8px] md:text-[10px] font-black italic uppercase tracking-widest animate-pulse">Memuat Data...</td></tr>
                           ) : paginatedTrx.length > 0 ? paginatedTrx.map((item, i) => (
                              <tr key={i} className="hover:bg-[#f4ceaa]/20 dark:hover:bg-white/5 transition-colors">
                                 <td className="px-3 md:px-8 py-3 md:py-6 text-[8px] md:text-xs font-black italic text-gray-400 uppercase leading-none whitespace-nowrap">
                                    {new Date(item.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}
                                 </td>
                                 <td className="px-3 md:px-8 py-3 md:py-6">
                                    <p className="text-[9px] md:text-sm font-black italic uppercase text-[#2f2f2f] dark:text-white tracking-tight leading-tight line-clamp-1">{item.desc}</p>
                                    <span className="sm:hidden text-[6px] font-black uppercase text-gray-500 italic opacity-50">{item.cat}</span>
                                 </td>
                                 <td className="px-3 md:px-8 py-3 md:py-6 hidden sm:table-cell">
                                    <span className="px-2 md:px-4 py-0.5 md:py-1 bg-[#fff9e5] border md:border-2 border-black font-black italic uppercase text-[7px] md:text-[8px] shadow-[2px_2px_0px_#000] text-black">
                                       {item.cat}
                                    </span>
                                 </td>
                                 <td className={cn(
                                    "px-3 md:px-8 py-3 md:py-6 text-right text-xs md:text-xl font-black italic tracking-tighter whitespace-nowrap",
                                    item.type === 'in' ? "text-[#00be9c]" : "text-[#923524]"
                                 )}>
                                    {item.type === 'in' ? '+' : '-'} {Number(item.val).toLocaleString('id-ID')}
                                 </td>
                              </tr>
                           )) : (
                              <tr><td colSpan={4} className="py-20 text-center font-black italic text-gray-400 uppercase text-[9px] md:text-xs">DATA KOSONG</td></tr>
                           )}
                        </tbody>
                     </table>
                  </div>
               </div>

               {/* Tactical Ledger Pagination */}
               {totalLedgerPages > 1 && (
                  <div className="flex flex-col items-center gap-6 pt-8">
                     <div className="flex items-center gap-4">
                        <button
                           disabled={ledgerPage === 1}
                           onClick={() => { setLedgerPage(p => Math.max(1, p - 1)); }}
                           className="px-6 py-2 border-4 border-black bg-white dark:bg-[#333] hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all shadow-[4px_4px_0px_#000] disabled:opacity-30 disabled:cursor-not-allowed font-black italic uppercase text-[9px] tracking-widest"
                        >
                           SEBELUMNYA
                        </button>

                        <div className="px-6 py-2 bg-black text-white border-4 border-white/10 font-black italic text-[10px] tracking-[0.2em] shadow-[6px_6px_0px_rgba(0,0,0,0.3)]">
                           {ledgerPage} / {totalLedgerPages}
                        </div>

                        <button
                           disabled={ledgerPage === totalLedgerPages}
                           onClick={() => { setLedgerPage(p => Math.min(totalLedgerPages, p + 1)); }}
                           className="px-6 py-2 border-4 border-black bg-white dark:bg-[#333] hover:bg-black hover:text-white dark:hover:bg-white dark:hover:text-black transition-all shadow-[4px_4px_0px_#000] disabled:opacity-30 disabled:cursor-not-allowed font-black italic uppercase text-[9px] tracking-widest"
                        >
                           SELANJUTNYA
                        </button>
                     </div>
                     <span className="text-[7px] font-black italic uppercase text-gray-400 tracking-[0.4em]">MODE_AUDIT_SEKTOR_KEUANGAN: AKTIF</span>
                  </div>
               )}
            </section>

         </div>
      </div>
   );
}
