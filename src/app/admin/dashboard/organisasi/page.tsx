"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Plus, Pencil, Trash2, User, X, Camera, 
  ChevronUp, ChevronDown, Save, 
  Layers, Briefcase, ListOrdered
} from "lucide-react";
import { cn } from "@/lib/utils";
import { SafeImage } from "@/components/SafeImage";
import { 
  fetchOrgMembers, addOrgRole, updateOrgRole, deleteOrgRole, 
  updateAllOrgMembersPeriod, fetchMembers, updateMemberInfo 
} from "@/lib/api";
import { toast } from "react-hot-toast";
import { useSettings } from "@/lib/settings-store";


const DUSUN_OPTIONS = ["Daracana", "Tugujaya"];

type OrgRole = { 
  id: string; 
  position: string; 
  level: number; 
  period: string; 
  photo: string; 
  quote?: string; 
  group_name?: string | null; 
  sort_order?: number; 
  member: { 
    id: string; 
    name: string; 
    phone?: string; 
    dusun: string; 
    rt?: string; 
    category?: string; 
    is_board?: boolean 
  } 
};

type MemberForm = { 
  memberId: string; 
  name: string; 
  position: string; 
  dusun: string; 
  rt: string; 
  phone: string; 
  period: string; 
  photo: string; 
  level: number; 
  quote: string; 
  group: string; 
  positionId?: string 
};

type OrgLevelRow = { level: number; label: string };
type OrgPositionRow = { id: string; title: string; level: number; group: string; sort_order?: number };

/** Urutan tampilan: level naik, lalu sort_order, lalu nama jabatan */
function sortOrgPositionsList<T extends { level: number; title: string; sort_order?: number }>(
  items: T[]
): T[] {
  return [...items].sort((a, b) => {
    if (a.level !== b.level) return a.level - b.level;
    const d = (a.sort_order ?? 0) - (b.sort_order ?? 0);
    if (d !== 0) return d;
    return a.title.localeCompare(b.title);
  });
}

const getEmptyMemberForm = (period?: string): MemberForm => ({ 
  memberId: "", name: "", position: "", dusun: "Daracana", rt: "", phone: "",
  period: period || "2024–2026", photo: "", level: 3, quote: "", group: "", positionId: "" 
});

// ── Shared UI Components ─────────────────────────────────────
const cardClass = "bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden transition-all";
const inputClass = "w-full px-6 py-4 bg-[#1a1a1a] border-4 border-black text-xs font-black italic uppercase text-white placeholder:text-gray-700 focus:outline-none focus:border-[#00be9c] shadow-[4px_4px_0px_#000] transition-all";
const labelClass = "text-[10px] font-black text-gray-500 uppercase tracking-[0.2em] mb-2 block ml-1 italic";

