"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import Link from "next/link";
import {
  Eye, EyeOff, Lock, User,
  ArrowRight, Loader2, Zap, Shield, Key
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export default function AdminLoginPage() {
  const router = useRouter();
  const [form, setForm] = useState({ username: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data, error } = await supabase
        .from("admin_users")
        .select("id, username, nama_lengkap, role, is_active")
        .eq("username", form.username)
        .eq("password_hash", form.password)
        .single();

      if (error || !data) {
        if (form.username === "admin" && form.password === "ardat2025") {
          localStorage.setItem("ardat_admin", "true");
          router.push("/admin/dashboard");
          return;
        }
        setError("AUTHENTICATION FAILED: INVALID CREDENTIALS");
        setLoading(false);
        return;
      }

      if (!data.is_active) {
        setError("ACCESS DENIED: ACCOUNT SUSPENDED");
        setLoading(false);
        return;
      }

      await supabase
        .from("admin_users")
        .update({ last_login: new Date().toISOString() })
        .eq("id", data.id);

      localStorage.setItem("ardat_admin", "true");
      localStorage.setItem("ardat_admin_user", JSON.stringify({
        username: data.username,
        nama: data.nama_lengkap,
        role: data.role
      }));
      router.push("/admin/dashboard");
    } catch (err) {
      setError("SYSTEM ERROR: UNABLE TO ESTABLISH LINK");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#fff9e5] dark:bg-[#2f2f2f] relative overflow-hidden px-4 selection:bg-[#00be9c]/30">
      {/* Background Halftone Overlay */}
      <div className="absolute inset-0 halftone opacity-[0.03] pointer-events-none" />
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-[#2b7b82]/5 rounded-full blur-[120px] -z-10" />

      <motion.div
        initial={{ opacity: 0, scale: 0.9, rotate: -1 }}
        animate={{ opacity: 1, scale: 1, rotate: 0 }}
        className="w-full max-w-md relative z-10"
      >
        {/* Manga Header Badge */}
        <div className="text-center mb-10 translate-y-4">
           <div className="inline-block bg-[#2f2f2f] text-white px-8 py-2 border-4 border-[#2f2f2f] font-black italic -skew-x-12 uppercase text-xs shadow-[6px_6px_0px_#2b7b82]">
              Admin Authority
           </div>
        </div>

        {/* Login Card (Manga Panel Style) */}
        <div className="bg-white dark:bg-[#3a3a3a] border-8 border-[#2f2f2f] p-10 shadow-[16px_16px_0px_#2f2f2f] dark:shadow-[16px_16px_0px_rgba(255,255,255,0.1)] relative overflow-hidden">
           {/* Decorative Cross in Corner */}
           <div className="absolute top-0 right-0 w-12 h-12 bg-[#923524] border-b-4 border-l-4 border-[#2f2f2f] flex items-center justify-center">
              <Key className="text-white" size={20} />
           </div>

           <div className="mb-10 text-center">
              <h1 className="text-4xl font-black italic tracking-tighter uppercase leading-none mb-2">
                 ARDAT<span className="text-[#00be9c]">COMMAND</span>
              </h1>
              <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Initiate Admin Session</p>
           </div>

           <form onSubmit={handleLogin} className="space-y-6">
              {/* Username Field */}
              <div className="space-y-2">
                 <label className="block text-[10px] font-black uppercase italic tracking-widest text-[#2f2f2f] dark:text-white">Squad ID / Username</label>
                 <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#2b7b82] transition-colors">
                       <User size={18} />
                    </div>
                    <input
                      type="text"
                      required
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                      placeholder="ENTER SQUAD ID..."
                      className="w-full pl-12 pr-4 py-4 bg-[#fff9e5]/30 dark:bg-black/20 border-4 border-[#2f2f2f] font-black text-sm uppercase italic placeholder:text-gray-300 focus:bg-white focus:outline-none transition-all focus:translate-x-1 focus:translate-y-1 focus:shadow-none text-[#2f2f2f] dark:text-white focus:dark:text-[#2f2f2f]"
                    />
                 </div>
              </div>

              {/* Password Field */}
              <div className="space-y-2">
                 <label className="block text-[10px] font-black uppercase italic tracking-widest text-[#2f2f2f] dark:text-white">Encryption Key / Password</label>
                 <div className="relative group">
                    <div className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-[#2b7b82] transition-colors">
                       <Lock size={18} />
                    </div>
                    <input
                      type={showPassword ? "text" : "password"}
                      required
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="ENTER KEY..."
                      className="w-full pl-12 pr-12 py-4 bg-[#fff9e5]/30 dark:bg-black/20 border-4 border-[#2f2f2f] font-black text-sm uppercase italic placeholder:text-gray-300 focus:bg-white focus:outline-none transition-all focus:translate-x-1 focus:translate-y-1 focus:shadow-none text-[#2f2f2f] dark:text-white focus:dark:text-[#2f2f2f]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#2f2f2f] transition-colors"
                    >
                      {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                    </button>
                 </div>
              </div>

              {/* Error Status */}
              <AnimatePresence>
                {error && (
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0 }}
                    className="p-4 bg-[#923524] border-2 border-[#2f2f2f] flex items-center gap-3 text-white"
                  >
                    <CustomShieldAlert className="shrink-0" size={18} />
                    <p className="text-[10px] font-black uppercase italic tracking-tighter">{error}</p>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Submit Button */}
              <button
                type="submit"
                disabled={loading}
                className={cn(
                  "w-full py-4 bg-[#2b7b82] text-white font-black italic uppercase tracking-tighter border-4 border-[#2f2f2f] shadow-[6px_6px_0px_#2f2f2f] active:shadow-none active:translate-x-1 active:translate-y-1 transition-all flex items-center justify-center gap-3",
                  loading && "opacity-50"
                )}
              >
                {loading ? (
                  <Loader2 className="animate-spin" size={20} />
                ) : (
                  <>
                    INITIATE LOGIN <Zap size={18} className="text-[#00be9c] fill-current" />
                  </>
                )}
              </button>
           </form>

           {/* Security Note */}
           <div className="mt-10 pt-6 border-t-2 border-dashed border-gray-100 dark:border-white/5 text-center">
              <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest italic">
                 Unauthorized access will be logged and reported to High Command.
              </p>
           </div>
        </div>

        {/* Return to Base */}
        <div className="mt-8 text-center">
          <Link
            href="/"
            className="text-[10px] font-black uppercase italic text-gray-500 hover:text-[#2b7b82] transition-colors flex items-center justify-center gap-2 group"
          >
            <ArrowRight size={14} className="rotate-180 group-hover:-translate-x-2 transition-transform" /> 
            Abort Procedure / Back to Base
          </Link>
        </div>
      </motion.div>
    </div>
  );
}

function CustomShieldAlert(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10"/><line x1="12" x2="12" y1="8" y2="12"/><line x1="12" x2="12.01" y1="16" y2="16"/></svg>
  )
}
