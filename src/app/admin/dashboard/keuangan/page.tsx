"use client";

import { useState, useEffect } from "react";
import { 
  Layout, History, Users, Handshake, TrendingDown, DollarSign, 
  CalendarDays, ChevronRight, FileDown, TrendingUp, Banknote, 
  ShieldCheck, Info, ArrowRight, Database, Loader2 
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useFinanceStore } from "@/lib/finance-store";
import { fetchIuran, fetchSponsors, fetchExpenses, fetchKas } from "@/lib/api";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { TransactionHistory } from "@/components/admin/finance/TransactionHistory";
import { IuranManagement } from "@/components/admin/finance/IuranManagement";
import { SponsorManagement } from "@/components/admin/finance/SponsorManagement";
import { ExpenseManagement } from "@/components/admin/finance/ExpenseManagement";
import { WargaManagement } from "@/components/admin/finance/WargaManagement";
import { PeriodeManagement } from "@/components/admin/finance/PeriodeManagement";
import { KasManagement } from "@/components/admin/finance/KasManagement";

// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden transition-all flex flex-col";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all text-sm";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

type FinanceTab = "overview" | "iuran" | "kas" | "sponsor" | "pengeluaran" | "warga" | "periode" | "history";

export default function FinancePage() {
  const isMobile = useIsMobile();
  const [activeTab, setActiveTab] = useState<FinanceTab>("overview");
  const [mounted, setMounted] = useState(false);
  const { periods, activePeriodId, setActivePeriodId, loadPeriods } = useFinanceStore();

  useEffect(() => {
    setMounted(true);
    loadPeriods();
  }, []);

  if (!mounted) return null;

  const tabs = [
    { id: "overview", label: "OVERVIEW", icon: Layout },
    { id: "history", label: "HISTORY", icon: History },
    { id: "iuran", label: "IURAN", icon: Users },
    { id: "kas", label: "KAS_UNIT", icon: Banknote },
    { id: "sponsor", label: "DONATORS", icon: Handshake },
    { id: "pengeluaran", label: "EXPENSES", icon: TrendingDown },
    { id: "periode", label: "CHRONO", icon: CalendarDays },
  ];

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white p-6 md:p-10 -m-6 lg:-m-10 relative">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10 pb-32">
        
        {/* Header: Tactical Control */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 border-b-8 border-black pb-12">
          <div className="space-y-4">
            <span className="bg-[#2b7b82] text-white px-8 py-2 border-4 border-black font-black italic uppercase text-[10px] tracking-widest -skew-x-12 shadow-[6px_6px_0px_#000]">
               VAULT_SYNC_PROTOCOL_V4
            </span>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.75] text-white">
               MANAJEMEN <span className="text-[#00be9c]">KEUANGAN</span>
            </h1>
            <p className="max-w-xl font-black italic uppercase text-xs text-gray-500 tracking-[0.3em] leading-relaxed">
               Monitoring arus kas, filtrasi iuran unit, dan sinkronisasi donasi operasional Karang Taruna ARDAT.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-6 w-full lg:w-auto">
             <div className="relative group w-full sm:w-80">
                <div className="absolute -top-3 left-4 bg-black px-3 text-[8px] font-black italic text-[#00be9c] uppercase z-20">ACTIVE_ZONE</div>
                <select 
                  value={activePeriodId || ""} 
                  onChange={(e) => setActivePeriodId(e.target.value)}
                  className="w-full px-6 py-4 bg-black border-4 border-[#00be9c] text-xs font-black italic uppercase text-white focus:outline-none shadow-[8px_8px_0px_#000] appearance-none cursor-pointer relative z-10"
                >
                  {periods.length === 0 && <option value="">ZERO_PERIOD_DETECTED</option>}
                  {periods.map(p => (
                    <option key={p.id} value={p.id} className="bg-[#1a1a1a]">PERIODE: {p.tahun} {p.is_active ? "[ACTIVE_SYNC]" : ""}</option>
                  ))}
                </select>
                <ChevronRight className="absolute right-6 top-1/2 -translate-y-1/2 w-5 h-5 text-[#00be9c] pointer-events-none rotate-90 z-20" />
             </div>
             <button className="w-full sm:w-auto px-10 py-5 bg-[#2a2a2a] text-white border-4 border-black font-black italic uppercase text-xs tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4">
                <FileDown className="w-5 h-5 text-[#dfb277]" /> <span>EXPORT_INTEL</span>
             </button>
          </div>
        </header>

        {/* Tactical Navigation Bar */}
        <div className="p-4 bg-black border-8 border-black shadow-[12px_12px_0px_#2a2a2a] flex items-center gap-4 overflow-x-auto no-scrollbar -skew-x-2">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as FinanceTab)}
              className={cn(
                "flex items-center gap-3 px-8 py-3 font-black italic text-[10px] tracking-widest transition-all shrink-0 uppercase relative overflow-hidden group",
                activeTab === tab.id
                  ? "bg-[#00be9c] text-white shadow-[4px_4px_0px_#1a1a1a] -translate-y-1"
                  : "text-gray-600 hover:text-[#00be9c] hover:bg-white/5"
              )}
            >
              <tab.icon size={16} />
              <span>{tab.label}</span>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 w-full h-1 bg-white/20" />
              )}
            </button>
          ))}
        </div>

        {/* Main Interface Terminal */}
        <AnimatePresence mode="wait">
          <motion.div
             key={activeTab}
             initial={{ opacity: 0, x: 20 }}
             animate={{ opacity: 1, x: 0 }}
             exit={{ opacity: 0, x: -20 }}
             className="min-h-[500px]"
          >
            { activeTab === "overview" && <FinanceOverview onSeeHistory={() => setActiveTab("history")} />}
            { activeTab === "history" && <TransactionHistory />}
            { activeTab === "iuran" && <IuranManagement />}
            { activeTab === "kas" && <KasManagement />}
            { activeTab === "sponsor" && <SponsorManagement />}
            { activeTab === "pengeluaran" && <ExpenseManagement />}
            { activeTab === "periode" && <PeriodeManagement />}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

