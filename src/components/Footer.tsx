"use client";

import Link from "next/link";
import {
  Hand, Target, Zap, Shield, Cpu, Radio,
  Globe, MessageCircle
} from "lucide-react";
import { useSettings } from "@/lib/settings-store";

// ── CUSTOM BRAND ICONS (Since current Lucide version lacks them) ────────
const Instagram = ({ size = 20, ...props }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1112.63 8 4 4 0 0116 11.37z" />
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
  </svg>
);

const Facebook = ({ size = 20, ...props }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
  </svg>
);

const Youtube = ({ size = 20, ...props }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M22.54 6.42a2.78 2.78 0 00-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 00-1.94 2A29 29 0 001 11.75a29 29 0 00.46 5.33 2.78 2.78 0 001.94 2C5.12 19.5 12 19.5 12 19.5s6.88 0 8.6-.46a2.78 2.78 0 001.94-2A29 29 0 0023 11.75a29 29 0 00-.46-5.33z" />
    <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02" />
  </svg>
);

const Twitter = ({ size = 20, ...props }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M23 3a10.9 10.9 0 01-3.14 1.53 4.48 4.48 0 00-7.86 3v1A10.66 10.66 0 013 4s-4 9 5 13a11.64 11.64 0 01-7 2c9 5 20 0 20-11.5a4.5 4.5 0 00-.08-.83A7.72 7.72 0 0023 3z" />
  </svg>
);

const Github = ({ size = 20, ...props }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9 19c-5 1.5-5-2.5-7-3m14 6v-3.87a3.37 3.37 0 00-.94-2.61c3.14-.35 6.44-1.54 6.44-7A5.44 5.44 0 0020 4.77 5.07 5.07 0 0019.91 1S18.73.65 16 2.48a13.38 13.38 0 00-7 0C6.27.65 5.09 1 5.09 1A5.07 5.07 0 005 4.77a5.44 5.44 0 00-1.5 3.78c0 5.42 3.3 6.61 6.44 7A3.37 3.37 0 009 18.13V22" />
  </svg>
);

const Linkedin = ({ size = 20, ...props }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M16 8a6 6 0 016 6v7h-4v-7a2 2 0 00-2-2 2 2 0 00-2 2v7h-4v-7a6 6 0 016-6z" />
    <rect x="2" y="9" width="4" height="12" />
    <circle cx="4" cy="4" r="2" />
  </svg>
);

const Tiktok = ({ size = 20, ...props }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M9 12a4 4 0 104 4V4a5 5 0 005 5" />
  </svg>
);

const Threads = ({ size = 20, ...props }: any) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...props}>
    <path d="M19.25 20.25c-2.3 1.5-5.5 1.5-8.5 0-3.5-2-5.5-5.5-5.5-9.5s2-7.5 5.5-9.5c3-1.5 6.2-1.5 8.5 0 1.5.8 2.25 2.5 2.25 4.75 0 2.5-1.5 4.5-3.5 4.5s-3.5-2-3.5-4.5 1.5-4.5 3.5-4.5 3.5 1 3.5 2.5" />
  </svg>
);

const SocialIcon = ({ platform, size = 20 }: { platform: string; size?: number }) => {
  const p = platform.toLowerCase();
  if (p.includes("instagram")) return <Instagram size={size} />;
  if (p.includes("facebook")) return <Facebook size={size} />;
  if (p.includes("youtube")) return <Youtube size={size} />;
  if (p.includes("twitter") || p.includes("x")) return <Twitter size={size} />;
  if (p.includes("threads")) return <Threads size={size} />;
  if (p.includes("linkedin")) return <Linkedin size={size} />;
  if (p.includes("github")) return <Github size={size} />;
  if (p.includes("tiktok")) return <Tiktok size={size} />;
  if (p.includes("whatsapp")) return <MessageCircle size={size} />;
  return <Globe size={size} />;
};

