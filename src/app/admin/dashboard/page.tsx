"use client";

import { useState, useEffect } from "react";
import {
  Users, Newspaper, Calendar, Activity, DollarSign,
  Zap, Bell, Shield, Crosshair, Sword, Star,
  TrendingUp, ChevronRight, Flame
} from "lucide-react";
import {
  fetchMembers,
  fetchMessagesCount,
  fetchFinanceSummary,
  fetchNews,
  fetchEvents
} from "@/lib/api";
import Link from "next/link";
import { AdminPage, AdminPageHeader } from "@/components/layout";
import { useFinanceStore } from "@/lib/finance-store";
import { motion } from "framer-motion";
import { cn } from "@/lib/utils";

// ────────────────────────────────────────────
// Stat Card — dark manga / anime panel style
// ────────────────────────────────────────────
const StatCard = ({
  title, value, subtitle, icon: Icon,
  accentColor, shadowColor, bgColor, badgeText
}: {
  title: string; value: any; subtitle?: string;
  icon: any; accentColor: string; shadowColor: string;
  bgColor: string; badgeText?: string;
}) => (
  <motion.div
    whileHover={{ y: -6, scale: 1.03 }}
    transition={{ type: "spring", stiffness: 400, damping: 20 }}
    className="relative overflow-hidden p-8 cursor-default"
    style={{
      background: "#2a2a2a",
      border: "3px solid #00be9c",
      boxShadow: `8px 8px 0px ${shadowColor}`
    }}
  >
    {/* Halftone corner decoration */}
    <div className="absolute top-0 right-0 w-24 h-24 opacity-5 pointer-events-none"
      style={{
        backgroundImage: "radial-gradient(circle, #fff 1.2px, transparent 1.2px)",
        backgroundSize: "8px 8px"
      }} />

    {/* Speed lines */}
    <div className="absolute top-4 left-0 w-10 h-[4px]" style={{ background: accentColor, opacity: 0.6 }} />
    <div className="absolute top-7 left-0 w-6 h-[2px]" style={{ background: accentColor, opacity: 0.4 }} />

    <div className="relative z-10 flex justify-between items-start mb-6">
      <div className="w-12 h-12 flex items-center justify-center rotate-6 transition-transform group-hover:-rotate-6"
        style={{ background: accentColor, border: "2px solid #fff", boxShadow: "3px 3px 0px #000" }}>
        <Icon size={24} className="text-white" />
      </div>
      {badgeText && (
        <span className="text-[9px] font-black italic uppercase tracking-widest px-3 py-1 -skew-x-12"
          style={{ background: "#00be9c", color: "#1a1a1a", border: "2px solid #1a1a1a" }}>
          {badgeText}
        </span>
      )}
    </div>

    <div className="relative z-10">
      <div className="text-5xl font-black italic tracking-tighter leading-none mb-2 text-white drop-shadow-[2px_2px_0px_#000]">
        {value}
      </div>
      <div className="text-[10px] font-black uppercase tracking-[0.3em]" style={{ color: accentColor }}>
        {title}
      </div>
      {subtitle && (
        <div className="text-[9px] mt-2 font-bold opacity-40 uppercase tracking-widest text-white leading-relaxed">{subtitle}</div>
      )}
    </div>

    <div className="absolute bottom-0 left-0 h-[4px] w-full" style={{ background: `linear-gradient(90deg, ${accentColor}, transparent)` }} />
  </motion.div>
);

// ────────────────────────────────────────────
// Quick Action Button
// ────────────────────────────────────────────
const ActionBtn = ({ label, icon: Icon, href, color, shadow }: any) => (
  <Link href={href}>
    <motion.div
      whileHover={{ y: -4, background: color }}
      whileTap={{ scale: 0.95 }}
      className="p-6 flex flex-col items-center justify-center gap-3 cursor-pointer transition-all text-center group"
      style={{
        background: "#2a2a2a",
        border: "3px solid #00be9c",
        boxShadow: `6px 6px 0px #000`,
      }}
    >
      <div className="w-12 h-12 flex items-center justify-center transition-transform group-hover:scale-110 group-hover:rotate-6"
        style={{ background: "#1a1a1a", border: "2px solid #00be9c", boxShadow: "3px 3px 0px #000" }}>
        <Icon size={20} className="text-white group-hover:text-amber-300" />
      </div>
      <span className="text-[9px] font-black uppercase italic tracking-widest leading-tight text-white group-hover:text-black">
        {label}
      </span>
    </motion.div>
  </Link>
);

