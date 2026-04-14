"use client";

import { useState, useEffect } from "react";
import { X, Save, User as UserIcon, Phone, MapPin, Hash, ShieldCheck, Heart } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface CitizenModalProps {
  isOpen: boolean;
  onClose: () => void;
  citizen?: any;
  onSave: (id: any, payload: any) => Promise<any>;
}

const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export function CitizenModal({ isOpen, onClose, citizen, onSave }: CitizenModalProps) {
  const [form, setForm] = useState({
    name: "",
    dusun: "Daracana",
    rt: "",
    gender: "Laki-laki",
    category: "Warga"
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (citizen) {
      setForm({
        name: citizen.name || "",
        dusun: citizen.dusun || "Daracana",
        rt: citizen.rt || "",
        gender: citizen.gender || "Laki-laki",
        category: citizen.category || "Warga"
      });
    } else {
      setForm({
        name: "",
        dusun: "Daracana",
        rt: "",
        gender: "Laki-laki",
        category: "Warga"
      });
    }
  }, [citizen, isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await onSave(citizen?.id, form);
      onClose();
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[150] flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={loading ? undefined : onClose}
            className="fixed inset-0 bg-black/80 backdrop-blur-md"
          />
          <motion.div
            initial={{ scale: 0.95, opacity: 0, y: 50 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 50 }}
            className="relative bg-[#2a2a2a] border-8 border-black shadow-[20px_20px_0px_#000] w-full max-w-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Header */}
            <div className="px-10 py-10 border-b-8 border-black bg-[#1a1a1a] flex items-center justify-between shrink-0 relative overflow-hidden">
              <div className="absolute inset-0 halftone opacity-5" />
              <div className="flex items-center gap-6 relative z-10">
                <div className="w-14 h-14 bg-black border-4 border-[#00be9c] flex items-center justify-center rotate-3">
                  <UserIcon className="w-8 h-8 text-[#00be9c]" />
                </div>
                <div>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tighter italic">
                    {citizen ? "UPDATE_UNIT_PROFILE" : "REGISTER_NEW_UNIT"}
                  </h3>
                  <p className="text-[10px] font-black text-gray-500 uppercase tracking-[0.3em] italic">Personnel_Entry_Protocol</p>
                </div>
              </div>
              <button onClick={onClose} className="text-gray-700 hover:text-[#923524] transition-colors relative z-10">
                <X className="w-8 h-8" />
              </button>
            </div>

            {/* Content */}
            <form onSubmit={handleSubmit} className="overflow-y-auto p-12 flex-1 custom-scrollbar space-y-10">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                <div className="space-y-8">
                  <div>
                    <label className={labelClass}>DESIGNATION_NAME (KTP_LEGAL)</label>
                    <div className="relative">
                      <input
                        required
                        value={form.name}
                        onChange={e => setForm({ ...form, name: e.target.value })}
                        className={inputClass}
                        placeholder="EX: AHMAD_FAUZI..."
                      />
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>UNIT_CLASSIFICATION</label>
                    <select
                      value={form.category}
                      onChange={e => setForm({ ...form, category: e.target.value })}
                      className={inputClass}
                    >
                      <option value="Warga" className="bg-[#1a1a1a]">WARGA_CIVILIAN</option>
                      <option value="Pemuda" className="bg-[#1a1a1a]">PEMUDA_VANGUARD</option>
                      <option value="Tokoh" className="bg-[#1a1a1a]">LEADER_CONSULTANT</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <label className={labelClass}>UNIT_GENDER</label>
                      <select
                        value={form.gender}
                        onChange={e => setForm({ ...form, gender: e.target.value })}
                        className={inputClass}
                      >
                        <option value="Laki-laki" className="bg-[#1a1a1a]">MALE</option>
                        <option value="Perempuan" className="bg-[#1a1a1a]">FEMALE</option>
                      </select>
                    </div>
                    <div>
                      <label className={labelClass}>SECTOR_LOC</label>
                      <select
                        value={form.dusun}
                        onChange={e => setForm({ ...form, dusun: e.target.value })}
                        className={inputClass}
                      >
                        <option value="Daracana" className="bg-[#1a1a1a]">DARACANA</option>
                        <option value="Tugujaya" className="bg-[#1a1a1a]">TUGUJAYA</option>
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className={labelClass}>RT</label>
                    <div className="relative">
                      <input
                        required
                        maxLength={10}
                        value={form.rt}
                        onChange={e => setForm({ ...form, rt: e.target.value })}
                        className={inputClass}
                        placeholder="EX: 01, NEGLASARI..."
                      />
                    </div>
                  </div>
                </div>
              </div>
            </form>

            {/* Footer */}
            <div className="px-10 py-10 border-t-8 border-black flex gap-6 shrink-0 bg-[#1a1a1a]">
              <button
                type="button"
                disabled={loading}
                onClick={onClose}
                className="px-8 py-5 border-4 border-black text-[11px] font-black uppercase tracking-widest text-gray-500 hover:text-[#923524] transition-all disabled:opacity-50"
              >
                BATAL
              </button>
              <button
                onClick={handleSubmit}
                disabled={loading}
                className="flex-1 px-8 py-5 bg-[#00be9c] text-white border-4 border-black text-[11px] font-black uppercase tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4 disabled:grayscale disabled:opacity-50"
              >
                {loading ? <Save className="w-5 h-5 animate-spin" /> : <Save className="w-5 h-5" />}
                {loading ? "COMMITTING..." : "COMMIT_DATA"}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
