import { useState, useEffect, useCallback } from "react";
import { fetchMembers, addMember, updateMember, deleteMember } from "../api";
import { toast } from "react-hot-toast";

export function useCitizens() {
  const [citizens, setCitizens] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const loadCitizens = useCallback(async () => {
    try {
      setLoading(true);
      const data = await fetchMembers();
      setCitizens(data);
    } catch (err) {
      console.error("Error loading citizens:", err);
      toast.error("Gagal memuat data warga");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCitizens();
  }, [loadCitizens]);

  const addCitizen = async (payload: any) => {
    try {
      const newCitizen = await addMember(payload);
      setCitizens(prev => [...prev, newCitizen]);
      toast.success("Warga berhasil ditambahkan");
      return newCitizen;
    } catch (err) {
      toast.error("Gagal menambahkan warga");
      throw err;
    }
  };

  const updateCitizen = async (id: string, payload: any) => {
    try {
      const updated = await updateMember(id, payload);
      setCitizens(prev => prev.map(c => c.id === id ? updated : c));
      toast.success("Data warga berhasil diperbarui");
      return updated;
    } catch (err) {
      toast.error("Gagal memperbarui data warga");
      throw err;
    }
  };

  const deleteCitizen = async (id: string) => {
    try {
      await deleteMember(id);
      setCitizens(prev => prev.filter(c => c.id !== id));
      toast.success("Warga berhasil dihapus");
    } catch (err) {
      toast.error("Gagal menghapus warga");
      throw err;
    }
  };

  return {
    citizens,
    loading,
    addCitizen,
    updateCitizen,
    deleteCitizen,
    refresh: loadCitizens
  };
}