// ────────────────────────────────────────────
// Section Header (mini)
// ────────────────────────────────────────────
const SectionHeader = ({ icon: Icon, title, linkHref, linkLabel, iconColor }: any) => (
  <div className="flex items-center justify-between mb-8 pb-4" style={{ borderBottom: "3px solid #00be9c" }}>
    <div className="flex items-center gap-4">
      <div className="w-10 h-10 flex items-center justify-center -rotate-6"
        style={{ background: iconColor, border: "2px solid #fff", boxShadow: "3px 3px 0px #000" }}>
        <Icon size={18} className="text-white" />
      </div>
      <h3 className="text-2xl font-black italic uppercase tracking-tighter text-white">
        {title}
      </h3>
    </div>
    {linkHref && (
      <Link href={linkHref}
        className="flex items-center gap-2 text-[10px] font-black uppercase italic tracking-[0.2em] hover:text-[#00be9c] transition-colors"
        style={{ color: "#86a2ae" }}>
        {linkLabel} <ChevronRight size={14} />
      </Link>
    )}
  </div>
);

// ────────────────────────────────────────────
// Main Dashboard Page
// ────────────────────────────────────────────
export default function AdminDashboard() {
  const { activePeriodId, loadPeriods } = useFinanceStore();
  const [data, setData] = useState({
    wargaCount: 0,
    messagesCount: 0,
    saldo: 0,
    recentNews: [] as any[],
    recentEvents: [] as any[],
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => { loadPeriods(); }, [loadPeriods]);

  useEffect(() => {
    async function load() {
      try {
        setLoading(true);
        const [warga, msgCount, finance, news, events] = await Promise.all([
          fetchMembers(),
          fetchMessagesCount(),
          fetchFinanceSummary(activePeriodId || undefined),
          fetchNews(5),
          fetchEvents(5)
        ]);
        setData({
          wargaCount: warga.length,
          messagesCount: msgCount,
          saldo: finance.saldo,
          recentNews: news,
          recentEvents: events
        });
      } catch (err) { console.error(err); } finally { setLoading(false); }
    }
    load();
  }, [activePeriodId]);

  if (loading) return (
    <div className="h-[60vh] flex flex-col items-center justify-center gap-6">
      <div className="relative w-20 h-20 flex items-center justify-center"
        style={{ background: "#1a1a1a", border: "4px solid #00be9c", boxShadow: "6px 6px 0px #923524" }}>
        <Zap size={40} className="animate-pulse" style={{ color: "#00be9c" }} />
      </div>
      <div className="text-center">
        <p className="font-black italic uppercase tracking-[0.4em] text-xs text-[#00be9c]">
          LOCKED_ON_SYNC...
        </p>
        <p className="text-[10px] font-bold uppercase tracking-widest opacity-40 mt-2 text-white">
          Securing data transmission from ARDAT central
        </p>
      </div>
    </div>
  );

  const stats = [
    {
      title: "Active Squad",
      value: data.wargaCount,
      icon: Users,
      accentColor: "#2b7b82",
      shadowColor: "#000",
      bgColor: "#2a2a2a",
      badgeText: "SQUAD",
      subtitle: "Verified operatives"
    },
    {
      title: "Net Balance",
      value: `Rp ${(data.saldo / 1_000_000).toFixed(1)}M`,
      icon: DollarSign,
      accentColor: "#00be9c",
      shadowColor: "#000",
      bgColor: "#2a2a2a",
      badgeText: "VAULT",
      subtitle: "Operational budget"
    },
    {
      title: "Daily Warta",
      value: data.recentNews.length,
      icon: Newspaper,
      accentColor: "#dfb277",
      shadowColor: "#000",
      bgColor: "#2a2a2a",
      badgeText: "NEWS",
      subtitle: "Recent dispatches"
    },
    {
      title: "New Signal",
      value: data.messagesCount,
      icon: Bell,
      accentColor: "#923524",
      shadowColor: "#000",
      bgColor: "#2a2a2a",
      badgeText: "COMMS",
      subtitle: "Intercepted signals"
    }
  ];

  const actions = [
    { label: "New Warta", icon: Newspaper, href: "/admin/dashboard/berita", color: "#2b7b82", shadow: "#000" },
    { label: "Add Squad", icon: Users, href: "/admin/dashboard/anggota", color: "#00be9c", shadow: "#000" },
    { label: "Log Mission", icon: Calendar, href: "/admin/dashboard/kegiatan", color: "#dfb277", shadow: "#000" },
    { label: "Vault Sync", icon: DollarSign, href: "/admin/dashboard/keuangan", color: "#923524", shadow: "#000" },
  ];


  return (
    <AdminPage>
      <AdminPageHeader
        title="Command Dashboard"
        description="Pusat kendali operasional dan pemantauan sistem intelijen ARDAT."
        actions={
          <div className="flex items-center gap-3 px-6 py-2 text-[11px] font-black italic uppercase tracking-widest"
            style={{ background: "#00be9c", color: "#1a1a1a", border: "3px solid #000", boxShadow: "4px 4px 0px #2b7b82" }}>
            <Activity size={14} className="animate-spin duration-[3000ms]" /> LIVE_STATUS_OPTIMAL
          </div>
        }
      />

      {/* ── Stats Grid ── */}
      <motion.div
        className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8"
        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}
      >
        {stats.map((s, i) => (
          <motion.div key={i} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
            <StatCard {...s} />
          </motion.div>
        ))}
      </motion.div>

      {/* ── Main body: 2-col ── */}
      <div className="grid lg:grid-cols-3 gap-10">

        {/* LEFT: Mission Logs */}
        <motion.div
          className="lg:col-span-2"
          initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }}
        >
          <div className="p-10" style={{ background: "#2a2a2a", border: "4px solid #00be9c", boxShadow: "12px 12px 0px #000" }}>
            <SectionHeader
              icon={Crosshair}
              iconColor="#923524"
              title="Recent Mission Logs"
              linkHref="/admin/dashboard/kegiatan"
              linkLabel="ACCESS_ALL_LOGS"
            />

            <div className="space-y-6">
              {data.recentEvents.length === 0 ? (
                <div className="py-20 text-center opacity-30">
                  <Star className="w-12 h-12 mx-auto mb-4" />
                  <p className="font-black italic uppercase text-xs tracking-widest text-white">SYSTEM_IDLE: NO_MISSIONS_FOUND</p>
                </div>
              ) : data.recentEvents.map((ev, i) => (
                <motion.div
                  key={i}
                  whileHover={{ x: 10, background: "rgba(0,190,156,0.05)" }}
                  className="flex gap-6 group cursor-pointer p-4 transition-all"
                  style={{ borderBottom: "4px solid #1a1a1a" }}
                >
                  <div className="w-14 h-14 flex items-center justify-center shrink-0 font-black italic text-xl"
                    style={{
                      background: "#1a1a1a",
                      border: "3px solid #00be9c",
                      color: "#00be9c",
                      transform: "rotate(-4deg)",
                      boxShadow: "4px 4px 0px #000"
                    }}>
                    {String(i + 1).padStart(2, "0")}
                  </div>
                  <div className="flex-1 min-w-0">
                     <div className="flex items-center gap-3 mb-1">
                        <span className="text-[10px] font-black italic uppercase text-[#00be9c] tracking-widest">MISSION_FILE</span>
                        <div className="h-px flex-1 bg-white/5" />
                     </div>
                    <h4 className="font-black italic uppercase text-lg truncate text-white group-hover:text-[#00be9c] transition-colors">
                      {ev.title}
                    </h4>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-[10px] font-bold uppercase tracking-widest opacity-40 text-white">
                        {new Date(ev.created_at).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" })}
                      </span>
                      <span className="text-[10px] font-black italic uppercase px-3 py-1 -skew-x-12"
                        style={{ background: "#923524", color: "#fff", border: "2px solid #000", boxShadow: "2px 2px 0px #000" }}>
                        RANK {ev.priority || "S"}
                      </span>
                    </div>
                  </div>
                  <ChevronRight size={20} className="shrink-0 opacity-0 group-hover:opacity-100 transition-all text-[#00be9c]" />
                </motion.div>
              ))}
            </div>
          </div>
        </motion.div>

        {/* RIGHT: System Panel + Quick Actions */}
        <motion.div
          className="space-y-10"
          initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 }}
        >

          {/* Quick Actions */}
          <div className="p-10" style={{ background: "#2a2a2a", border: "4px solid #00be9c", boxShadow: "10px 10px 0px #dfb277" }}>
            <SectionHeader icon={Zap} iconColor="#dfb277" title="Quick Deploy" />
            <div className="grid grid-cols-2 gap-4">
              {actions.map((a, i) => (
                <ActionBtn key={i} {...a} />
              ))}
            </div>
          </div>
        </motion.div>
      </div>

      {/* ── Recent News strip ── */}
      {data.recentNews.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
          className="p-10"
          style={{ background: "#2a2a2a", border: "4px solid #00be9c", boxShadow: "12px 12px 0px #2b7b82" }}
        >
          <SectionHeader
            icon={Newspaper}
            iconColor="#2b7b82"
            title="Intelligence Briefings"
            linkHref="/admin/dashboard/berita"
            linkLabel="DOWNLOAD_ALL_NEWS"
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6">
            {data.recentNews.map((n, i) => (
              <motion.div key={i} whileHover={{ y: -8, rotate: -1 }}
                whileTap={{ scale: 0.95 }}
                className="p-6 cursor-pointer group relative overflow-hidden"
                style={{ 
                   background: "#1a1a1a", 
                   border: "3px solid #00be9c", 
                   boxShadow: "4px 4px 0px #000" 
                }}>
                <div className="absolute top-0 right-0 w-12 h-12 halftone opacity-5 group-hover:opacity-20 transition-opacity" />
                <div className="text-[9px] font-black uppercase tracking-widest mb-4 text-[#00be9c] border-b border-white/5 pb-2">
                  #{String(i + 1).padStart(2, "0")}
                </div>
                <p className="text-xs font-black italic uppercase leading-tight line-clamp-3 text-white group-hover:text-amber-300 transition-colors">
                  {n.title}
                </p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </AdminPage>
  );
}
