"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X, Zap, Hand, Target } from "lucide-react";
import { cn } from "@/lib/utils";
import { useSettings } from "@/lib/settings-store";

const navLinks = [
  { href: "/", label: "BERANDA" },
  { href: "/tentang", label: "TENTANG" },
  { href: "/kegiatan", label: "KEGIATAN" },
  { href: "/berita", label: "BERITA" },
  { href: "/galeri", label: "GALERI" },
  { href: "/keuangan", label: "KEUANGAN", feature: "finance" },
  { href: "/kontak", label: "KONTAK" },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const pathname = usePathname();
  const { settings } = useSettings();


  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => { setIsOpen(false); }, [pathname]);

  const isAdmin = pathname.startsWith("/admin");
  if (isAdmin) return null;

  return (
    <nav
      className={cn(
        "fixed top-4 left-4 right-4 z-[100] transition-all duration-500 max-w-7xl mx-auto overflow-hidden",
        scrolled
          ? "bg-[#2f2f2f] border-4 border-black shadow-[8px_8px_0px_#2b7b82] py-2"
          : "bg-[#2f2f2f]/95 border-4 border-black shadow-[10px_10px_0px_rgba(0,0,0,0.3)] py-3"
      )}
    >
      {/* Manga Halftone Overlay for Nav */}
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />

      <div className="page-container flex items-center justify-between px-6 relative z-10">
        {/* Logo: Tactical Command */}
        <Link href="/" className="flex items-center gap-3 group cursor-pointer">
          <img src="/dark_logo.png" alt="ARDAT LOGO" className="h-12 w-12 md:h-16 md:w-16 object-contain transition-all group-hover:scale-110 drop-shadow-[2px_2px_0px_rgba(0,0,0,0.5)]" />
          <span className="font-poppins font-black text-3xl md:text-4xl tracking-tighter italic uppercase text-white transition-all">
            <span className="text-white">AR</span><span className="text-[#00be9c]">DAT</span>
          </span>
        </Link>

        {/* Desktop Navigation: Skewed Tabs */}
        <div className="hidden lg:flex items-center gap-2">
          {navLinks.filter(link => {
            if (link.feature === "finance") return settings.finance.showOnWebsite;
            return true;
          }).map((link) => {
            const isActive = pathname === link.href;
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "px-4 py-2 text-[10px] md:text-xs font-black italic tracking-widest transition-all relative border-2 border-transparent hover:border-[#2b7b82] hover:-skew-x-12",
                  isActive
                    ? "text-[#00be9c] -skew-x-12 bg-white/5 border-[#00be9c]"
                    : "text-gray-400 hover:text-white"
                )}
              >
                <span className="relative z-10">{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-4">

          {/* CTA: Join the Squadron */}
          <Link
            href="/gabung"
            className="hidden sm:flex items-center gap-2 px-6 py-3 bg-[#923524] text-white font-black italic uppercase text-xs border-4 border-black shadow-[6px_6px_0px_#000] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all"
          >
            GABUNG <Zap size={14} className="fill-current text-[#ffb0ab]" />
          </Link>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setIsOpen(!isOpen)}
            className="lg:hidden w-10 h-10 border-2 border-black bg-white/5 flex items-center justify-center text-white"
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu: Mission Dropdown */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scaleY: 0 }}
            animate={{ opacity: 1, scaleY: 1 }}
            exit={{ opacity: 0, scaleY: 0 }}
            className="lg:hidden bg-[#2f2f2f] border-t-4 border-black origin-top"
          >
            <div className="page-container pt-16 pb-12 px-6 flex flex-col gap-4">
              {navLinks.filter(link => {
                if (link.feature === "finance") return settings.finance.showOnWebsite;
                return true;
              }).map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "px-6 py-4 text-sm font-black italic tracking-widest border-2 border-black transition-all",
                    pathname === link.href
                      ? "bg-[#00be9c] text-white shadow-[6px_6px_0px_#000]"
                      : "text-gray-400 bg-white/5 hover:text-white"
                  )}
                >
                  {link.label}
                </Link>
              ))}
              <Link
                href="/gabung"
                className="mt-4 px-6 py-4 bg-[#923524] text-white font-black italic uppercase text-center border-4 border-black shadow-[6px_6px_0px_#000]"
              >
                GABUNG
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
}
