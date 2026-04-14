"use client";

import { useState, useRef, useEffect, useCallback, useMemo } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus, Pencil, Trash2, Calendar, Search, X, ArrowLeft,
  Bold, Italic, List, ListOrdered,
  Quote, ImageIcon, FileText, Eye, Heading2, Heading3, Newspaper,
  Save, Layout, Sparkles, Clock, User, Tag, Globe, ArrowRight,
  CheckCircle2, AlertCircle, Loader2, Filter, ChevronLeft, ChevronRight, ShieldCheck,
  Zap, Target, Shield, Activity, Crosshair, Bookmark, SaveAll,
  Monitor, Smartphone, Share2
} from "lucide-react";
import { formatDate, cn, slugify } from "@/lib/utils";
import { SafeImage } from "@/components/SafeImage";
import { fetchNews, addNews, updateNews, deleteNews } from "@/lib/api";
import { toast } from "react-hot-toast";
import { useIsMobile } from "@/hooks/use-is-mobile";
import { ImagePickerField } from "@/components/admin/ImagePickerField";

// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden flex flex-col transition-all";
const cardHeaderClass = "px-10 py-6 border-b-4 border-black flex items-center gap-4 bg-[#1a1a1a]";
const cardTitleClass = "text-xs font-black text-[#00be9c] uppercase tracking-widest italic";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

function TB({ icon: Icon, label, onMouseDown, active }: { icon: React.ElementType; label: string; onMouseDown: (e: React.MouseEvent) => void, active?: boolean }) {
  return (
    <button 
      type="button" 
      title={label} 
      onMouseDown={onMouseDown}
      className={cn(
        "w-10 h-10 flex items-center justify-center border-2 border-black transition-all active:scale-90",
        active ? "bg-[#00be9c] text-white shadow-[2px_2px_0px_#000]" : "bg-[#1a1a1a] text-gray-500 hover:text-white hover:bg-[#2b7b82]"
      )}
    >
      <Icon className="w-5 h-5" />
    </button>
  );
}

// ── Types ───────────────────────────────────────────────────
interface NewsForm {
  title: string;
  category: string;
  date: string;
  author: string;
  excerpt: string;
  content: string;
  tags: string;
  image: string;
}

const emptyForm: NewsForm = {
  title: "",
  category: "Kegiatan",
  date: new Date().toISOString().split("T")[0],
  author: "Admin",
  excerpt: "",
  content: "",
  tags: "",
  image: ""
};

