"use client";

import { 
  Settings, 
  User, 
  Lock, 
  Bell, 
  Shield, 
  Palette, 
  Globe, 
  Database,
  Save,
  RefreshCcw,
  Sparkles,
  Layout,
  Smartphone,
  Monitor,
  CheckCircle2,
  Trash2,
  ArrowRight
} from "lucide-react";
import { useState } from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";


// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden transition-all flex flex-col";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export default function AdminPengaturanPage() {
  const [activeTab, setActiveTab] = useState("Profil");

  const tabs = [
    { name: "Profil", icon: User },
    { name: "Keamanan", icon: Lock },
  ];

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white p-6 md:p-10 -m-6 lg:-m-10 relative">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10 pb-32">
        
        {/* Header: Tactical Control */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 border-b-8 border-black pb-12">
          <div className="space-y-4">
            <span className="bg-[#2b7b82] text-white px-8 py-2 border-4 border-black font-black italic uppercase text-[10px] tracking-widest -skew-x-12 shadow-[6px_6px_0px_#000]">
               SYSTEM_CONFIG_PROTOCOL
            </span>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.75] text-white">
               PENGATURAN <span className="text-[#00be9c]">SISTEM</span>
            </h1>
            <p className="max-w-xl font-black italic uppercase text-xs text-gray-500 tracking-[0.3em] leading-relaxed">
               Konfigurasi parameter operasional dan otorisasi profil administrator Karang Taruna ARDAT.
            </p>
          </div>
          
          <button className="w-full sm:w-auto px-10 py-5 bg-[#00be9c] text-white border-8 border-black font-black italic uppercase text-sm tracking-widest shadow-[12px_12px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4">
            <Save className="w-6 h-6 border-2 border-white/20 p-1" />
            <span>SYNCHRONIZE_CHANGES</span>
          </button>
        </header>

        <div className="flex flex-col lg:flex-row gap-12">
          {/* Sidebar Nav: Tactical Tabs */}
          <div className="w-full lg:w-72 space-y-4">
            {tabs.map((tab) => (
              <button
                key={tab.name}
                onClick={() => setActiveTab(tab.name)}
                className={cn(
                  "w-full flex items-center gap-6 px-8 py-5 border-4 border-black font-black italic uppercase text-[10px] tracking-widest transition-all shadow-[6px_6px_0px_#000] active:translate-x-0.5 active:translate-y-0.5 active:shadow-none text-left relative overflow-hidden group",
                  activeTab === tab.name 
                    ? "bg-[#00be9c] text-white" 
                    : "bg-[#2a2a2a] text-gray-500 hover:text-white"
                )}
              >
                <tab.icon className={cn("w-6 h-6", activeTab === tab.name ? "text-white" : "text-[#2b7b82]")} />
                <span className="relative z-10">{tab.name}</span>
                {activeTab === tab.name && (
                   <div className="absolute right-0 top-0 h-full w-2 bg-black skew-x-12 -mr-1" />
                )}
              </button>
            ))}
          </div>

          {/* Content Area: Terminal Panels */}
          <div className="flex-1 space-y-10">
            {activeTab === "Profil" && (
              <div className={cn(cardClass)}>
                <div className="p-8 border-b-8 border-black bg-[#1a1a1a] flex items-center gap-4">
                  <User className="w-6 h-6 text-[#00be9c]" />
                  <h3 className="text-xl font-black italic uppercase tracking-tighter text-white">PROFILE_AUTHORIZATION</h3>
                </div>
                <div className="p-10 space-y-10 bg-[#2a2a2a]">
                  <div className="flex flex-col md:flex-row gap-10 items-start">
                     <div className="relative group cursor-pointer shrink-0">
                        <div className="w-32 h-32 bg-[#1a1a1a] border-8 border-black shadow-[8px_8px_0px_#000] flex items-center justify-center text-gray-700 group-hover:border-[#00be9c] group-hover:text-[#00be9c] transition-all relative overflow-hidden">
                           <User size={60} />
                           <div className="absolute inset-0 halftone opacity-10" />
                        </div>
                        <div className="absolute -bottom-2 -right-2 w-10 h-10 bg-[#00be9c] border-4 border-black shadow-[4px_4px_0px_#000] flex items-center justify-center text-white ring-4 ring-black">
                           <Sparkles size={16} />
                        </div>
                     </div>
                     <div className="flex-1 space-y-8 w-full">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                           <div className="space-y-1.5">
                              <label className={labelClass}>IDENT_NAME</label>
                              <input type="text" defaultValue="Admin Utama" className={cn(inputClass, "shadow-none uppercase")} />
                           </div>
                           <div className="space-y-1.5">
                              <label className={labelClass}>COMMS_CHANNEL_EMAIL</label>
                              <input type="email" defaultValue="admin@tugujaya.desa.id" className={cn(inputClass, "shadow-none")} />
                           </div>
                        </div>
                        <div className="space-y-2">
                           <label className={labelClass}>SECURITY_RANK_CLEARANCE</label>
                           <div className="inline-block">
                              <p className="px-6 py-3 bg-black border-4 border-black text-xs font-black text-[#00be9c] uppercase tracking-[0.3em] italic shadow-[6px_6px_0px_#1a1a1a]">SUPERV_ADMINISTRATOR_LEVEL_9</p>
                           </div>
                        </div>
                     </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === "Keamanan" && (
              <div className={cn(cardClass)}>
                 <div className="p-8 border-b-8 border-black bg-[#1a1a1a] flex items-center gap-4">
                    <Shield className="w-6 h-6 text-[#923524]" />
                    <h3 className="text-xl font-black italic uppercase tracking-tighter text-white">FIREWALL_&_ENCRYPTION</h3>
                 </div>
                 <div className="p-10 space-y-10 bg-[#2a2a2a]">
                    <div className="space-y-8">
                       <div className="space-y-2">
                          <label className={labelClass}>CURRENT_ENCRYPTION_KEY</label>
                          <input type="password" placeholder="••••••••" className={cn(inputClass, "shadow-none max-w-md")} />
                       </div>
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                          <div className="space-y-2">
                             <label className={labelClass}>NEW_KEYSET_V3</label>
                             <input type="password" placeholder="MINIMUM_12_CHAR" className={cn(inputClass, "shadow-none")} />
                          </div>
                          <div className="space-y-2">
                             <label className={labelClass}>VERIFY_NEW_KEYSET</label>
                             <input type="password" placeholder="REPEAT_KEYSET" className={cn(inputClass, "shadow-none")} />
                          </div>
                       </div>
                    </div>
                 </div>
              </div>
            )}


          </div>
        </div>
      </div>
    </div>
  );
}
