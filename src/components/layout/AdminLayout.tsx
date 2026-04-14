"use client";

import { useState, useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import {
  LayoutDashboard, Calendar, Newspaper, Image as ImageIcon,
  Users, Settings, LogOut, Menu, X,
  Briefcase, Banknote, MessageSquare, Globe, FileText,
  Search, Hand, ExternalLink, Sword, Star, Info, Layout, UserPlus
} from "lucide-react";
import { cn } from "@/lib/utils";

const navItems = [
  { href: "/admin/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/dashboard/beranda", label: "Page Content", icon: FileText },
  { href: "/admin/dashboard/tentang", label: "About Us", icon: Info },
  { href: "/admin/dashboard/kegiatan", label: "Events", icon: Calendar },
  { href: "/admin/dashboard/berita", label: "News", icon: Newspaper },
  { href: "/admin/dashboard/galeri", label: "Gallery", icon: ImageIcon },
  { href: "/admin/dashboard/organisasi", label: "Org Structure", icon: Briefcase },
  { href: "/admin/dashboard/membership", label: "Member Requests", icon: UserPlus },
  { href: "/admin/dashboard/anggota", label: "Members", icon: Users },
  { href: "/admin/dashboard/keuangan", label: "Finance", icon: Banknote },
  { href: "/admin/dashboard/footer", label: "Footer", icon: Layout },
  { href: "/admin/dashboard/pesan", label: "Inbox", icon: MessageSquare },
  { href: "/admin/dashboard/pengaturan", label: "Settings", icon: Settings },
];

function AdminSidebar({ isOpen, onClose, onLogout }: any) {
  const pathname = usePathname();

  return (
    <>
      {isOpen && <div className="fixed inset-0 bg-black/60 z-[60] lg:hidden backdrop-blur-sm" onClick={onClose} />}
      <aside className={cn(
        "fixed inset-y-0 left-0 z-[70] w-72 flex flex-col transition-transform duration-300",
        "lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )} style={{ background: "linear-gradient(180deg, #2f2f2f 0%, #1a1a1a 100%)", borderRight: "4px solid #2b7b82" }}>

        {/* Decorative top accent strip */}
        <div className="h-1 w-full" style={{ background: "linear-gradient(90deg, #2b7b82, #00be9c, #ffb0ab, #dfb277)" }} />

        {/* Logo area */}
        <div className="h-24 px-6 flex items-center gap-4 relative overflow-hidden" style={{ borderBottom: "2px solid rgba(255,255,255,0.06)" }}>
          <div className="absolute inset-0 halftone-white opacity-5 pointer-events-none" />
          <div className="relative w-12 h-12 flex items-center justify-center rotate-6 shadow-lg overflow-hidden"
            style={{ background: "#00be9c", border: "3px solid #fff9e5", boxShadow: "3px 3px 0px #923524" }}>
            <img src="/dark_logo.png" alt="L" className="w-8 h-8 object-contain drop-shadow-[2px_2px_0px_rgba(0,0,0,0.5)]" />
          </div>
          <div className="relative font-black italic tracking-tighter uppercase text-white leading-none text-2xl">
            ARDAT<br /><span style={{ color: "#00be9c" }}>COMMAND</span>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 px-3 py-6 space-y-1 overflow-y-auto">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 transition-all relative group font-bold uppercase text-[10px] tracking-[0.15em] rounded-sm",
                  isActive
                    ? "text-[#2f2f2f] -skew-x-6 translate-x-1"
                    : "text-gray-400 hover:text-white hover:translate-x-1"
                )}
                style={isActive ? {
                  background: "linear-gradient(90deg, #f4ceaa, #ffb0ab)",
                  boxShadow: "3px 3px 0px #00be9c"
                } : {}}
              >
                <Icon className={isActive ? "text-[#2b7b82]" : "text-gray-500 group-hover:text-[#00be9c]"} size={16} />
                {item.label}
                {isActive && (
                  <div className="absolute right-3 flex items-center gap-1">
                    <Star size={8} className="fill-[#923524] text-[#923524]" />
                  </div>
                )}
              </Link>
            );
          })}
        </nav>

        {/* Logout */}
        <div className="p-4" style={{ borderTop: "2px solid rgba(255,255,255,0.06)", background: "rgba(0,0,0,0.2)" }}>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-5 py-3 font-black italic uppercase text-xs text-white transition-all active:translate-y-0.5"
            style={{ background: "#923524", border: "3px solid #2f2f2f", boxShadow: "4px 4px 0px #2f2f2f" }}
          >
            <LogOut size={16} /> CANCEL MISSION
          </button>
        </div>
      </aside>
    </>
  );
}