export default function AdminBeritaPage() {
  const isMobile = useIsMobile();
  const [news, setNews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [previewArticle, setPreviewArticle] = useState<any | null>(null);
  const [form, setForm] = useState<NewsForm>(emptyForm);
  const [saving, setSaving] = useState(false);
  
  const editorRef = useRef<HTMLDivElement>(null);
  const savedRangeRef = useRef<Range | null>(null);

  const loadNews = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchNews();
      setNews(data);
    } catch (err) {
      toast.error("DATA_RETRIEVAL_FAILURE");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadNews();
  }, [loadNews]);

  const handleDelete = async (id: string) => {
    try {
      await deleteNews(id);
      toast.success("INTEL_PURGED");
      setDeleteId(null);
      loadNews();
    } catch (err) {
      toast.error("PURGE_FAILURE");
    }
  };

  const filtered = useMemo(() => {
     return news.filter((n) => n.title.toLowerCase().includes(search.toLowerCase()));
  }, [news, search]);

  const saveCursor = () => {
    savedRangeRef.current = null;
    const sel = window.getSelection();
    if (sel && sel.rangeCount > 0 && editorRef.current?.contains(sel.getRangeAt(0).commonAncestorContainer)) {
      savedRangeRef.current = sel.getRangeAt(0).cloneRange();
    }
  };

  const insertAtCursor = (html: string) => {
    const editor = editorRef.current;
    if (!editor) return;
    editor.focus();
    const sel = window.getSelection();
    if (!sel) return;
    if (savedRangeRef.current) {
      sel.removeAllRanges();
      sel.addRange(savedRangeRef.current);
    } 

    setTimeout(() => {
      document.execCommand("insertHTML", false, html.trim());
      syncFromEditor();
      savedRangeRef.current = null;
    }, 50);
  };

  const syncFromEditor = useCallback(() => {
    if (editorRef.current) {
      const html = editorRef.current.innerHTML;
      if (html !== form.content) {
        setForm((f) => ({ ...f, content: html }));
      }
    }
  }, [form.content]);

  const exec = (cmd: string, value?: string) => { 
    document.execCommand(cmd, false, value); 
    syncFromEditor(); 
  };

  const handleSave = async () => {
    if (!form.title) return toast.error("TITLE_REQUIRED");
    
    try {
      setSaving(true);
      const finalContent = editorRef.current ? editorRef.current.innerHTML : form.content;
      const payload = {
        title: form.title,
        category: form.category,
        date: form.date,
        author: form.author,
        excerpt: form.excerpt,
        content: finalContent,
        tags: form.tags.split(",").map(t => t.trim()).filter(t => t !== ""),
        image: form.image,
        slug: slugify(form.title),
      };

      if (editingId) {
        await updateNews(editingId, payload);
        toast.success("MANIFEST_UPDATED");
      } else {
        await addNews(payload);
        toast.success("TRANSMISSION_BROADCAST");
      }
      loadNews();
      setIsEditing(false);
    } catch (err) {
      toast.error("COMMIT_FAILURE");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white p-6 md:p-10 -m-6 lg:-m-10 relative">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10 pb-40">
        
        {/* Header: Tactical Control */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 border-b-8 border-black pb-12">
          <div className="space-y-4">
            <span className="bg-[#2b7b82] text-white px-8 py-2 border-4 border-black font-black italic uppercase text-[10px] tracking-widest -skew-x-12 shadow-[6px_6px_0px_#000]">
               EDITORIAL_OPS_UNIT
            </span>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.75] text-white">
               MANAJEMEN <span className="text-[#00be9c]">BERITA</span>
            </h1>
            <p className="max-w-xl font-black italic uppercase text-xs text-gray-500 tracking-[0.3em] leading-relaxed">
               Modulasi transmisi informasi publik, publikasi kegiatan, dan arsip digital ARDAT Tugujaya.
            </p>
          </div>
          
          <button 
            onClick={() => { setForm(emptyForm); setEditingId(null); setIsEditing(true); }}
            className="w-full md:w-auto px-12 py-5 bg-[#00be9c] text-white border-8 border-black font-black italic uppercase text-sm tracking-widest shadow-[12px_12px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 group"
          >
            <Plus className="w-6 h-6 border-2 border-white/20 p-1" />
            <span>INITIALIZE_NEW_ARTICLE</span>
          </button>
        </header>

        {!isEditing ? (
          <div className="space-y-10">
            {/* Search Terminal */}
            <div className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] relative group">
               <div className="relative">
                  <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-[#00be9c] w-5 h-5" />
                  <input 
                    type="text" 
                    placeholder="SEARCH_MANIFEST_BY_IDENTIFIER..." 
                    value={search} 
                    onChange={(e) => setSearch(e.target.value)}
                    className={cn(inputClass, "pl-16 bg-black/40")}
                  />
               </div>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {[1,2,3].map(i => <div key={i} className="h-80 bg-[#2a2a2a] border-8 border-black animate-pulse shadow-[12px_12px_0px_#000]" />)}
              </div>
            ) : filtered.length === 0 ? (
              <div className="p-32 border-8 border-black border-dashed bg-black/20 text-center shadow-[16px_16px_0px_#000]">
                <Newspaper className="w-20 h-20 text-gray-800 mx-auto mb-6" />
                <h3 className="text-2xl font-black italic text-gray-700 uppercase tracking-widest">NO_RECORDS_INDEXED</h3>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
                {filtered.map((n, i) => (
                  <motion.div 
                    key={n.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: i * 0.05 }}
                    className={cn(cardClass, "h-full hover:translate-x-1 hover:translate-y-1 hover:shadow-none cursor-pointer")}
                    onClick={() => { setForm({ ...n, tags: Array.isArray(n.tags) ? n.tags.join(", ") : (n.tags || "") }); setEditingId(n.id); setIsEditing(true); }}
                  >
                    <div className="relative aspect-[16/9] bg-black overflow-hidden group">
                       {(n.image || n.cover) && (
                         <SafeImage src={n.image || n.cover} alt={n.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-700" />
                       )}
                       <div className="absolute top-4 left-4 bg-[#00be9c] text-white border-4 border-black px-4 py-1 text-[9px] font-black italic uppercase tracking-widest -skew-x-12 shadow-[4px_4px_0px_#000]">
                          {n.category.toUpperCase()}
                       </div>
                       <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-4">
                          <button onClick={(e) => { e.stopPropagation(); setPreviewArticle(n); }} className="w-12 h-12 bg-white text-black border-4 border-black hover:bg-[#00be9c] hover:text-white transition-all"><Eye size={20} /></button>
                          <button onClick={(e) => { e.stopPropagation(); setDeleteId(n.id); }} className="w-12 h-12 bg-[#923524] text-white border-4 border-black hover:bg-black transition-all"><Trash2 size={20} /></button>
                       </div>
                    </div>
                    <div className="p-8 flex-1 flex flex-col justify-between">
                       <div className="space-y-3">
                          <div className="flex items-center gap-2 text-[9px] font-black italic text-[#00be9c] uppercase tracking-widest">
                             <Calendar size={12} /> {formatDate(n.date)}
                          </div>
                          <h3 className="text-xl font-black italic uppercase tracking-tighter text-white leading-tight group-hover:text-[#00be9c] transition-colors">{n.title}</h3>
                          <p className="text-[10px] font-black italic text-gray-500 line-clamp-2 uppercase tracking-tight leading-relaxed">
                             {n.excerpt || "PROPRIETARY_DATA_NO_DESCRIPTION"}
                          </p>
                       </div>
                       <div className="mt-8 pt-6 border-t border-black/20 flex items-center justify-between text-[8px] font-black uppercase text-gray-700 tracking-[0.2em] italic">
                          <span>AUTH: {n.author?.split(' ')[0] || "ADMIN"}</span>
                          <span>INDEX_{n.id.slice(0, 4)}</span>
                       </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Editor Layout */
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-12 items-start">
             {/* Left: Metadata Sidebar */}
             <div className="lg:col-span-1 space-y-10 order-2 lg:order-1">
                <div className={cardClass}>
                   <div className={cardHeaderClass}>
                      <Target className="w-5 h-5 text-[#00be9c]" />
                      <h3 className={cardTitleClass}>PROPERTIES</h3>
                   </div>
                   <div className="p-8 space-y-6">
                      <div className="space-y-2">
                        <label className={labelClass}>PUBLICATION_DATE</label>
                        <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className={inputClass} />
                      </div>
                      <div className="space-y-2">
                        <label className={labelClass}>CATEGORY_SECTOR</label>
                        <select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} className={inputClass}>
                           {["Kegiatan", "Pengumuman", "Informasi", "Prestasi"].map(c => <option key={c} value={c} className="bg-[#1a1a1a]">{c.toUpperCase()}</option>)}
                        </select>
                      </div>
                      <div className="space-y-2">
                        <label className={labelClass}>AUTHOR_IDENT</label>
                        <input type="text" value={form.author} onChange={(e) => setForm({ ...form, author: e.target.value })} className={inputClass} placeholder="ADMIN_OPS" />
                      </div>
                      <div className="space-y-2">
                        <label className={labelClass}>TAG_MANIFEST</label>
                        <input type="text" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} className={inputClass} placeholder="TAG1, TAG2, ..." />
                      </div>
                   </div>
                </div>

                <div className={cardClass}>
                   <div className={cardHeaderClass}>
                      <ImageIcon className="w-5 h-5 text-[#2b7b82]" />
                      <h3 className={cardTitleClass}>VISUAL_INTEL</h3>
                   </div>
                   <div className="p-8">
                      <ImagePickerField value={form.image} onChange={(url) => setForm({ ...form, image: url })} />
                   </div>
                </div>
                
                <button 
                   onClick={() => setIsEditing(false)} 
                   className="w-full py-5 bg-[#1a1a1a] border-4 border-black text-white font-black italic uppercase text-xs tracking-widest hover:bg-black transition-all flex items-center justify-center gap-4"
                >
                   <ArrowLeft size={18} /> BACK_TO_BASE
                </button>
             </div>

             {/* Right: Main Editor */}
             <div className="lg:col-span-3 space-y-10 order-1 lg:order-2">
                <div className={cardClass}>
                   <div className="p-12 space-y-10">
                      <div className="space-y-4">
                         <label className={labelClass}>PRIMARY_HEADLINE</label>
                         <input 
                            value={form.title} 
                            onChange={(e) => setForm({ ...form, title: e.target.value })} 
                            className={cn(inputClass, "text-4xl md:text-5xl font-black italic border-transparent bg-transparent shadow-none px-0 focus:border-b-[#00be9c] rounded-none")}
                            placeholder="INPUT_TRANSMISSION_TITLE..." 
                         />
                      </div>

                      <div className="space-y-4">
                         <label className={labelClass}>EXECUTIVE_SUMMARY</label>
                         <textarea 
                            value={form.excerpt} 
                            onChange={(e) => setForm({ ...form, excerpt: e.target.value })} 
                            className={cn(inputClass, "min-h-[100px] resize-none italic font-black text-gray-500 bg-black/10 border-dashed")} 
                            placeholder="INPUT_SHORT_INTEL_SUMMARY..." 
                         />
                      </div>

                      {/* Content Terminal */}
                      <div className="space-y-4">
                         <label className={labelClass}>CORE_TRANSMISSION_DATA</label>
                         <div className="border-8 border-black">
                            {/* Toolbar */}
                            <div className="bg-black p-4 flex flex-wrap gap-2 border-b-4 border-black">
                               <TB icon={Bold} label="Bold" onMouseDown={(e) => { e.preventDefault(); exec('bold'); }} />
                               <TB icon={Italic} label="Italic" onMouseDown={(e) => { e.preventDefault(); exec('italic'); }} />
                               <div className="w-px h-8 bg-gray-800 mx-2" />
                               <TB icon={Heading2} label="H2" onMouseDown={(e) => { e.preventDefault(); exec('formatBlock', 'h2'); }} />
                               <TB icon={Heading3} label="H3" onMouseDown={(e) => { e.preventDefault(); exec('formatBlock', 'h3'); }} />
                               <div className="w-px h-8 bg-gray-800 mx-2" />
                               <TB icon={List} label="Bullet List" onMouseDown={(e) => { e.preventDefault(); exec('insertUnorderedList'); }} />
                               <TB icon={ListOrdered} label="Numbered List" onMouseDown={(e) => { e.preventDefault(); exec('insertOrderedList'); }} />
                               <TB icon={Quote} label="Blockquote" onMouseDown={(e) => { e.preventDefault(); exec('formatBlock', 'blockquote'); }} />
                               <div className="flex-1" />
                               <button 
                                 type="button"
                                 onClick={() => {
                                    saveCursor();
                                    const url = prompt("IMAGE_URL_MANIFEST:");
                                    if (url) insertAtCursor(`<img src="${url}" class="w-full rounded-2xl my-8 border-4 border-black" />`);
                                 }}
                                 className="px-4 bg-[#2b7b82] text-white text-[10px] font-black italic uppercase tracking-widest border-2 border-black hover:bg-white hover:text-black transition-all"
                               >
                                  + INSERT_IMAGE
                               </button>
                            </div>

                            {/* Editable Area */}
                            <div 
                               ref={editorRef}
                               contentEditable
                               onBlur={syncFromEditor}
                               onInput={syncFromEditor}
                               onMouseUp={saveCursor}
                               className="min-h-[600px] p-12 bg-white text-black font-bold text-lg leading-relaxed focus:outline-none prose max-w-none prose-teal selection:bg-[#00be9c]/20"
                               dangerouslySetInnerHTML={{ __html: form.content }}
                            />
                         </div>
                      </div>

                      <div className="flex gap-6 pt-10 border-t-8 border-black">
                         <button 
                            onClick={handleSave} 
                            disabled={saving}
                            className="flex-1 py-6 bg-[#00be9c] text-white border-8 border-black font-black italic uppercase text-sm tracking-widest shadow-[12px_12px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 group disabled:grayscale"
                         >
                            {saving ? <Loader2 className="animate-spin" /> : <SaveAll className="w-6 h-6" />}
                            <span>{saving ? "SYNCING..." : editingId ? "COMMIT_ENCRYPTION" : "INITIALIZE_BROADCAST"}</span>
                         </button>
                         <button 
                            onClick={() => setPreviewArticle({ ...form, id: 'temp', date: new Date().toISOString() })}
                            className="px-12 py-6 bg-white text-black border-8 border-black font-black italic uppercase text-sm tracking-widest hover:bg-[#fff9e5] transition-all flex items-center justify-center gap-4"
                         >
                            <Eye size={24} className="text-[#2b7b82] group-hover:scale-125 transition-all" /> PREVIEW
                         </button>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        )}
      </div>

      <AnimatePresence>
        {deleteId && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteId(null)} className="absolute inset-0 bg-black/90 backdrop-blur-sm" />
             <motion.div initial={{ scale: 0.9, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.9, opacity: 0, y: 20 }} className="relative bg-[#2a2a2a] border-8 border-black p-10 max-w-md w-full text-center shadow-[24px_24px_0px_#000]">
                <div className="w-20 h-20 bg-black border-4 border-[#923524] rounded-none flex items-center justify-center mx-auto mb-6 rotate-6">
                   <AlertCircle className="w-10 h-10 text-[#923524]" />
                </div>
                <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter mb-4">PURGE_ARTICLE?</h3>
                <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.2em] mb-10 border-l-4 border-[#923524]/20 pl-4">Transmisi ini akan dihentikan dan data artikel akan dihapus permanen dari manifest publik.</p>
                <div className="flex gap-4">
                   <button onClick={() => setDeleteId(null)} className="flex-1 py-4 bg-[#1a1a1a] border-4 border-black text-white text-xs font-black italic uppercase tracking-widest hover:bg-black transition-all">ABORT</button>
                   <button onClick={() => handleDelete(deleteId)} className="flex-1 py-4 bg-[#923524] border-4 border-black text-white text-xs font-black italic uppercase tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">PURGE_NOW</button>
                </div>
             </motion.div>
          </div>
        )}
        {previewArticle && <PreviewModal article={previewArticle} onClose={() => setPreviewArticle(null)} />}
      </AnimatePresence>
    </div>
  );
}