export default function Footer() {
  const { settings, mounted } = useSettings();
  const year = new Date().getFullYear();

  if (!mounted) return null;

  const { footerContent } = settings;

  return (
    <footer className="relative bg-[#2f2f2f] text-white overflow-hidden">
      {/* Tactical Top Border */}
      <div className="h-4 bg-[#2b7b82]" />
      <div className="h-2 bg-[#00be9c]" />

      <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />

      <div className="page-container py-12 md:py-24 relative z-10 px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10 md:gap-24">

          {/* Section: Operational Base */}
          <div className="space-y-6 md:space-y-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 md:w-14 md:h-14 bg-[#00be9c] border-4 border-black shadow-[4px_4px_0px_#2b7b82] md:shadow-[6px_6px_0px_#2b7b82] flex items-center justify-center rotate-3 overflow-hidden">
                <img src="/dark_logo.png" alt="ARDAT LOGO" className="h-8 w-8 md:h-10 md:w-10 object-contain" />
              </div>
              <div>
                <span className="block font-black text-2xl md:text-3xl italic tracking-tighter leading-none text-white">ARDAT</span>
                <span className="block text-[7px] md:text-[8px] font-black uppercase tracking-[0.4em] text-[#00be9c]">COMMUNITY</span>
              </div>
            </div>
            <p className="text-gray-400 font-bold italic text-[10px] md:text-xs uppercase leading-relaxed tracking-widest max-w-sm">
              Asosiasi Remaja Daracana & Tugujaya. Wadah pemuda untuk berkarya dan berdaya dalam rantai komando lingkungan demi masa depan Tugujaya.
            </p>
            <div className="flex flex-wrap gap-3 md:gap-4">
              {(footerContent?.socials || []).map((social: any) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-9 h-9 md:w-10 md:h-10 border-2 border-white/20 flex items-center justify-center hover:bg-[#00be9c] hover:border-black hover:text-white transition-all"
                  title={social.platform}
                >
                  <SocialIcon platform={social.platform} />
                </a>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-10 md:gap-0 lg:contents">
            {/* Section: Mission Hub (Navigation) */}
            <div className="space-y-6 md:space-y-8">
              <h4 className="text-lg md:text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                <Target size={18} className="text-[#00be9c]" /> INFO <span className="text-[#2b7b82]">LAINNYA</span>
              </h4>
              <ul className="space-y-3 md:space-y-4">
                {[
                  { name: 'BERANDA', href: '/' },
                  { name: 'TENTANG', href: '/tentang' },
                  { name: 'GALERI', href: '/galeri' },
                  { name: 'BERITA', href: '/berita' },
                ].map((link) => (
                  <li key={link.name}>
                    <Link href={link.href} className="text-[9px] md:text-[10px] font-black uppercase tracking-widest text-gray-400 hover:text-[#00be9c] flex items-center gap-2 group transition-colors">
                      <Zap size={10} className="opacity-0 group-hover:opacity-100 transition-opacity" /> {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Section: Tactical Comms */}
            <div className="space-y-6 md:space-y-8">
              <h4 className="text-lg md:text-xl font-black italic uppercase tracking-tighter flex items-center gap-3">
                <Radio size={18} className="text-[#00be9c]" /> KONTAK <span className="text-[#2b7b82]">PERSON</span>
              </h4>
              <div className="space-y-4 md:space-y-6">
                <div className="space-y-1">
                  <p className="text-[8px] md:text-[9px] font-black uppercase text-gray-500 tracking-widest italic">EMAIL</p>
                  <p className="text-xs md:text-sm font-black italic text-white uppercase tracking-tighter truncate max-w-[120px] sm:max-w-none">{footerContent?.email || "ardat@tugujaya.com"}</p>
                </div>
                <div className="space-y-1">
                  <p className="text-[8px] md:text-[9px] font-black uppercase text-gray-500 tracking-widest italic">WHATSAPP</p>
                  <p className="text-xs md:text-sm font-black italic text-white uppercase tracking-tighter">{footerContent?.phone || "+62 812-3456-7890"}</p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Operational Status */}
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="text-[9px] md:text-[10px] font-black italic uppercase tracking-widest text-gray-500 text-center md:text-left">
            &copy; {year} <span className="text-white">ARDAT</span>. All Reserved.
          </p>

          <div className="text-[9px] md:text-[10px] font-black italic uppercase tracking-tighter text-[#2b7b82] hidden md:block select-none">
            Design by IKIRIEYU
          </div>
        </div>
      </div>
    </footer>
  );
}