function AdminHeader({ onMenuClick }: any) {
  const pathname = usePathname();
  const currentPage = navItems.find((n) => n.href === pathname)?.label || "Dashboard";

  return (
    <header
      className="h-20 flex items-center justify-between px-6 lg:px-10 fixed top-0 right-0 left-0 lg:left-72 z-50 shadow-[0_4px_0px_#2b7b82]"
      style={{
        background: "#1a1a1a",
        borderBottom: "4px solid #2f2f2f",
      }}
    >
      {/* Left: menu + title */}
      <div className="flex items-center gap-4">
        <button onClick={onMenuClick} className="lg:hidden p-2 text-white"><Menu size={26} /></button>
        <div className="flex items-center gap-2">
          <span style={{ color: "#00be9c", fontWeight: 900, fontSize: "1.5rem", fontStyle: "italic" }}>//</span>
          <h2 className="text-2xl font-black italic tracking-tighter uppercase text-white">
            {currentPage}
          </h2>
        </div>
      </div>

      {/* Right: search + actions */}
      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-2 px-4 py-2 -skew-x-6"
          style={{ background: "#2f2f2f", border: "2px solid #00be9c" }}>
          <Search size={14} style={{ color: "#00be9c" }} />
          <input
            type="text"
            placeholder="QUERY DATA..."
            className="bg-transparent border-none outline-none text-white text-[10px] font-black uppercase w-28 placeholder:text-gray-500"
          />
        </div>

        <Link href="/" target="_blank"
          className="p-2 text-white transition-all active:translate-y-0.5"
          style={{ background: "#2b7b82", border: "2px solid #2f2f2f", boxShadow: "2px 2px 0px #2f2f2f" }}>
          <ExternalLink size={18} />
        </Link>

        <div className="w-10 h-10 flex items-center justify-center font-black text-[#2f2f2f] text-sm"
          style={{ background: "#00be9c", border: "3px solid #fff9e5", boxShadow: "2px 2px 0px #2b7b82" }}>
          A
        </div>
      </div>
    </header>
  );
}

export function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const auth = localStorage.getItem("ardat_admin");
    if (!auth && pathname !== "/admin") router.push("/admin");
  }, [pathname, router]);

  const handleLogout = () => {
    localStorage.removeItem("ardat_admin");
    router.push("/admin");
  };

  if (!mounted) return null;
  if (pathname === "/admin") return <>{children}</>;

  return (
    <div className="h-screen flex overflow-hidden selection:bg-[#00be9c]/30 bg-[#1a1a1a]">
      <AdminSidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} onLogout={handleLogout} />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden lg:pl-72">
        <AdminHeader onMenuClick={() => setSidebarOpen(true)} />
        {/* Main content area — subtle anime-grid paper texture */}
        <main
          className="flex-1 overflow-y-auto p-6 lg:p-10 mt-20 scroll-smooth bg-[#1a1a1a]"
          style={{
            backgroundImage: `
              linear-gradient(rgba(0,190,156,0.02) 1px, transparent 1px),
              linear-gradient(90deg, rgba(0,190,156,0.02) 1px, transparent 1px)
            `,
            backgroundSize: "40px 40px"
          }}
        >
          <div className="max-w-7xl mx-auto pb-20">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export function AdminPage({ children, className }: { children: React.ReactNode; className?: string }) {
  return <div className={cn("space-y-10", className)}>{children}</div>;
}

export function AdminPageHeader({ title, description, actions, className }: any) {
  return (
    <div className={cn("flex flex-col md:flex-row md:items-end md:justify-between gap-6 pb-8", className)}
      style={{ borderBottom: "3px solid #00be9c" }}>
      <div className="space-y-2">
        {/* Decorative caption line */}
        <div className="flex items-center gap-2 mb-1">
          <div className="w-8 h-0.5" style={{ background: "#923524" }} />
          <span className="text-[9px] font-black uppercase tracking-[0.3em] italic" style={{ color: "#923524" }}>ARDAT // ADMIN</span>
        </div>
        <h1 className="font-black italic tracking-tighter uppercase leading-none text-white drop-shadow-[4px_4px_0px_#2b7b82]" style={{ fontSize: "3.5rem" }}>
          {title}
        </h1>
        {description && (
          <p className="italic font-bold uppercase text-[10px] tracking-widest" style={{ color: "#86a2ae" }}>
            {description}
          </p>
        )}
      </div>
      {actions && <div className="flex items-center gap-4">{actions}</div>}
    </div>
  );
}
