"use client";

import { useState, useEffect } from "react";
import { 
  Info, Save, Edit3, Trash2, Plus, ArrowRight, CheckCircle2, 
  AlertCircle, Loader2, Sparkles, History as HistoryIcon,
  Target, ListChecks, Calendar, Image as ImageIcon,
  ChevronRight, Smartphone, Monitor, BarChart2, ShieldCheck, Activity,
  Type, Globe, Mail, MapPin, Phone, Trash
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { cn } from "@/lib/utils";
import { useSettings } from "@/lib/settings-store";
import { toast } from "react-hot-toast";
import { ImagePickerField } from "@/components/admin/ImagePickerField";

// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden flex flex-col transition-all";
const cardHeaderClass = "px-10 py-6 border-b-4 border-black flex items-center gap-4 bg-[#1a1a1a]";
const cardTitleClass = "text-xs font-black text-[#00be9c] uppercase tracking-widest italic";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export default function AdminAboutPage() {
  const { settings, saveSettings, mounted, loading: settingsLoading } = useSettings();
  const [isSaving, setIsSaving] = useState(false);
  const [localAboutContent, setLocalAboutContent] = useState<any>(null);

  useEffect(() => {
    if (mounted && settings && !localAboutContent) {
      setLocalAboutContent(JSON.parse(JSON.stringify(settings.aboutContent)));
    }
  }, [mounted, settings, localAboutContent]);

  if (!mounted || !localAboutContent) {
    return (
      <div className="h-[60vh] flex flex-col items-center justify-center gap-6 text-gray-400">
        <Loader2 className="w-12 h-12 animate-spin text-[#00be9c]" />
        <p className="text-[10px] font-black uppercase tracking-[0.4em] italic animate-pulse">Retrieving Intelligence Profiling...</p>
      </div>
    );
  }

  const handleUpdateField = (field: string, value: any) => {
    setLocalAboutContent((prev: any) => ({ ...prev, [field]: value }));
  };

  const handleSave = async () => {
    try {
      setIsSaving(true);
      await saveSettings({
        ...settings,
        aboutContent: localAboutContent
      });
      toast.success("ABOUT_INTEL_SYNCHRONIZED");
    } catch (error: any) {
      toast.error("DEPLOYMENT_FAILURE");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white p-6 md:p-10 -m-6 lg:-m-10 relative">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10">
        {/* Header: Tactical Control */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 border-b-8 border-black pb-12">
          <div className="space-y-4">
            <span className="bg-[#2b7b82] text-white px-8 py-2 border-4 border-black font-black italic uppercase text-[10px] tracking-widest -skew-x-12 shadow-[6px_6px_0px_#000]">
               MANIFEST_INTEL_REGISTRY
            </span>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.75] text-white">
               TENTANG <span className="text-[#00be9c]">ARDAT</span>
            </h1>
            <p className="max-w-xl font-black italic uppercase text-xs text-gray-500 tracking-[0.3em] leading-relaxed">
               Arsip sejarah, visi pembangunan, dan milestone operasional organisasi Tugujaya.
            </p>
          </div>
          
          <button 
            onClick={handleSave}
            disabled={isSaving}
            className="w-full md:w-auto px-12 py-5 bg-[#923524] text-white border-8 border-black font-black italic uppercase text-sm tracking-widest shadow-[12px_12px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 group disabled:grayscale"
          >
            {isSaving ? <Loader2 className="w-6 h-6 animate-spin" /> : <Save className="w-6 h-6 border-2 border-white/20 p-1" />}
            <span>{isSaving ? "SAVING..." : "COMMIT_CHANGES"}</span>
          </button>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Card 1: Banner & Hero */}
          <div className={cardClass}>
             <div className={cardHeaderClass}>
                <Sparkles className="w-6 h-6 text-[#00be9c]" />
                <h3 className={cardTitleClass}>Sector 01: Banner & Header Intel</h3>
             </div>
             <div className="p-10 space-y-8">
                <div className="space-y-3">
                   <label className={labelClass}>Hero Uplink Display (Main Image)</label>
                   <div className="border-4 border-black p-4 bg-black/20">
                      <ImagePickerField 
                        value={localAboutContent.heroImage}
                        onChange={(url) => handleUpdateField("heroImage", url)}
                        aspect="21/9"
                      />
                   </div>
                </div>
                <div className="space-y-3">
                   <label className={labelClass}>Operational Headline</label>
                   <input 
                     className={inputClass}
                     value={localAboutContent.heroTitle}
                     onChange={(e) => handleUpdateField("heroTitle", e.target.value)}
                     placeholder="INPUT_HEADLINE_DATA..."
                   />
                </div>
                <div className="space-y-3">
                   <label className={labelClass}>Primary Intelligence Paragraph</label>
                   <textarea 
                     className={cn(inputClass, "min-h-[150px] resize-none")}
                     value={localAboutContent.heroDescription}
                     onChange={(e) => handleUpdateField("heroDescription", e.target.value)}
                     placeholder="INPUT_DESCRIPTION_DATA..."
                   />
                </div>
             </div>
          </div>

          {/* Card 2: Sejarah Organisasi */}
          <div className={cardClass}>
             <div className={cardHeaderClass}>
                <HistoryIcon className="w-6 h-6 text-[#2b7b82]" />
                <h3 className={cardTitleClass}>Sector 02: Legacy & History Archive</h3>
             </div>
             <div className="p-10 space-y-8">
                <div className="space-y-3">
                   <label className={labelClass}>Historical Archive Visual</label>
                   <div className="border-4 border-black p-4 bg-black/20">
                      <ImagePickerField 
                        value={localAboutContent.historyImage}
                        onChange={(url) => handleUpdateField("historyImage", url)}
                        aspect="4/3"
                      />
                   </div>
                </div>
                <div className="space-y-3">
                   <label className={labelClass}>Archive Section Title</label>
                   <input 
                     className={inputClass}
                     value={localAboutContent.historyTitle}
                     onChange={(e) => handleUpdateField("historyTitle", e.target.value)}
                     placeholder="INPUT_TITLE_DATA..."
                   />
                </div>
                <div className="space-y-4">
                   <label className={labelClass}>Narasi Sejarah (Legacy Records)</label>
                   <textarea 
                     className={cn(inputClass, "min-h-[100px] resize-none bg-black/10")}
                     value={localAboutContent.historyDescription1}
                     onChange={(e) => handleUpdateField("historyDescription1", e.target.value)}
                     placeholder="RECORD_PRIMARY_PARAGRAPH..."
                   />
                   <textarea 
                     className={cn(inputClass, "min-h-[100px] resize-none bg-black/10")}
                     value={localAboutContent.historyDescription2}
                     onChange={(e) => handleUpdateField("historyDescription2", e.target.value)}
                     placeholder="RECORD_SECONDARY_PARAGRAPH..."
                   />
                </div>
             </div>
          </div>

          {/* Card 3: Visi */}
          <div className={cardClass}>
             <div className={cardHeaderClass}>
                <Target className="w-6 h-6 text-[#923524]" />
                <h3 className={cardTitleClass}>Sector 03: Vision Objective</h3>
             </div>
             <div className="p-10">
                <label className={labelClass}>Primary Directive (Visi)</label>
                <textarea 
                  className={cn(inputClass, "min-h-[180px] resize-none text-xl font-black border-[#00be9c]/30")}
                  value={localAboutContent.vision}
                  onChange={(e) => handleUpdateField("vision", e.target.value)}
                  placeholder="FORMULATE_VISION_STATEMENT..."
                />
             </div>
          </div>

          {/* Card 4: Misi */}
          <div className={cardClass}>
             <div className={cardHeaderClass}>
                <ListChecks className="w-6 h-6 text-[#dfb277]" />
                <h3 className={cardTitleClass}>Sector 04: Mission Logistics</h3>
             </div>
             <div className="p-10 space-y-6">
                <div className="flex items-center justify-between border-b-4 border-black pb-4">
                   <label className={labelClass}>Tactical Missions (Misi)</label>
                   <button 
                     onClick={() => {
                       const missions = [...(localAboutContent.missions || []), ""];
                       handleUpdateField("missions", missions);
                     }}
                     className="px-4 py-2 bg-[#2b7b82] text-white border-2 border-black font-black italic uppercase text-[9px] shadow-[4px_4px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none transition-all"
                   >
                      + ADD_MISSION
                   </button>
                </div>
                <div className="space-y-4 max-h-[400px] overflow-y-auto pr-2 custom-scrollbar">
                   {localAboutContent.missions?.map((m: string, i: number) => (
                      <div key={i} className="flex gap-4 items-center group">
                         <span className="w-10 h-10 border-4 border-black bg-[#1a1a1a] text-[#00be9c] flex items-center justify-center text-xs font-black shrink-0 italic">{i+1}</span>
                         <input 
                           className={cn(inputClass, "px-4 py-3")}
                           value={m}
                           onChange={(e) => {
                             const missions = [...localAboutContent.missions];
                             missions[i] = e.target.value;
                             handleUpdateField("missions", missions);
                           }}
                           placeholder={`MISSION_ID_${i+1}_OBJECTIVE...`}
                         />
                         <button 
                           onClick={() => {
                             const missions = localAboutContent.missions.filter((_: any, idx: number) => idx !== i);
                             handleUpdateField("missions", missions);
                           }}
                           className="w-10 h-10 bg-[#923524] text-white border-4 border-black flex items-center justify-center hover:bg-black transition-colors shrink-0"
                         >
                            <Trash2 className="w-4 h-4" />
                         </button>
                      </div>
                   ))}
                </div>
             </div>
          </div>

          {/* Card 5: Timeline (Full Width) */}
          <div className={cn(cardClass, "lg:col-span-2")}>
             <div className={cardHeaderClass}>
                <Calendar className="w-6 h-6 text-white" />
                <h3 className={cardTitleClass}>Sector 05: Operational Timeline & Milestones</h3>
             </div>
             <div className="p-10 space-y-10">
                <div className="flex items-center justify-between border-b-8 border-black pb-6">
                   <label className={labelClass}>Chronological Operations Log</label>
                   <button 
                     onClick={() => {
                       const timeline = [...(localAboutContent.timeline || []), { year: "2024", event: "NEW_EVENT" }];
                       handleUpdateField("timeline", timeline);
                     }}
                     className="px-8 py-3 bg-[#00be9c] text-white border-4 border-black font-black italic uppercase text-xs shadow-[6px_6px_0px_#000] active:translate-x-1 active:translate-y-1 active:shadow-none transition-all"
                   >
                      + RECORD_NEW_OPERATIONAL_MILESTONE
                   </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   {localAboutContent.timeline?.map((item: any, i: number) => (
                      <div key={i} className="p-6 bg-[#1a1a1a] border-4 border-black flex gap-6 items-center shadow-[6px_6px_0px_rgba(0,0,0,0.3)] hover:border-[#00be9c] transition-all group">
                         <div className="w-24 shrink-0">
                            <input 
                              className={cn(inputClass, "px-2 text-center font-black text-[#00be9c] bg-black/40 border-[#00be9c]/20")}
                              value={item.year}
                              onChange={(e) => {
                                 const timeline = [...localAboutContent.timeline];
                                 timeline[i].year = e.target.value;
                                 handleUpdateField("timeline", timeline);
                              }}
                            />
                         </div>
                         <div className="flex-1">
                            <input 
                              className={cn(inputClass, "px-4 border-0 bg-transparent shadow-none")}
                              value={item.event}
                              onChange={(e) => {
                                 const timeline = [...localAboutContent.timeline];
                                 timeline[i].event = e.target.value;
                                 handleUpdateField("timeline", timeline);
                              }}
                            />
                         </div>
                         <button 
                           onClick={() => {
                             const timeline = localAboutContent.timeline.filter((_: any, idx: number) => idx !== i);
                             handleUpdateField("timeline", timeline);
                           }}
                           className="w-10 h-10 bg-[#923524] text-white border-4 border-black flex items-center justify-center group-hover:bg-black transition-colors"
                         >
                            <Trash2 className="w-5 h-5" />
                         </button>
                      </div>
                   ))}
                </div>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}
