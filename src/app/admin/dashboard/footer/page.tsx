"use client";

import { useState, useEffect } from "react";
import { useSettings } from "@/lib/settings-store";
import { 
  Save, Layout, MapPin, Phone, Mail, Globe, 
  Loader2, Sparkles, MousePointer2, 
  ArrowRight, Link as LinkIcon, ExternalLink
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { toast } from "react-hot-toast";

// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden flex flex-col transition-all";
const cardHeaderClass = "px-10 py-6 border-b-4 border-black flex items-center gap-4 bg-[#1a1a1a]";
const cardTitleClass = "text-xs font-black text-[#00be9c] uppercase tracking-widest italic";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export default function AdminFooterPage() {
  const { settings, saveSettings, mounted } = useSettings();
  const [localSettings, setLocalSettings] = useState<any>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [activeTab, setActiveTab] = useState<"general" | "social" | "links">("general");

  useEffect(() => {
    if (mounted && settings) {
      setLocalSettings(JSON.parse(JSON.stringify(settings)));
    }
  }, [settings, mounted]);

  if (!mounted || !localSettings) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-6 text-gray-400">
      <Loader2 className="w-12 h-12 animate-spin text-[#00be9c]" />
      <p className="text-[10px] font-black uppercase tracking-[0.4em] italic animate-pulse">Syncing Communication Nodes...</p>
    </div>
  );

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveSettings(localSettings);
      toast.success("FOOTER_MANIFEST_SYNCHRONIZED");
    } catch (e) {
      toast.error("DEPLOYMENT_FAILURE");
    } finally {
      setIsSaving(false);
    }
  };

  const updateFooterContent = (updates: any) => {
    setLocalSettings({
      ...localSettings,
      footerContent: {
        ...localSettings.footerContent,
        ...updates
      }
    });
  };

  const updateSocial = (id: string, field: string, value: string) => {
    const newSocials = localSettings.footerContent.socials.map((s: any) => 
      s.id === id ? { ...s, [field]: value } : s
    );
    updateFooterContent({ socials: newSocials });
  };

  const addSocial = () => {
    const newId = `social-${Date.now()}`;
    const newSocials = [
      ...(localSettings.footerContent.socials || []),
      { id: newId, platform: "NEW_PLATFORM", url: "https://" }
    ];
    updateFooterContent({ socials: newSocials });
  };

  const removeSocial = (id: string) => {
    const newSocials = localSettings.footerContent.socials.filter((s: any) => s.id !== id);
    updateFooterContent({ socials: newSocials });
  };

  const TABS = [
    { id: "general", label: "Sector: Contact Intel", icon: MapPin },
    { id: "social", label: "Sector: Digital Branding", icon: Globe },
  ] as const;

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white p-6 md:p-10 -m-6 lg:-m-10 relative">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10">
        
        {/* Header: Tactical Control */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 border-b-8 border-black pb-12">
          <div className="space-y-4">
            <span className="bg-[#2b7b82] text-white px-8 py-2 border-4 border-black font-black italic uppercase text-[10px] tracking-widest -skew-x-12 shadow-[6px_6px_0px_#000]">
               MANIFEST_COMM_CONSOLE
            </span>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.75] text-white">
               PENGATURAN <span className="text-[#00be9c]">FOOTER</span>
            </h1>
            <p className="max-w-xl font-black italic uppercase text-xs text-gray-500 tracking-[0.3em] leading-relaxed">
               Navigasi, korespondensi resmi, dan integrasi digital Karang Taruna ARDAT di sektor teritorial bawah.
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full md:w-auto px-12 py-5 bg-[#00be9c] text-white border-8 border-black font-black italic uppercase text-sm tracking-widest shadow-[12px_12px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 group disabled:grayscale"
          >
            {isSaving ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6 border-2 border-white/20 p-1" />}
            <span>{isSaving ? "SYNCHRONIZING..." : "COMMIT_FOOTER_DATA"}</span>
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-12 items-start">
          {/* Sidebar Navigation */}
          <div className="space-y-4">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id as any)}
                  className={cn(
                    "w-full flex items-center justify-between p-6 border-4 border-black font-black italic uppercase text-[11px] tracking-widest transition-all text-left",
                    isActive 
                      ? "bg-[#00be9c] text-white shadow-[8px_8px_0px_#000] -translate-y-1" 
                      : "bg-[#2a2a2a] text-gray-500 hover:text-white hover:bg-[#333]"
                  )}
                >
                  <div className="flex items-center gap-4">
                    <Icon className={cn("w-5 h-5", isActive ? "text-white" : "text-gray-600")} />
                    <span>{tab.label}</span>
                  </div>
                </button>
              )
            })}
            

          </div>

          {/* Content Area */}
          <div className={cn(cardClass)}>
            <div className={cardHeaderClass}>
               <div className="w-10 h-10 bg-[#2b7b82] text-white border-2 border-black flex items-center justify-center shrink-0">
                  <Layout size={20} />
               </div>
               <div className="flex-1 flex items-center justify-between">
                  <h3 className={cardTitleClass}>MODIFICATION_WORKSPACE / {activeTab?.toUpperCase()}</h3>
                  {activeTab === "social" && (
                    <button 
                      onClick={addSocial}
                      className="px-4 py-2 bg-[#00be9c] text-white border-2 border-black font-black italic uppercase text-[9px] shadow-[4px_4px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                    >
                      + ADD_SOCIAL_NODE
                    </button>
                  )}
               </div>
            </div>
            
            <div className="p-10">
              <AnimatePresence mode="wait">
                {activeTab === "general" && (
                  <motion.div 
                     key="general" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                     className="space-y-8"
                  >
                     <div className="grid md:grid-cols-1 gap-8">
                        <div className="space-y-3">
                          <label className={labelClass}>Alamat Markas Operasional (Physical Address)</label>
                          <textarea 
                            value={localSettings.footerContent.address}
                            onChange={(e) => updateFooterContent({ address: e.target.value })}
                            className={cn(inputClass, "min-h-[120px] py-4 bg-black/10")}
                            placeholder="INPUT_STREET_ADDRESS_DATA..."
                          />
                        </div>
                        <div className="grid md:grid-cols-2 gap-8">
                           <div className="space-y-3">
                              <label className={labelClass}>Operational Hotlink (Phone/WA)</label>
                              <input type="text" value={localSettings.footerContent.phone} onChange={(e) => updateFooterContent({ phone: e.target.value })} className={inputClass} />
                           </div>
                           <div className="space-y-3">
                              <label className={labelClass}>Secure Communication Node (Email)</label>
                              <input type="email" value={localSettings.footerContent.email} onChange={(e) => updateFooterContent({ email: e.target.value })} className={inputClass} />
                           </div>
                        </div>
                     </div>
                  </motion.div>
                )}

                {activeTab === "social" && (
                   <motion.div 
                      key="social" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                      className="space-y-10"
                   >
                      <div className="grid md:grid-cols-1 gap-8">
                         {(localSettings.footerContent.socials || []).map((social: any) => (
                           <div key={social.id} className="p-8 bg-black/20 border-l-8 border-[#00be9c] space-y-6 relative group">
                             <button 
                               onClick={() => removeSocial(social.id)}
                               className="absolute top-4 right-4 p-2 bg-[#923524] text-white border-2 border-black opacity-0 group-hover:opacity-100 transition-all shadow-[4px_4px_0px_#000] hover:translate-x-0.5 hover:translate-y-0.5"
                             >
                                <ArrowRight className="w-3 h-3 rotate-45" /> 
                             </button>
                             <div className="grid md:grid-cols-3 gap-8">
                                <div className="space-y-2">
                                   <label className={labelClass}>COMM_PLATFORM</label>
                                   <select 
                                     value={social.platform} 
                                     onChange={(e) => updateSocial(social.id, "platform", e.target.value)} 
                                     className={cn(inputClass, "bg-black/40 appearance-none")} 
                                   >
                                      <option value="Instagram">INSTAGRAM</option>
                                      <option value="Facebook">FACEBOOK</option>
                                      <option value="Youtube">YOUTUBE</option>
                                      <option value="X">X (TWITTER)</option>
                                      <option value="Threads">THREADS</option>
                                      <option value="Tiktok">TIKTOK</option>
                                      <option value="Linkedin">LINKEDIN</option>
                                      <option value="Github">GITHUB</option>
                                      <option value="Whatsapp">WHATSAPP</option>
                                      <option value="Website">WEBSITE / OTHER</option>
                                   </select>
                                </div>
                                <div className="md:col-span-2 space-y-2">
                                   <label className={labelClass}>{social.platform || "NODE"} TARGET_UPLINK_URL</label>
                                   <input 
                                     type="text" 
                                     value={social.url} 
                                     onChange={(e) => updateSocial(social.id, "url", e.target.value)} 
                                     className={inputClass} 
                                   />
                                </div>
                             </div>
                           </div>
                         ))}
                         
                         {(localSettings.footerContent.socials || []).length === 0 && (
                            <div className="py-20 text-center border-4 border-dashed border-gray-800">
                               <p className="text-[10px] font-black uppercase text-gray-700 tracking-[0.5em] italic">NO_SOCIAL_NODES_DEPLOYED</p>
                            </div>
                         )}
                      </div>
                   </motion.div>
                )}


              </AnimatePresence>
            </div>
          </div>
        </div>


      </div>
    </div>
  );
}
