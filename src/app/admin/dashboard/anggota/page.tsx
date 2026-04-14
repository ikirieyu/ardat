"use client";

import { useCitizens } from "@/lib/hooks/use-citizens";
import { 
  Users, 
  Plus, 
  Search, 
  Download,
  Trash2,
  Pencil,
  CheckCircle2,
  RefreshCcw,
  Activity,
  MapPin,
  Sparkles
} from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { CitizenModal } from "@/components/admin/CitizenModal";
import { DeleteConfirmationModal } from "@/components/admin/DeleteConfirmationModal";
import { toast } from "react-hot-toast";
import { cn } from "@/lib/utils";

// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden transition-all";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export default function AnggotaManagementPage() {
  const { citizens, loading, addCitizen, updateCitizen, deleteCitizen } = useCitizens();
  const [searchTerm, setSearchTerm] = useState("");
  const [activeFilter, setActiveFilter] = useState<string>("Semua");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCitizen, setEditingCitizen] = useState<any>(null);
  const [deletingCitizen, setDeletingCitizen] = useState<any>(null);

  const filteredCitizens = citizens.filter((c: any) => {
    const matchesSearch = c.name.toLowerCase().includes(searchTerm.toLowerCase());
    if (activeFilter === "Semua") return matchesSearch;
    return matchesSearch && c.dusun === activeFilter;
  });

  const stats = [
    { label: "Total Unit", value: citizens.length, icon: Users, color: "#00be9c" },
    { label: "Vanguard (L)", value: citizens.filter((c: any) => c.gender === "Laki-laki").length, icon: Users, color: "#2b7b82" },
    { label: "Support (P)", value: citizens.filter((c: any) => c.gender === "Perempuan").length, icon: Activity, color: "#923524" },
    { label: "Growth Index", value: "8.4%", icon: Sparkles, color: "#dfb277" },
  ];

  const handleDelete = async () => {
    if (!deletingCitizen) return;
    try {
      await deleteCitizen(deletingCitizen.id);
      toast.success("MEMBER_ELIMINATED");
      setDeletingCitizen(null);
    } catch {
      toast.error("PURGE_FAILURE");
    }
  };

  const handleExport = () => {
    const csvContent = "data:text/csv;charset=utf-8," 
      + ["Nama,Dusun,RT,Gender,Kategori"].join(",") + "\n"
      + citizens.map((c: any) => [c.name, c.dusun, c.rt, c.gender, c.category].join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `intel_manifest_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white p-6 md:p-10 -m-6 lg:-m-10 relative">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10">
        
        {/* Header: Tactical Control */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 border-b-8 border-black pb-12">
          <div className="space-y-4">
            <span className="bg-[#2b7b82] text-white px-8 py-2 border-4 border-black font-black italic uppercase text-[10px] tracking-widest -skew-x-12 shadow-[6px_6px_0px_#000]">
               MANIFEST_PERSONNEL_DATABANK
            </span>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.75] text-white">
               MANAJEMEN <span className="text-[#00be9c]">ANGGOTA</span>
            </h1>
            <p className="max-w-xl font-black italic uppercase text-xs text-gray-500 tracking-[0.3em] leading-relaxed">
               Database kependudukan sektoral Tugujaya. Intelijen demografis dan registrasi operasional unit Karang Taruna ARDAT.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-6 w-full md:w-auto">
            <button 
              onClick={handleExport}
              className="w-full sm:w-auto px-8 py-4 bg-[#2a2a2a] text-white border-4 border-black font-black italic uppercase text-xs tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-3 group"
            >
              <Download className="w-5 h-5 text-[#2b7b82]" />
              <span>EXTRACT_CSV</span>
            </button>
            <button 
              onClick={() => setIsAddModalOpen(true)}
              className="w-full sm:w-auto px-10 py-5 bg-[#00be9c] text-white border-8 border-black font-black italic uppercase text-sm tracking-widest shadow-[12px_12px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 group"
            >
              <Plus className="w-6 h-6 border-2 border-white/20 p-1" />
              <span>REGISTER_UNIT</span>
            </button>
          </div>
        </header>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
          {stats.map((stat, i) => (
            <motion.div 
              key={i}
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
              className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] relative overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-24 h-24 -mr-8 -mt-8 bg-black/10 rounded-full blur-2xl group-hover:bg-[#00be9c]/10 transition-colors" />
              <div className="flex items-start justify-between mb-6">
                <div 
                  className="w-14 h-14 border-4 border-black flex items-center justify-center rotate-3 group-hover:rotate-0 transition-transform"
                  style={{ backgroundColor: `${stat.color}15`, color: stat.color }}
                >
                  <stat.icon size={28} />
                </div>
                <span className="text-[10px] font-black italic opacity-20 group-hover:opacity-100 transition-opacity" style={{ color: stat.color }}>
                   DATA_POINT_0{i+1}
                </span>
              </div>
              <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] italic">{stat.label}</p>
              <p className="text-4xl font-black text-white mt-1 italic tracking-tighter">{stat.value}</p>
            </motion.div>
          ))}
        </div>

        {/* Registry Terminal */}
        <div className={cn(cardClass)}>
          {/* Terminal Toolbar */}
          <div className="p-8 border-b-8 border-black flex flex-col xl:flex-row justify-between items-center gap-10 bg-[#1a1a1a]">
            <div className="relative w-full xl:w-[450px]">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-6 h-6 text-gray-700" />
              <input 
                type="text" 
                placeholder="SEARCH_BY_NAME..." 
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className={cn(inputClass, "pl-16 shadow-none py-5 text-sm")}
              />
            </div>
            
            <div className="flex items-center gap-4 w-full xl:w-auto overflow-x-auto pb-4 xl:pb-0 scrollbar-hide">
               <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest italic mr-4 shrink-0">SECTOR_FILTER:</span>
              {["Semua", "Daracana", "Tugujaya"].map(cat => (
                <button 
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={cn(
                    "px-8 py-3 border-4 border-black font-black italic uppercase text-[10px] tracking-widest transition-all shrink-0 shadow-[6px_6px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none",
                    activeFilter === cat 
                      ? "bg-[#00be9c] text-white" 
                      : "bg-[#2a2a2a] text-gray-500 hover:text-white"
                  )}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          {/* Personnel Table */}
          <div className="overflow-x-auto bg-[#2a2a2a]">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-black/40 border-b-4 border-black">
                  <th className="pl-10 py-6 text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] italic">REG_UNIT_ID</th>
                  <th className="px-6 py-6 text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] italic">SECTOR_LOC</th>
                  <th className="px-6 py-6 text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] italic">STATUS_TAG</th>
                  <th className="pr-10 py-6 text-[11px] font-black text-gray-500 uppercase tracking-[0.2em] italic text-right">OPERATIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y-4 divide-black">
                {loading ? (
                  <tr>
                    <td colSpan={4} className="py-24 text-center">
                      <div className="flex flex-col items-center gap-6">
                        <RefreshCcw className="w-12 h-12 animate-spin text-[#00be9c]" />
                        <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.4em] italic animate-pulse">Syncing Registry Database...</p>
                      </div>
                    </td>
                  </tr>
                ) : filteredCitizens.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-20 text-center">
                       <p className="text-xs font-black text-gray-500 uppercase italic tracking-widest">ZERO_MATCHES_IN_CURRENT_BUFFER</p>
                    </td>
                  </tr>
                ) : filteredCitizens.map((citizen: any, i: number) => (
                  <motion.tr 
                    key={citizen.id}
                    initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                    className="group hover:bg-[#333] transition-colors"
                  >
                    <td className="pl-10 py-8">
                      <div className="flex items-center gap-6">
                        <div className="w-14 h-14 border-4 border-black bg-[#1a1a1a] flex items-center justify-center text-[#00be9c] font-black text-sm italic overflow-hidden shrink-0 shadow-[4px_4px_0px_#000]">
                          {citizen.photo ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img src={citizen.photo} alt={citizen.name} className="w-full h-full object-cover" />
                          ) : citizen.name.slice(0, 2).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p className="text-lg font-black text-white italic leading-none truncate uppercase">{citizen.name}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-8">
                      <div className="flex items-center gap-4 text-gray-400 group-hover:text-white transition-colors">
                        <MapPin className="w-5 h-5 text-[#2b7b82]" />
                        <div className="flex flex-col">
                           <span className="text-[10px] font-black uppercase italic leading-none">{citizen.dusun}</span>
                           <span className="text-[9px] font-bold text-gray-600 uppercase tracking-widest mt-1">RT {citizen.rt}</span>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-8">
                      <div className="inline-flex items-center gap-3 px-4 py-2 bg-black border-2 border-[#00be9c]/20 text-[#00be9c] rounded-none text-[10px] font-black italic uppercase tracking-widest">
                        <div className="w-2 h-2 rounded-full bg-[#00be9c] animate-pulse" />
                        OPERATIONAL
                      </div>
                    </td>
                    <td className="pr-10 py-8 text-right">
                      <div className="flex items-center justify-end gap-4 opacity-0 group-hover:opacity-100 transition-all transform translate-x-4 group-hover:translate-x-0">
                        <button 
                          onClick={() => setEditingCitizen(citizen)}
                          className="w-12 h-12 bg-black text-[#dfb277] border-4 border-black hover:border-[#dfb277] hover:bg-[#dfb277] hover:text-black transition-all flex items-center justify-center shadow-[4px_4px_0px_#000]"
                          title="EDIT_ENTITY"
                        >
                          <Pencil size={18} />
                        </button>
                        <button 
                          onClick={() => setDeletingCitizen(citizen)}
                          className="w-12 h-12 bg-black text-[#923524] border-4 border-black hover:border-[#923524] hover:bg-[#923524] hover:text-black transition-all flex items-center justify-center shadow-[4px_4px_0px_#000]"
                          title="PURGE_ENTITY"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Terminal Footer */}
          {!loading && (
            <footer className="px-10 py-6 bg-black text-white flex justify-between items-center">
              <div className="flex items-center gap-4">
                 <div className="w-2 h-2 bg-[#00be9c] rounded-full animate-pulse" />
                 <p className="text-[10px] font-black uppercase tracking-[0.3em] italic text-gray-500">
                   BUFFER_STATE: <span className="text-white">{filteredCitizens.length}</span> / <span className="text-[#00be9c]">{citizens.length}</span> REGISTERED_DEVICES
                 </p>
              </div>
              <p className="text-[9px] font-black uppercase italic text-gray-700 tracking-widest hidden md:block">
                 LATENCY: 12MS // ARDAT_OS_V2.4
              </p>
            </footer>
          )}
        </div>

        {/* Tactical Info Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-10 mt-12 pb-20">
          <div className="p-10 bg-[#2a2a2a] border-8 border-black text-white relative overflow-hidden group shadow-[16px_16px_0px_#000]">
             <div className="absolute inset-0 halftone opacity-5" />
             <div className="relative z-10 space-y-4">
                <div className="w-14 h-14 bg-black border-4 border-[#00be9c] flex items-center justify-center rotate-3">
                   <Sparkles className="w-8 h-8 text-[#00be9c]" />
                </div>
                <div>
                   <h3 className="text-xl font-black italic uppercase tracking-tighter text-[#00be9c]">INTEGRITAS DATA</h3>
                   <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest leading-relaxed mt-2 opacity-80 italic border-l-2 border-[#00be9c] pl-4">
                      Sinkronisasi data kependudukan secara real-time untuk menjamin validitas operasional unit di lapangan.
                   </p>
                </div>
             </div>
          </div>
          <div className="p-10 bg-[#00be9c] border-8 border-black text-black relative overflow-hidden group shadow-[16px_16px_0px_#2a2a2a]">
             <div className="absolute inset-0 halftone opacity-10" />
             <div className="relative z-10 space-y-4">
                <div className="w-14 h-14 bg-black border-4 border-white/20 flex items-center justify-center -rotate-3">
                   <Activity className="w-8 h-8 text-white" />
                </div>
                <div>
                   <h3 className="text-xl font-black italic uppercase tracking-tighter text-black">OPTIMALISASI UNIT</h3>
                   <p className="text-[10px] text-black font-black uppercase tracking-widest leading-relaxed mt-2 opacity-70 italic border-l-2 border-black pl-4">
                      Gunakan fitur manifest extraction dan filter sektoral untuk koordinasi taktis tingkat tinggi.
                   </p>
                </div>
             </div>
          </div>
        </div>
      </div>

      <CitizenModal 
        isOpen={isAddModalOpen || !!editingCitizen} 
        onClose={() => {
          setIsAddModalOpen(false);
          setEditingCitizen(null);
        }}
        citizen={editingCitizen}
        onSave={editingCitizen ? updateCitizen : addCitizen}
      />

      <DeleteConfirmationModal 
        isOpen={!!deletingCitizen}
        onClose={() => setDeletingCitizen(null)}
        onConfirm={handleDelete}
        title="PURGE_PERSONNEL_INTEL"
        message={`Apakah Anda yakin ingin menghapus data ${deletingCitizen?.name}? Tindakan ini bersifat permanen dan akan menghapus identitas unit dari registrasi utama.`}
      />
    </div>
  );
}
