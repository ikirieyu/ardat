"use client";

import { useState, useEffect } from "react";
import { 
  Plus, Banknote, Edit2, Trash2, CalendarDays, Loader2, 
  Search, Download, FileDown,
  Briefcase, Database, ArrowRight, Heart
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { fetchSponsors, addSponsor, updateSponsor, deleteSponsor } from "@/lib/api";
import { useFinanceStore } from "@/lib/finance-store";
import { toast } from "react-hot-toast";
import { TacticalConfirm } from "@/components/ui/TacticalConfirm";

interface Sponsor {
  id: string;
  nama_sponsor: string;
  logo_url: string | null;
  jumlah: number;
  period_id: string;
  tanggal: string;
  keterangan: string | null;
}

// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden transition-all flex flex-col";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export function SponsorManagement() {
  const [data, setData] = useState<Sponsor[]>([]);
  const { activePeriodId, periods } = useFinanceStore();
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSponsor, setEditingSponsor] = useState<Sponsor | null>(null);
  const [searchTerm, setSearchTerm] = useState("");

  const [formData, setFormData] = useState({
    nama_sponsor: "",
    jumlah: 0,
    period_id: "",
    tanggal: new Date().toISOString().split('T')[0],
    keterangan: "",
    logo_url: ""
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
      const sponsorsRes = await fetchSponsors(activePeriodId);
      setData(sponsorsRes || []);
      setFormData(prev => ({ ...prev, period_id: activePeriodId }));
    } catch (err) { toast.error("LOAD_DONOR_FAILURE"); }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, [activePeriodId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingSponsor) {
        await updateSponsor(editingSponsor.id, formData);
        toast.success("DONOR_DATA_UPDATED");
      } else {
        await addSponsor(formData);
        toast.success("CONTRIB_RECORD_INITIALIZED");
      }
      setIsModalOpen(false);
      setEditingSponsor(null);
      setFormData(prev => ({ ...prev, nama_sponsor: "", jumlah: 0, keterangan: "", logo_url: "" }));
      loadData();
    } catch (err) {
      toast.error("COMMIT_FAILURE");
    }
  };

  const handleDelete = async (id: string) => {
    setConfirmConfig({
      isOpen: true,
      title: "PURGE_DONOR_RECORD",
      message: "Warning: Proceeding with this command will permanently remove this contributor signal from the database. Confirm purge?",
      onConfirm: async () => {
        try {
          await deleteSponsor(id);
          toast.success("RECORD_PURGED");
          setConfirmConfig(prev => ({ ...prev, isOpen: false }));
          loadData();
        } catch (err) { toast.error("PURGE_FAILURE"); }
      }
    });
  };

  const filteredData = (data || []).filter(s => s.nama_sponsor.toLowerCase().includes(searchTerm.toLowerCase()));

  const exportToExcel = async () => {
    try {
      const ExcelJS = (await import("exceljs")).default;
      const { saveAs } = await import("file-saver");
      const workbook = new ExcelJS.Workbook();
      const sheet = workbook.addWorksheet("Donor_Report");
      sheet.columns = [
        { header: "Tanggal", key: "tanggal", width: 15 },
        { header: "Nama Sponsor", key: "nama", width: 35 },
        { header: "Keterangan", key: "ket", width: 30 },
        { header: "Nominal", key: "nominal", width: 25 },
      ];
      filteredData.forEach(s => {
        sheet.addRow({
          tanggal: new Date(s.tanggal).toLocaleDateString("id-ID"),
          nama: s.nama_sponsor,
          ket: s.keterangan || "-",
          nominal: s.jumlah
        });
      });
      const buffer = await workbook.xlsx.writeBuffer();
      saveAs(new Blob([buffer]), `Donor_Intel_${Date.now()}.xlsx`);
    } catch (e) { toast.error("EXPORT_FAILURE"); }
  };

  const exportToPdf = async () => {
    try {
      const jsPDF = (await import("jspdf")).default;
      const autoTable = (await import("jspdf-autotable")).default;
      const doc = new jsPDF();
      doc.text("DONOR_INTELLIGENCE_REPORT", 14, 22);
      autoTable(doc, {
        startY: 30,
        head: [["No", "Tanggal", "Nama Sponsor", "Keterangan", "Nominal"]],
        body: filteredData.map((s, idx) => [idx + 1, s.tanggal, s.nama_sponsor, s.keterangan || "-", "Rp " + s.jumlah.toLocaleString("id-ID")]),
        theme: 'grid',
        headStyles: { fillColor: [26, 26, 26] }
      });
      doc.save(`Donor_Intel_${Date.now()}.pdf`);
    } catch (e) { toast.error("EXPORT_FAILURE"); }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Search & Actions Bar */}
      <div className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] flex flex-col md:flex-row justify-between items-center gap-10 relative overflow-hidden">
         <div className="absolute inset-x-0 bottom-0 h-1 bg-[#2b7b82]" />
         <div className="relative w-full md:w-[450px]">
            <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700" />
            <input 
              type="text" 
              placeholder="QUERY_DONOR_SIG..." 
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
                 setEditingSponsor(null);
                 setFormData(prev => ({ ...prev, nama_sponsor: "", jumlah: 0, keterangan: "", logo_url: "" }));
                 setIsModalOpen(true);
              }}
              className="px-10 py-4 bg-[#00be9c] text-white border-4 border-black font-black italic uppercase text-xs tracking-widest shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4"
            >
               <Plus className="w-5 h-5" /> <span>REGISTER_DONOR</span>
            </button>
         </div>
      </div>

      <div className="bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden">
        <div className="overflow-x-auto scrollbar-hide">
           {loading ? (
              <div className="py-32 flex flex-col items-center justify-center gap-6">
                 <Loader2 size={40} className="text-[#00be9c] animate-spin" />
                 <p className="text-[10px] font-black italic uppercase tracking-[0.5em] text-gray-500 animate-pulse">EXTRACTING_DONOR_DATA...</p>
              </div>
           ) : (
              <table className="w-full text-left border-collapse">
                 <thead>
                    <tr className="bg-black text-[10px] font-black text-[#2b7b82] uppercase tracking-[0.3em]">
                       <th className="pl-10 py-6">DONOR_ENTITY</th>
                       <th className="px-10 py-6">TIMESTAMP</th>
                       <th className="px-10 py-6 text-right">VAL_RECEIVED</th>
                       <th className="px-10 py-6">SUPPLEMENTAL_INTEL</th>
                       <th className="pr-10 py-6 text-right">OPERATIONS</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y-4 divide-black">
                    {filteredData.length === 0 ? (
                      <tr>
                         <td colSpan={5} className="py-32 text-center opacity-10">
                            <Database size={80} className="mx-auto mb-6" />
                            <p className="text-xl font-black italic uppercase tracking-[0.5em]">VOID_SECTOR_DATA</p>
                         </td>
                      </tr>
                    ) : (
                      filteredData.map((s) => (
                        <tr key={s.id} className="hover:bg-white/5 transition-all group relative">
                           <td className="pl-10 py-8">
                              <div className="flex items-center gap-4">
                                 <div className="w-12 h-12 border-4 border-black bg-black flex items-center justify-center text-[#ffb0ab] font-black italic uppercase text-[12px] group-hover:rotate-6 transition-transform">
                                    {s.nama_sponsor.slice(0, 2)}
                                 </div>
                                 <p className="font-black italic text-xl text-white uppercase tracking-tighter group-hover:text-[#00be9c] transition-colors">{s.nama_sponsor}</p>
                              </div>
                           </td>
                           <td className="px-10 py-8">
                              <span className="text-gray-400 font-black italic text-[11px] uppercase tracking-widest whitespace-nowrap">
                                 {new Date(s.tanggal).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })}
                              </span>
                           </td>
                           <td className="px-10 py-8 text-right">
                              <p className="font-black italic text-xl text-[#00be9c] tabular-nums tracking-tighter">
                                 <span className="text-[10px] opacity-30 mr-2">RP</span>
                                 {s.jumlah.toLocaleString('id-ID')}
                              </p>
                           </td>
                           <td className="px-10 py-8">
                              <p className="text-[10px] text-gray-600 font-black italic uppercase tracking-widest truncate max-w-[200px] border-l-2 border-black pl-3 py-1">
                                 {s.keterangan || "---"}
                              </p>
                           </td>
                           <td className="pr-10 py-8 text-right">
                              <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                                 <button 
                                   onClick={() => {
                                      setEditingSponsor(s);
                                      setFormData({
                                         nama_sponsor: s.nama_sponsor,
                                         jumlah: s.jumlah,
                                         period_id: s.period_id,
                                         tanggal: s.tanggal.split('T')[0],
                                         keterangan: s.keterangan || "",
                                         logo_url: s.logo_url || ""
                                      });
                                      setIsModalOpen(true);
                                   }} 
                                   className="w-12 h-12 bg-black text-[#dfb277] border-2 border-black hover:bg-[#dfb277] hover:text-black transition-all flex items-center justify-center p-2"
                                 >
                                    <Edit2 size={18} />
                                 </button>
                                 <button 
                                   onClick={() => handleDelete(s.id)} 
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
                     <div className="w-16 h-16 bg-black border-4 border-[#ffb0ab] flex items-center justify-center shrink-0 rotate-6 shadow-[6px_6px_0px_#000] relative z-10">
                        <Heart size={32} className="text-[#ffb0ab]" />
                     </div>
                     <div className="relative z-10">
                        <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">{editingSponsor ? "EDIT_CONTRIB_V1" : "NEW_DONOR_CONTRIB"}</h3>
                        <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.4em]">External Support Identification</p>
                     </div>
                  </div>

                  <form onSubmit={handleSubmit} className="p-10 space-y-8">
                     <div className="space-y-2">
                        <label className={labelClass}>ENT_LEGAL_NAME</label>
                        <input 
                           required 
                           type="text" 
                           value={formData.nama_sponsor} 
                           onChange={e => setFormData({...formData, nama_sponsor: e.target.value})} 
                           className={cn(inputClass, "shadow-none py-6")}
                           placeholder="PT / ENTITY NAME / INDIVIDUAL"
                        />
                     </div>
                     
                     <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-2">
                           <label className={labelClass}>VAL_CONTRIBUTED</label>
                           <div className="relative">
                              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-[10px] font-black italic text-[#00be9c]">RP</span>
                              <input 
                                 required 
                                 type="number" 
                                 value={formData.jumlah || ""} 
                                 onChange={e => setFormData({...formData, jumlah: e.target.value === "" ? 0 : parseInt(e.target.value)})} 
                                 className={cn(inputClass, "pl-16 shadow-none font-black italic text-xl h-16 text-[#00be9c]")} 
                              />
                           </div>
                        </div>

                        <div className="space-y-2">
                            <label className={labelClass}>RECEPT_TIMESTAMP</label>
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
                        <label className={labelClass}>INTEL_LOG (OPTIONAL)</label>
                        <textarea 
                           value={formData.keterangan || ""} 
                           onChange={e => setFormData({...formData, keterangan: e.target.value})} 
                           className={cn(inputClass, "h-32 resize-none shadow-none py-6")}
                           placeholder="Enter sponsorship details or partnership terms..."
                        />
                     </div>

                     <div className="flex gap-6 pt-10 border-t-8 border-black text-white font-black italic uppercase text-xs tracking-widest transition-all active:translate-y-0.5">
                        <button 
                           type="button" 
                           onClick={() => setIsModalOpen(false)} 
                           className="flex-1 py-6 bg-[#1a1a1a] border-4 border-black tracking-[0.3em] hover:bg-black transition-all"
                        >
                           ABORT_REGISTER
                        </button>
                        <button 
                           type="submit" 
                           className="flex-1 py-6 bg-[#00be9c] border-4 border-black tracking-[0.3em] shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                        >
                           CONFIRM_ENTRY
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
