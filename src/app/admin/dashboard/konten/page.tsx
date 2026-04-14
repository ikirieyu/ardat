"use client";

import { useState, useEffect } from "react";
import { useSettings } from "@/lib/settings-store";
import { Button, Input, Textarea, Select } from "@/components/ui";
import { Save, Eye, Image as ImageIcon, Trash2, Plus, GripVertical, SaveAll, Zap, Target, Shield, Radio, ChevronRight, Activity } from "lucide-react";
import toast from "react-hot-toast";
import { uploadImageToStorage } from "@/lib/api";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";

type PageType = "home" | "about" | "contact" | "footer";

interface ContentSection {
  id: string;
  page: PageType;
  section: string;
  key: string;
  value: string;
  type: "text" | "textarea" | "image" | "rich";
  order: number;
  label: string;
  description?: string;
}

const DEFAULT_SECTIONS: ContentSection[] = [
  // Home Page
  { id: "home-hero-title", page: "home", section: "hero", key: "heroTitle", value: "", type: "text", order: 1, label: "Judul Hero", description: "Judul utama di halaman beranda" },
  { id: "home-hero-subtitle", page: "home", section: "hero", key: "heroSubtitle", value: "", type: "textarea", order: 2, label: "Subtitle Hero", description: "Deskripsi singkat di bawah judul" },
  { id: "home-hero-image", page: "home", section: "hero", key: "heroImage", value: "", type: "image", order: 3, label: "Gambar Hero", description: "Gambar utama halaman beranda" },
  { id: "home-about-title", page: "home", section: "about", key: "homeAboutTitle", value: "", type: "text", order: 4, label: "Judul About Section", description: "Judul section tentang kami di beranda" },
  { id: "home-about-desc-1", page: "home", section: "about", key: "homeAboutDescription1", value: "", type: "textarea", order: 5, label: "Deskripsi About 1", description: "Paragraf pertama about section" },
  { id: "home-about-desc-2", page: "home", section: "about", key: "homeAboutDescription2", value: "", type: "textarea", order: 6, label: "Deskripsi About 2", description: "Paragraf kedua about section" },

  // About Page
  { id: "about-hero-title", page: "about", section: "hero", key: "heroTitle", value: "", type: "text", order: 1, label: "Judul Hero About", description: "Judul halaman tentang kami" },
  { id: "about-hero-desc", page: "about", section: "hero", key: "heroDescription", value: "", type: "textarea", order: 2, label: "Deskripsi Hero About", description: "Deskripsi di bawah judul" },
  { id: "about-hero-image", page: "about", section: "hero", key: "heroImage", value: "", type: "image", order: 3, label: "Gambar Hero About", description: "Gambar halaman tentang kami" },
  { id: "about-history-title", page: "about", section: "history", key: "historyTitle", value: "", type: "text", order: 4, label: "Judul Sejarah", description: "Judul section sejarah" },
  { id: "about-history-desc-1", page: "about", section: "history", key: "historyDescription1", value: "", type: "textarea", order: 5, label: "Deskripsi Sejarah 1", description: "Paragraf pertama sejarah" },
  { id: "about-history-desc-2", page: "about", section: "history", key: "historyDescription2", value: "", type: "textarea", order: 6, label: "Deskripsi Sejarah 2", description: "Paragraf kedua sejarah" },
  { id: "about-history-image", page: "about", section: "history", key: "historyImage", value: "", type: "image", order: 7, label: "Gambar Sejarah", description: "Gambar section sejarah" },
  { id: "about-vision", page: "about", section: "vision", key: "vision", value: "", type: "textarea", order: 8, label: "Visi", description: "Visi organisasi" },

  // Contact
  { id: "contact-phone", page: "contact", section: "info", key: "phone", value: "", type: "text", order: 1, label: "Nomor Telepon", description: "Nomor telepon kontak" },
  { id: "contact-email", page: "contact", section: "info", key: "email", value: "", type: "text", order: 2, label: "Email", description: "Email kontak" },
  { id: "contact-address", page: "contact", section: "info", key: "address", value: "", type: "textarea", order: 3, label: "Alamat", description: "Alamat lengkap" },
  { id: "contact-map", page: "contact", section: "info", key: "mapUrl", value: "", type: "text", order: 4, label: "URL Google Maps", description: "Embed URL Google Maps" },

  // Footer
  { id: "footer-text", page: "footer", section: "info", key: "footerText", value: "", type: "textarea", order: 1, label: "Teks Footer", description: "Teks di footer" },
  { id: "footer-address", page: "footer", section: "info", key: "address", value: "", type: "textarea", order: 2, label: "Alamat Footer", description: "Alamat di footer" },
  { id: "footer-phone", page: "footer", section: "info", key: "phone", value: "", type: "text", order: 3, label: "Telepon Footer", description: "Telepon di footer" },
  { id: "footer-email", page: "footer", section: "info", key: "email", value: "", type: "text", order: 4, label: "Email Footer", description: "Email di footer" },
  { id: "footer-map", page: "footer", section: "info", key: "mapUrl", value: "", type: "text", order: 5, label: "URL Maps Footer", description: "Embed URL Google Maps di footer" },
];

