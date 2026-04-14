import { create } from "zustand";
import { fetchPeriods } from "@/lib/api";

export interface FinancePeriod {
  id: string;
  tahun: number;
  iuran_perantau: number;
  iuran_kampung: number;
  is_active: boolean;
}

interface FinanceStore {
  periods: FinancePeriod[];
  activePeriodId: string | null;
  loading: boolean;
  loadPeriods: () => Promise<void>;
  setActivePeriodId: (id: string) => void;
}

export const useFinanceStore = create<FinanceStore>((set, get) => ({
  periods: [],
  activePeriodId: null,
  loading: true,
  loadPeriods: async () => {
    set({ loading: true });
    try {
      const p = await fetchPeriods();
      const currentActive = get().activePeriodId;
      set({ 
        periods: p, 
        // Jika belum ada yang dipilih dan ada data, pilih yang pertama (terbaru)
        activePeriodId: currentActive ? currentActive : (p.length > 0 ? p[0].id : null),
        loading: false 
      });
    } catch (err) {
      console.error("Gagal load periods:", err);
      set({ loading: false });
    }
  },
  setActivePeriodId: (id) => set({ activePeriodId: id }),
}));
