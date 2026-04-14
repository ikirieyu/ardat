"use client";

import React, { useState, useEffect } from "react";
import { 
  Users, Check, X, Search, Filter, Clock, 
  MapPin, Phone, User, Eye, Trash2, ShieldCheck, Mail, Target
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  fetchMemberRequests, 
  updateMemberRequestStatus, 
  approveMemberRequest, 
  deleteMemberRequest 
} from "@/lib/api";
import { cn } from "@/lib/utils";
import { SafeImage } from "@/components/SafeImage";
import { ConfirmationModal } from "@/components/admin/ConfirmationModal";

export default function MembershipAdminPage() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<'all' | 'pending' | 'approved' | 'rejected'>('pending');
  const [searchTerm, setSearchTerm] = useState("");

  // Modal State Control
  const [modal, setModal] = useState<{
    open: boolean;
    type: 'approve' | 'reject' | 'delete' | null;
    targetId: string | null;
  }>({ open: false, type: null, targetId: null });

  const loadData = async () => {
    setLoading(true);
    try {
      const data = await fetchMemberRequests();
      setRequests(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAction = async () => {
    if (!modal.targetId || !modal.type) return;

    try {
      if (modal.type === 'approve') {
        await approveMemberRequest(modal.targetId);
      } else if (modal.type === 'reject') {
        await updateMemberRequestStatus(modal.targetId, 'rejected');
      } else if (modal.type === 'delete') {
        await deleteMemberRequest(modal.targetId);
      }
      loadData();
    } catch (err) {
      alert(`Gagal memproses aksi: ${modal.type.toUpperCase()}`);
    }
  };

  const filtered = requests.filter(r => {
    const matchesStatus = filterStatus === 'all' || r.status === filterStatus;
    const matchesSearch = r.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                          r.rt.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="space-y-12 pb-20">
      
      {/* Header Slot: Command Briefing */}
      <div className="relative">
        <div className="absolute -left-10 top-0 w-2 h-24 bg-[#923524] hidden lg:block" />
        <div className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10">
          <div>
            <div className="flex items-center gap-4 mb-3">
              <div className="p-3 bg-black border-4 border-[#00be9c] shadow-[4px_4px_0px_#00be9c]">
                <Users className="text-[#00be9c] w-8 h-8" />
              </div>
              <span className="text-[10px] font-black text-[#923524] uppercase tracking-[0.4em] italic">Personnel_Mobilization_Protocol</span>
            </div>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase text-white leading-none">
              PEN<span className="text-[#00be9c]">DAFTAR</span>
            </h1>
          </div>

          {/* Status Selectors: Tactical Tabs */}
          <div className="flex flex-wrap gap-3">
            {['pending', 'approved', 'rejected', 'all'].map((s) => (
              <button
                key={s}
                onClick={() => setFilterStatus(s as any)}
                className={cn(
                  "px-8 py-3 border-4 border-black font-black italic uppercase text-[10px] tracking-widest transition-all -skew-x-12",
                  filterStatus === s 
                    ? "bg-[#00be9c] text-white shadow-[8px_8px_0px_#000] translate-x-1 translate-y-1"
                    : "bg-[#2f2f2f] text-gray-500 hover:text-white shadow-[8px_8px_0px_#000]"
                )}
              >
                {s === 'all' ? 'SEMUA_DATA' : s === 'pending' ? 'MENUNGGU' : s === 'approved' ? 'DITERIMA' : 'DITOLAK'}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Control Array: Search & Intelligence */}
      <div className="grid md:grid-cols-4 gap-8">
        <div className="md:col-span-3 bg-[#2f2f2f] border-8 border-black p-4 relative group shadow-[12px_12px_0px_#00be9c]">
          <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
          <div className="relative flex items-center gap-6">
            <Search className="text-[#00be9c] w-8 h-8" />
            <input 
              type="text"
              placeholder="CARI_BERDASARKAN_NAMA_ATAU_RT..."
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              className="w-full bg-black border-4 border-[#1a1a1a] px-8 py-5 font-black italic uppercase text-xs focus:border-[#00be9c] text-white outline-none placeholder:text-gray-800"
            />
          </div>
        </div>
        <div className="bg-[#923524] border-8 border-black p-4 flex items-center justify-center text-center shadow-[12px_12px_0px_#000]">
           <div className="space-y-1">
             <p className="text-[9px] font-black text-white/40 uppercase tracking-widest italic">UNIT_ANTRIAN</p>
             <p className="text-4xl font-black italic text-white uppercase leading-none">{filtered.length}</p>
           </div>
        </div>
      </div>

      {/* Results Array: Personnel Dossiers */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-10">
        <AnimatePresence mode="popLayout">
          {loading ? (
             Array(3).fill(0).map((_, i) => (
              <div key={i} className="bg-[#1a1a1a] border-8 border-black h-[450px] animate-pulse" />
            ))
          ) : filtered.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }}
              className="md:col-span-3 py-60 border-8 border-black border-dashed bg-black/40 flex flex-col items-center gap-8"
            >
              <ShieldCheck size={80} className="text-gray-800" />
              <p className="text-2xl font-black italic uppercase text-gray-700 tracking-widest">ZERO_THREATS_DETECTED // INBOX_EMPTY</p>
            </motion.div>
          ) : filtered.map((req) => (
            <motion.div
              layout
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#2f2f2f] border-8 border-black shadow-[16px_16px_0px_#000] flex flex-col group relative"
              key={req.id}
            >
              <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
              
              {/* Profile Image & Metadata */}
              <div className="relative aspect-[3/4] border-b-8 border-black overflow-hidden bg-black">
                <SafeImage 
                  src={req.photo} 
                  alt={req.name} 
                  className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" 
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-90" />
                
                {/* Tactical Status Badge */}
                <div className="absolute top-6 left-6 -skew-x-12">
                   <div className={cn(
                     "px-6 py-2 border-4 border-black font-black uppercase italic text-[10px] shadow-[4px_4px_0px_#000]",
                     req.status === 'pending' ? "bg-[#dfb277] text-black" : 
                     req.status === 'approved' ? "bg-[#00be9c] text-white" : "bg-[#923524] text-white"
                   )}>
                     {req.status}
                   </div>
                </div>

                <div className="absolute bottom-6 left-6 right-6 z-10">
                  <span className="text-[10px] font-black text-[#00be9c] uppercase tracking-[0.3em] italic mb-1 block">IDENTITAS_UNIT</span>
                  <h3 className="text-3xl font-black italic tracking-tighter uppercase text-white break-all leading-tight drop-shadow-[2px_2px_0px_#000]">
                    {req.name}
                  </h3>
                </div>
              </div>

              {/* Personnel Stats */}
              <div className="p-8 space-y-8 flex-1 flex flex-col relative z-20">
                <div className="grid grid-cols-2 gap-4">
                   <div className="space-y-1">
                     <p className="text-[8px] font-black text-gray-600 uppercase tracking-widest italic flex items-center gap-2"><MapPin size={10} /> DUSUN</p>
                     <p className="text-xs font-black italic text-white uppercase">{req.dusun}</p>
                   </div>
                   <div className="space-y-1">
                     <p className="text-[8px] font-black text-gray-600 uppercase tracking-widest italic flex items-center gap-2"><Target size={10} /> SEKTOR_RT</p>
                     <p className="text-xs font-black italic text-white uppercase">{req.rt}</p>
                   </div>
                </div>

                <div className="p-4 bg-black/40 border-l-4 border-[#00be9c] space-y-2">
                   <p className="text-[8px] font-black text-gray-600 uppercase tracking-widest italic">KONTAK_PERSONEL</p>
                   <p className="text-[10px] font-black text-white italic tracking-widest">{req.phone || "TIDAK_ADA_KONTAK"}</p>
                </div>

                {/* Tactical Actions */}
                <div className="pt-8 border-t-8 border-black mt-auto grid grid-cols-2 gap-4">
                  {req.status === 'pending' ? (
                    <>
                      <button 
                        onClick={() => setModal({ open: true, type: 'approve', targetId: req.id })}
                        className="bg-[#00be9c] text-white py-4 border-4 border-black font-black uppercase italic text-[10px] shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-2"
                      >
                        <Check size={16} /> TERIMA
                      </button>
                      <button 
                        onClick={() => setModal({ open: true, type: 'reject', targetId: req.id })}
                        className="bg-[#923524] text-white py-4 border-4 border-black font-black uppercase italic text-[10px] shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-2"
                      >
                        <X size={16} /> TOLAK
                      </button>
                    </>
                  ) : (
                    <button 
                      onClick={() => setModal({ open: true, type: 'delete', targetId: req.id })}
                      className="col-span-2 bg-black text-[#923524] py-4 border-4 border-black font-black uppercase italic text-[10px] hover:bg-[#923524] hover:text-white transition-all flex items-center justify-center gap-2"
                    >
                      <Trash2 size={16} /> HAPUS_DATA
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>

      <ConfirmationModal
        isOpen={modal.open}
        onClose={() => setModal({ open: false, type: null, targetId: null })}
        onConfirm={handleAction}
        variant={modal.type === 'approve' ? 'success' : 'danger'}
        title={
          modal.type === 'approve' ? "TERIMA_PERSONEL?" :
          modal.type === 'reject' ? "TOLAK_PENDAFTARAN?" : "HAPUS_ARSIP?"
        }
        message={
          modal.type === 'approve' ? "Unit ini akan diintegrasikan secara otomatis ke dalam database personil aktif ARDAT." :
          modal.type === 'reject' ? "Aplikasi pendaftaran ini akan ditolak dan status akan diarsipkan sebagai ditolak." :
          "Data personil akan dihapus secara permanen dari server komando. Aksi ini tidak dapat dibatalkan."
        }
        confirmLabel={
          modal.type === 'approve' ? "TERIMA" :
          modal.type === 'reject' ? "TOLAK" : "HAPUS"
        }
      />
    </div>
  );
}
