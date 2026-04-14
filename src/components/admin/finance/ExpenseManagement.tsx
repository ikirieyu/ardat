"use client";

import { useState, useEffect, useMemo } from "react";
import { 
  Plus, Receipt, Edit2, Trash2, CalendarDays, Loader2, 
  Search, Download, FileDown,
  ArrowRight, Database, TrendingDown, Scissors, Utensils, Construction, Settings, Box
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { fetchExpenses, addExpense, updateExpense, deleteExpense } from "@/lib/api";
import { useFinanceStore } from "@/lib/finance-store";
import { toast } from "react-hot-toast";
import { TacticalConfirm } from "@/components/ui/TacticalConfirm";

interface Expense {
  id: string;
  nama_pengeluaran: string;
  jumlah: number;
  period_id: string;
  tanggal: string;
  category: "event" | "konsumsi" | "operasional" | "perlengkapan" | "lainnya";
  keterangan: string | null;
}

const CATEGORIES = ["event", "konsumsi", "operasional", "perlengkapan", "lainnya"] as const;

// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden transition-all flex flex-col";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export function ExpenseManagement() {
  const [data, setData] = useState<Expense[]>([]);
  const { activePeriodId, periods } = useFinanceStore();
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");

  const [formData, setFormData] = useState({
    nama_pengeluaran: "",
    jumlah: 0,
    period_id: "",
    tanggal: new Date().toISOString().split('T')[0],
    category: "operasional" as any,
    keterangan: ""
  });

  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    title: "",
    message: "",
    onConfirm: () => {}
  });

  const loadData = async () => {
    if (!activePeriodId) return;
    setLoading(true);
    try {
      const expensesRes = await fetchExpenses(activePeriodId);
      setData(expensesRes || []);
      setFormData(prev => ({ ...prev, period_id: activePeriodId }));
    } catch (err) { toast.error("LOAD_OUTFLOW_FAILURE"); }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [activePeriodId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingExpense) {
        await updateExpense(editingExpense.id, formData);
        toast.success("OUTFLOW_DATA_SYNCHRONIZED");
      } else {
        await addExpense(formData);
        toast.success("OUTFLOW_SIGNAL_COMMANDED");
      }
      setIsModalOpen(false);
      setEditingExpense(null);
      setFormData(prev => ({ ...prev, nama_pengeluaran: "", jumlah: 0, category: "operasional", keterangan: "" }));
      loadData();
    } catch (err) {
      toast.error("COMMIT_FAILURE");
    }
  };

  const handleDelete = async (id: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "PURGE_EXPENSE_LOG",
      message: "Are you certain you want to permanently delete this expenditure log? This action will impact your net balance calculations.",
      onConfirm: async () => {
        try {
          await deleteExpense(id);
          toast.success("LOG_PURGED");
          setConfirmConfig(prev => ({ ...prev, isOpen: false }));
          loadData();
        } catch (err) { toast.error("PURGE_FAILURE"); }
      }
    });
  };

  const filteredData = useMemo(() => {
    return (data || []).filter(item => {
      const matchSearch = item.nama_pengeluaran.toLowerCase().includes(searchTerm.toLowerCase());
      const matchCat = categoryFilter === "all" || item.category === categoryFilter;
      return matchSearch && matchCat;
    });
  }, [data, searchTerm, categoryFilter]);

  const exportToExcel = async () => {
    try {
      const ExcelJS = (await import("exceljs")).default;
      const { saveAs } = await import("file-saver");
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Outflow_Log");
      sheet.columns = [
        { header: "Tanggal", key: "tanggal", width: 15 },
        { header: "Kategori", key: "kategori", width: 15 },
        { header: "Nama Pengeluaran", key: "nama", width: 35 },
        { header: "Nominal", key: "nominal", width: 20 },
      ];
      filteredData.forEach(e => {
        sheet.addRow({
          tanggal: new Date(e.tanggal).toLocaleDateString("id-ID"),
          kategori: e.category.toUpperCase(),
          nama: e.nama_pengeluaran,
          nominal: e.jumlah
        });
      });
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `Expense_Intel_${Date.now()}.xlsx`);
    } catch (e) { toast.error("EXPORT_FAILURE"); }
  };

  const exportToPdf = async () => {
    try {
      const jsPDF = (await import("jspdf")).default;
      const autoTable = (await import("jspdf-autotable")).default;
      const doc = new jsPDF();
      doc.text("OUTFLOW_INTELLIGENCE_REPORT", 14, 22);
      autoTable(doc, {
        startY: 30,
        head: [["No", "Tanggal", "Kategori", "Nama Pengeluaran", "Nominal"]],
        body: filteredData.map((e, idx) => [idx + 1, e.tanggal, e.category, e.nama_pengeluaran, "Rp " + e.jumlah.toLocaleString("id-ID")]),
        theme: 'grid',
        headStyles: { fillColor: [26, 26, 26] }
      });
      doc.save(`Expense_Intel_${Date.now()}.pdf`);
    } catch (e) { toast.error("EXPORT_FAILURE"); }
  };

  const getCategoryColor = (cat: string) => {
    switch (cat) {
      case "event": return "bg-[#dfb277] text-black";
      case "konsumsi": return "bg-[#923524] text-white";
      case "operasional": return "bg-[#00be9c] text-white";
      case "perlengkapan": return "bg-[#2b7b82] text-white";
      default: return "bg-black text-[#555]";
    }
  };

  const getCategoryIcon = (cat: string) => {
    switch (cat) {
       case "event": return <Scissors size={14} />;
       case "konsumsi": return <Utensils size={14} />;
       case "operasional": return <Settings size={14} />;
       case "perlengkapan": return <Box size={14} />;
       default: return <Receipt size={14} />;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Search & Actions Bar */}
      <div className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] flex flex-col md:flex-row justify-between items-center gap-10 relative overflow-hidden">
         <div className="absolute inset-x-0 bottom-0 h-1 bg-[#923524]" />
         <div className="relative w-full md:w-[450px]">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700" />
            <input 
              type="text" 
              placeholder="SEARCH_LOGISTICS_DRAIN..." 
              value={searchTerm} 
              onChange={e => setSearchTerm(e.target.value)} 
              className={cn(inputClass, "pl-16 shadow-none py-4 text-sm")}
            />
         </div>
         <div className="flex flex-wrap items-center gap-4 w-full md:w-auto">
            <button onClick={exportToPdf} className="flex-1 md:flex-none px-6 py-4 bg-[#1a1a1a] border-4 border-black text-[#923524] font-black italic uppercase text-[10px] tracking-widest hover:bg-[#923524] hover:text-black transition-all flex items-center justify-center gap-3">
              <FileDown className="w-4 h-4" /> <span>PDF</span>
            </button>
            <button onClick={exportToExcel} className="flex-1 md:flex-none px-6 py-4 bg-[#1a1a1a] border-4 border-black text-[#2b7b82] font-black italic uppercase text-[10px] tracking-widest hover:bg-[#2b7b82] hover:text-white transition-all flex items-center justify-center gap-3">
              <Download className="w-4 h-4" /> <span>EXCEL</span>
            </button>
            <button 
              onClick={() => {
                 setEditingExpense(null);
                 setFormData(prev => ({ ...prev, nama_pengeluaran: "", jumlah: 0, category: "operasional", keterangan: "" }));
                 setIsModalOpen(true);
              }}
              className="px-10 py-4 bg-[#923524] text-white border-4 border-black font-black italic uppercase text-xs tracking-widest shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4"
            >
               <Plus className="w-5 h-5" /> <span>LOG_DRAIN</span>
            </button>
         </div>
      </div>

      <div className="bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden">
        <div className="p-4 border-b-8 border-black flex overflow-x-auto no-scrollbar gap-4 bg-black/40">
           <button 
               onClick={() => setCategoryFilter("all")}
               className={cn(
                 "px-6 py-2 border-2 border-black text-[10px] font-black uppercase tracking-widest italic transition-all shrink-0 -skew-x-12",
                 categoryFilter === "all" ? "bg-white text-black translate-x-1 translate-y-1" : "bg-[#1a1a1a] text-gray-500 hover:text-white"
               )}
           >
               TOTAL_SECTORS
           </button>
           {CATEGORIES.map(cat => (
              <button 
                key={cat} 
                onClick={() => setCategoryFilter(cat)}
                className={cn(
                  "px-6 py-2 border-2 border-black text-[10px] font-black uppercase tracking-widest italic transition-all shrink-0 -skew-x-12",
                  categoryFilter === cat ? "bg-[#00be9c] text-white translate-x-1 translate-y-1" : "bg-[#1a1a1a] text-gray-500 hover:text-[#00be9c]"
                )}
              >
                 {cat}
              </button>
           ))}
        </div>

        <div className="overflow-x-auto scrollbar-hide">
           {loading ? (
              <div className="py-32 flex flex-col items-center justify-center gap-6">
                 <Loader2 size={40} className="text-[#923524] animate-spin" />
                 <p className="text-[10px] font-black italic uppercase tracking-[0.5em] text-gray-500 animate-pulse">SCANNING_FINANCIAL_DRAIN...</p>
              </div>
           ) : (
              <table className="w-full text-left border-collapse">
                 <thead>
                    <tr className="bg-black text-[10px] font-black text-[#923524] uppercase tracking-[0.3em]">
                       <th className="pl-10 py-6">DRAIN_SOURCE</th>
                       <th className="px-10 py-6">CATEGORY</th>
                       <th className="px-10 py-6">TIMESTAMP</th>
                       <th className="px-10 py-6 text-right">VALUE_DRAINED</th>
                       <th className="pr-10 py-6 text-right">OPERATIONS</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y-4 divide-black">
                    {filteredData.length === 0 ? (
                      <tr>
                         <td colSpan={5} className="py-32 text-center opacity-10">
                            <Database size={80} className="mx-auto mb-6 text-[#923524]" />
                            <p className="text-xl font-black italic uppercase tracking-[0.5em]">VOID_FINANCIAL_SECTOR</p>
                         </td>
                      </tr>
                    ) : (
                      filteredData.map((e) => (
                        <tr key={e.id} className="hover:bg-white/5 transition-all group relative">
                           <td className="pl-10 py-8">
                              <div className="flex items-center gap-4">
                                 <div className="w-1 h-12 bg-[#923524] group-hover:bg-[#00be9c] transition-colors" />
                                 <div>
                                    <p className="font-black italic text-xl text-white uppercase tracking-tighter group-hover:text-[#923524] transition-colors">{e.nama_pengeluaran}</p>
                                    <p className="text-[10px] text-gray-600 font-black italic uppercase tracking-widest mt-1 border-l-2 border-black pl-3">{e.keterangan || "SECURE_OPS"}</p>
                                 </div>
                              </div>
                           </td>
                           <td className="px-10 py-8">
                              <div className={cn(
                                "inline-flex items-center gap-3 px-4 py-1.5 border-2 border-black text-[9px] font-black uppercase tracking-widest italic shadow-[4px_4px_0px_#000] -skew-x-12",
                                getCategoryColor(e.category)
                              )}>
                                 {getCategoryIcon(e.category)}
                                 {e.category}
                              </div>
                           </td>
                           <td className="px-10 py-8 text-gray-400 font-black italic text-[11px] uppercase tracking-widest">
                                 {new Date(e.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                           </td>
                           <td className="px-10 py-8 text-right font-black italic text-2xl text-[#923524] tabular-nums tracking-tighter">
                              <span className="text-[11px] opacity-30 mr-2">RP</span>
                              {e.jumlah.toLocaleString('id-ID')}
                           </td>
                           <td className="pr-10 py-8 text-right">
                              <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                                 <button 
                                   onClick={() => {
                                      setEditingExpense(e);
                                      setFormData({
                                         nama_pengeluaran: e.nama_pengeluaran,
                                         jumlah: e.jumlah,
                                         period_id: e.period_id,
                                         tanggal: e.tanggal.split('T')[0],
                                         category: e.category,
                                         keterangan: e.keterangan || ""
                                      });
                                      setIsModalOpen(true);
                                   }} 
                                   className="w-12 h-12 bg-black text-[#dfb277] border-2 border-black hover:bg-[#dfb277] hover:text-black transition-all flex items-center justify-center p-2"
                                 >
                                    <Edit2 size={18} />
                                 </button>
                                 <button 
                                   onClick={() => handleDelete(e.id)} 
                                   className="w-12 h-12 bg-black text-[#923524] border-2 border-black hover:bg-[#923524] hover:text-black transition-all flex items-center justify-center p-2"
                                 >
                                    <Trash2 size={18} />
                                 </button>
                              </div>
                           </td>
                        </tr>
                      ))
                    )}
                 </tbody>
              </table>
           )}
        </div>
      </div>

      {/* Modal Terminal */}
      <AnimatePresence>
         {isModalOpen && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/80 backdrop-blur-md" />
               <motion.div 
                  initial={{ opacity: 0, scale: 0.9, y: 30 }} 
                  animate={{ opacity: 1, scale: 1, y: 0 }} 
                  exit={{ opacity: 0, scale: 0.9, y: 30 }} 
                  className="relative w-full max-w-2xl bg-[#2a2a2a] border-8 border-black shadow-[24px_24px_0px_#000] overflow-hidden"
               >
                  <div className="p-10 border-b-8 border-black bg-[#1a1a1a] flex items-center gap-6 relative">
                     <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
                     <div className="w-16 h-16 bg-black border-4 border-[#923524] flex items-center justify-center shrink-0 rotate-6 shadow-[6px_6px_0px_#000] relative z-10">
                        <Receipt size={32} className="text-[#923524]" />
                     </div>
                     <div className="relative z-10">
                        <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">{editingExpense ? "EDIT_OUTFLOW_V1" : "LOG_NEW_DRAIN"}</h3>
                        <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.4em]">Vault Disbursement Synchronization</p>
                     </div>
                  </div>

                  <form onSubmit={handleSubmit} className="p-10 space-y-8">
                     <div className="space-y-2">
                        <label className={labelClass}>DRAIN_IDENTIFIER</label>
                        <input 
                           required 
                           type="text" 
                           value={formData.nama_pengeluaran} 
                           onChange={e => setFormData({...formData, nama_pengeluaran: e.target.value})} 
                           className={cn(inputClass, "shadow-none py-6")}
                           placeholder="ITEM NAME / MISSION NAME / SERVICE"
                        />
                     </div>
                     
                     <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <label className={labelClass}>DRAIN_VALUE</label>
                           <div className="relative">
                              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-[10px] font-black italic text-[#923524]">RP</span>
                              <input 
                                 required 
                                 type="number" 
                                 value={formData.jumlah || ""} 
                                 onChange={e => setFormData({...formData, jumlah: e.target.value === "" ? 0 : parseInt(e.target.value)})} 
                                 className={cn(inputClass, "pl-16 shadow-none font-black italic text-xl h-16 text-[#923524]")} 
                              />
                           </div>
                        </div>

                        <div className="space-y-2">
                           <label className={labelClass}>OPS_CATEGORY</label>
                           <select 
                              value={formData.category} 
                              onChange={e => setFormData({...formData, category: e.target.value as any})} 
                              className={cn(inputClass, "shadow-none font-black italic h-16")}
                           >
                              {CATEGORIES.map(cat => <option key={cat} value={cat} className="bg-[#1a1a1a]">{cat.toUpperCase()}</option>)}
                           </select>
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <label className={labelClass}>CHRONO_SECTOR</label>
                           <select 
                              required 
                              value={formData.period_id} 
                              onChange={e => setFormData({...formData, period_id: e.target.value})} 
                              className={cn(inputClass, "shadow-none h-16")}
                           >
                              {periods.map(p => <option key={p.id} value={p.id} className="bg-[#1a1a1a]">FISCAL: {p.tahun}</option>)}
                           </select>
                        </div>

                        <div className="space-y-2">
                            <label className={labelClass}>DRAIN_TIMESTAMP</label>
                            <input 
                              required 
                              type="date" 
                              value={formData.tanggal} 
                              onChange={e => setFormData({...formData, tanggal: e.target.value})} 
                              className={cn(inputClass, "shadow-none h-16")} 
                            />
                        </div>
                     </div>

                     <div className="space-y-2">
                        <label className={labelClass}>MISSION_INTEL (OPTIONAL)</label>
                        <textarea 
                           value={formData.keterangan || ""} 
                           onChange={e => setFormData({...formData, keterangan: e.target.value})} 
                           className={cn(inputClass, "h-32 resize-none shadow-none py-6")}
                           placeholder="Input detailed logistics breakdown or mission context..."
                        />
                     </div>

                     <div className="flex gap-6 pt-10 border-t-8 border-black text-white font-black italic uppercase text-xs tracking-widest transition-all">
                        <button 
                           type="button" 
                           onClick={() => setIsModalOpen(false)} 
                           className="flex-1 py-6 bg-[#1a1a1a] border-4 border-black tracking-[0.3em] hover:bg-black transition-all"
                        >
                           ABORT_LOG
                        </button>
                        <button 
                           type="submit" 
                           className="flex-1 py-6 bg-[#923524] border-4 border-black tracking-[0.3em] shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                        >
                           COMMIT_DRAIN
                        </button>
                     </div>
                  </form>
               </motion.div>
            </div>
         )}
      </AnimatePresence>

      <TacticalConfirm 
        isOpen={confirmConfig.isOpen}
        title={confirmConfig.title}
        message={confirmConfig.message}
        onConfirm={confirmConfig.onConfirm}
        onCancel={() => setConfirmConfig(prev => ({ ...prev, isOpen: false }))}
      />
    </div>
  );
}
