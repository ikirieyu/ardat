"use client";

import { useState, useEffect } from "react";
import { 
  Plus, Users, Edit2, Trash2, UserPlus, MapPin, Search, Loader2,
  ArrowRight, Database, Phone, Home, MapPinned, Info, X
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { fetchWarga, addWarga, updateWarga, deleteWarga } from "@/lib/api";
import { toast } from "react-hot-toast";

interface Warga {
  id: string;
  name: string;
  dusun: string;
  rt?: string;
  phone?: string;
  category: "perantau" | "kampung";
  status_aktif: boolean;
  is_board: boolean;
  position?: string;
  created_at: string;
}

// ── Shared UI Constants ──────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden transition-all flex flex-col";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export function WargaManagement() {
  const [searchTerm, setSearchTerm] = useState("");
  const [data, setData] = useState<Warga[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingWarga, setEditingWarga] = useState<Warga | null>(null);

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    dusun: "Daracana",
    rt: "",
    category: "kampung" as "perantau" | "kampung",
    status_aktif: true
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const res = await fetchWarga();
      setData(res || []);
    } catch (err) { toast.error("LOAD_PERSONNEL_FAILURE"); }
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingWarga) {
        await updateWarga(editingWarga.id, formData);
        toast.success("PERSONNEL_BIO_UPDATED");
      } else {
        await addWarga(formData);
        toast.success("NEW_UNIT_DEPLOYED");
      }
      setIsModalOpen(false);
      setEditingWarga(null);
      setFormData({ name: "", phone: "", dusun: "Daracana", rt: "", category: "kampung" as any, status_aktif: true });
      loadData();
    } catch (err) {
      toast.error("COMMIT_FAILURE");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("PURGE_PERSONNEL_RECORD? Data will be unrecoverable.")) return;
    try {
      await deleteWarga(id);
      toast.success("UNIT_DECOMMISSIONED");
      loadData();
    } catch (err) { toast.error("PURGE_FAILURE"); }
  };

  const filteredData = (data || []).filter(w => w.name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      {/* Header Section */}
      <div className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] flex flex-col md:flex-row justify-between items-center gap-10 relative overflow-hidden">
         <div className="absolute inset-x-0 bottom-0 h-1 bg-[#00be9c]" />
         <div className="flex items-center gap-6 relative z-10">
            <div className="w-16 h-16 bg-black border-4 border-[#00be9c] flex items-center justify-center -rotate-3 hover:rotate-0 transition-transform shadow-[6px_6px_0px_#000]">
               <Users size={32} className="text-[#00be9c]" />
            </div>
            <div>
               <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">PERSONNEL_DB</h3>
               <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.4em]">Unit Identity Management</p>
            </div>
         </div>

         <button 
           onClick={() => {
              setEditingWarga(null);
              setFormData({ name: "", phone: "", dusun: "Daracana", rt: "", category: "kampung", status_aktif: true });
              setIsModalOpen(true);
           }}
           className="w-full md:w-auto px-10 py-5 bg-[#00be9c] text-white border-4 border-black font-black italic uppercase text-sm tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4"
         >
            <Plus className="w-6 h-6" /> REGISTER_NEW_UNIT
         </button>
      </div>

      <div className="bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden">
        {/* Actions Bar */}
        <div className="p-8 border-b-8 border-black flex flex-col sm:flex-row justify-between items-center gap-8 bg-black/20">
           <div className="relative w-full sm:w-[450px]">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-700" />
              <input 
                type="text" 
                placeholder="PROBE_PERSONNEL_SIGNAL..." 
                value={searchTerm} 
                onChange={e => setSearchTerm(e.target.value)} 
                className={cn(inputClass, "pl-16 shadow-none py-4 text-sm")}
              />
           </div>
           <div className="px-6 py-2 bg-black border-4 border-[#00be9c] -skew-x-12">
              <p className="text-[10px] font-black italic uppercase tracking-[0.2em] text-[#00be9c]">STRENGTH: <span className="text-white text-lg ml-2">{data.length}</span>_UNITS</p>
           </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto scrollbar-hide">
           {loading ? (
              <div className="py-32 flex flex-col items-center justify-center gap-6">
                 <Loader2 size={40} className="text-[#00be9c] animate-spin" />
                 <p className="text-[10px] font-black italic uppercase tracking-[0.5em] text-gray-500 animate-pulse">SYNCHRONIZING_CORE_RECORDS...</p>
              </div>
           ) : (
              <table className="w-full text-left border-collapse">
                 <thead>
                    <tr className="bg-black text-[10px] font-black text-[#2b7b82] uppercase tracking-[0.3em]">
                       <th className="pl-10 py-6">UNIT_IDENTIFIER</th>
                       <th className="px-10 py-6">GEOGRAPHIC_SECTOR</th>
                       <th className="px-10 py-6">SIGNAL_CONTACT</th>
                       <th className="px-10 py-6 text-center">CLASSIFICATION</th>
                       <th className="pr-10 py-6 text-right">OPERATIONS</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y-4 divide-black">
                    {filteredData.length === 0 ? (
                      <tr>
                         <td colSpan={5} className="py-32 text-center opacity-10">
                            <Users size={80} className="mx-auto mb-6" />
                            <p className="text-xl font-black italic uppercase tracking-[0.5em]">VOID_PERSONNEL_SECTOR</p>
                         </td>
                      </tr>
                    ) : (
                      filteredData.map((w) => (
                        <tr key={w.id} className="hover:bg-white/5 transition-all group relative">
                           <td className="pl-10 py-8">
                              <div className="flex items-center gap-6">
                                 <div className="w-14 h-14 border-4 border-black bg-black flex items-center justify-center text-white font-black italic uppercase text-xl group-hover:-rotate-6 transition-transform">
                                    {w.name.slice(0, 2)}
                                 </div>
                                 <div>
                                    <p className="font-black italic text-2xl text-white uppercase tracking-tighter group-hover:text-[#00be9c] transition-colors">{w.name}</p>
                                    <div className="flex items-center gap-3 mt-1">
                                       <div className={cn("w-3 h-3 border-2 border-black", w.status_aktif ? "bg-[#00be9c]" : "bg-gray-700")} />
                                       <p className="text-[9px] font-black italic text-gray-500 uppercase tracking-widest">
                                          {w.status_aktif ? "OPERATIONAL_READY" : "DECOMMISSIONED"}
                                       </p>
                                    </div>
                                 </div>
                              </div>
                           </td>
                           <td className="px-10 py-8">
                              <div className="flex items-center gap-3">
                                 <MapPinned size={18} className="text-gray-700" />
                                 <span className="text-[11px] font-black italic text-gray-400 uppercase tracking-widest bg-black px-3 py-1 border-2 border-black">
                                    {w.dusun} {w.rt ? `/ RT_${w.rt}` : ""}
                                 </span>
                              </div>
                           </td>
                           <td className="px-10 py-8 font-black italic text-gray-400 text-[11px] uppercase tracking-widest tabular-nums">
                              {w.phone || "OFF_SIGNAL"}
                           </td>
                           <td className="px-10 py-8 text-center">
                              <span className={cn(
                                "px-5 py-1.5 border-4 border-black text-[9px] font-black uppercase tracking-[0.2em] italic -skew-x-12 inline-block shadow-[6px_6px_0px_#1a1a1a]",
                                w.category === "perantau" ? "bg-indigo-900 text-white" : "bg-teal-900 text-white"
                              )}>
                                 {w.category}
                              </span>
                           </td>
                           <td className="pr-10 py-8 text-right">
                              <div className="flex items-center justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all translate-x-4 group-hover:translate-x-0">
                                 <button 
                                   onClick={() => {
                                      setEditingWarga(w);
                                      setFormData({
                                         name: w.name,
                                         phone: w.phone || "",
                                         dusun: w.dusun,
                                         rt: w.rt || "",
                                         category: w.category,
                                         status_aktif: w.status_aktif
                                      });
                                      setIsModalOpen(true);
                                   }} 
                                   className="w-12 h-12 bg-black text-[#dfb277] border-2 border-black hover:bg-[#dfb277] hover:text-black transition-all flex items-center justify-center p-2"
                                 >
                                    <Edit2 size={18} />
                                 </button>
                                 <button 
                                   onClick={() => handleDelete(w.id)} 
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

      {/* Registration Modal Terminal */}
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
                  <div className="p-10 border-b-8 border-black bg-[#1a1a1a] flex items-center justify-between relative">
                     <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
                     <div className="flex items-center gap-6 relative z-10">
                        <div className="w-16 h-16 bg-black border-4 border-[#00be9c] flex items-center justify-center shrink-0 rotate-6 shadow-[8px_8px_0px_#000]">
                           <UserPlus size={32} className="text-[#00be9c]" />
                        </div>
                        <div>
                           <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">BIO_DATA_INPUT</h3>
                           <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.4em]">Unit Identity Initialization</p>
                        </div>
                     </div>
                     <button onClick={() => setIsModalOpen(false)} className="w-12 h-12 bg-black flex items-center justify-center text-gray-700 hover:text-[#923524] transition-colors border-2 border-black z-10">
                        <X size={24} />
                     </button>
                  </div>

                  <form onSubmit={handleSubmit} className="p-10 space-y-8">
                     <div className="space-y-8">
                        <div className="space-y-2">
                           <label className={labelClass}>LEGAL_NAME_IDENTIFIER</label>
                           <input 
                              required 
                              type="text" 
                              value={formData.name} 
                              onChange={e => setFormData({...formData, name: e.target.value})} 
                              className={cn(inputClass, "shadow-none py-6 uppercase font-black italic text-xl")}
                              placeholder="FULL NAME OF PERSONNEL"
                           />
                        </div>
                        
                        <div className="grid grid-cols-2 gap-8">
                           <div className="space-y-2">
                              <label className={labelClass}>GEOGRAPHIC_SECTOR (DUSUN)</label>
                              <input 
                                 required 
                                 type="text" 
                                 value={formData.dusun} 
                                 onChange={e => setFormData({...formData, dusun: e.target.value})} 
                                 className={cn(inputClass, "shadow-none h-16")}
                                 placeholder="DUSUN NAME"
                              />
                           </div>
                           <div className="space-y-2">
                              <label className={labelClass}>LOCAL_REGION (RT)</label>
                              <input 
                                 type="text" 
                                 value={formData.rt} 
                                 onChange={e => setFormData({...formData, rt: e.target.value})} 
                                 className={cn(inputClass, "shadow-none h-16")}
                                 placeholder="UNIT RT"
                              />
                           </div>
                        </div>

                        <div className="space-y-2">
                           <label className={labelClass}>SIGNAL_COMM_CHANNEL (PHONE/WA)</label>
                           <input 
                              type="text" 
                              value={formData.phone} 
                              onChange={e => setFormData({...formData, phone: e.target.value})} 
                              className={cn(inputClass, "shadow-none h-16")}
                              placeholder="+62 / 08..."
                           />
                        </div>

                        <div className="space-y-2">
                           <label className={labelClass}>UNIT_CLASSIFICATION</label>
                           <div className="flex gap-4 p-2 bg-black border-4 border-black font-black italic">
                              {(["kampung", "perantau"] as const).map((cat) => (
                                 <button 
                                   key={cat}
                                   type="button"
                                   onClick={() => setFormData({...formData, category: cat})}
                                   className={cn(
                                      "flex-1 py-4 text-[10px] uppercase tracking-[0.3em] transition-all -skew-x-12",
                                      formData.category === cat ? "bg-[#00be9c] text-white shadow-[4px_4px_0px_#000]" : "text-gray-600 hover:text-white"
                                   )}
                                 >
                                    {cat}
                                 </button>
                              ))}
                           </div>
                        </div>

                        <div className="pt-4">
                           <label className="flex items-center gap-6 cursor-pointer group w-fit">
                              <div className="relative">
                                 <input 
                                    type="checkbox" 
                                    checked={formData.status_aktif} 
                                    onChange={e => setFormData({...formData, status_aktif: e.target.checked})} 
                                    className="sr-only" 
                                 />
                                 <div className={cn(
                                    "w-12 h-6 border-4 border-black transition-all duration-300",
                                    formData.status_aktif ? "bg-[#00be9c]" : "bg-gray-800"
                                 )} />
                                 <div className={cn(
                                    "absolute top-0 w-6 h-6 bg-white border-4 border-black transition-all duration-300",
                                    formData.status_aktif ? "left-6" : "left-0"
                                 )} />
                              </div>
                              <span className="text-[10px] font-black italic uppercase tracking-[0.3em] text-gray-500 group-hover:text-[#00be9c] transition-colors">OPERATIONAL_READY_PROTOCOL</span>
                           </label>
                        </div>
                     </div>

                     <div className="flex gap-6 pt-10 border-t-8 border-black">
                        <button 
                           type="button" 
                           onClick={() => setIsModalOpen(false)} 
                           className="flex-1 py-6 bg-[#1a1a1a] border-4 border-black text-white font-black italic uppercase text-xs tracking-[0.3em] hover:bg-black transition-all"
                        >
                           ABORT_DEPLOY
                        </button>
                        <button 
                           type="submit" 
                           className="flex-[2] py-6 bg-[#00be9c] border-4 border-black text-white font-black italic uppercase text-xs tracking-[0.3em] shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4"
                        >
                           INITIALIZE_DEPLOYMENT <ArrowRight size={18} />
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
