"use client";

import { useState, useEffect } from "react";
import { 
  Plus, Wallet, Edit2, Trash2, CalendarDays, Loader2, Search, 
  CheckCircle2, AlertCircle, Clock, FileDown, Download,
  ArrowRight, Database, ChevronRight, User, Users, Filter
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { fetchIuran, addIuran, updateIuran, upsertIuranBulk, deleteIuran, fetchWarga } from "@/lib/api";
import { useFinanceStore } from "@/lib/finance-store";
import { toast } from "react-hot-toast";
import { TacticalConfirm } from "@/components/ui/TacticalConfirm";

interface Iuran {
  id: string;
  warga_id: string;
  period_id: string;
  jumlah_bayar: number;
  tanggal: string;
  status: "lunas" | "belum" | "cicil";
  keterangan: string | null;
  warga: {
    name: string;
    category: "perantau" | "kampung";
  };
}

interface Warga { id: string; name: string; category: "perantau" | "kampung"; status_aktif?: boolean; }

// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden transition-all flex flex-col";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export function IuranManagement() {
  const [data, setData] = useState<Iuran[]>([]);
  const [wargaList, setWargaList] = useState<Warga[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [editingIuran, setEditingIuran] = useState<Iuran | null>(null);
  
  const { activePeriodId, periods } = useFinanceStore();

  const [formData, setFormData] = useState({
    warga_id: "",
    period_id: "",
    jumlah_bayar: 0,
    status: "lunas" as any,
    tanggal: new Date().toISOString().split('T')[0],
    keterangan: ""
  });

  const [confirmConfig, setConfirmConfig] = useState<{
    isOpen: boolean;
    title: string;
    message: string;
    onConfirm: () => void;
    variant?: "danger" | "warning";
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
       const [wRes, iRes] = await Promise.all([fetchWarga(), fetchIuran(activePeriodId)]);
       setWargaList(wRes);
       setData(iRes);
       setFormData(prev => ({ ...prev, period_id: activePeriodId }));
    } catch (err) { toast.error("DATA_LOAD_FAILURE"); }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [activePeriodId]);

  const handleWargaSelect = (wId: string) => {
     const w = wargaList.find(x => x.id === wId);
     const p = periods.find(x => x.id === activePeriodId);
     if (w && p) {
        const nominal = w.category === 'perantau' ? p.iuran_perantau : p.iuran_kampung;
        setFormData({ ...formData, warga_id: wId, jumlah_bayar: nominal });
     }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingIuran) {
          await updateIuran(editingIuran.id, formData);
          toast.success("RECORD_UPDATED");
      } else {
          await addIuran(formData);
          toast.success("RECORD_INITIALIZED");
      }
      setIsModalOpen(false);
      setFormData(prev => ({ ...prev, warga_id: "", jumlah_bayar: 0, keterangan: "" }));
      setEditingIuran(null);
      loadData();
    } catch (err) {
      toast.error("COMMIT_FAILURE");
    }
  };

  const handleDelete = async (id: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "PURGE_IURAN_RECORD",
      message: "Are you certain you want to permanently delete this personnel contribution record?",
      onConfirm: async () => {
        try {
          await deleteIuran(id);
          toast.success("RECORD_PURGED");
          setConfirmConfig(prev => ({ ...prev, isOpen: false }));
          loadData();
        } catch (err) {
          toast.error("PURGE_FAILURE");
        }
      }
    });
  };

  const handleGenerateBulk = async () => {
    if (!activePeriodId) return;
    const p = periods.find(x => x.id === activePeriodId);
    if (!p) return;

    setConfirmConfig({
      isOpen: true,
      title: "INITIALIZE_MASS_BILLING",
      message: `Executing mass synchronization for Period ${p.tahun}. This will generate billing records for all active personnel. Proceed with tactical sync?`,
      variant: "warning",
      onConfirm: async () => {
        setConfirmConfig(prev => ({ ...prev, isOpen: false }));
        const existingWargaIds = new Set(data.map(i => i.warga_id));
        const activeWarga = wargaList.filter(w => w.status_aktif !== false);
        
        const toInsert = activeWarga.filter(w => !existingWargaIds.has(w.id)).map(w => ({
          warga_id: w.id,
          period_id: activePeriodId,
          jumlah_bayar: w.category === 'perantau' ? p.iuran_perantau : p.iuran_kampung,
          tanggal: new Date().toISOString().split('T')[0],
          status: 'belum',
          keterangan: 'AUTO_GENERATED_BY_SYSTEM'
        }));

        if (toInsert.length === 0) {
           toast.error("ALL_PERSONNEL_ALREADY_SYNCED");
           return;
        }

        setLoading(true);
        try {
          await upsertIuranBulk(toInsert);
          toast.success(`MASS_SYNC_COMPLETE: ${toInsert.length}_UNITS`);
          loadData();
        } catch (err) {
          toast.error("MASS_SYNC_FAILURE");
          setLoading(false);
        }
      }
    });
  };

  const filteredData = data.filter(i => (i.warga?.name || "").toLowerCase().includes(searchTerm.toLowerCase()));

  const exportToExcel = async () => {
    try {
      const ExcelJS = (await import("exceljs")).default;
      const { saveAs } = await import("file-saver");
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Iuran_Report");
      sheet.columns = [
        { header: "Tanggal", key: "tanggal", width: 15 },
        { header: "Nama Warga", key: "nama", width: 30 },
        { header: "Kategori", key: "kategori", width: 15 },
        { header: "Status", key: "status", width: 15 },
        { header: "Nominal", key: "nominal", width: 20 },
      ];
      filteredData.forEach(i => {
        sheet.addRow({
          tanggal: new Date(i.tanggal).toLocaleDateString("id-ID"),
          nama: i.warga?.name,
          kategori: i.warga?.category.toUpperCase(),
          status: i.status.toUpperCase(),
          nominal: i.jumlah_bayar
        });
      });
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `Iuran_Intel_${new Date().getFullYear()}.xlsx`);
    } catch (e) { toast.error("EXPORT_FAILURE"); }
  };

  const exportToPdf = async () => {
    try {
      const jsPDF = (await import("jspdf")).default;
      const autoTable = (await import("jspdf-autotable")).default;
      const doc = new jsPDF();
      doc.text("IURAN_INTELLIGENCE_REPORT", 14, 22);
      const tableData = filteredData.map((i, idx) => [
        idx + 1,
        new Date(i.tanggal).toLocaleDateString("id-ID"),
        i.warga?.name,
        i.warga?.category.toUpperCase(),
        i.status.toUpperCase(),
        "Rp " + i.jumlah_bayar.toLocaleString("id-ID")
      ]);
      autoTable(doc, {
        startY: 30,
        head: [["No", "Tanggal", "Nama Warga", "Kategori", "Status", "Nominal"]],
        body: tableData,
        theme: 'grid',
        headStyles: { fillColor: [26, 26, 26] }
      });
      doc.save(`Iuran_Intel_${new Date().getFullYear()}.pdf`);
    } catch (e) { toast.error("EXPORT_FAILURE"); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Search & Actions Bar */}
      <div className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] flex flex-col md:flex-row justify-between items-center gap-10 relative overflow-hidden">
         <div className="absolute inset-x-0 bottom-0 h-1 bg-[#00be9c]" />
         <div className="relative w-full md:w-[450px]">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700" />
            <input 
              type="text" 
              placeholder="SEARCH_SQUAD_SIGNAL..." 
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
              onClick={handleGenerateBulk}
              className="px-6 py-4 bg-[#2a2a2a] text-[#dfb277] border-4 border-black font-black italic uppercase text-[10px] tracking-widest hover:bg-[#dfb277] hover:text-black transition-all flex items-center justify-center gap-3 shadow-[4px_4px_0px_#000]"
            >
               <Database className="w-4 h-4" /> <span>MASS_GEN</span>
            </button>
            <button 
              onClick={() => {
                 setEditingIuran(null);
                 setFormData(prev => ({ ...prev, warga_id: "", jumlah_bayar: 0, keterangan: "", status: "lunas" }));
                 setIsModalOpen(true);
              }}
              className="px-10 py-4 bg-[#00be9c] text-white border-4 border-black font-black italic uppercase text-xs tracking-widest shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4"
            >
               <Plus className="w-5 h-5" /> <span>ADD_NEW</span>
            </button>
         </div>
      </div>

      <div className="bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden">
        <div className="overflow-x-auto scrollbar-hide">
           {loading ? (
              <div className="py-32 flex flex-col items-center justify-center gap-6">
                 <Loader2 size={40} className="text-[#00be9c] animate-spin" />
                 <p className="text-[10px] font-black italic uppercase tracking-[0.5em] text-gray-500 animate-pulse">DECRYPTION_IN_PROGRESS...</p>
              </div>
           ) : (
              <table className="w-full text-left border-collapse">
                 <thead>
                    <tr className="bg-black text-[10px] font-black text-[#2b7b82] uppercase tracking-[0.3em]">
                       <th className="pl-10 py-6">PERSONNEL_ID</th>
                       <th className="px-10 py-6">CATEGORY</th>
                       <th className="px-10 py-6">TIMESTAMP</th>
                       <th className="px-10 py-6">NOMINAL</th>
                       <th className="px-10 py-6">CLEARANCE_STATUS</th>
                       <th className="pr-10 py-6 text-right">OPERATIONS</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y-4 divide-black">
                    {filteredData.length === 0 ? (
                      <tr>
                         <td colSpan={6} className="py-32 text-center opacity-10">
                            <Database size={80} className="mx-auto mb-6" />
                            <p className="text-xl font-black italic uppercase tracking-[0.5em]">VOID_DATA_SECTOR</p>
                         </td>
                      </tr>
                    ) : (
                      filteredData.map((iuran) => (
                        <tr key={iuran.id} className="hover:bg-white/5 transition-all group relative">
                           <td className="pl-10 py-8">
                              <div className="flex items-center gap-4">
                                 <div className="w-2 h-10 bg-black group-hover:bg-[#00be9c] transition-colors" />
                                 <div>
                                    <p className="font-black italic text-xl text-white uppercase tracking-tighter group-hover:text-[#00be9c] transition-colors">{iuran.warga?.name}</p>
                                    <p className="text-[9px] text-gray-600 font-black italic uppercase tracking-widest mt-1">REF_{iuran.id.slice(0, 8)}</p>
                                 </div>
                              </div>
                           </td>
                           <td className="px-10 py-8">
                              <span className={cn(
                                "px-4 py-1 border-2 border-black text-[9px] font-black uppercase tracking-widest italic -skew-x-12 inline-block shadow-[4px_4px_0px_#1a1a1a]",
                                iuran.warga?.category === "perantau" ? "bg-indigo-900 text-indigo-200" : "bg-teal-900 text-teal-200"
                              )}>
                                 {iuran.warga?.category}
                              </span>
                           </td>
                           <td className="px-10 py-8">
                              <span className="text-gray-400 font-black italic text-[11px] uppercase tracking-widest">
                                 {new Date(iuran.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </span>
                           </td>
                           <td className="px-10 py-8 font-black italic text-xl text-white tabular-nums tracking-tighter">
                              <span className="text-[10px] opacity-20 mr-2">RP</span>
                              {iuran.jumlah_bayar.toLocaleString('id-ID')}
                           </td>
                           <td className="px-10 py-8">
                              <div className={cn(
                                "inline-flex items-center gap-3 px-6 py-2 border-4 border-black text-[10px] font-black uppercase tracking-widest italic shadow-[6px_6px_0px_#1a1a1a]",
                                iuran.status === 'lunas' && "bg-[#00be9c] text-white",
                                iuran.status === 'cicil' && "bg-[#dfb277] text-black",
                                iuran.status === 'belum' && "bg-[#923524] text-white"
                              )}>
                                 <div className={cn("w-2 h-2 rounded-full ring-2 ring-black/20", 
                                   iuran.status === 'lunas' ? "bg-white" : iuran.status === 'cicil' ? "bg-black" : "bg-white"
                                 )} />
                                 {iuran.status === 'lunas' ? 'VERIFIED' : iuran.status === 'cicil' ? 'PARTIAL' : 'PENDING'}
                              </div>
                           </td>
                           <td className="pr-10 py-8 text-right">
                              <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                                 <button 
                                   onClick={() => {
                                      setEditingIuran(iuran);
                                      setFormData({
                                         warga_id: iuran.warga_id,
                                         period_id: iuran.period_id,
                                         jumlah_bayar: iuran.jumlah_bayar,
                                         status: iuran.status,
                                         tanggal: iuran.tanggal.split('T')[0],
                                         keterangan: iuran.keterangan || ""
                                      });
                                      setIsModalOpen(true);
                                   }} 
                                   className="w-12 h-12 bg-black text-[#dfb277] border-2 border-black hover:bg-[#dfb277] hover:text-black transition-all flex items-center justify-center p-2"
                                 >
                                    <Edit2 size={18} />
                                 </button>
                                 <button 
                                   onClick={() => handleDelete(iuran.id)} 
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
                     <div className="w-16 h-16 bg-black border-4 border-[#00be9c] flex items-center justify-center shrink-0 rotate-6 shadow-[6px_6px_0px_#000] relative z-10">
                        <Wallet size={32} className="text-[#00be9c]" />
                     </div>
                     <div className="relative z-10">
                        <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">{editingIuran ? "EDIT_RECORD_V2" : "NEW_SIGNAL_IN"}</h3>
                        <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.4em]">Vault Transaction Synchronization</p>
                     </div>
                  </div>

                  <form onSubmit={handleSubmit} className="p-10 space-y-8">
                     <div className="space-y-2">
                        <label className={labelClass}>PERSONNEL_SELECTION</label>
                        <select 
                           required 
                           value={formData.warga_id} 
                           onChange={e => handleWargaSelect(e.target.value)} 
                           className={cn(inputClass, "shadow-none h-16")}
                        >
                           <option value="" className="bg-[#1a1a1a]">-- SELECT_UNIT_FROM_DATABASE --</option>
                           {wargaList.map(w => <option key={w.id} value={w.id} className="bg-[#1a1a1a]">{w.name} [{w.category.toUpperCase()}]</option>)}
                        </select>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <label className={labelClass}>CURRENCY_VALUE</label>
                           <div className="relative">
                              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-[10px] font-black italic text-[#00be9c]">RP</span>
                              <input 
                                 required 
                                 type="number" 
                                 value={formData.jumlah_bayar || ""} 
                                 onChange={e => setFormData({...formData, jumlah_bayar: e.target.value === "" ? 0 : parseInt(e.target.value)})} 
                                 className={cn(inputClass, "pl-16 shadow-none font-black italic text-xl h-16 text-[#00be9c]")} 
                              />
                           </div>
                        </div>

                        <div className="space-y-2">
                           <label className={labelClass}>SYNC_STATUS</label>
                           <select 
                              value={formData.status} 
                              onChange={e => setFormData({...formData, status: e.target.value as any})} 
                              className={cn(inputClass, "shadow-none font-black italic h-16", 
                                 formData.status === 'lunas' ? "text-[#00be9c]" : formData.status === 'cicil' ? "text-[#dfb277]" : "text-[#923524]"
                              )}
                           >
                              <option value="lunas" className="bg-[#1a1a1a]">VERIFIED (LUNAS)</option>
                              <option value="cicil" className="bg-[#1a1a1a]">PARTIAL (CICIL)</option>
                              <option value="belum" className="bg-[#1a1a1a]">PENDING (BELUM)</option>
                           </select>
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <label className={labelClass}>TEMPORAL_PERIOD</label>
                           <select 
                              required 
                              value={formData.period_id} 
                              onChange={e => setFormData({...formData, period_id: e.target.value})} 
                              className={cn(inputClass, "shadow-none h-16")}
                           >
                              {periods.map(p => <option key={p.id} value={p.id} className="bg-[#1a1a1a]">{p.tahun}</option>)}
                           </select>
                        </div>

                        <div className="space-y-2">
                            <label className={labelClass}>LOG_TIMESTAMP</label>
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
                        <label className={labelClass}>SUPPLEMENTAL_INTEL (OPTIONAL)</label>
                        <input 
                           type="text" 
                           value={formData.keterangan || ""} 
                           onChange={e => setFormData({...formData, keterangan: e.target.value})} 
                           className={cn(inputClass, "shadow-none py-6")}
                           placeholder="Enter mission notes..."
                        />
                     </div>

                     <div className="flex gap-6 pt-10 border-t-8 border-black">
                        <button 
                           type="button" 
                           onClick={() => setIsModalOpen(false)} 
                           className="flex-1 py-6 bg-[#1a1a1a] border-4 border-black text-white font-black italic uppercase text-xs tracking-[0.3em] hover:bg-black transition-all"
                        >
                           ABORT_SESSION
                        </button>
                        <button 
                           type="submit" 
                           className="flex-1 py-6 bg-[#00be9c] border-4 border-black text-white font-black italic uppercase text-xs tracking-[0.3em] shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                        >
                           COMMIT_SYNC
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
        variant={confirmConfig.variant}
      />
    </div>
  );
}
