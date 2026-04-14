"use client";

import { useState, useEffect } from "react";
import { useSettings } from "@/lib/settings-store";
import { 
  Save, Home, Layout, Plus, Trash2, 
  ArrowUp, ArrowDown, Monitor, Sparkles, LayoutPanelTop,
  Target, Zap, MousePointer2, Loader2,
  ArrowRight, Info, Settings, ChevronRight
} from "lucide-react";
import AutoTextarea from "@/components/ui/AutoTextarea";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { toast } from "react-hot-toast";

// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden flex flex-col transition-all";
const cardHeaderClass = "px-10 py-6 border-b-4 border-black flex items-center gap-4 bg-[#1a1a1a]";
const cardTitleClass = "text-xs font-black text-[#00be9c] uppercase tracking-widest italic";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-600 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export default function AdminBerandaPage() {
  const { settings, saveSettings, mounted } = useSettings();
  const [localSettings, setLocalSettings] = useState(settings);
  const [activeTab, setActiveTab] = useState<"hero" | "about" | "features">("hero");
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (mounted) {
      setLocalSettings(settings);
    }
  }, [settings, mounted]);

  if (!mounted) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-6 text-gray-400">
      <Loader2 className="w-12 h-12 animate-spin text-[#00be9c]" />
      <p className="text-[10px] font-black uppercase tracking-[0.4em] italic animate-pulse">Synchronizing Tactical Data...</p>
    </div>
  );

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await saveSettings(localSettings);
      toast.success("BERANDA_MANIFEST_UPDATED");
    } catch (e) {
      toast.error("DEPLOYMENT_FAILURE");
    } finally {
      setIsSaving(false);
    }
  };

  const updateHomeContent = (updates: any) => {
    setLocalSettings({
      ...localSettings,
      homeContent: {
        ...localSettings.homeContent,
        ...updates
      }
    });
  };

  const handleAddFeature = () => {
    const newFeature = {
      icon: "Star",
      title: "NEW MISSION",
      description: "Enter mission objectives here..."
    };
    updateHomeContent({
      features: [...(localSettings.homeContent?.features || []), newFeature]
    });
  };

  const handleRemoveFeature = (index: number) => {
    if (!localSettings?.homeContent?.features) return;
    const newFeatures = localSettings.homeContent.features.filter((_: any, i: number) => i !== index);
    updateHomeContent({ features: newFeatures });
  };

  const handleMoveFeature = (index: number, direction: "up" | "down") => {
    if (!localSettings?.homeContent?.features) return;
    const newFeatures = [...localSettings.homeContent.features];
    const targetIndex = direction === "up" ? index - 1 : index + 1;
    if (targetIndex >= 0 && targetIndex < newFeatures.length) {
      [newFeatures[index], newFeatures[targetIndex]] = [newFeatures[targetIndex], newFeatures[index]];
      updateHomeContent({ features: newFeatures });
    }
  };

  const handleUpdateFeature = (index: number, updates: any) => {
    if (!localSettings?.homeContent?.features) return;
    const newFeatures = localSettings.homeContent.features.map((f: any, i: number) => 
      i === index ? { ...f, ...updates } : f
    );
    updateHomeContent({ features: newFeatures });
  };

  const tabs = [
    { id: "hero", label: "Sector: Hero Banner", icon: Monitor },
    { id: "about", label: "Sector: About Intel", icon: Info },
    { id: "features", label: "Sector: Ops Features", icon: LayoutPanelTop }
  ];

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white p-6 md:p-10 -m-6 lg:-m-10 relative">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10">
        
        {/* Header: Tactical Control */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 border-b-8 border-black pb-12">
          <div className="space-y-4">
            <span className="bg-[#2b7b82] text-white px-8 py-2 border-4 border-black font-black italic uppercase text-[10px] tracking-widest -skew-x-12 shadow-[6px_6px_0px_#000]">
               MANIFEST_COMMAND_UNIT
            </span>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.75] text-white">
               KUSTOMISASI <span className="text-[#00be9c]">BERANDA</span>
            </h1>
            <p className="max-w-xl font-black italic uppercase text-xs text-gray-500 tracking-[0.3em] leading-relaxed">
               Modifikasi narasi garis depan. Kelola pesan pembuka dan modul fitur utama ARDAT.
            </p>
          </div>

          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full md:w-auto px-12 py-5 bg-[#00be9c] text-white border-8 border-black font-black italic uppercase text-sm tracking-widest shadow-[12px_12px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 group disabled:grayscale"
          >
            {isSaving ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6 border-2 border-white/20 p-1" />}
            {isSaving ? "SAVING..." : "COMMIT_MANIFEST"}
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-[300px_1fr] gap-12 items-start">
          {/* Sidebar Navigation */}
          <div className="space-y-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "w-full flex items-center justify-between p-6 border-4 border-black font-black italic uppercase text-[11px] tracking-widest transition-all text-left",
                  activeTab === tab.id 
                    ? "bg-[#00be9c] text-white shadow-[8px_8px_0px_#000] -translate-y-1" 
                    : "bg-[#2a2a2a] text-gray-500 hover:text-white hover:bg-[#333]"
                )}
              >
                <div className="flex items-center gap-4">
                  <tab.icon className={cn("w-5 h-5", activeTab === tab.id ? "text-white" : "text-gray-600")} />
                  <span>{tab.label}</span>
                </div>
                <ChevronRight className={cn("w-4 h-4 transition-all", activeTab === tab.id ? "translate-x-0" : "-translate-x-2 opacity-0")} />
              </button>
            ))}
            
          </div>

          {/* Main Content Area */}
          <div className={cn(cardClass)}>
            <div className={cardHeaderClass}>
               <div className="w-10 h-10 bg-[#2b7b82] text-white border-2 border-black flex items-center justify-center shrink-0">
                  <Settings size={20} />
               </div>
               <h3 className={cardTitleClass}>MODIFICATION_WORKSPACE / {activeTab?.toUpperCase()}</h3>
            </div>
            
            <div className="p-10">
              <AnimatePresence mode="wait">
                {activeTab === "hero" && (
                  <motion.div key="hero" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-10">
                     <div className="space-y-8">
                        <div className="space-y-2">
                          <label className={labelClass}>Judul Utama Banner (Header Manifest)</label>
                          <AutoTextarea 
                            value={localSettings.homeContent?.heroTitle || ""}
                            onChange={(val: string) => updateHomeContent({ heroTitle: val })}
                            className="w-full min-h-[100px] p-6 bg-[#1a1a1a] border-4 border-black text-2xl font-black italic uppercase text-white placeholder:text-gray-800 focus:outline-none focus:border-[#00be9c] shadow-[6px_6px_0px_#000] transition-all resize-none"
                          />
                        </div>
                        <div className="space-y-2">
                          <label className={labelClass}>Narasi Sub-judul (Mission Objective)</label>
                          <AutoTextarea 
                            value={localSettings.homeContent?.heroSubtitle || ""}
                            onChange={(val: string) => updateHomeContent({ heroSubtitle: val })}
                            className="w-full min-h-[120px] p-6 bg-[#1a1a1a] border-4 border-black text-sm font-black italic uppercase text-[#00be9c] placeholder:text-gray-800 focus:outline-none focus:border-[#00be9c] shadow-[6px_6px_0px_#000] transition-all resize-none"
                          />
                        </div>
                     </div>
                  </motion.div>
                )}

                {activeTab === "about" && (
                  <motion.div key="about" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                     <div className="space-y-6">
                        <div className="space-y-2">
                           <label className={labelClass}>Header Intelligence Section</label>
                           <input type="text" value={localSettings.homeContent?.homeAboutTitle || ""} onChange={(e) => updateHomeContent({ homeAboutTitle: e.target.value })} className={cn(inputClass, "text-xl")} />
                        </div>
                        <div className="grid md:grid-cols-2 gap-8">
                           <div className="space-y-2">
                              <label className={labelClass}>Primary Intelligence Paragraph</label>
                              <AutoTextarea value={localSettings.homeContent?.homeAboutDescription1 || ""} onChange={(val) => updateHomeContent({ homeAboutDescription1: val })} className={cn(inputClass, "min-h-[200px] resize-none")} />
                           </div>
                           <div className="space-y-2">
                              <label className={labelClass}>Secondary Information Deck</label>
                              <AutoTextarea value={localSettings.homeContent?.homeAboutDescription2 || ""} onChange={(val) => updateHomeContent({ homeAboutDescription2: val })} className={cn(inputClass, "min-h-[200px] resize-none")} />
                           </div>
                        </div>
                     </div>
                  </motion.div>
                )}

                {activeTab === "features" && (
                  <motion.div key="features" initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} className="space-y-8">
                     <div className="flex justify-between items-center bg-black/20 p-6 border-x-4 border-[#00be9c]">
                        <h3 className="text-[11px] font-black uppercase tracking-[0.3em] text-[#00be9c]">MISSION_MODULE_STACK</h3>
                        <button onClick={handleAddFeature} className="px-6 py-3 bg-[#00be9c] text-white border-4 border-black font-black italic uppercase text-[9px] shadow-[4px_4px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-3">
                          <Plus className="w-4 h-4" /> DEPLOY_NEW_MODULE
                        </button>
                     </div>
                     
                     <div className="space-y-6 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
                        {(localSettings.homeContent?.features || []).map((feature: any, index: number) => (
                          <div key={index} className="p-8 bg-[#1a1a1a] border-4 border-black relative group transition-all hover:border-[#00be9c]">
                             <div className="absolute top-0 right-0 p-3 bg-black/40 text-[9px] font-black italic text-gray-500">
                                MODULE_ID_{index + 1}
                             </div>
                             <div className="flex gap-8 items-start">
                                <div className="flex flex-col gap-2 items-center shrink-0 pt-4">
                                   <button onClick={() => handleMoveFeature(index, "up")} disabled={index === 0} className="w-10 h-10 border-2 border-black bg-[#2a2a2a] flex items-center justify-center text-gray-500 hover:text-[#00be9c] disabled:opacity-20"><ArrowUp className="w-5 h-5" /></button>
                                   <button onClick={() => handleMoveFeature(index, "down")} disabled={index === (localSettings.homeContent?.features.length - 1)} className="w-10 h-10 border-2 border-black bg-[#2a2a2a] flex items-center justify-center text-gray-500 hover:text-[#00be9c] disabled:opacity-20"><ArrowDown className="w-5 h-5" /></button>
                                </div>
                                <div className="flex-1 space-y-6">
                                   <div className="space-y-2">
                                      <label className={labelClass}>Module Identifier</label>
                                      <input type="text" value={feature.title} onChange={(e) => handleUpdateFeature(index, { title: e.target.value })} className={cn(inputClass, "font-black text-[#00be9c]")} placeholder="Title..." />
                                   </div>
                                   <div className="space-y-2">
                                      <label className={labelClass}>Operational Description</label>
                                      <AutoTextarea value={feature.description} onChange={(val) => handleUpdateFeature(index, { description: val })} className={cn(inputClass, "text-[11px] min-h-[80px] normal-case bg-black/10")} placeholder="Description..." />
                                   </div>
                                </div>
                                <button onClick={() => handleRemoveFeature(index)} className="mt-14 w-12 h-12 bg-[#923524] text-white border-4 border-black shadow-[4px_4px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center"><Trash2 size={20} /></button>
                             </div>
                          </div>
                        ))}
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