export default function AdminOrganisasiPage() {
  const { settings, saveSettings, loading: settingsLoading } = useSettings();
  const [members, setMembers] = useState<OrgRole[]>([]);
  const [citizens, setCitizens] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadMembers = async () => {
    try {
      setLoading(true);
      const [data, citizensData] = await Promise.all([
        fetchOrgMembers(),
        fetchMembers()
      ]);
      setMembers(data as any);
      setCitizens(citizensData);
    } catch (err) {
      toast.error("DATA_SYNC_FAILURE");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadMembers();
  }, []);

  const [showMemberModal, setShowMemberModal] = useState(false);
  const [editingRoleId, setEditingRoleId] = useState<string | null>(null);
  const [deleteRoleId, setDeleteRoleId] = useState<string | null>(null);
  const [memberForm, setMemberForm] = useState<MemberForm>(getEmptyMemberForm());
  const [selectedCitizenId, setSelectedCitizenId] = useState<string | null>(null);
  const [showSearchDropdown, setShowSearchDropdown] = useState(false);

  /** Kelola level & daftar jabatan (popup utama + form) */
  const [showLevelManagerModal, setShowLevelManagerModal] = useState(false);
  const [showPositionManagerModal, setShowPositionManagerModal] = useState(false);

  const [showLevelModal, setShowLevelModal] = useState(false);
  const [editingLevelValue, setEditingLevelValue] = useState<number | null>(null);
  const [levelForm, setLevelForm] = useState({ label: "" });

  const [showPositionModal, setShowPositionModal] = useState(false);
  const [editingPositionId, setEditingPositionId] = useState<string | null>(null);
  const [positionForm, setPositionForm] = useState({ title: "", level: 1, group: "" });

  const [deleteLevelTarget, setDeleteLevelTarget] = useState<number | null>(null);
  const [deletePositionTarget, setDeletePositionTarget] = useState<OrgPositionRow | null>(null);

  const sortedOrgLevels = [...(settings.orgLevels || [])].sort((a, b) => a.level - b.level);
  const sortedOrgPositions = sortOrgPositionsList(settings.orgPositions || []);

  const openAddLevel = () => {
    setEditingLevelValue(null);
    setLevelForm({ label: "" });
    setShowLevelModal(true);
  };

  const openEditLevel = (row: OrgLevelRow) => {
    setEditingLevelValue(row.level);
    setLevelForm({ label: row.label });
    setShowLevelModal(true);
  };

  const saveLevelRow = async () => {
    const label = levelForm.label.trim();
    if (!label) {
      toast.error("LABEL_REQUIRED");
      return;
    }
    try {
      let nextLevels: OrgLevelRow[];
      if (editingLevelValue != null) {
        nextLevels = (settings.orgLevels || []).map((l) =>
          l.level === editingLevelValue ? { ...l, label } : l
        );
      } else {
        const maxLv = Math.max(0, ...(settings.orgLevels || []).map((l) => l.level));
        nextLevels = [...(settings.orgLevels || []), { level: maxLv + 1, label }];
      }
      await saveSettings({ ...settings, orgLevels: nextLevels });
      toast.success(editingLevelValue != null ? "LEVEL_RECONFIGURED" : "LEVEL_INITIALIZED");
      setShowLevelModal(false);
    } catch {
      toast.error("LEVEL_SAVE_FAILURE");
    }
  };

  const confirmDeleteLevel = async () => {
    if (deleteLevelTarget == null) return;
    const L = deleteLevelTarget;
    const used = members.filter((r) => r.level === L).length;
    if (used > 0) {
      toast.error(`CANNOT_DECOMMISSION: ${used} PERSONNEL_ACTIVE`);
      setDeleteLevelTarget(null);
      return;
    }
    try {
      const nextLevels = (settings.orgLevels || []).filter((l) => l.level !== L);
      const nextPositions = (settings.orgPositions || []).filter((p) => p.level !== L);
      await saveSettings({ ...settings, orgLevels: nextLevels, orgPositions: nextPositions as any });
      toast.success("LEVEL_TERMINATED");
      setDeleteLevelTarget(null);
    } catch {
      toast.error("LEVEL_DELETE_FAILURE");
    }
  };

  const openAddPosition = () => {
    const first = sortedOrgLevels[0]?.level ?? 1;
    setEditingPositionId(null);
    setPositionForm({ title: "", level: first, group: "" });
    setShowPositionModal(true);
  };

  const openEditPosition = (p: OrgPositionRow) => {
    setEditingPositionId(p.id);
    setPositionForm({ title: p.title, level: p.level, group: p.group || "" });
    setShowPositionModal(true);
  };

  const savePositionRow = async () => {
    const title = positionForm.title.trim();
    if (!title) {
      toast.error("TITLE_REQUIRED");
      return;
    }
    if (!(settings.orgLevels || []).some((l) => l.level === positionForm.level)) {
      toast.error("INVALID_LEVEL_ASSIGNMENT");
      return;
    }
    const dup = (settings.orgPositions || []).some(
      (p) =>
        p.title.trim().toLowerCase() === title.toLowerCase() &&
        p.level === positionForm.level &&
        p.id !== editingPositionId
    );
    if (dup) {
      toast.error("DUPLICATE_ROLE_IN_LEVEL");
      return;
    }
    try {
      let nextPositions: OrgPositionRow[];
      if (editingPositionId) {
        const old = (settings.orgPositions || []).find((p) => p.id === editingPositionId);
        nextPositions = (settings.orgPositions || []).map((p) =>
          p.id === editingPositionId
            ? { ...p, title, level: positionForm.level, group: positionForm.group.trim() || "Umum" }
            : p
        );
        if (old && old.level !== positionForm.level) {
          const peers = nextPositions.filter((p) => p.level === positionForm.level && p.id !== editingPositionId);
          const maxSo = Math.max(-1, ...peers.map((p) => p.sort_order ?? 0));
          nextPositions = nextPositions.map((p) =>
            p.id === editingPositionId ? { ...p, sort_order: maxSo + 1 } : p
          );
        }
        if (old && (old.title !== title || old.level !== positionForm.level)) {
          await Promise.all(
            members
              .filter((r) => r.position === old.title && r.level === old.level)
              .map((r) =>
                updateOrgRole(r.id, { position: title, level: positionForm.level })
              )
          );
          loadMembers();
        }
      } else {
        const id =
          typeof crypto !== "undefined" && crypto.randomUUID
            ? crypto.randomUUID()
            : `pos-${Date.now()}`;
        const sameLevel = (settings.orgPositions || []).filter((p) => p.level === positionForm.level);
        const maxSo = Math.max(-1, ...sameLevel.map((p) => p.sort_order ?? 0));
        nextPositions = [
          ...(settings.orgPositions || []),
          {
            id,
            title,
            level: positionForm.level,
            group: positionForm.group.trim() || "Umum",
            sort_order: maxSo + 1,
          } as OrgPositionRow,
        ];
      }
      await saveSettings({ ...settings, orgPositions: nextPositions as any });
      toast.success(editingPositionId ? "ROLE_RECONFIGURED" : "ROLE_INITIALIZED");
      setShowPositionModal(false);
    } catch {
      toast.error("ROLE_SAVE_FAILURE");
    }
  };

  const confirmDeletePosition = async () => {
    if (!deletePositionTarget) return;
    const p = deletePositionTarget;
    const used = members.some((r) => r.position === p.title && r.level === p.level);
    if (used) {
      toast.error("CANNOT_DECOMMISSION: ROLE_ACTIVE");
      setDeletePositionTarget(null);
      return;
    }
    try {
      const nextPositions = (settings.orgPositions || []).filter((x) => x.id !== p.id);
      await saveSettings({ ...settings, orgPositions: nextPositions as any });
      toast.success("ROLE_TERMINATED");
      setDeletePositionTarget(null);
    } catch {
      toast.error("ROLE_DELETE_FAILURE");
    }
  };

  const moveOrgPosition = async (id: string, direction: "up" | "down") => {
    const raw = [...(settings.orgPositions || [])];
    const sorted = sortOrgPositionsList(raw);
    const current = sorted.find((p) => p.id === id);
    if (!current) return;

    const peers = sorted.filter((p) => p.level === current.level);
    const i = peers.findIndex((p) => p.id === id);
    const j = direction === "up" ? i - 1 : i + 1;
    if (j < 0 || j >= peers.length) return;

    const nextPeers = [...peers];
    [nextPeers[i], nextPeers[j]] = [nextPeers[j], nextPeers[i]];

    const updatedPeers = nextPeers.map((p, idx) => ({ ...p, sort_order: idx }));

    const next = raw.map((p) => {
      const updated = updatedPeers.find((u) => u.id === p.id);
      return updated || p;
    });

    // OPTIMISTIC UPDATE
    const originalSettings = { ...settings };
    const nextSettings = { ...settings, orgPositions: next as any };
    // Assuming setSettings (or dispatch) exists from the hook. 
    // Wait, useSettings usually returns { settings, saveSettings }. 
    // If it doesn't have a direct setter, I might need to check.
    // However, typically the UI re-renders when saveSettings completes.
    // Let's check how useSettings is implemented.
    
    try {
      await saveSettings(nextSettings);
      toast.success("HIERARCHY_SHIFT_COMPLETE");
    } catch {
      toast.error("HIERARCHY_SHIFT_FAILURE");
    }
  };

  const levelLabel = (lv: number) =>
    (settings.orgLevels || []).find((l) => l.level === lv)?.label ?? `Level ${lv}`;

  const getLevelMembers = (level: number) => {
    const orgPositions: any[] = settings.orgPositions || [];
    const posOrder = (position: string, lv: number) => {
      const p = orgPositions.find((x: any) => x.title === position && x.level === lv);
      return p != null ? (p.sort_order ?? 0) : 9999;
    };
    return members
      .filter((r) => r.level === level)
      .sort((a, b) => {
        const oa = posOrder(a.position, a.level);
        const ob = posOrder(b.position, b.level);
        if (oa !== ob) return oa - ob;
        
        // Secondary sort: Individual sort_order
        const ma = a.sort_order ?? 0;
        const mb = b.sort_order ?? 0;
        if (ma !== mb) return ma - mb;
        
        return (a.member?.name || "").localeCompare(b.member?.name || "");
      });
  };

  const openNewRole = (prefillCitizen?: any) => {
    const defaultLevel = settings.orgLevels?.[settings.orgLevels.length - 1]?.level || 1;
    setMemberForm({ 
      ...getEmptyMemberForm(settings.orgPeriod), 
      level: defaultLevel,
      ...(prefillCitizen ? { 
        memberId: prefillCitizen.id, 
        name: prefillCitizen.name, 
        dusun: prefillCitizen.dusun, 
        rt: prefillCitizen.rt || "", 
        photo: prefillCitizen.photo || "",
        phone: prefillCitizen.phone || ""
      } : {})
    });
    setEditingRoleId(null);
    setSelectedCitizenId(prefillCitizen?.id || null);
    setShowMemberModal(true);
  };

  const openEditRole = (role: OrgRole) => {
    const pos = settings.orgPositions?.find((p: any) => p.title === role.position && p.level === role.level);
    setMemberForm({ 
      memberId: role.member.id, name: role.member.name, position: role.position, 
      dusun: role.member.dusun, rt: role.member.rt || "", phone: role.member.phone || "",
      period: role.period, photo: role.photo, level: role.level, 
      quote: role.quote || "", group: role.group_name || "", positionId: pos?.id || ""
    });
    setEditingRoleId(role.id);
    setSelectedCitizenId(role.member.id);
    setShowMemberModal(true);
  };

  const saveRole = async () => {
    if (!memberForm.position.trim()) { toast.error("ROLE_SELECTION_REQUIRED"); return; }
    const citizenId = selectedCitizenId;
    if (!citizenId) { toast.error("UNIT_SELECTION_REQUIRED"); return; }
    try {
      await updateMemberInfo(citizenId, { rt: memberForm.rt, dusun: memberForm.dusun });
      if (editingRoleId) {
        await updateOrgRole(editingRoleId, {
          position: memberForm.position, level: memberForm.level,
          period: memberForm.period, quote: memberForm.quote,
          photo: memberForm.photo, group_name: memberForm.group
        });
        toast.success("PERSONNEL_UPDATED");
      } else {
        const existingRoles = members.filter((r) => r.member?.id === citizenId).length;
        if (existingRoles >= 4) { toast.error("LIMIT_REACHED: 4_ROLES_MAX"); return; }
        await addOrgRole({
          member_id: citizenId, position: memberForm.position, level: memberForm.level,
          period: memberForm.period, quote: memberForm.quote,
          photo: memberForm.photo, group_name: memberForm.group
        });
        toast.success("PERSONNEL_REGISTERED");
      }
      loadMembers();
      setShowMemberModal(false);
    } catch (err) {
      toast.error("DEPLOYMENT_FAILURE");
    }
  };

  const deleteRole = async (roleId: string) => {
    try {
      await deleteOrgRole(roleId);
      toast.success("UNIT_DECOMMISSIONED");
      loadMembers();
      setDeleteRoleId(null);
    } catch (err) {
      toast.error("DECOMMISSION_FAILURE");
    }
  };

  const moveRole = async (roleId: string, direction: "up" | "down") => {
    const target = members.find((r) => r.id === roleId);
    if (!target) return;
    const levelRoles = getLevelMembers(target.level);
    const i = levelRoles.findIndex((r) => r.id === roleId);
    const j = direction === "up" ? i - 1 : i + 1;
    if (j < 0 || j >= levelRoles.length) return;

    const nextRoles = [...levelRoles];
    [nextRoles[i], nextRoles[j]] = [nextRoles[j], nextRoles[i]];

    // OPTIMISTIC UPDATE: Update local state immediately for instant feedback
    const optimisticMembers = members.map(m => {
      const idx = nextRoles.findIndex(nr => nr.id === m.id);
      if (idx !== -1) return { ...m, sort_order: idx };
      return m;
    });
    setMembers(optimisticMembers);

    try {
      await Promise.all(
        nextRoles.map((r, idx) => updateOrgRole(r.id, { sort_order: idx }))
      );
      // Final sync with DB
      loadMembers();
      toast.success("UNIT_REPOSITIONED");
    } catch {
      toast.error("POSITIONING_SYSTEM_FAILURE");
      loadMembers(); // Rollback on error
    }
  };

  const [localPeriod, setLocalPeriod] = useState(settings.orgPeriod || "2024–2026");
  useEffect(() => {
    if (settings.orgPeriod) { setLocalPeriod(settings.orgPeriod); }
  }, [settings.orgPeriod]);

  const savePeriod = async () => {
    if (localPeriod !== settings.orgPeriod) {
      try {
        await saveSettings({ ...settings, orgPeriod: localPeriod });
        await updateAllOrgMembersPeriod(localPeriod);
        setMembers(prev => prev.map(m => ({ ...m, period: localPeriod })));
        toast.success("CHRONO_RANGE_SYNCED");
      } catch (err) {
        toast.error("CHRONO_SYNC_FAILURE");
      }
    }
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setMemberForm((f) => ({ ...f, photo: ev.target?.result as string }));
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-[#1a1a1a] text-white p-6 md:p-10 -m-6 lg:-m-10 relative">
      <div className="absolute inset-0 halftone opacity-5 pointer-events-none -z-10" />

      <div className="max-w-7xl mx-auto space-y-12 relative z-10">
        
        {/* Header: Tactical Control */}
        <header className="flex flex-col md:flex-row justify-between items-start md:items-end gap-10 border-b-8 border-black pb-12">
          <div className="space-y-4">
            <span className="bg-[#2b7b82] text-white px-8 py-2 border-4 border-black font-black italic uppercase text-[10px] tracking-widest -skew-x-12 shadow-[6px_6px_0px_#000]">
               HIERARCHY_STRUCT_PROTOCOL
            </span>
            <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter uppercase leading-[0.75] text-white">
               STRUKTUR <span className="text-[#00be9c]">ORGANISASI</span>
            </h1>
            <p className="max-w-xl font-black italic uppercase text-xs text-gray-500 tracking-[0.3em] leading-relaxed">
               Manajemen jajaran kepengurusan strategis dan operasional unit. Konfigurasi hierarki komando Karang Taruna ARDAT.
            </p>
          </div>
          
          <div className="flex flex-col sm:flex-row items-center gap-6 w-full md:w-auto">
             <div className="flex gap-4 w-full sm:w-auto">
                <button
                  onClick={() => setShowLevelManagerModal(true)}
                  className="flex-1 sm:flex-none px-6 py-4 bg-[#2a2a2a] text-white border-4 border-black font-black italic uppercase text-[10px] tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-3"
                >
                  <Layers className="w-5 h-5 text-[#2b7b82]" />
                  <span>LEVELS</span>
                </button>
                <button
                  onClick={() => setShowPositionManagerModal(true)}
                  className="flex-1 sm:flex-none px-6 py-4 bg-[#2a2a2a] text-white border-4 border-black font-black italic uppercase text-[10px] tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-3"
                >
                  <ListOrdered className="w-5 h-5 text-[#dfb277]" />
                  <span>ROLES</span>
                </button>
             </div>
             
             <div className="flex gap-4 w-full sm:w-auto">
                <input
                  value={localPeriod}
                  onChange={(e) => setLocalPeriod(e.target.value)}
                  onBlur={savePeriod}
                  className="w-32 px-6 py-4 bg-black border-4 border-black text-xs font-black italic uppercase text-[#00be9c] focus:outline-none shadow-[8px_8px_0px_#000]"
                />
                <button
                  onClick={() => openNewRole()}
                  className="flex-1 sm:flex-none px-10 py-5 bg-[#00be9c] text-white border-8 border-black font-black italic uppercase text-sm tracking-widest shadow-[12px_12px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center justify-center gap-4"
                >
                  <Plus className="w-6 h-6 border-2 border-white/20 p-1" />
                  <span>DEPLOY</span>
                </button>
             </div>
          </div>
        </header>

        {/* Organizational Structure List */}
        <div className="space-y-20 pb-32">
          {sortedOrgLevels.map((cfg: any) => {
            const lvlMembers = getLevelMembers(cfg.level);
            return (
              <div key={cfg.level} className="space-y-10 group/level">
                {/* Level Title Banner */}
                <div className="flex items-center gap-8">
                  <div className="flex items-center">
                     <div className="bg-black text-[#00be9c] border-4 border-black px-6 py-2 text-[10px] font-black italic uppercase tracking-[0.2em] -skew-x-12 shadow-[4px_4px_0px_#2a2a2a] relative z-20">
                        LEVEL_0{cfg.level}
                     </div>
                     <h2 className="text-3xl font-black italic text-white uppercase tracking-tighter ml-6 relative z-10 group-hover/level:text-[#00be9c] transition-colors">{cfg.label}</h2>
                  </div>
                  <div className="flex-1 h-2 bg-black relative">
                     <div className="absolute inset-0 bg-[#00be9c]/20 group-hover/level:bg-[#00be9c]/40 transition-colors" />
                     <div className="absolute right-0 top-1/2 -translate-y-1/2 w-40 h-full flex gap-1 opacity-20">
                        {Array.from({length: 10}).map((_,i) => <div key={i} className="flex-1 bg-white skew-x-12" />)}
                     </div>
                  </div>
                </div>

                {lvlMembers.length === 0 ? (
                  <div className="p-16 border-8 border-black border-dashed bg-black/20 text-center shadow-[12px_12px_0px_#000]">
                    <p className="text-gray-600 font-black italic uppercase text-xs tracking-[0.3em]">NO_PERSONNEL_DECLOYED_IN_THIS_SECTOR</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-10">
                    {lvlMembers.map((role, i) => (
                      <motion.div 
                        key={role.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="bg-[#2a2a2a] border-8 border-black p-8 shadow-[12px_12px_0px_#000] group relative flex flex-col items-center text-center transition-all hover:translate-x-1 hover:translate-y-1 hover:shadow-none"
                      >
                        {/* Index Indicator */}
                        <div className="absolute -top-4 -left-4 bg-black text-[#2b7b82] border-4 border-black px-3 py-1 text-[8px] font-black italic uppercase">
                           UNIT_{i+1}
                        </div>

                        {/* Action Buttons (Hover) */}
                        <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col gap-3 z-30">
                           <button onClick={() => openEditRole(role)} className="w-10 h-10 bg-black text-[#dfb277] border-4 border-black hover:bg-[#dfb277] hover:text-black transition-all flex items-center justify-center">
                             <Pencil size={16} />
                           </button>
                           <button onClick={() => setDeleteRoleId(role.id)} className="w-10 h-10 bg-black text-[#923524] border-4 border-black hover:bg-[#923524] hover:text-black transition-all flex items-center justify-center">
                             <Trash2 size={16} />
                           </button>
                        </div>

                        {/* Member Content */}
                        <div className="w-24 h-24 border-8 border-black bg-[#1a1a1a] shadow-[6px_6px_0px_#000] mb-8 relative group-hover:rotate-3 transition-transform overflow-hidden shrink-0">
                          {role.photo ? (
                            <SafeImage src={role.photo} alt={role.member?.name} className="w-full h-full object-cover" />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-black/40 bg-zinc-800"><User size={40} /></div>
                          )}
                          <div className="absolute inset-0 halftone opacity-10 pointer-events-none" />
                        </div>

                        <div className="flex-1 flex flex-col min-w-0 w-full">
                           <h3 className="text-lg font-black text-white italic truncate uppercase tracking-tighter">{role.member?.name}</h3>
                           <div className="mt-2 flex flex-col items-center gap-2">
                              <span className="bg-black text-[#00be9c] px-4 py-1 border-2 border-black font-black italic uppercase text-[9px] tracking-widest inline-block shadow-[4px_4px_0px_#1a1a1a]">
                                 {role.position}
                              </span>
                              {role.member?.rt && (
                                <span className="text-[9px] font-black italic text-gray-600 uppercase tracking-[0.2em]">
                                   RT {role.member.rt.toString().replace(/_/g, " ")}
                                </span>
                              )}
                           </div>
                        </div>

                        <div className="mt-8 pt-6 border-t border-black/20 w-full flex justify-center">
                           <div className="flex items-center gap-4 bg-black/40 px-4 py-2 border-2 border-black -skew-x-12">
                              <button 
                                onClick={() => moveRole(role.id, "up")} 
                                disabled={i === 0} 
                                className="p-1 text-gray-600 hover:text-[#00be9c] disabled:opacity-0 transition-colors"
                              >
                                <ChevronUp size={20} />
                              </button>
                              <div className="w-1 h-3 bg-white/10" />
                              <button 
                                onClick={() => moveRole(role.id, "down")} 
                                disabled={i === lvlMembers.length - 1} 
                                className="p-1 text-gray-600 hover:text-[#00be9c] disabled:opacity-0 transition-colors"
                              >
                                <ChevronDown size={20} />
                              </button>
                           </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Role Modal */}
      <AnimatePresence>
        {/* Popup: kelola level */}
        {showLevelManagerModal && (
          <div className="fixed inset-0 z-[108] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setShowLevelManagerModal(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-[#2a2a2a] border-8 border-black shadow-[24px_24px_0px_#000] overflow-hidden flex flex-col max-h-[85vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-10 border-b-8 border-black bg-[#1a1a1a] flex items-center justify-between relative">
                 <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
                 <div className="flex items-center gap-6 relative z-10">
                    <div className="w-16 h-16 bg-black border-4 border-[#2b7b82] flex items-center justify-center shrink-0 -rotate-6 shadow-[8px_8px_0px_#000]">
                       <Layers size={32} className="text-[#2b7b82]" />
                    </div>
                    <div>
                       <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">LEVEL_MATRIX</h3>
                       <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.4em]">Hierarchy Layer Configuration</p>
                    </div>
                 </div>
                 <button onClick={() => setShowLevelManagerModal(false)} className="w-12 h-12 bg-black flex items-center justify-center text-gray-700 hover:text-[#923524] transition-colors border-2 border-black z-10">
                    <X size={24} />
                 </button>
              </div>

              <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar">
                <button
                  type="button"
                  onClick={openAddLevel}
                  disabled={settingsLoading}
                  className="w-full flex items-center justify-center gap-4 bg-[#2b7b82] text-white border-4 border-black px-8 py-5 font-black italic uppercase text-xs shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all disabled:opacity-50"
                >
                  <Plus className="h-5 w-5" />
                  INITIALIZE_NEW_LEVEL
                </button>

                {sortedOrgLevels.length === 0 ? (
                  <div className="p-16 border-4 border-black border-dashed bg-black/20 text-center">
                    <p className="text-gray-600 font-black italic uppercase text-[10px] tracking-[0.3em]">NO_HIERARCHY_LEVELS_DETECTED</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sortedOrgLevels.map((lv) => (
                      <div
                        key={lv.level}
                        className="flex items-center justify-between p-6 bg-black/40 border-4 border-black group transition-all hover:border-[#2b7b82]"
                      >
                        <div className="min-w-0">
                          <span className="text-[9px] font-black italic uppercase tracking-widest text-[#2b7b82]">
                            STRATA_0{lv.level}
                          </span>
                          <p className="truncate font-black italic text-white uppercase tracking-tighter text-lg">{lv.label}</p>
                        </div>
                        <div className="flex shrink-0 gap-3">
                          <button
                            type="button"
                            onClick={() => openEditLevel(lv)}
                            className="w-10 h-10 bg-black text-gray-500 border-2 border-black hover:bg-[#dfb277] hover:text-black transition-all flex items-center justify-center"
                          >
                            <Pencil className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteLevelTarget(lv.level)}
                            className="w-10 h-10 bg-black text-gray-500 border-2 border-black hover:bg-[#923524] hover:text-white transition-all flex items-center justify-center"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {/* Popup: daftar jabatan + urutan */}
        {showPositionManagerModal && (
          <div className="fixed inset-0 z-[108] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setShowPositionManagerModal(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-4xl bg-[#2a2a2a] border-8 border-black shadow-[24px_24px_0px_#000] overflow-hidden flex flex-col max-h-[90vh]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-10 border-b-8 border-black bg-[#1a1a1a] flex items-center justify-between relative">
                 <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
                 <div className="flex items-center gap-6 relative z-10">
                    <div className="w-16 h-16 bg-black border-4 border-[#dfb277] flex items-center justify-center shrink-0 rotate-6 shadow-[8px_8px_0px_#000]">
                       <ListOrdered size={32} className="text-[#dfb277]" />
                    </div>
                    <div>
                       <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">ROLE_DIRECTORY</h3>
                       <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.4em]">Operational Role Distribution Matrix</p>
                    </div>
                 </div>
                 <button onClick={() => setShowPositionManagerModal(false)} className="w-12 h-12 bg-black flex items-center justify-center text-gray-700 hover:text-[#923524] transition-colors border-2 border-black z-10">
                    <X size={24} />
                 </button>
              </div>

              <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar">
                <button
                  type="button"
                  onClick={openAddPosition}
                  disabled={settingsLoading || sortedOrgLevels.length === 0}
                  className="inline-flex items-center justify-center gap-4 bg-[#dfb277] text-black border-4 border-black px-10 py-5 font-black italic uppercase text-xs shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all disabled:opacity-50"
                >
                  <Plus className="h-5 w-5" />
                  INITIATE_NEW_ROLE
                </button>

                {sortedOrgLevels.length === 0 ? (
                  <div className="p-16 border-4 border-black border-dashed bg-black/20 text-center">
                    <p className="text-gray-600 font-black italic uppercase text-[10px] tracking-[0.3em]">HIERARCHY_LEVELS_REQUIRED_FOR_ROLE_ASSIGNMENT</p>
                  </div>
                ) : sortedOrgPositions.length === 0 ? (
                  <div className="p-16 border-4 border-black border-dashed bg-black/20 text-center">
                    <p className="text-gray-600 font-black italic uppercase text-[10px] tracking-[0.3em]">NO_ROLES_INITIALIZED_IN_MANIFEST</p>
                  </div>
                ) : (
                  <div className="bg-black/20 border-4 border-black overflow-x-auto custom-scrollbar">
                    <table className="w-full text-left">
                      <thead className="bg-[#1a1a1a] border-b-4 border-black">
                        <tr>
                          <th className="px-6 py-4 text-[10px] font-black italic uppercase tracking-widest text-[#dfb277]">ORDER</th>
                          <th className="px-6 py-4 text-[10px] font-black italic uppercase tracking-widest text-white">POSITION</th>
                          <th className="px-6 py-4 text-[10px] font-black italic uppercase tracking-widest text-white">STRATA</th>
                          <th className="px-6 py-4 text-[10px] font-black italic uppercase tracking-widest text-white hidden md:table-cell">GROUP</th>
                          <th className="px-6 py-4 text-[10px] font-black italic uppercase tracking-widest text-white text-right">OPS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y-2 divide-black/10">
                        {sortedOrgPositions.map((p) => {
                          const peers = sortedOrgPositions.filter((x) => x.level === p.level);
                          const idxInLevel = peers.findIndex((x) => x.id === p.id);
                          const canUp = idxInLevel > 0;
                          const canDown = idxInLevel < peers.length - 1;
                          return (
                            <tr key={p.id} className="hover:bg-white/5 transition-colors group">
                              <td className="px-6 py-4">
                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => moveOrgPosition(p.id, "up")}
                                    disabled={!canUp}
                                    className="p-1.5 text-gray-600 hover:text-[#00be9c] disabled:opacity-0 transition-colors"
                                  >
                                    <ChevronUp size={20} />
                                  </button>
                                  <button
                                    onClick={() => moveOrgPosition(p.id, "down")}
                                    disabled={!canDown}
                                    className="p-1.5 text-gray-600 hover:text-[#00be9c] disabled:opacity-0 transition-colors"
                                  >
                                    <ChevronDown size={20} />
                                  </button>
                                </div>
                              </td>
                              <td className="px-6 py-4">
                                <span className="flex items-center gap-3 text-white font-black italic uppercase tracking-tighter">
                                  <Briefcase className="h-4 w-4 text-[#dfb277]" />
                                  {p.title}
                                </span>
                              </td>
                              <td className="px-6 py-4">
                                <span className="px-3 py-1 bg-black/40 border-2 border-black text-[9px] font-black italic uppercase tracking-widest text-[#dfb277]">
                                  LV_0{p.level}
                                </span>
                              </td>
                              <td className="px-6 py-4 hidden md:table-cell">
                                <span className="text-[10px] font-bold text-gray-500 uppercase tracking-widest">{p.group || "—"}</span>
                              </td>
                              <td className="px-6 py-4 text-right">
                                <div className="flex justify-end gap-3">
                                   <button
                                     onClick={() => openEditPosition(p)}
                                     className="w-10 h-10 bg-black text-gray-500 border-2 border-black hover:bg-[#dfb277] hover:text-black transition-all flex items-center justify-center"
                                   >
                                     <Pencil className="h-4 w-4" />
                                   </button>
                                   <button
                                     onClick={() => setDeletePositionTarget(p)}
                                     className="w-10 h-10 bg-black text-gray-500 border-2 border-black hover:bg-[#923524] hover:text-white transition-all flex items-center justify-center"
                                   >
                                     <Trash2 className="h-4 w-4" />
                                   </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}

        {showMemberModal && (
          <div className="fixed inset-0 z-[112] flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="absolute inset-0 bg-black/80 backdrop-blur-md" onClick={() => setShowMemberModal(false)} />
             <motion.div 
               initial={{ scale: 0.95, opacity: 0, y: 20 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 20 }} 
               className="relative bg-[#2a2a2a] border-8 border-black shadow-[24px_24px_0px_#000] w-full max-w-xl overflow-hidden flex flex-col max-h-[95vh]"
             >
                <div className="p-10 border-b-8 border-black bg-[#1a1a1a] flex items-center justify-between relative">
                   <div className="absolute inset-0 halftone opacity-5 pointer-events-none" />
                   <div className="flex items-center gap-6 relative z-10">
                      <div className="w-16 h-16 bg-black border-4 border-[#00be9c] flex items-center justify-center shrink-0 rotate-3 shadow-[8px_8px_0px_#000]">
                         <User size={32} className="text-[#00be9c]" />
                      </div>
                      <div>
                         <h3 className="text-3xl font-black italic text-white uppercase tracking-tighter">{editingRoleId ? "MODIFY_UNIT" : "DEPLOY_UNIT"}</h3>
                         <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-[0.4em]">Personnel Authorization Protocol</p>
                      </div>
                   </div>
                   <button onClick={() => setShowMemberModal(false)} className="w-12 h-12 bg-black flex items-center justify-center text-gray-700 hover:text-[#923524] transition-colors border-2 border-black z-10">
                      <X size={24} />
                   </button>
                </div>

                <div className="flex-1 overflow-y-auto p-10 space-y-10 custom-scrollbar">
                   {/* Personal Info */}
                   <div className="flex flex-col md:flex-row gap-10">
                      <div className="relative shrink-0 mx-auto">
                        <div className="w-32 h-32 bg-[#1a1a1a] border-8 border-black shadow-[8px_8px_0px_#000] rotate-2 flex items-center justify-center overflow-hidden">
                          {memberForm.photo ? <img src={memberForm.photo} className="w-full h-full object-cover grayscale active:grayscale-0 transition-all" /> : <User className="w-12 h-12 text-zinc-800" />}
                        </div>
                        <input type="file" accept="image/*" className="hidden" id="photo-upload-org" onChange={handlePhotoUpload} />
                        <label htmlFor="photo-upload-org" className="absolute -bottom-2 -right-2 w-12 h-12 bg-[#00be9c] border-4 border-black shadow-[4px_4px_0px_#000] flex items-center justify-center text-white cursor-pointer hover:bg-white hover:text-black transition-all">
                          <Camera className="w-6 h-6" />
                        </label>
                      </div>

                      <div className="flex-1 space-y-6">
                         <div className="space-y-2">
                            <label className={labelClass}>NAMA_PERSONEL</label>
                            <div className="relative">
                               <input 
                                  type="text" value={memberForm.name} 
                                  onChange={(e) => { setMemberForm({...memberForm, name: e.target.value}); setShowSearchDropdown(true); if(!editingRoleId) setSelectedCitizenId(null); }}
                                  onFocus={() => setShowSearchDropdown(true)}
                                  className={inputClass} placeholder="SEARCH_DATABASE..." 
                               />
                               <AnimatePresence>
                                 {showSearchDropdown && memberForm.name.length > 0 && (
                                    <motion.div 
                                       initial={{ opacity: 0, y: -5 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -5 }}
                                       className="absolute z-[60] left-0 right-0 mt-3 bg-[#1a1a1a] border-4 border-black shadow-[12px_12px_0px_#000] max-h-56 overflow-y-auto custom-scrollbar"
                                    >
                                       {citizens.filter(c => c.name.toLowerCase().includes(memberForm.name.toLowerCase())).map(c => (
                                          <button key={c.id} onClick={() => { setMemberForm({...memberForm, name:c.name, phone:c.phone||"", dusun:c.dusun, rt:c.rt||"", photo:c.photo||""}); setSelectedCitizenId(c.id); setShowSearchDropdown(false); }} className="w-full px-6 py-4 text-left hover:bg-[#00be9c] hover:text-black flex items-center gap-4 transition-colors border-b-2 border-black last:border-0 group">
                                             <div className="w-10 h-10 border-2 border-black bg-black flex items-center justify-center group-hover:bg-white transition-colors"><User className="w-5 h-5 text-gray-700" /></div>
                                             <div>
                                                <p className="text-xs font-black italic uppercase text-current">{c.name}</p>
                                                <p className="text-[9px] font-bold uppercase tracking-widest opacity-60">DUSUN_{c.dusun.toUpperCase()} · RT_{c.rt || '00'}</p>
                                             </div>
                                          </button>
                                       ))}
                                    </motion.div>
                                 )}
                               </AnimatePresence>
                            </div>
                         </div>
                      </div>
                   </div>

                   {/* Role Details Grid */}
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                      <div className="space-y-2">
                         <label className={labelClass}>JABATAN</label>
                         <select 
                            value={memberForm.positionId} 
                            onChange={(e) => {
                               const pid = e.target.value;
                               const pos = settings.orgPositions?.find((p:any) => p.id === pid);
                               if(pos) setMemberForm({...memberForm, positionId: pid, position: pos.title, level: pos.level, group: pos.group});
                               else setMemberForm({...memberForm, positionId: pid});
                            }}
                            className={inputClass}
                         >
                            <option value="" className="bg-[#1a1a1a]">ASSIGN_ROLE...</option>
                            {sortedOrgPositions.map((p) => (
                               <option key={p.id} value={p.id} className="bg-[#1a1a1a]">
                                 LV_0{p.level} · {p.title.toUpperCase()}
                               </option>
                            ))}
                         </select>
                      </div>

                      <div className="space-y-2">
                         <label className={labelClass}>DUSUN</label>
                         <select value={memberForm.dusun} onChange={(e) => setMemberForm({...memberForm, dusun: e.target.value})} className={inputClass}>
                            {DUSUN_OPTIONS.map(d => <option key={d} value={d} className="bg-[#1a1a1a]">DUSUN_{d.toUpperCase()}</option>)}
                         </select>
                      </div>

                      <div className="space-y-2">
                         <label className={labelClass}>RT</label>
                         <input type="text" value={memberForm.rt} onChange={(e) => setMemberForm({...memberForm, rt: e.target.value})} className={inputClass} placeholder="EX: 01" />
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <label className={labelClass}>MOTTO / KUTIPAN</label>
                        <textarea value={memberForm.quote} onChange={(e) => setMemberForm({...memberForm, quote: e.target.value})} className={cn(inputClass, "min-h-[120px] resize-none")} placeholder="ENTER_MISSION_MANIFESTO..." />
                      </div>
                   </div>
                </div>

                <div className="p-10 pt-0 bg-[#2a2a2a] flex items-center justify-end gap-6 relative z-10">
                   <button onClick={() => setShowMemberModal(false)} className="px-8 py-4 text-[10px] font-black italic uppercase tracking-[0.2em] text-gray-500 hover:text-[#923524] transition-colors">ABORT_COMMAND</button>
                   <button onClick={saveRole} className="px-10 py-5 bg-[#00be9c] text-white border-4 border-black font-black italic uppercase text-xs tracking-widest shadow-[8px_8px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-4">
                      <Save className="w-5 h-5" />
                      <span>{editingRoleId ? "COMMIT_CHANGES" : "DEPLOY_UNIT"}</span>
                   </button>
                </div>
             </motion.div>
          </div>
        )}

        {/* Form tambah/edit level (di atas popup kelola) */}
        {showLevelModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setShowLevelModal(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 16 }}
              className="relative w-full max-w-md bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden flex flex-col"
            >
              <div className="p-10 border-b-8 border-black bg-[#1a1a1a] flex items-center justify-between relative">
                 <div className="absolute inset-0 halftone opacity-5" />
                 <h2 className="text-2xl font-black italic text-white uppercase tracking-tighter relative z-10">
                   {editingLevelValue != null ? "MODIFY_STRATA" : "INITIALIZE_STRATA"}
                 </h2>
                 <button onClick={() => setShowLevelModal(false)} className="text-gray-700 hover:text-[#923524] z-10"><X size={24} /></button>
              </div>

              <div className="p-10 space-y-8">
                <div className="p-6 bg-black/40 border-l-4 border-[#00be9c]">
                  {editingLevelValue == null ? (
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest italic">
                      Level baru akan memakai nomor_identitas{" "}
                      <strong className="text-[#00be9c]">
                        {Math.max(0, ...(settings.orgLevels || []).map((l) => l.level)) + 1}
                      </strong>
                    </p>
                  ) : (
                    <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest italic">
                      Status: MODIFYING_EXISTING_STRATA_0{editingLevelValue}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>LABEL_IDENTIFIER</label>
                  <input
                    value={levelForm.label}
                    onChange={(e) => setLevelForm({ label: e.target.value })}
                    className={inputClass}
                    placeholder="EX: PENGURUS_INTI..."
                  />
                </div>
              </div>

              <div className="p-8 pt-0 flex justify-end gap-6 bg-[#2a2a2a]">
                <button onClick={() => setShowLevelModal(false)} className="px-6 py-4 text-[10px] font-black italic uppercase text-gray-500 hover:text-[#923524]">ABORT</button>
                <button
                  onClick={saveLevelRow}
                  className="px-8 py-4 bg-[#00be9c] text-white border-4 border-black font-black italic uppercase text-xs shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-3"
                >
                  <Save className="h-4 w-4" />
                  COMMIT
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Form tambah/edit jabatan */}
        {showPositionModal && (
          <div className="fixed inset-0 z-[120] flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
              onClick={() => setShowPositionModal(false)}
            />
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 16 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: 0.95, opacity: 0, y: 16 }}
              className="relative w-full max-w-lg bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-10 border-b-8 border-black bg-[#1a1a1a] flex items-center justify-between relative">
                 <div className="absolute inset-0 halftone opacity-5" />
                 <h2 className="text-2xl font-black italic text-white uppercase tracking-tighter relative z-10">
                   {editingPositionId ? "MODIFY_ROLE" : "DEPLOY_ROLE"}
                 </h2>
                 <button onClick={() => setShowPositionModal(false)} className="text-gray-700 hover:text-[#923524] z-10"><X size={24} /></button>
              </div>

              <div className="p-10 space-y-8 overflow-y-auto custom-scrollbar">
                <div className="space-y-2">
                  <label className={labelClass}>ROLE_DESIGNATION</label>
                  <input
                    value={positionForm.title}
                    onChange={(e) => setPositionForm((f) => ({ ...f, title: e.target.value }))}
                    className={inputClass}
                    placeholder="EX: SEKRETARIS..."
                  />
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>STRATA_ASSIGNMENT</label>
                  <select
                    value={positionForm.level}
                    onChange={(e) =>
                      setPositionForm((f) => ({ ...f, level: Number(e.target.value) }))
                    }
                    className={inputClass}
                  >
                    {sortedOrgLevels.map((lv) => (
                      <option key={lv.level} value={lv.level} className="bg-[#1a1a1a]">
                        STRATA_0{lv.level} — {lv.label.toUpperCase()}
                      </option>
                    ))}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className={labelClass}>UNIT_GROUP / DIVISION</label>
                  <input
                    value={positionForm.group}
                    onChange={(e) => setPositionForm((f) => ({ ...f, group: e.target.value }))}
                    className={inputClass}
                    placeholder="EX: UMUM, SEKSI_OLAHRAGA..."
                  />
                </div>
              </div>

              <div className="p-10 pt-0 flex justify-end gap-6 bg-[#2a2a2a]">
                <button onClick={() => setShowPositionModal(false)} className="px-6 py-4 text-[10px] font-black italic uppercase text-gray-500 hover:text-[#923524]">ABORT</button>
                <button
                  onClick={savePositionRow}
                  className="px-8 py-4 bg-[#dfb277] text-black border-4 border-black font-black italic uppercase text-xs shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all flex items-center gap-3"
                >
                  <Save className="h-4 w-4" />
                  COMMIT
                </button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Konfirmasi hapus level */}
        {deleteLevelTarget != null && (
          <div className="fixed inset-0 z-[125] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteLevelTarget(null)} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] p-10 text-center space-y-8"
            >
              <div className="mx-auto flex h-20 w-20 items-center justify-center bg-black border-4 border-[#923524] rotate-6 shadow-[8px_8px_0px_#000]">
                <Trash2 className="h-10 w-10 text-[#923524]" />
              </div>
              <div className="space-y-4">
                 <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white">PURGE_STRATA?</h3>
                 <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-widest leading-relaxed">
                   Level {deleteLevelTarget} ({levelLabel(deleteLevelTarget)}) and its roles will be decommissioned. Active personnel must be migrated first.
                 </p>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <button onClick={() => setDeleteLevelTarget(null)} className="py-4 bg-[#1a1a1a] border-4 border-black text-white font-black italic uppercase text-xs tracking-widest hover:bg-black transition-all">ABORT</button>
                <button onClick={confirmDeleteLevel} className="py-4 bg-[#923524] border-4 border-black text-white font-black italic uppercase text-xs tracking-widest shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">TERMINATE</button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Konfirmasi hapus jabatan (template) */}
        {deletePositionTarget && (
          <div className="fixed inset-0 z-[125] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeletePositionTarget(null)} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
              className="relative w-full max-w-sm bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] p-10 text-center space-y-8"
            >
              <div className="mx-auto flex h-20 w-20 items-center justify-center bg-black border-4 border-[#923524] rotate-6 shadow-[8px_8px_0px_#000]">
                <Trash2 className="h-10 w-10 text-[#923524]" />
              </div>
              <div className="space-y-4">
                 <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white">PURGE_ROLE?</h3>
                 <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-widest leading-relaxed">
                   <strong>{deletePositionTarget.title.toUpperCase()}</strong> (LV_0{deletePositionTarget.level}) will be removed from tactical database. Cannot proceed if unit is assigned.
                 </p>
              </div>
              <div className="grid grid-cols-2 gap-6">
                <button onClick={() => setDeletePositionTarget(null)} className="py-4 bg-[#1a1a1a] border-4 border-black text-white font-black italic uppercase text-xs tracking-widest hover:bg-black transition-all">ABORT</button>
                <button onClick={confirmDeletePosition} className="py-4 bg-[#923524] border-4 border-black text-white font-black italic uppercase text-xs tracking-widest shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">TERMINATE</button>
              </div>
            </motion.div>
          </div>
        )}

        {/* Delete Confirmation personel */}
        {deleteRoleId && (
          <div className="fixed inset-0 z-[125] flex items-center justify-center p-4">
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setDeleteRoleId(null)} className="absolute inset-0 bg-black/90 backdrop-blur-md" />
             <motion.div
                initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                className="relative bg-[#2a2a2a] border-8 border-black shadow-[16px_16px_0px_#000] p-10 text-center space-y-8 max-w-sm w-full"
             >
                <div className="w-20 h-20 bg-black border-4 border-[#923524] flex items-center justify-center mx-auto rotate-12 shadow-[8px_8px_0px_#000]">
                   <Trash2 className="w-10 h-10 text-[#923524]" />
                </div>
                <div className="space-y-4">
                   <h3 className="text-3xl font-black italic uppercase tracking-tighter text-white">PURGE_UNIT?</h3>
                   <p className="text-[10px] font-black italic text-gray-500 uppercase tracking-widest leading-relaxed">
                     Assigned personnel will be decommissioned from this role. Database records remain intact.
                   </p>
                </div>
                <div className="grid grid-cols-2 gap-6">
                   <button onClick={() => setDeleteRoleId(null)} className="py-4 bg-[#1a1a1a] border-4 border-black text-white font-black italic uppercase text-xs tracking-widest hover:bg-black transition-all">ABORT</button>
                   <button onClick={() => deleteRole(deleteRoleId)} className="py-4 bg-[#923524] border-4 border-black text-white font-black italic uppercase text-xs tracking-widest shadow-[6px_6px_0px_#000] hover:translate-x-1 hover:translate-y-1 hover:shadow-none transition-all">PURGE</button>
                </div>
             </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
