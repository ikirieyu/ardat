"use client";

import React, { useState } from "react";
import { 
  User, MapPin, Phone, Upload, CheckCircle, 
  AlertCircle, ShieldCheck, Target, Zap, ChevronRight, Camera, Hash
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { addMemberRequest, uploadImageToStorage } from "@/lib/api";
import { cn } from "@/lib/utils";

const inputClass = "w-full bg-[#1a1a1a] border-4 border-black px-6 py-5 font-black italic uppercase text-xs focus:outline-none focus:border-[#00be9c] shadow-[6px_6px_0px_#000] focus:shadow-none transition-all placeholder:text-gray-700 text-white";
const labelClass = "text-[10px] font-black italic text-[#2b7b82] dark:text-[#00be9c] uppercase tracking-[0.2em] flex items-center gap-2 mb-3";

export default function JoinPage() {
  const [form, setForm] = useState({
    name: "",
    dusun: "Daracana",
    rt: "",
    phone: "",
    photo: ""
  });
  
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<string | null>(null);

  const handlePhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Preview
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result as string);
    reader.readAsDataURL(file);

    // Upload
    setLoading(true);
    try {
      const url = await uploadImageToStorage(file, `member_request_${Date.now()}`);
      setForm(prev => ({ ...prev, photo: url }));
    } catch (err) {
      setError("FOTO_UPLOAD_FAILED: Gagal mengunggah citra personil.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.photo) {
      setError("DATA_INCOMPLETE: Dokumentasi foto personil wajib dilampirkan.");
      return;
    }

    setLoading(true);
    setError("");
    
    try {
      await addMemberRequest(form);
      setSubmitted(true);
    } catch (err) {
      setError("REGISTRATION_ERROR: Gagal mengirimkan data aplikasi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#fff9e5] dark:bg-[#2f2f2f] pt-36 md:pt-44 pb-20 px-6">
      <div className="max-w-4xl mx-auto">
        
        {/* Header: Tactical Briefing */}
        <div className="mb-12 md:mb-20 text-center relative">
          <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} className="mb-6">
            <span className="bg-[#923524] text-white px-6 py-2 border-4 border-black font-black italic -skew-x-12 uppercase text-[10px] tracking-widest inline-block">
              PENDAFTARAN_ANGGOTA_V.1
            </span>
          </motion.div>
          <h1 className="text-5xl md:text-8xl font-black italic tracking-tighter uppercase leading-none mb-6">
            GABUNG <span className="text-[#2b7b82] dark:text-[#00be9c]">SQUADRON</span>
          </h1>
          <p className="max-w-lg mx-auto text-xs md:text-sm font-bold italic text-gray-400 uppercase tracking-widest leading-relaxed">
            Inisialisasi aplikasi pendaftaran personil ARDAT. Lengkapi data di bawah untuk proses verifikasi komando.
          </p>
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#2b7b82]/5 halftone opacity-10 pointer-events-none" />
        </div>

        {/* Status Display */}
        <AnimatePresence mode="wait">
          {submitted ? (
            <motion.div 
              key="success"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#3a3a3a] border-8 border-black shadow-[20px_20px_0px_#2b7b82] p-12 md:p-20 text-center relative overflow-hidden"
            >
              <div className="absolute inset-0 halftone opacity-5" />
              <div className="w-24 h-24 bg-[#00be9c] border-8 border-black flex items-center justify-center mx-auto shadow-[12px_12px_0px_#000] mb-10 rotate-12 relative z-10">
                <CheckCircle size={48} className="text-white" />
              </div>
              <h3 className="text-4xl md:text-6xl font-black italic tracking-tighter uppercase mb-6 relative z-10">PENDAFTARAN_TERKIRIM</h3>
              <p className="text-xs md:text-sm font-black italic text-gray-400 uppercase tracking-widest max-w-sm mx-auto leading-relaxed relative z-10">
                Data aplikasi Anda telah masuk ke dalam antrian sinkronisasi komando. Tunggu notifikasi verifikasi selanjutnya.
              </p>
              <div className="mt-12 relative z-10">
                <button 
                  onClick={() => window.location.href = '/'}
                  className="px-10 py-5 bg-[#2f2f2f] text-white border-4 border-black font-black italic uppercase text-xs shadow-[8px_8px_0px_#00be9c] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all"
                >
                  KEMBALI_KE_BERANDA
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="form"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white dark:bg-[#3a3a3a] border-8 border-black shadow-[16px_16px_0px_#000] md:shadow-[24px_24px_0px_#000] overflow-hidden"
            >
              <div className="grid md:grid-cols-5 h-full">
                
                {/* Visual Documentation Support (Left Side) */}
                <div className="md:col-span-2 bg-[#1a1a1a] p-10 flex flex-col items-center justify-center text-center border-b-8 md:border-b-0 md:border-r-8 border-black relative">
                  <div className="absolute inset-0 halftone opacity-5" />
                  <div className="relative group w-full aspect-square border-4 border-black bg-black flex items-center justify-center overflow-hidden mb-8 shadow-[8px_8px_0px_#2b7b82]">
                    {preview ? (
                      <img src={preview} alt="Preview" className="w-full h-full object-cover" />
                    ) : (
                      <div className="flex flex-col items-center gap-4 text-gray-700 group-hover:text-[#00be9c] transition-colors">
                        <Camera size={64} strokeWidth={1} />
                        <span className="text-[10px] font-black italic uppercase tracking-[0.2em]">FOTO_IDENTITAS_WAJIB</span>
                      </div>
                    )}
                    <label className="absolute inset-0 cursor-pointer flex items-center justify-center opacity-0 group-hover:opacity-100 bg-black/60 transition-all">
                      <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                      <div className="bg-white text-black px-6 py-3 border-4 border-black font-black italic uppercase text-[10px]">PILIH_CITRA</div>
                    </label>
                  </div>
                  <div className="space-y-4">
                    <h4 className="text-[#00be9c] font-black italic uppercase tracking-widest text-[10px]">CITRA_VISUAL_PERSONEL</h4>
                    <p className="text-gray-500 text-[10px] font-bold italic uppercase leading-relaxed max-w-[200px]">Data citra wajah wajib dilampirkan untuk sinkronisasi arsip keanggotaan.</p>
                  </div>
                </div>

                {/* Information Interface (Right Side) */}
                <div className="md:col-span-3 p-10 md:p-16">
                  {error && (
                    <div className="mb-10 p-6 bg-[#923524] text-white border-4 border-black flex items-center gap-4 font-black italic uppercase text-[10px] shadow-[6px_6px_0px_#000]">
                      <AlertCircle size={20} /> {error}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-10">
                    <div className="space-y-8">
                      {/* Name Entry */}
                      <div>
                        <label className={labelClass}><User size={14} /> NAMA_SESUAI_KTP</label>
                        <input 
                          required
                          value={form.name}
                          onChange={e => setForm({...form, name: e.target.value})}
                          placeholder="CONTOH: RADEN_SAID..."
                          className={inputClass}
                        />
                      </div>

                      {/* Location Data */}
                      <div className="grid grid-cols-2 gap-6">
                        <div>
                          <label className={labelClass}><MapPin size={14} /> SEKTOR_DUSUN</label>
                          <select 
                            value={form.dusun}
                            onChange={e => setForm({...form, dusun: e.target.value})}
                            className={inputClass}
                          >
                            <option value="Daracana">DARACANA</option>
                            <option value="Tugujaya">TUGUJAYA</option>
                          </select>
                        </div>
                        <div>
                          <label className={labelClass}><Hash size={14} /> NOMOR_RT</label>
                          <input 
                            required
                            value={form.rt}
                            onChange={e => setForm({...form, rt: e.target.value})}
                            placeholder="CONTOH: MEKARBAKTI..."
                            className={inputClass}
                          />
                        </div>
                      </div>

                      {/* Comms Link */}
                      <div>
                        <label className={labelClass}><Phone size={14} /> NOMOR_TELEPON (OPSIONAL)</label>
                        <input 
                          type="tel"
                          value={form.phone}
                          onChange={e => setForm({...form, phone: e.target.value})}
                          placeholder="CONTOH: 0812XXXXXXXX..."
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <button 
                      type="submit"
                      disabled={loading}
                      className="w-full py-6 bg-[#2b7b82] text-white border-8 border-black font-black italic uppercase text-xs md:text-sm tracking-widest shadow-[10px_10px_0px_#000] hover:bg-[#2f2f2f] hover:shadow-[10px_10px_0px_#00be9c] hover:-translate-y-1 transition-all flex items-center justify-center gap-6 disabled:opacity-50"
                    >
                      {loading ? "MEMPROSES_DATA..." : (
                        <>
                          INISIALISASI PENDAFTARAN <Target size={24} />
                        </>
                      )}
                    </button>
                   </form>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Security Notice */}
        <div className="mt-12 flex items-center justify-center gap-4 text-gray-500 font-bold italic uppercase text-[10px] tracking-widest">
          <ShieldCheck size={18} className="text-[#00be9c]" />
          PROTOKOL_KEAMANAN_DATA // TERENKRIPSI AES-256
        </div>

      </div>
    </div>
  );
}
