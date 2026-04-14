"use client";

import { useEffect, useState, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Calendar, MapPin, Pencil, Plus, Search, Trash2, X, 
  Upload, Layers, Clock, CheckCircle2, Loader2,
  Save, Layout, Globe, AlertCircle, Zap, Target, Shield, Radio, ChevronRight, Activity, Crosshair, FileText, Bookmark, ImageIcon, SaveAll, Check
} from "lucide-react";
import { EventStatus } from "@/lib/mock-data";
import { formatDate, cn, slugify } from "@/lib/utils";
import { SafeImage } from "@/components/SafeImage";
import { fetchEvents, addEvent, updateEvent, deleteEvent } from "@/lib/api";
import { toast } from "react-hot-toast";
import { ImagePickerField } from "@/components/admin/ImagePickerField";
import { useSettings } from "@/lib/settings-store";

type CategoryItem = { id: string; name: string };

interface EventForm {
  title: string;
  category: string;
  status: EventStatus;
  date: string;
  location: string;
  participants: string;
  prize: string;
  description: string;
  poster: string;
}

const emptyForm: EventForm = {
  title: "",
  category: "Umum",
  status: "upcoming",
  date: new Date().toISOString().split("T")[0],
  location: "",
  participants: "",
  prize: "",
  description: "",
  poster: ""
};

