"use client";

import { useState, useEffect, useMemo } from "react";
import { 
  History, Search, Filter, ArrowUpCircle, ArrowDownCircle, Loader2,
  Calendar, Database, ShieldCheck, Zap, Activity, Orbit, Layers, 
  ChevronRight, ArrowRight, Download, Receipt
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { fetchIuran, fetchSponsors, fetchExpenses, fetchPeriods, fetchKas } from "@/lib/api";

type Transaction = {
  id: string;
  type: "in" | "out";
  category: string;
  item: string;
  amount: number;
  date: string;
  period: string;
};

// ── Shared UI Components ─────────────────────────────────────
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export function TransactionHistory() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [typeFilter, setTypeFilter] = useState<"all" | "in" | "out">("all");
  const [periods, setPeriods] = useState<any[]>([]);
  const [selectedPeriod, setSelectedPeriod] = useState("all");

  const loadAllData = async () => {
    setLoading(true);
    try {
      const [pRes, iRes, sRes, eRes, kRes] = await Promise.all([
        fetchPeriods(),
        fetchIuran(),
        fetchSponsors(),
        fetchExpenses(),
        fetchKas()
      ]);

      setPeriods(pRes || []);

      const iuranData = (iRes || []).map((i: any) => ({
        id: `i-${i.id}`,
        type: "in" as const,
        category: "IURAN",
        item: `Iuran: ${i.warga?.name || 'Warga'}`,
        amount: i.jumlah_bayar,
        date: i.tanggal,
        period: pRes?.find((p: any) => p.id === i.period_id)?.tahun.toString() || "-"
      }));

      const sponsorData = (sRes || []).map((s: any) => ({
        id: `s-${s.id}`,
        type: "in" as const,
        category: "SPONSOR",
        item: s.nama_sponsor,
        amount: s.jumlah,
        date: s.tanggal,
        period: pRes?.find((p: any) => p.id === s.period_id)?.tahun.toString() || "-"
      }));

      const expenseData = (eRes || []).map((e: any) => ({
        id: `e-${e.id}`,
        type: "out" as const,
        category: e.category?.toUpperCase() || "BIAYA",
        item: e.nama_pengeluaran,
        amount: e.jumlah,
        date: e.tanggal,
        period: pRes?.find((p: any) => p.id === e.period_id)?.tahun.toString() || "-"
      }));

      const kasData = (kRes || []).map((k: any) => ({
        id: `k-${k.id}`,
        type: "in" as const,
        category: "KAS_UNIT",
        item: k.nama_kas,
        amount: k.jumlah,
        date: k.tanggal,
        period: pRes?.find((p: any) => p.id === k.period_id)?.tahun.toString() || "-"
      }));

      const all: Transaction[] = [...iuranData, ...sponsorData, ...expenseData, ...kasData];
      setTransactions(all.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()));
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  useEffect(() => { loadAllData(); }, []);

  const filtered = useMemo(() => {
    return transactions.filter(t => {
      const matchSearch = (t.item || "").toLowerCase().includes(searchTerm.toLowerCase()) || 
                          (t.category || "").toLowerCase().includes(searchTerm.toLowerCase());
      const matchType = typeFilter === "all" || t.type === typeFilter;
      const matchPeriod = selectedPeriod === "all" || t.period === selectedPeriod;
      return matchSearch && matchType && matchPeriod;
    });
  }, [transactions, searchTerm, typeFilter, selectedPeriod]);

  return (
    <div className="space-y-10">
      {/* Header & Type Filter */}
      <div className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
         <div className="absolute inset-x-0 bottom-0 h-1 bg-gradient-to-r from-transparent via-[#00be9c] to-transparent opacity-30" />
         <div className="flex items-center gap-6 relative z-10">
            <div className="w-12 h-12 bg-black border-4 border-[#00be9c] flex items-center justify-center rotate-3">
               <History className="w-6 h-6 text-[#00be9c]" />
            </div>
            <div>
               <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">AUDIT_TRANSAKSI</h3>
               <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] italic leading-none">Histori_Lengkap_Aliran_Dana</p>
            </div>
         </div>

         <div className="flex bg-black border-4 border-black -skew-x-12 relative z-10">
            {(["all", "in", "out"] as const).map((type) => (
               <button 
                  key={type}
                  onClick={() => setTypeFilter(type)}
                  className={cn(
                     "px-8 py-2 text-[10px] font-black uppercase tracking-widest transition-all",
                     typeFilter === type 
                       ? "bg-[#00be9c] text-white" 
                       : "text-gray-500 hover:text-white"
                  )}
               >
                  {type === "all" ? "SEMUA" : type === "in" ? "MASUK" : "KELUAR"}
               </button>
            ))}
         </div>
      </div>

      {/* Search & Period Filter */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
         <div className="md:col-span-2 relative">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700" />
            <input 
               type="text" 
               placeholder="SEARCH_MANIFEST_BY_ITEM..." 
               value={searchTerm} 
               onChange={e => setSearchTerm(e.target.value)} 
               className={cn(inputClass, "pl-16")}
            />
         </div>
         <div className="relative group">
            <Calendar className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00be9c]" />
            <select 
               value={selectedPeriod} 
               onChange={e => setSelectedPeriod(e.target.value)}
               className={cn(inputClass, "pl-16 appearance-none cursor-pointer")}
            >
               <option value="all" className="bg-[#1a1a1a]">SEMUA_PERIODE</option>
               {periods.map(p => <option key={p.id} value={p.tahun.toString()} className="bg-[#1a1a1a]">FISKAL_YEAR_{p.tahun}</option>)}
            </select>
            <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 w-4 h-4 text-[#00be9c] rotate-90" />
         </div>
      </div>

      {/* Transaction Table */}
      <div className="bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden">
         <div className="overflow-x-auto custom-scrollbar">
            {loading ? (
               <div className="py-32 flex flex-col items-center justify-center gap-6">
                  <div className="relative">
                    <Loader2 className="w-12 h-12 text-[#00be9c] animate-spin" />
                    <div className="absolute inset-0 bg-[#00be9c]/20 blur-xl animate-pulse" />
                  </div>
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.5em] italic animate-pulse">Syncing_Audit_Manifest...</p>
               </div>
            ) : (
               <table className="w-full text-left border-collapse">
                  <thead>
                     <tr className="bg-black/60 border-b-4 border-black">
                        <th className="pl-10 py-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] italic">ITEM_TRANSAKSI</th>
                        <th className="px-6 py-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] italic">KATEGORI</th>
                        <th className="px-6 py-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] italic">NOMINAL</th>
                        <th className="px-6 py-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] italic">TANGGAL</th>
                        <th className="pr-10 py-6 text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] italic text-right">TAHUN</th>
                     </tr>
                  </thead>
                  <tbody className="divide-y-4 divide-black">
                     {filtered.length === 0 ? (
                        <tr>
                           <td colSpan={5} className="py-32 text-center">
                              <div className="flex flex-col items-center gap-6 opacity-20 grayscale">
                                <Receipt className="w-20 h-20" />
                                <p className="text-xs font-black uppercase tracking-[0.5em] italic">BUFFER_VOID_MATCHES_ZERO</p>
                              </div>
                           </td>
                        </tr>
                     ) : (
                        filtered.map((t, i) => (
                           <motion.tr 
                              key={t.id}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: i * 0.02 }}
                              className="hover:bg-black/40 transition-colors group"
                            >
                              <td className="pl-10 py-6">
                                 <div className="flex items-center gap-6">
                                    <div className={cn(
                                       "w-10 h-10 border-4 border-black flex items-center justify-center shrink-0 -rotate-3 transition-transform group-hover:rotate-0",
                                       t.type === "in" ? "bg-[#00be9c] text-white" : "bg-[#923524] text-white"
                                    )}>
                                       {t.type === "in" ? <ArrowUpCircle className="w-5 h-5" /> : <ArrowDownCircle className="w-5 h-5" />}
                                    </div>
                                    <p className="font-black text-white italic truncate uppercase tracking-tighter">{t.item}</p>
                                 </div>
                              </td>
                              <td className="px-6 py-6">
                                 <span className="px-4 py-1.5 bg-black border-2 border-black text-gray-500 text-[9px] font-black uppercase tracking-widest italic shadow-[3px_3px_0px_#1a1a1a]">
                                    {t.category}
                                 </span>
                              </td>
                              <td className="px-6 py-6">
                                 <p className={cn(
                                    "font-black italic tabular-nums tracking-tighter text-lg",
                                    t.type === "in" ? "text-[#00be9c]" : "text-[#923524]"
                                 )}>
                                    <span className="text-[10px] opacity-30 mr-2">{t.type === "in" ? "INC" : "OUT"}</span>
                                    Rp {t.amount.toLocaleString('id-ID')}
                                 </p>
                              </td>
                              <td className="px-6 py-6 whitespace-nowrap text-gray-400 font-bold text-[10px] italic uppercase tracking-widest">
                                 {new Date(t.date).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </td>
                              <td className="pr-10 py-6 text-right">
                                 <span className={cn(
                                    "px-4 py-1.5 border-4 border-black text-[9px] font-black uppercase tracking-widest -skew-x-12 inline-block",
                                    t.period !== "-" ? "bg-[#2b7b82] text-white" : "bg-black text-gray-700"
                                 )}>
                                    {t.period}
                                 </span>
                              </td>
                        </motion.tr>
                        ))
                     )}
                  </tbody>
               </table>
            )}
         </div>
         {/* Footer Stats Line */}
         {!loading && (
           <div className="p-6 bg-black flex justify-between items-center relative overflow-hidden">
              <div className="absolute inset-x-0 top-0 h-px bg-[#00be9c]/20" />
              <p className="text-[9px] font-black italic text-gray-600 uppercase tracking-widest leading-none">
                 TOTAL_LOGS: <span className="text-white">{filtered.length}</span> / {transactions.length} ENTRIES
              </p>
              <div className="flex items-center gap-3">
                 <div className="w-2 h-2 bg-[#00be9c] rounded-full animate-pulse" />
                 <span className="text-[8px] font-black italic text-gray-700 uppercase tracking-[0.3em]">INTEGRITY_INDEX_100%</span>
              </div>
           </div>
         )}
      </div>
    </div>
  );
}