function PreviewModal({ article, onClose }: { article: any; onClose: () => void }) {
  const [device, setDevice] = useState<"desktop" | "mobile">("desktop");

  return (
    <div className="fixed inset-0 z-[200] flex items-center justify-center p-0 md:p-10 lg:p-14">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose} className="absolute inset-0 bg-gray-950/90 backdrop-blur-2xl" />
      
      <motion.div 
        initial={{ y: "100%", opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: "100%", opacity: 0 }} 
        className="relative bg-[#1a1a1a] border-8 border-black w-full max-w-7xl h-full overflow-hidden shadow-[0_50px_100px_rgba(0,0,0,0.5)] flex flex-col"
      >
        <div className="bg-[#1a1a1a] px-10 py-6 border-b-8 border-black flex items-center justify-between shrink-0">
           <div className="flex items-center gap-5">
              <div className="w-12 h-12 bg-black border-4 border-[#00be9c] flex items-center justify-center rotate-3">
                 <Globe className="w-6 h-6 text-[#00be9c]" />
              </div>
              <div className="flex flex-col">
                 <h2 className="text-[11px] font-black text-white uppercase tracking-[0.3em] leading-none mb-1">LIVE_SIMULATION_MANIFEST</h2>
                 <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest">TRANSMISSION_PROTOCOL_V4.2</p>
              </div>
           </div>
           <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                 <button onClick={() => setDevice("desktop")} className={cn("px-6 py-2 border-4 border-black text-[9px] font-black uppercase tracking-widest transition-all", device === "desktop" ? "bg-[#00be9c] text-white shadow-[4px_4px_0px_#000]" : "bg-black text-gray-500 hover:text-white")}>
                    <Monitor className="w-3.5 h-3.5 inline mr-2" /> DESKTOP
                 </button>
                 <button onClick={() => setDevice("mobile")} className={cn("px-6 py-2 border-4 border-black text-[9px] font-black uppercase tracking-widest transition-all", device === "mobile" ? "bg-[#00be9c] text-white shadow-[4px_4px_0px_#000]" : "bg-black text-gray-500 hover:text-white")}>
                    <Smartphone className="w-3.5 h-3.5 inline mr-2" /> MOBILE
                 </button>
              </div>
              <div className="h-10 w-px bg-white/10 mx-2" />
              <button onClick={onClose} className="w-12 h-12 bg-[#923524] border-4 border-black text-white hover:bg-black transition-all flex items-center justify-center shadow-[4px_4px_0px_#000]"><X className="w-6 h-6" /></button>
           </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-10 md:p-12 lg:p-20 bg-black halftone opacity-90 no-scrollbar">
           <div className={cn(
             "mx-auto transition-all duration-500 bg-white border-8 border-black shadow-[32px_32px_0px_rgba(0,0,0,0.5)] min-h-full overflow-hidden relative",
             device === "desktop" ? "max-w-4xl" : "max-w-sm"
           )}>
              {(article.image || article.cover) && (
                <div className="w-full aspect-video md:aspect-[21/9] bg-gray-100 overflow-hidden relative group border-b-8 border-black">
                  <SafeImage src={article.image || article.cover} alt="" className="w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                </div>
              )}
              <div className="p-12 md:p-20 lg:p-24 space-y-12 relative text-black">
                 <div className="space-y-8">
                    <div className="flex items-center gap-4">
                       <span className="px-6 py-2 bg-[#00be9c] text-white border-4 border-black text-[10px] font-black uppercase tracking-[0.3em] -skew-x-12 shadow-[4px_4px_0px_#000]">{article.category.toUpperCase()}</span>
                       <div className="h-1 bg-black flex-1" />
                    </div>
                    <h1 className="text-4xl md:text-6xl font-black text-black leading-[1.05] tracking-tighter uppercase italic">{article.title}</h1>
                    <div className="flex flex-wrap items-center gap-10 text-[10px] font-black text-gray-400 uppercase tracking-[0.25em] pb-10 border-b-4 border-black border-dashed">
                       <span className="flex items-center gap-3"><Calendar className="w-4 h-4 text-[#00be9c]" /> {formatDate(article.date)}</span>
                       <span className="flex items-center gap-3"><User className="w-4 h-4 text-[#00be9c]" /> AUTHORED_BY_{article.author || "ADMIN"}</span>
                    </div>
                 </div>
                 
                 <div className="prose prose-teal max-w-none text-black font-bold text-lg leading-[2] first-letter:text-7xl first-letter:font-black first-letter:text-[#00be9c] first-letter:mr-3 first-letter:float-left first-letter:leading-none" 
                   dangerouslySetInnerHTML={{ __html: article.content }} 
                 />
                 
                 <div className="pt-20 border-t-8 border-black flex items-center justify-between">
                    <div className="flex items-center gap-4">
                       <div className="w-12 h-12 bg-black border-4 border-black flex items-center justify-center rotate-6">
                          <Tag className="w-5 h-5 text-[#00be9c]" />
                       </div>
                       <p className="text-[9px] font-black text-gray-500 uppercase tracking-widest italic">{article.tags || "MANIFEST_GENERAL_DATA_TAG"}</p>
                    </div>
                    <div className="flex items-center gap-3">
                       <button className="w-10 h-10 bg-black text-[#00be9c] border-2 border-black flex items-center justify-center active:scale-90"><Share2 className="w-4 h-4" /></button>
                    </div>
                 </div>
              </div>
           </div>
        </div>
      </motion.div>
    </div>
  );
}
