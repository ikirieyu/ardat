"use client";

import { useState, useEffect } from "react";
import { 
  Plus, Settings, Edit2, Trash2, Calendar, Loader2, 
  CheckCircle2, ArrowRight, Target, ShieldCheck, 
  Database, Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { fetchPeriods, addPeriod, updatePeriod, deletePeriod } from "@/lib/api";
import { toast } from "react-hot-toast";

interface Period {
  id: string;
  tahun: number;
  iuran_perantau: number;
  iuran_kampung: number;
  is_active: boolean;
  created_at: string;
}

// ── Shared UI Components ─────────────────────────────────────
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export function PeriodeManagement() {
  const [data, setData] = useState<Period[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPeriod, setEditingPeriod] = useState<Period | null>(null);

  const [formData, setFormData] = useState({
    tahun: new Date().getFullYear(),
    iuran_perantau: 0,
    iuran_kampung: 0,
    is_active: false
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchPeriods();
      setData(res || []);
    } catch (err) { console.error(err); }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingPeriod) {
        await updatePeriod(editingPeriod.id, formData);
        toast.success("Periode berhasil diperbarui");
      } else {
        await addPeriod(formData);
        toast.success("Periode baru berhasil dibuat");
      }
      setIsModalOpen(false);
      setEditingPeriod(null);
      setFormData({ tahun: new Date().getFullYear(), iuran_perantau: 0, iuran_kampung: 0, is_active: false });
      loadData();
    } catch (err) {
      toast.error("Gagal menyimpan periode. Tahun mungkin sudah ada.");
    }
  };

  const handleDelete = async (id: string) => {
    if (confirm("PURGE PERIOD? ALL ASSOCIATED VAULT DATA WILL BE ERADICATED!")) {
      try {
        await deletePeriod(id);
        toast.success("DATA_PURGED_SUCCESS");
        loadData();
      } catch (err) { toast.error("PURGE_FAILED"); }
    }
  };

  return (
    <div className="space-y-10">
      {/* Search & Actions Bar */}
      <div className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] flex flex-col md:flex-row justify-between items-center gap-8 relative overflow-hidden">
         <div className="absolute top-0 right-0 w-32 h-32 halftone opacity-5 pointer-events-none" />
         <div className="flex items-center gap-6 relative z-10">
            <div className="w-12 h-12 bg-black border-4 border-[#2b7b82] flex items-center justify-center -rotate-3">
               <Calendar className="w-6 h-6 text-[#2b7b82]" />
            </div>
            <div>
               <h3 className="text-xl font-black text-white uppercase italic tracking-tighter">PERIODE_ANGGARAN</h3>
               <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] italic leading-none">Pengaturan_Tahun_&_Tarif_Iuran</p>
            </div>
         </div>
         <button 
           onClick={() => {
              setEditingPeriod(null);
              setFormData({ tahun: new Date().getFullYear(), iuran_perantau: 0, iuran_kampung: 0, is_active: false });
              setIsModalOpen(true);
           }}
           className="px-10 py-4 bg-[#00be9c] text-white border-4 border-black font-black italic uppercase text-[11px] tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 group"
         >
            <Plus className="w-5 h-5 group-hover:rotate-90 transition-transform" /> <span>NEW_FISCAL_YEAR</span>
         </button>
      </div>

      {/* Grid View */}
      {loading ? (
         <div className="py-32 flex flex-col items-center justify-center gap-6">
            <Loader2 className="w-12 h-12 text-[#2b7b82] animate-spin" />
            <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.5em] italic animate-pulse">Syncing_Chronos_Data...</p>
         </div>
      ) : (
         <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
            {data.length === 0 ? (
               <div className="md:col-span-full py-32 bg-[#2a2a2a] border-8 border-black border-dashed text-center opacity-20 flex flex-col items-center gap-6 grayscale">
                  <Activity className="w-20 h-20" />
                  <p className="text-sm font-black uppercase tracking-[0.5em] italic">ZERO_PERIOD_DETECTED</p>
               </div>
            ) : (
               data.map((p) => (
                  <div key={p.id} className={cn(
                     "p-8 bg-[#2a2a2a] border-8 border-black shadow-[12px_12px_0px_#000] transition-all group relative overflow-hidden",
                     p.is_active ? "ring-8 ring-[#00be9c]/20" : "hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
                  )}>
                     <div className="absolute top-0 right-0 w-24 h-24 halftone opacity-5 pointer-events-none" />
                     
                     <div className="flex items-start justify-between mb-10 relative z-10">
                        <div>
                           <div className="flex items-center gap-4 mb-2">
                              <h3 className="text-5xl font-black text-white italic tracking-tighter tabular-nums">{p.tahun}</h3>
                              {p.is_active && (
                                 <span className="px-4 py-1.5 bg-[#00be9c] text-[9px] font-black text-white border-2 border-black -skew-x-12 uppercase tracking-widest leading-none">ACTIVE_SYNC</span>
                              )}
                           </div>
                           <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] italic">MISSION_YEAR</p>
                        </div>
                        
                        <div className="flex bg-black p-1 border-2 border-black -rotate-3 transition-opacity">
                           <button onClick={() => {
                              setEditingPeriod(p);
                              setFormData({
                                 tahun: p.tahun,
                                 iuran_perantau: p.iuran_perantau,
                                 iuran_kampung: p.iuran_kampung,
                                 is_active: p.is_active
                              });
                              setIsModalOpen(true);
                           }} className="p-3 text-gray-500 hover:text-[#00be9c] transition-all"><Edit2 className="w-5 h-5" /></button>
                           <button onClick={() => handleDelete(p.id)} className="p-3 text-gray-500 hover:text-[#923524] transition-all"><Trash2 className="w-5 h-5" /></button>
                        </div>
                     </div>

                     <div className="grid grid-cols-2 gap-6 relative z-10">
                        <div className="p-6 bg-black/40 border-4 border-black group/box hover:bg-black transition-all">
                           <p className="text-[8px] font-black text-gray-600 uppercase tracking-widest mb-2 italic">PERANTAU_RATE</p>
                           <p className="text-xl font-black text-white tabular-nums tracking-tighter group-hover:text-[#2b7b82] transition-colors">
                             <span className="text-[10px] opacity-30 mr-2">RP</span>
                             {p.iuran_perantau.toLocaleString('id-ID')}
                           </p>
                        </div>
                        <div className="p-6 bg-black/40 border-4 border-black group/box hover:bg-black transition-all">
                           <p className="text-[8px] font-black text-gray-600 uppercase tracking-widest mb-2 italic">KAMPUNG_RATE</p>
                           <p className="text-xl font-black text-white tabular-nums tracking-tighter group-hover:text-[#00be9c] transition-colors">
                             <span className="text-[10px] opacity-30 mr-2">RP</span>
                             {p.iuran_kampung.toLocaleString('id-ID')}
                           </p>
                        </div>
                     </div>

                     <div className="mt-8 pt-6 border-t-4 border-black flex items-center justify-between relative z-10">
                        <span className="text-[9px] font-black text-gray-600 italic uppercase tracking-[0.2em] leading-none">COMMIT_DATE: {new Date(p.created_at).toLocaleDateString('id-ID')}</span>
                        {p.is_active && <ShieldCheck className="w-5 h-5 text-[#00be9c]" />}
                     </div>
                  </div>
               ))
            )}
         </div>
      )}

      {/* Modal */}
      <AnimatePresence>
         {isModalOpen && (
            <div className="fixed inset-0 z-[155] flex items-center justify-center p-4">
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsModalOpen(false)} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
               <motion.div 
                  initial={{ opacity: 0, scale: 0.95 }} 
                  animate={{ opacity: 1, scale: 1 }} 
                  exit={{ opacity: 0, scale: 0.95 }} 
                  className="relative w-full max-w-lg bg-[#2a2a2a] border-8 border-black shadow-[24px_24px_0px_#000] p-12 overflow-hidden"
               >
                  <div className="absolute top-0 right-0 w-48 h-48 halftone opacity-5 pointer-events-none" />
                  
                  <div className="flex items-center gap-6 mb-12 relative z-10">
                     <div className="w-16 h-16 bg-black border-4 border-[#2b7b82] flex items-center justify-center shrink-0 rotate-3 transition-transform hover:rotate-0">
                        <Settings className="w-8 h-8 text-[#2b7b82]" />
                     </div>
                     <div>
                        <h3 className="text-3xl font-black text-white uppercase italic tracking-tighter leading-none">CHRONO_CONFIG</h3>
                        <p className="text-[10px] text-gray-500 font-black uppercase tracking-[0.3em] italic">Yearly_Vault_Synchronization</p>
                     </div>
                  </div>

                  <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
                     <div className="space-y-3">
                        <label className={labelClass}>FISCAL_YEAR</label>
                        <input 
                           required 
                           type="number"
                           value={formData.tahun} 
                           onChange={e => setFormData({...formData, tahun: parseInt(e.target.value) || new Date().getFullYear()})} 
                           className={cn(inputClass, "text-4xl font-black italic tracking-tighter py-6 text-[#2b7b82]")}
                           placeholder="20XX"
                        />
                     </div>
                     
                     <div className="grid grid-cols-2 gap-8">
                        <div className="space-y-3">
                           <label className={labelClass}>PERANTAU_RATE</label>
                           <div className="relative">
                              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-700 italic">RP</span>
                              <input 
                                 required 
                                 type="number" 
                                 value={formData.iuran_perantau} 
                                 onChange={e => setFormData({...formData, iuran_perantau: parseInt(e.target.value) || 0})} 
                                 className={cn(inputClass, "pl-14")} 
                              />
                           </div>
                        </div>
                        <div className="space-y-3">
                           <label className={labelClass}>KAMPUNG_RATE</label>
                           <div className="relative">
                              <span className="absolute left-6 top-1/2 -translate-y-1/2 text-[10px] font-black text-gray-700 italic">RP</span>
                              <input 
                                 required 
                                 type="number" 
                                 value={formData.iuran_kampung} 
                                 onChange={e => setFormData({...formData, iuran_kampung: parseInt(e.target.value) || 0})} 
                                 className={cn(inputClass, "pl-14")} 
                              />
                           </div>
                        </div>
                     </div>

                     <div className="p-6 bg-black border-4 border-black hover:bg-black/80 transition-all">
                        <label className="flex items-center gap-6 cursor-pointer">
                           <div className="relative">
                              <input 
                                 type="checkbox" 
                                 checked={formData.is_active} 
                                 onChange={e => setFormData({...formData, is_active: e.target.checked})} 
                                 className="sr-only" 
                              />
                              <div className={cn(
                                 "w-12 h-6 border-2 border-black transition-all duration-300",
                                 formData.is_active ? "bg-[#00be9c]" : "bg-gray-800"
                              )} />
                              <div className={cn(
                                 "absolute top-1 left-1 w-4 h-4 bg-white transition-all duration-300 shadow-[2px_2px_0px_#000]",
                                 formData.is_active ? "translate-x-6" : "translate-x-0"
                              )} />
                           </div>
                           <div className="flex flex-col">
                              <span className="text-[10px] font-black uppercase tracking-widest text-white italic">SET_ACTIVE_YEAR</span>
                              <span className="text-[8px] text-gray-600 font-bold uppercase tracking-tight">MISSION_SOURCE_DEFAULT</span>
                           </div>
                        </label>
                     </div>

                     <div className="flex gap-6 pt-6 border-t-4 border-black">
                        <button 
                           type="button" 
                           onClick={() => setIsModalOpen(false)} 
                           className="flex-1 py-5 bg-[#1a1a1a] border-4 border-black text-[11px] font-black text-gray-500 hover:text-white transition-all uppercase italic tracking-widest"
                        >
                           ABORT
                        </button>
                        <button 
                           type="submit" 
                           className="flex-1 py-5 bg-[#00be9c] text-white border-4 border-black text-[11px] font-black uppercase italic tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                        >
                           COMMIT_CHANGES
                        </button>
                     </div>
                  </form>
               </motion.div>
            </div>
         )}
      </AnimatePresence>
    </div>
  );
}