export default function AdminKegiatanPage() {
  const [loading, setLoading] = useState(true);
  const [events, setEvents] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [form, setForm] = useState<EventForm>(emptyForm);
  const { settings, saveSettings } = useSettings();
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Category state
  const [showCatModal, setShowCatModal] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [catForm, setCatForm] = useState("");

  const loadEvents = async () => {
    try {
      setLoading(true);
      const data = await fetchEvents();
      setEvents(data);
    } catch { toast.error("Gagal memuat data kegiatan"); }
    finally { setLoading(false); }
  };

  useEffect(() => { loadEvents(); }, []);

  useEffect(() => {
    if (settings.eventCategories) setCategories(settings.eventCategories);
  }, [settings.eventCategories]);

  const filtered = useMemo(() => events.filter((e) =>
    e.title.toLowerCase().includes(search.toLowerCase()) ||
    e.category.toLowerCase().includes(search.toLowerCase())
  ), [events, search]);

  const openNew = () => {
    setForm({ ...emptyForm, category: categories[0]?.name || "Umum" });
    setEditingId(null);
    setShowModal(true);
  };

  const openEdit = (event: any) => {
    setEditingId(event.id);
    setForm({
      title: event.title,
      category: event.category,
      status: event.status,
      date: event.date,
      location: event.location,
      participants: event.participants.toString(),
      prize: event.prize || "",
      description: event.description || "",
      poster: event.poster || ""
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return toast.error("Judul wajib diisi");
    try {
      setIsSaving(true);
      const payload = {
        ...form,
        participants: parseInt(form.participants) || 0,
        prize: form.prize || "",
        poster: form.poster || "",
        slug: slugify(form.title),
      };

      if (editingId) {
        await updateEvent(editingId, payload);
        toast.success("Kegiatan diperbarui");
      } else {
        await addEvent(payload);
        toast.success("Kegiatan ditambahkan");
      }
      loadEvents();
      setShowModal(false);
    } catch { toast.error("Gagal menyimpan data"); }
    finally { setIsSaving(false); }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteEvent(id);
      toast.success("Kegiatan dihapus");
      loadEvents();
      setDeleteId(null);
    } catch { toast.error("Gagal menghapus kegiatan"); }
  };

  const addCategory = async () => {
    if (!newCatName.trim()) return;
    const newCategories = [...categories, { id: String(Date.now()), name: newCatName.trim() }];
    await saveSettings({ ...settings, eventCategories: newCategories });
    setNewCatName("");
    toast.success("Kategori ditambahkan");
  };

  const deleteCategory = async (id: string) => {
    const name = categories.find((c) => c.id === id)?.name || "";
    const newCategories = categories.filter((c) => c.id !== id);
    await saveSettings({ ...settings, eventCategories: newCategories });
    setEvents(p => p.map(e => e.category === name ? { ...e, category: "Umum" } : e));
    toast.success("Kategori dihapus");
  };

  const startEditCat = (cat: CategoryItem) => {
    setEditingCatId(cat.id);
    setCatForm(cat.name);
  };

  const saveEditCat = async () => {
    if (!catForm.trim()) return;
    const oldName = categories.find((c) => c.id === editingCatId)?.name || "";
    const newCategories = categories.map((c) =>
      c.id === editingCatId ? { ...c, name: catForm.trim() } : c
    );

    await saveSettings({ ...settings, eventCategories: newCategories });
    toast.success("Kategori diperbarui");

    setEvents((p) =>
      p.map((e) => (e.category === oldName ? { ...e, category: catForm.trim() } : e))
    );
    setEditingCatId(null);
  };

  const inputStyle = "w-full bg-[#fff9e5] border-4 border-black px-6 py-4 font-black italic uppercase text-xs focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] focus:shadow-none transition-all placeholder:text-gray-300 text-black";

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white pt-10 pb-40 px-6 overflow-hidden selection:bg-[#00be9c]/30 -m-6 lg:-m-10">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10">
        
        {/* Header: Mission Command */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 border-b-8 border-black pb-12">
           <div className="space-y-4">
              <span className="bg-[#923524] text-white px-8 py-2 border-4 border-black font-black italic uppercase text-[10px] tracking-widest -skew-x-12 shadow-[6px_6px_0px_#000]">
                 MISSION_LOGS / DEPLOYMENT_CENTER
              </span>
              <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.75] text-white">
                 OPERATIONAL <span className="text-[#2b7b82]">AGENDAS</span>
              </h1>
              <p className="max-w-xl font-black italic uppercase text-xs text-gray-500 tracking-[0.3em] leading-relaxed">
                 Strategi, eksekusi, dan dokumentasi setiap misi lapangan skuad ARDAT. Kawal setiap pergerakan.
              </p>
           </div>
           
           <div className="flex flex-wrap gap-4 w-full md:w-auto">
              <button 
                onClick={() => setShowCatModal(true)} 
                className="flex-1 md:flex-none flex items-center justify-center gap-4 bg-[#2a2a2a] border-4 border-black px-8 py-4 font-black italic uppercase text-xs shadow-[8px_8px_0px_#000] hover:bg-[#333] hover:-translate-y-1 transition-all text-white"
              >
                <Layers size={18} /> TYPE_CATEGORIES
              </button>
              <button 
                onClick={openNew} 
                className="flex-1 md:flex-none flex items-center justify-center gap-4 bg-[#00be9c] text-white border-4 border-black px-8 py-4 font-black italic uppercase text-xs shadow-[8px_8px_0px_#000] hover:bg-[#2b7b82] transition-all"
              >
                <Plus size={18} /> INITIATE_NEW_MISSION
              </button>
           </div>
        </header>

        {/* Stats Grid: Intel Breakdown */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
           {[
             { label: "Active Ops", value: events.length, icon: Radio, color: "bg-[#2b7b82]" },
             { label: "Pending Deployment", value: events.filter(e => e.status === 'upcoming').length, icon: Target, color: "bg-[#00be9c]" },
             { label: "Mission Success", value: events.filter(e => e.status === 'completed').length, icon: CheckCircle2, color: "bg-[#923524]" },
             { label: "Sectors", value: categories.length, icon: Layers, color: "bg-[#2f2f2f]" }
           ].map((stat, i) => (
             <motion.div 
               initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.1 }}
               key={i} className="bg-[#2a2a2a] border-4 border-black p-6 shadow-[8px_8px_0px_#000] flex items-center gap-6 group"
             >
                <div className={cn("w-14 h-14 border-2 border-black flex items-center justify-center text-white shadow-[4px_4px_0px_#000] rotate-3 group-hover:rotate-0 transition-transform", stat.color)}>
                   <stat.icon size={24} />
                </div>
                <div>
                   <p className="text-[10px] font-black uppercase text-gray-500 tracking-widest">{stat.label}</p>
                   <p className="text-3xl font-black italic uppercase tracking-tighter text-white leading-none mt-1">{stat.value}</p>
                </div>
             </motion.div>
           ))}
        </div>

        {/* Search & Intelligence Terminal */}
        <div className="relative group">
           <Search size={20} className="absolute left-6 top-1/2 -translate-y-1/2 text-[#2b7b82] group-focus-within:text-[#00be9c]" />
           <input 
             value={search} onChange={(e) => setSearch(e.target.value)} 
             placeholder="SCAN_FOR_EXISTING_MISSIONS..." 
             className={cn(inputStyle, "shadow-[8px_8px_0px_#000]")}
           />
        </div>

        {/* Tactical Mission Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
           {loading ? (
             Array.from({ length: 4 }).map((_, i) => (
               <div key={i} className="h-96 bg-[#2a2a2a] animate-pulse border-4 border-black shadow-[12px_12px_0px_#000]" />
             ))
           ) : filtered.length === 0 ? (
             <div className="col-span-full py-32 text-center border-8 border-dashed border-gray-800 opacity-40">
                <Globe className="w-20 h-20 mx-auto mb-6" />
                <p className="text-sm font-black italic uppercase tracking-[0.4em]">NO_MISSIONS_DETECTED</p>
             </div>
           ) : filtered.map((event, i) => (
             <motion.div 
               initial={{ opacity: 0, scale: 0.95 }} whileInView={{ opacity: 1, scale: 1 }} transition={{ delay: (i % 4) * 0.05 }}
               key={event.id}
               className="group bg-[#2a2a2a] border-8 border-black overflow-hidden flex flex-col shadow-[12px_12px_0px_#000] hover:shadow-[16px_16px_0px_#2b7b82] hover:-translate-y-2 transition-all"
             >
                <div className="relative aspect-[4/3] overflow-hidden bg-black border-b-4 border-black">
                   <SafeImage src={event.poster} alt={event.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700" />
                   <div className="absolute top-4 left-4">
                      <span className={cn(
                        "px-4 py-1 border-2 border-black font-black italic uppercase text-[9px] shadow-[4px_4px_0px_#000]",
                        event.status === 'upcoming' ? "bg-[#00be9c] text-white" : "bg-[#fff9e5] text-black"
                      )}>
                        {event.status === 'upcoming' ? 'ACTIVE' : 'SUCCESS'}
                      </span>
                   </div>
                   <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent flex flex-col justify-end p-6 translate-y-full group-hover:translate-y-0 transition-transform">
                      <div className="flex gap-3">
                         <button onClick={() => openEdit(event)} className="flex-1 py-3 bg-white border-4 border-black text-black font-black italic uppercase text-[10px] shadow-[4px_4px_0px_#000] hover:bg-[#2b7b82] hover:text-white transition-all">
                            MODIFY_LOGS
                         </button>
                         <button onClick={() => setDeleteId(event.id)} className="p-3 bg-[#923524] border-4 border-black text-white shadow-[4px_4px_0px_#000] hover:bg-black transition-all">
                            <Trash2 size={16}/>
                         </button>
                      </div>
                   </div>
                </div>

                <div className="p-8 flex-1 flex flex-col">
                   <div className="flex-1 space-y-4">
                      <div className="flex items-center gap-2">
                         <span className="text-[9px] font-black uppercase text-[#00be9c] tracking-widest italic">{event.category}</span>
                         <div className="h-px flex-1 bg-white/5" />
                      </div>
                      <h3 className="text-xl font-black italic uppercase tracking-tighter text-white group-hover:text-[#00be9c] transition-colors line-clamp-2">
                         {event.title}
                      </h3>
                   </div>

                   <div className="space-y-3 mt-8 pt-6 border-t-4 border-dashed border-white/5">
                      <div className="flex items-center gap-3 text-gray-500">
                         <Calendar size={14} className="text-[#923524]" />
                         <span className="text-[10px] font-black uppercase tracking-widest">{formatDate(event.date)}</span>
                      </div>
                      <div className="flex items-center gap-3 text-gray-500">
                         <MapPin size={14} className="text-[#00be9c]" />
                         <span className="text-[10px] font-black uppercase tracking-widest truncate">{event.location}</span>
                      </div>
                   </div>
                </div>
             </motion.div>
           ))}
        </div>

        {/* Modals: Intelligence Access */}
        <AnimatePresence>
          {showCatModal && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-6">
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setShowCatModal(false)} />
               <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="relative bg-white dark:bg-[#3a3a3a] border-8 border-black w-full max-w-md shadow-[24px_24px_0px_#2f2f2f]">
                  <div className="px-8 py-6 border-b-4 border-black flex items-center justify-between bg-[#2f2f2f] text-white">
                     <h3 className="text-sm font-black italic uppercase tracking-widest">MISSION_SECTORS</h3>
                     <button onClick={() => setShowCatModal(false)} className="hover:rotate-90 transition-transform"><X size={20}/></button>
                  </div>
                  <div className="p-8 space-y-8">
                     <div className="flex gap-4">
                        <input 
                          type="text" value={newCatName} onChange={(e) => setNewCatName(e.target.value)} 
                          placeholder="ADD_NEW_SECTOR..." className={inputStyle} 
                        />
                        <button onClick={addCategory} className="px-6 bg-[#00be9c] text-white border-4 border-black shadow-[4px_4px_0px_#2f2f2f]">
                           <Plus size={20}/>
                        </button>
                     </div>
                     <div className="grid gap-3 max-h-60 overflow-y-auto pr-4">
                        {categories.map(cat => (
                          <div key={cat.id} className="flex items-center justify-between p-4 bg-[#fff9e5] border-2 border-black shadow-[4px_4px_0px_#000] group">
                             {editingCatId === cat.id ? (
                               <input 
                                 type="text" value={catForm} 
                                 onChange={(e) => setCatForm(e.target.value)} 
                                 onKeyDown={(e) => e.key === "Enter" && saveEditCat()}
                                 className={cn(inputStyle, "flex-1 !shadow-none !py-2")}
                                 autoFocus
                               />
                             ) : (
                               <span className="text-[11px] font-black uppercase tracking-widest text-[#2f2f2f]">{cat.name}</span>
                             )}
                             <div className="flex items-center gap-4">
                                {editingCatId === cat.id ? (
                                  <button onClick={saveEditCat} className="text-[#00be9c] hover:scale-110 transition-transform">
                                     <Check size={16} />
                                  </button>
                                ) : (
                                  <button onClick={() => startEditCat(cat)} className="text-[#2b7b82] hover:scale-110 transition-transform">
                                     <Pencil size={16} />
                                  </button>
                                )}
                                <button onClick={() => deleteCategory(cat.id)} className="text-[#923524] hover:scale-110 transition-transform">
                                   <Trash2 size={16} />
                                </button>
                             </div>
                          </div>
                        ))}
                     </div>
                  </div>
               </motion.div>
            </div>
          )}

          {showModal && (
            <div className="fixed inset-0 z-[200] flex items-center justify-center p-0 md:p-8">
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-gray-900/40 backdrop-blur-sm" onClick={() => setShowModal(false)} />
               <motion.div initial={{ y: 50, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 50, opacity: 0 }} className="relative bg-white dark:bg-[#3a3a3a] border-8 border-black w-full max-w-5xl h-full md:h-auto md:max-h-[90vh] overflow-hidden shadow-[32px_32px_0px_#2f2f2f] flex flex-col">
                  
                  <div className="px-10 py-8 border-b-8 border-black flex items-center justify-between bg-white dark:bg-[#3a3a3a] shrink-0">
                     <div className="flex items-center gap-6">
                        <div className="w-16 h-16 bg-[#2b7b82] text-white border-4 border-black flex items-center justify-center shadow-[6px_6px_0px_#000]">
                           <Crosshair size={32} />
                        </div>
                        <div>
                           <h2 className="text-3xl font-black italic uppercase tracking-tighter text-[#2f2f2f] dark:text-white">{editingId ? "MODIFY_MISSION_FILE" : "CREATE_MISSION_PROFILE"}</h2>
                           <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em] mt-1 italic">// CLASSIFIED INFORMATION PROCESSING</p>
                        </div>
                     </div>
                     <button onClick={() => setShowModal(false)} className="p-4 hover:bg-black hover:text-white border-4 border-black transition-all"><X size={24}/></button>
                  </div>

                  <div className="flex-1 overflow-y-auto p-10 md:p-16 space-y-12">
                     <div className="grid lg:grid-cols-12 gap-16">
                        
                        {/* Poster Upload Area */}
                        <div className="lg:col-span-5 space-y-10">
                           <div className="space-y-4">
                              <label className="text-[11px] font-black italic text-[#2b7b82] uppercase tracking-[0.3em] flex items-center gap-4">
                                 <ImageIcon size={14}/> VISUAL_POSTER_MANIFEST
                              </label>
                              <div className="border-8 border-black shadow-[16px_16px_0px_rgba(0,0,0,0.05)] bg-[#fff9e5]">
                                 <ImagePickerField value={form.poster} onChange={(url) => setForm({...form, poster: url})} />
                              </div>
                           </div>
                           
                           <div className="space-y-4">
                              <label className="text-[11px] font-black italic text-[#2b7b82] uppercase tracking-[0.3em] flex items-center gap-4">
                                 <Shield size={14}/> MISSION_STATUS
                              </label>
                              <div className="grid grid-cols-2 gap-4">
                                 {(['upcoming', 'completed'] as const).map((st) => (
                                   <button key={st} onClick={() => setForm({...form, status: st})} className={cn(
                                     "py-4 border-4 border-black font-black italic uppercase text-xs transition-all",
                                     form.status === st ? "bg-[#00be9c] text-white shadow-[6px_6px_0px_#000] -translate-y-1" : "bg-white text-gray-300 hover:text-black hover:bg-[#fff9e5]"
                                   )}>
                                     {st === 'upcoming' ? "UPCOMING" : "SUCCESS"}
                                   </button>
                                 ))}
                              </div>
                           </div>
                        </div>

                        {/* Form Fields */}
                        <div className="lg:col-span-7 space-y-10">
                           <div className="space-y-4 text-black">
                              <label className="text-[11px] font-black italic text-[#2b7b82] uppercase tracking-[0.3em] flex items-center gap-4">
                                 <FileText size={14}/> MISSION_TITLE_DESIGNATION
                              </label>
                              <input type="text" value={form.title} onChange={(e) => setForm({...form, title: e.target.value})} className={inputStyle} placeholder="ENTER_MISSION_NAME..." />
                           </div>

                           <div className="grid grid-cols-2 gap-8 text-black">
                              <div className="space-y-4">
                                 <label className="text-[11px] font-black italic text-[#2b7b82] uppercase tracking-[0.3em] flex items-center gap-4">
                                    <Layers size={14}/> SECTOR
                                 </label>
                                 <select value={form.category} onChange={(e) => setForm({...form, category: e.target.value})} className={inputStyle}>
                                    {categories.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                                 </select>
                              </div>
                              <div className="space-y-4">
                                 <label className="text-[11px] font-black italic text-[#2b7b82] uppercase tracking-[0.3em] flex items-center gap-4">
                                    <Calendar size={14}/> DEPLOY_DATE
                                 </label>
                                 <input type="date" value={form.date} onChange={(e) => setForm({...form, date: e.target.value})} className={inputStyle} />
                              </div>
                           </div>

                           <div className="space-y-4 text-black">
                              <label className="text-[11px] font-black italic text-[#2b7b82] uppercase tracking-[0.3em] flex items-center gap-4">
                                 <MapPin size={14}/> LZ_COORDINATES
                              </label>
                              <input type="text" value={form.location} onChange={(e) => setForm({...form, location: e.target.value})} className={inputStyle} placeholder="ENTER_LOCATION_DATA..." />
                           </div>

                           <div className="grid grid-cols-2 gap-8 text-black">
                              <div className="space-y-4">
                                 <label className="text-[11px] font-black italic text-[#2b7b82] uppercase tracking-[0.3em] flex items-center gap-4">
                                    <Activity size={14}/> SQUAD_CAPACITY
                                 </label>
                                 <input type="text" value={form.participants} onChange={(e) => setForm({...form, participants: e.target.value})} className={inputStyle} placeholder="000" />
                              </div>
                              <div className="space-y-4">
                                 <label className="text-[11px] font-black italic text-[#2b7b82] uppercase tracking-[0.3em] flex items-center gap-4">
                                    <Bookmark size={14}/> MISSION_REWARD
                                 </label>
                                 <input type="text" value={form.prize} onChange={(e) => setForm({...form, prize: e.target.value})} className={inputStyle} placeholder="CLASSIFIED_REWARD" />
                              </div>
                           </div>

                           <div className="space-y-4 text-black">
                              <label className="text-[11px] font-black italic text-[#2b7b82] uppercase tracking-[0.3em] flex items-center gap-4">
                                 <Radio size={14}/> INTELLIGENCE_BRIEFING
                              </label>
                              <textarea value={form.description} onChange={(e) => setForm({...form, description: e.target.value})} rows={6} className={cn(inputStyle, "resize-none")} placeholder="INPUT_MISSION_SUMMARY..." />
                           </div>
                        </div>
                     </div>
                  </div>

                  <div className="px-12 py-10 bg-black/5 border-t-8 border-black flex items-center justify-end gap-10 shrink-0">
                     <button onClick={() => setShowModal(false)} className="text-[11px] font-black italic uppercase tracking-widest text-[#2f2f2f] hover:text-[#923524] transition-colors">ABORT_COMMAND</button>
                     <button onClick={handleSave} disabled={isSaving} className="px-12 py-5 bg-[#2b7b82] text-white border-8 border-black font-black italic uppercase text-sm tracking-widest shadow-[12px_12px_0px_#000] hover:bg-black transition-all flex items-center gap-6 disabled:opacity-50">
                       {isSaving ? <Loader2 className="w-5 h-5 animate-spin" /> : <SaveAll size={24} />}
                       <span>DEPLOY_MISSION_UPDATE</span>
                     </button>
                  </div>
               </motion.div>
            </div>
          )}

          {deleteId && (
            <div className="fixed inset-0 z-[250] flex items-center justify-center p-6">
               <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteId(null)} className="absolute inset-0 bg-gray-900/60 backdrop-blur-md" />
               <motion.div initial={{ scale: 0.9, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.9, opacity: 0 }} className="relative bg-white border-8 border-black p-12 max-w-lg w-full text-center shadow-[32px_32px_0px_#923524]">
                  <div className="w-24 h-24 bg-[#923524] border-4 border-black flex items-center justify-center mx-auto mb-10 shadow-[8px_8px_0px_#000] rotate-12">
                     <AlertCircle size={48} className="text-white" />
                  </div>
                  <h3 className="text-4xl font-black italic uppercase tracking-tighter text-[#2f2f2f] mb-4">PURGE_MISSION?</h3>
                  <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest leading-relaxed mb-12 italic border-l-4 border-black/5 pl-4">
                     Peringatan: Data akan dihapus secara permanen dari server utama. Anda tidak dapat membatalkan tindakan ini.
                  </p>
                  <div className="flex gap-6">
                     <button onClick={() => setDeleteId(null)} className="flex-1 py-5 bg-white border-4 border-black text-black font-black italic uppercase text-xs shadow-[6px_6px_0px_#2f2f2f] hover:bg-[#fff9e5] transition-all">ABORT</button>
                     <button onClick={() => handleDelete(deleteId)} className="flex-1 py-5 bg-[#923524] text-white border-4 border-black font-black italic uppercase text-xs shadow-[6px_6px_0px_#2f2f2f] hover:bg-black transition-all">TERMINATE_FILE</button>
                  </div>
               </motion.div>
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