export default function ContentManagementPage() {
  const { settings, saveSettings, loading: settingsLoading } = useSettings();
  const [activePage, setActivePage] = useState<PageType>("home");
  const [contentValues, setContentViewValues] = useState<Record<string, string>>({});
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState<string | null>(null);

  useEffect(() => {
    if (!settingsLoading) {
      const values: Record<string, string> = {};
      DEFAULT_SECTIONS.forEach((section) => {
        const source = getSettingsSource(section.page, section.key);
        values[section.id] = source || "";
      });
      setContentViewValues(values);
    }
  }, [settingsLoading, settings]);

  const getSettingsSource = (page: PageType, key: string): string => {
    switch (page) {
      case "home": return (settings.homeContent as any)?.[key] || "";
      case "about": return (settings.aboutContent as any)?.[key] || "";
      case "contact": return (settings.contact as any)?.[key] || (settings.footerContent as any)?.[key] || "";
      case "footer": return (settings.footerContent as any)?.[key] || "";
      default: return "";
    }
  };

  const handleInputChange = (id: string, value: string) => {
    setContentViewValues((prev) => ({ ...prev, [id]: value }));
  };

  const handleImageUpload = async (id: string, file: File) => {
    setUploadingImage(id);
    try {
      const fileName = `content/${Date.now()}-${file.name}`;
      const url = await uploadImageToStorage(file, fileName);
      if (url) {
        handleInputChange(id, url);
        toast.success("Gambar berhasil diupload");
      }
    } catch (error) { toast.error("Gagal upload gambar"); }
    finally { setUploadingImage(null); }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      const homeContent = { ...settings.homeContent };
      const aboutContent = { ...settings.aboutContent };
      const footerContent = { ...settings.footerContent };
      const contact = { ...settings.contact };

      DEFAULT_SECTIONS.forEach((section) => {
        const value = contentValues[section.id] || "";
        switch (section.page) {
          case "home": (homeContent as any)[section.key] = value; break;
          case "about": (aboutContent as any)[section.key] = value; break;
          case "footer": (footerContent as any)[section.key] = value; break;
          case "contact": (contact as any)[section.key] = value; (footerContent as any)[section.key] = value; break;
        }
      });

      await saveSettings({ ...settings, homeContent, aboutContent, footerContent, contact });
      toast.success("Konten berhasil disimpan");
    } catch (error) { toast.error("Gagal menyimpan konten"); }
    finally { setSaving(false); }
  };

  const pageSections = DEFAULT_SECTIONS.filter((s) => s.page === activePage).sort((a, b) => a.order - b.order);

  const pageOptions = [
    { value: "home", label: "BERANDA", icon: Zap },
    { value: "about", label: "TENTANG", icon: Shield },
    { value: "contact", label: "KONTAK", icon: Radio },
    { value: "footer", label: "FOOTER", icon: Target },
  ];

  const inputStyle = "bg-[#fff9e5] border-4 border-black px-6 py-4 font-black italic uppercase text-xs focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] focus:shadow-none transition-all placeholder:text-gray-300 text-black placeholder:italic";

  const renderField = (section: ContentSection) => {
    const value = contentValues[section.id] || "";

    switch (section.type) {
      case "image":
        return (
          <div className="space-y-4">
            {value && (
              <div className="relative aspect-video border-8 border-black shadow-[12px_12px_0px_rgba(0,0,0,0.1)] overflow-hidden group">
                <img src={value} alt={section.label} className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-500" />
                <button
                  onClick={() => handleInputChange(section.id, "")}
                  className="absolute top-4 right-4 p-3 bg-[#923524] text-white border-4 border-black hover:bg-black transition-colors shadow-[4px_4px_0px_#000]"
                >
                  <Trash2 size={20} />
                </button>
              </div>
            )}
            <div className="flex flex-col sm:flex-row gap-4">
              <label className="flex-1">
                <input
                  type="file" accept="image/*" className="hidden"
                  onChange={(e) => { const file = e.target.files?.[0]; if (file) handleImageUpload(section.id, file); }}
                  disabled={uploadingImage === section.id}
                />
                <div className="w-full flex items-center justify-center gap-4 bg-white border-4 border-black px-6 py-4 font-black italic uppercase text-xs shadow-[6px_6px_0px_#000] hover:bg-[#2b7b82] hover:text-white cursor-pointer transition-all active:translate-y-1 active:shadow-none text-black">
                   <ImageIcon size={18} />
                   {uploadingImage === section.id ? "SYMBOLS_UPLOADING..." : "UPLOAD_MODULE_SYMBOL"}
                </div>
              </label>
              <div className="flex-[2] relative group">
                 <input
                   placeholder="OR_PASTE_URL_MANIFEST..."
                   value={value}
                   onChange={(e) => handleInputChange(section.id, e.target.value)}
                   className={cn(inputStyle, "w-full")}
                 />
                 <Activity size={16} className="absolute right-4 top-1/2 -translate-y-1/2 text-[#00be9c] animate-pulse pointer-events-none" />
              </div>
            </div>
          </div>
        );

      case "textarea":
        return (
          <textarea
            value={value}
            onChange={(e) => handleInputChange(section.id, e.target.value)}
            rows={4}
            placeholder={`INPUT_${section.key.toUpperCase()}_DATA...`}
            className={cn(inputStyle, "w-full resize-none min-h-[120px]")}
          />
        );

      default:
        return (
          <input
            value={value}
            onChange={(e) => handleInputChange(section.id, e.target.value)}
            placeholder={`INPUT_${section.key.toUpperCase()}_DATA...`}
            className={cn(inputStyle, "w-full")}
          />
        );
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white pt-10 pb-40 px-6 overflow-hidden selection:bg-[#00be9c]/30 -m-6 lg:-m-10">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none -z-10" />

      <div className="max-w-6xl mx-auto space-y-12 relative z-10">
        
        {/* Header: Tactical Control */}
        <header className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-10 border-b-8 border-black pb-12">
           <div className="space-y-4">
              <span className="bg-[#2b7b82] text-white px-8 py-2 border-4 border-black font-black italic uppercase text-[10px] tracking-widest -skew-x-12 shadow-[6px_6px_0px_#000]">
                 MANIFEST_CONTROL_CENTRAL
              </span>
              <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.75] text-white">
                 EDITORIAL <span className="text-[#00be9c]">UNIT</span>
              </h1>
              <p className="max-w-xl font-black italic uppercase text-xs text-gray-400 tracking-[0.3em] leading-relaxed">
                 Otoritas penuh untuk memodifikasi narasi publik, simbol visual, dan arsitektur informasi ARDAT.
              </p>
           </div>
           
           <button 
             onClick={handleSave} 
             disabled={saving}
             className="px-12 py-5 bg-[#923524] text-white border-8 border-black font-black italic uppercase text-sm tracking-widest shadow-[12px_12px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-4 group disabled:opacity-50"
           >
              {saving ? "SAVING_MANIFEST..." : (
                <>
                   SYNC_DEPLOYMENT <SaveAll size={20} className="group-hover:rotate-12 transition-transform" />
                </>
              )}
           </button>
        </header>

        {/* Tactical Nav: Page Selection */}
        <div className="flex flex-wrap items-center gap-4">
           {pageOptions.map((opt) => (
             <button
               key={opt.value}
               onClick={() => setActivePage(opt.value as PageType)}
               className={cn(
                 "flex items-center gap-3 px-8 py-4 border-4 border-black font-black italic uppercase text-[11px] tracking-widest transition-all",
                 activePage === opt.value
                   ? "bg-[#00be9c] text-white shadow-[8px_8px_0px_#000] -translate-y-1"
                   : "bg-[#2a2a2a] text-gray-400 hover:text-white hover:bg-[#333]"
               )}
             >
                <opt.icon size={16} />
                {opt.label}
             </button>
           ))}
        </div>

        {/* Content Panels: Mission Modules */}
        <div className="grid gap-12">
           <AnimatePresence mode="wait">
             <motion.div
               key={activePage}
               initial={{ opacity: 0, x: -20 }}
               animate={{ opacity: 1, x: 0 }}
               exit={{ opacity: 0, x: 20 }}
               className="grid gap-8"
             >
                {pageSections.map((section) => (
                   <div key={section.id} className="group relative bg-[#2a2a2a] border-8 border-black p-10 shadow-[16px_16px_0px_#000] hover:shadow-[20px_20px_0px_#2b7b82] transition-all">
                      <div className="absolute top-0 right-0 p-4 border-l-4 border-b-4 border-black bg-[#1a1a1a] text-[#00be9c] font-black italic text-[9px] uppercase tracking-widest">
                         SEC_{section.key.substring(0, 4).toUpperCase()}
                      </div>
                      
                      <div className="flex flex-col lg:flex-row gap-10">
                         <div className="lg:w-1/3 space-y-4">
                            <div className="flex items-center gap-3">
                               <div className="w-10 h-10 bg-[#2b7b82] text-white border-2 border-black flex items-center justify-center shrink-0">
                                  <Activity size={20} />
                               </div>
                               <h3 className="text-2xl font-black italic uppercase tracking-tighter text-white leading-none">
                                  {section.label}
                               </h3>
                            </div>
                            <p className="text-[10px] font-black uppercase text-gray-500 leading-relaxed tracking-widest italic border-l-4 border-[#00be9c]/20 pl-4">
                               // {section.description || "MANIFEST_DATA_EXPLANATION_REQUIRED"}
                            </p>
                            <div className="hidden lg:block pt-10">
                               <Radio size={48} className="text-[#00be9c]/10 group-hover:text-[#00be9c]/30 transition-colors" />
                            </div>
                         </div>
                         
                         <div className="lg:w-2/3">
                            <div className="relative border-4 border-black p-4 bg-black/5 shadow-inner">
                               {renderField(section)}
                            </div>
                         </div>
                      </div>
                   </div>
                ))}
             </motion.div>
           </AnimatePresence>
        </div>

        {/* Global Preview Terminal */}
        <footer className="pt-20 text-center">
           <button
             onClick={() => window.open("/", "_blank")}
             className="inline-flex items-center gap-4 px-10 py-5 bg-white border-4 border-black text-black font-black italic uppercase text-xs shadow-[8px_8px_0px_#2f2f2f] hover:bg-[#fff9e5] hover:-translate-y-1 transition-all group"
           >
              <Eye size={20} className="text-[#2b7b82] group-hover:scale-125 transition-transform" /> 
              OPEN_MISSION_PREVIEW
           </button>
        </footer>
      </div>
    </div>
  );
}