function FinanceOverview({ onSeeHistory }: { onSeeHistory: () => void }) {
  const { activePeriodId } = useFinanceStore();
  const [loading, setLoading] = useState(true);
  const [totals, setTotals] = useState({ iuran: 0, sponsor: 0, kas: 0, pengeluaran: 0, saldo: 0 });
  const [monthlyData, setMonthlyData] = useState<{in: number, out: number}[]>(Array(12).fill({in: 0, out: 0}));
  const [recentTrx, setRecentTrx] = useState<any[]>([]);

  useEffect(() => {
    async function loadStats() {
      if (!activePeriodId) return;
      setLoading(true);
      try {
        const [iuran, sponsors, expenses, kas] = await Promise.all([
          fetchIuran(activePeriodId),
          fetchSponsors(activePeriodId),
          fetchExpenses(activePeriodId),
          fetchKas(activePeriodId)
        ]);

        const validIuran = (iuran || []).filter((x: any) => x.status === "lunas" || x.status === "cicil");
        
        const iuranList = validIuran.map((i: any) => {
          const val = parseFloat(i.jumlah_bayar);
          return { 
            ...i, 
            type: "iuran", 
            title: `SIGNAL_IN: ${i.warga?.name || 'UNIT'}`,
            nominal: isNaN(val) ? 0 : val
          };
        });
        
        const sponsorList = (sponsors || []).map((s: any) => {
          const val = parseFloat(s.jumlah);
          return { 
            ...s, 
            type: "sponsor", 
            title: `DONATION: ${s.nama_sponsor}`, 
            nominal: isNaN(val) ? 0 : val
          };
        });
        
        const kasList = (kas || []).map((k: any) => {
          const val = parseFloat(k.jumlah);
          return { 
            ...k, 
            type: "kas", 
            title: `KAS_IN: ${k.nama_kas}`, 
            nominal: isNaN(val) ? 0 : val
          };
        });

        const expenseList = (expenses || []).map((e: any) => {
          const val = parseFloat(e.jumlah);
          return { 
            ...e, 
            type: "expense", 
            title: `LOG_OUT: ${e.nama_pengeluaran}`, 
            nominal: isNaN(val) ? 0 : val
          };
        });

        const sumIuran = iuranList.reduce((acc: number, curr: any) => acc + curr.nominal, 0);
        const sumSponsor = sponsorList.reduce((acc: number, curr: any) => acc + curr.nominal, 0);
        const sumKas = kasList.reduce((acc: number, curr: any) => acc + curr.nominal, 0);
        const sumExpense = expenseList.reduce((acc: number, curr: any) => acc + curr.nominal, 0);

        setTotals({
          iuran: sumIuran,
          sponsor: sumSponsor,
          kas: sumKas,
          pengeluaran: sumExpense,
          saldo: (sumIuran + sumSponsor + sumKas) - sumExpense
        });

        const parseDate = (dateStr: string) => {
           if (!dateStr) return new Date(NaN);
           const d = new Date(dateStr);
           if (!isNaN(d.getTime())) return d;
           const parts = dateStr.match(/(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{2,4})/);
           if (parts) {
              const year = parts[3].length === 2 ? 2000 + Number(parts[3]) : Number(parts[3]);
              return new Date(year, Number(parts[2]) - 1, Number(parts[1]));
           }
           return new Date(NaN);
        };

        const all = [...iuranList, ...sponsorList, ...kasList, ...expenseList]
          .sort((a, b) => parseDate(b.tanggal).getTime() - parseDate(a.tanggal).getTime());

        const mData = Array(12).fill(null).map(() => ({ in: 0, out: 0 }));
        all.forEach(trx => {
           const d = parseDate(trx.tanggal);
           if (!isNaN(d.getTime())) {
             const m = d.getMonth();
             if (trx.type === "expense") mData[m].out += trx.nominal;
             else mData[m].in += trx.nominal;
           }
        });
        
        setMonthlyData(mData);
        setRecentTrx(all.slice(0, 10));
      } catch(e) {
        console.error("Finance Stats Error:", e);
      }
      setLoading(false);
    }
    loadStats();
  }, [activePeriodId]);

  const dataPoints = [...monthlyData.map(m => m.in), ...monthlyData.map(m => m.out)];
  const maxVal = Math.max(...dataPoints.filter(v => !isNaN(v) && v > 0), 1000000);

  const stats = [
    { label: "NET_IURAN_RECEIPT", value: totals.iuran, trend: "UNIT_IN", icon: Users, color: "text-[#00be9c]", shadow: "shadow-[#00be9c]/20" },
    { label: "SPONSOR_DONATION", value: totals.sponsor, trend: "EXT_IN", icon: Handshake, color: "text-[#2b7b82]", shadow: "shadow-[#2b7b82]/20" },
    { label: "KAS_INTERNAL_IN", value: totals.kas, trend: "UNIT_IN", icon: Banknote, color: "text-amber-500", shadow: "shadow-amber-500/20" },
    { label: "MISSION_EXPENDITURE", value: totals.pengeluaran, trend: "OPS_OUT", icon: TrendingDown, color: "text-[#923524]", shadow: "shadow-[#923524]/20" },
    { label: "VAULT_NET_BALANCE", value: totals.saldo, trend: "TOTAL_LIQ", icon: Banknote, color: "text-white", shadow: "shadow-white/10" },
  ];

  if (loading) {
    return (
       <div className="flex flex-col items-center justify-center py-32 gap-6">
          <Loader2 size={40} className="text-[#00be9c] animate-spin" />
          <p className="text-[10px] font-black italic uppercase tracking-[0.5em] text-gray-500 animate-pulse">DECODING_VAULT_METRICS...</p>
       </div>
    );
  }

  return (
    <div className="space-y-12">
      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
        {stats.map((stat, i) => (
          <motion.div 
            key={i} 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] group transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 w-20 h-20 halftone opacity-5 pointer-events-none" />
            <div className="flex items-center justify-between mb-8">
              <div className={cn("w-14 h-14 bg-black border-4 border-black flex items-center justify-center transition-transform group-hover:rotate-12 group-hover:scale-110", stat.color)}>
                <stat.icon size={28} />
              </div>
              <span className="text-[8px] font-black italic text-gray-400 bg-black px-4 py-1 border-2 border-black -skew-x-12 tracking-widest uppercase">{stat.trend}</span>
            </div>
            <p className="text-[9px] uppercase font-black italic text-gray-500 tracking-[0.2em] mb-2">{stat.label}</p>
            <h3 className="text-3xl font-black italic text-white flex items-baseline gap-2 tabular-nums tracking-tighter">
               <span className="text-xs font-black opacity-30">RP</span>
               {stat.value.toLocaleString('id-ID')}
            </h3>
            <div className={cn("absolute bottom-0 left-0 w-full h-1", i === 3 ? "bg-[#00be9c]" : "bg-black/20")} />
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
        {/* Komposisi Dana Inflow */}
        <div className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] relative overflow-hidden h-full">
          <div className="absolute top-0 right-0 w-20 h-20 halftone opacity-10 pointer-events-none" />
          <h3 className="text-xl font-black italic text-white uppercase tracking-tighter mb-8 border-b-4 border-black pb-4">COMPOSITION_RATIO</h3>
          <div className="space-y-8">
            {[
              { label: "UNIT_IURAN_SIGNAL", value: totals.iuran, color: "bg-[#00be9c]" },
              { label: "INTERNAL_KAS_FLOW", value: totals.kas, color: "bg-amber-500" },
              { label: "EXT_DONOR_SUPPORT", value: totals.sponsor, color: "bg-[#2b7b82]" }
            ].map((item, idx) => {
              const totalIn = totals.iuran + totals.sponsor + totals.kas;
              const perc = totalIn > 0 ? (item.value / totalIn) * 100 : 0;
              return (
                <div key={idx} className="space-y-3">
                  <div className="flex justify-between items-center text-[9px] font-black uppercase italic tracking-[0.2em]">
                    <span className="text-gray-500">{item.label}</span>
                    <span className="text-white">{perc.toFixed(1)}%</span>
                  </div>
                  <div className="h-4 bg-black border-2 border-black shadow-[4px_4px_0px_#1a1a1a] overflow-hidden">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${perc}%` }}
                      className={cn("h-full relative", item.color)}
                    >
                      <div className="absolute inset-0 halftone opacity-20" />
                    </motion.div>
                  </div>
                  <div className="text-[10px] font-black italic text-gray-400 text-right uppercase tracking-widest">
                    {item.value.toLocaleString('id-ID')} _RD
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        {/* Recent Transactions List */}
        <div className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] flex flex-col group relative overflow-hidden h-full">
          <div className="absolute top-0 right-0 w-24 h-24 halftone opacity-5 pointer-events-none" />
          <div className="flex items-center justify-between mb-8 border-b-4 border-black pb-4">
            <div className="space-y-1">
              <h3 className="text-xl font-black italic text-white uppercase tracking-tighter">RECENT_TRANS</h3>
              <p className="text-[8px] font-black italic text-[#00be9c] uppercase tracking-[0.4em]">REAL_TIME_PULSE</p>
            </div>
            <div className="w-12 h-12 bg-black border-4 border-black flex items-center justify-center -rotate-6 shadow-[4px_4px_0px_#2b7b82]">
              <History className="w-6 h-6 text-[#00be9c]" />
            </div>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto max-h-[350px] scrollbar-hide">
            {recentTrx.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-20 grayscale opacity-20 border-4 border-dashed border-black">
                <Database size={40} className="mb-4" />
                <p className="text-[10px] font-black uppercase tracking-widest">VOID_DATA</p>
              </div>
            ) : (
              recentTrx.map((trx, i) => {
                const isIncome = trx.type === "iuran" || trx.type === "sponsor";
                return (
                  <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: i * 0.05 }}
                    key={i}
                    className="flex items-center gap-4 p-4 bg-black/40 border-4 border-black hover:bg-black transition-all group/item shadow-[4px_4px_0px_#000] hover:translate-x-1"
                  >
                    <div className={cn(
                      "w-10 h-10 border-2 border-black flex items-center justify-center shrink-0 -rotate-3",
                      isIncome ? "bg-[#00be9c] text-white" : "bg-[#923524] text-white"
                    )}>
                      {isIncome ? <TrendingUp size={18} /> : <TrendingDown size={18} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-[10px] font-black italic text-white uppercase truncate mb-1 group-hover/item:text-[#00be9c] transition-colors leading-none tracking-tighter">{trx.title}</p>
                      <p className="text-[8px] font-black italic text-gray-600 uppercase tracking-widest leading-none">
                        {new Date(trx.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short' })}
                      </p>
                    </div>
                    <p className={cn("text-xs font-black italic tabular-nums shrink-0 tracking-tighter", isIncome ? "text-[#00be9c]" : "text-[#923524]")}>
                      {(trx.nominal || 0).toLocaleString('id-ID')}
                    </p>
                  </motion.div>
                )
              })
            )}
          </div>

          <button
            onClick={onSeeHistory}
            className="w-full mt-10 py-4 text-[10px] font-black italic uppercase tracking-[0.4em] text-white bg-black border-4 border-black hover:bg-[#00be9c] hover:text-black transition-all shadow-[6px_6px_0px_#1a1a1a] active:translate-y-1 active:shadow-none"
          >
            ACCESS_FULL_VAULT
          </button>
        </div>
      </div>
    </div>
  );
}
