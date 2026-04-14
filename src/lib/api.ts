import { supabase } from "./supabase";

/**
 * Uploads a file (or Blob) to ImageKit and returns the public URL.
 */
export async function uploadImageToStorage(file: File | Blob, fileName: string): Promise<string> {
  try {
    // 1. Get authentication parameters from our API
    const authRes = await fetch('/api/imagekit-auth');
    if (!authRes.ok) throw new Error('Failed to get ImageKit auth');
    const { token, expire, signature } = await authRes.json();

    // 2. Prepare FormData for ImageKit
    const formData = new FormData();
    formData.append("file", file);
    formData.append("fileName", fileName);
    formData.append("publicKey", process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY || "");
    formData.append("signature", signature);
    formData.append("expire", expire);
    formData.append("token", token);
    formData.append("useUniqueFileName", "true");
    formData.append("folder", "/ardat-website");

    // 3. Upload to ImageKit
    const uploadRes = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
      method: "POST",
      body: formData,
    });

    if (!uploadRes.ok) {
      const errorData = await uploadRes.json();
      throw new Error(errorData.message || "ImageKit upload failed");
    }

    const result = await uploadRes.json();
    return result.url; // Use result.url for ImageKit CDN URL
  } catch (err: any) {
    console.error("ImageKit upload error:", err);
    throw err;
  }
}

export async function fetchEvents(limit?: number) {
  let query = supabase.from("events").select("*").order("date", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchEventsCount() {
  const { count, error } = await supabase.from("events").select("*", { count: 'exact', head: true });
  if (error) throw error;
  return count || 0;
}

export async function addEvent(payload: any) {
  const { data, error } = await supabase.from("events").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function findEventBySlug(slug: string) {
  const { data, error } = await supabase.from("events").select("*").eq("slug", slug).single();
  if (error) return null;
  return data;
}

export async function updateEvent(id: string, payload: any) {
  const { data, error } = await supabase.from("events").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteEvent(id: string) {
  const { error } = await supabase.from("events").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// ── News (Berita) ──
export async function fetchNews(limit?: number) {
  let query = supabase.from("news").select("*").order("date", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchNewsCount() {
  const { count, error } = await supabase.from("news").select("*", { count: 'exact', head: true });
  if (error) throw error;
  return count || 0;
}

export async function addNews(payload: any) {
  const { data, error } = await supabase.from("news").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function findNewsBySlug(slug: string) {
  const { data, error } = await supabase.from("news").select("*").eq("slug", slug).single();
  if (error) return null;
  return data;
}

export async function updateNews(id: string, payload: any) {
  const { data, error } = await supabase.from("news").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteNews(id: string) {
  const { error } = await supabase.from("news").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// ── Gallery (Galeri) ──
export async function fetchGallery(limit?: number) {
  let query = supabase.from("gallery").select("*").order("upload_date", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchGalleryCount() {
  const { count, error } = await supabase.from("gallery").select("*", { count: 'exact', head: true });
  if (error) throw error;
  return count || 0;
}

export async function addGallery(payload: any) {
  const { data, error } = await supabase.from("gallery").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateGallery(id: string, payload: any) {
  const { data, error } = await supabase.from("gallery").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteGallery(id: string) {
  const { error } = await supabase.from("gallery").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// ── Update member personal info (rt, phone, dusun, name) ──
export async function updateMemberInfo(memberId: string, payload: Partial<{ name: string; phone: string; dusun: string; rt: string }>) {
  const { data, error } = await supabase.from("members").update(payload).eq("id", memberId).select().single();
  if (error) throw error;
  return data;
}

// ── Organization (Organisasi) ──
// Returns one row per *role*, joined with member info.
// A single member can appear multiple times if they hold multiple positions.
export async function fetchOrgMembers() {
  const { data, error } = await supabase
    .from("org_roles")
    .select(`
      id,
      position,
      level,
      period,
      quote,
      photo,
      group_name,
      sort_order,
      member:member_id (
        id, name, phone, dusun, rt, category, is_board
      )
    `)
    .order("level", { ascending: true })
    .order("sort_order", { ascending: true });
  if (error) {
    // Gracefully fall back to legacy members table if org_roles doesn't exist yet
    const fallback = await supabase.from("members").select("*").eq("is_board", true).order("level", { ascending: true });
    if (fallback.error) throw fallback.error;
    // Normalize legacy rows to have the same shape as org_roles rows
    return (fallback.data || []).map(m => ({
      id: m.id,
      position: m.position,
      level: m.level,
      period: m.period,
      quote: m.quote,
      photo: m.photo,
      group_name: null,
      sort_order: 0,
      member: { id: m.id, name: m.name, phone: m.phone, dusun: m.dusun, rt: m.rt, category: m.category, is_board: true }
    }));
  }
  return data || [];
}

export async function addOrgRole(payload: {
  member_id: string;
  position: string;
  level: number;
  period?: string;
  quote?: string;
  photo?: string;
  group_name?: string;
}) {
  const { data, error } = await supabase.from("org_roles").insert(payload).select().single();
  if (error) throw error;
  // Also mark the underlying member as a board member
  await supabase.from("members").update({ is_board: true }).eq("id", payload.member_id);
  return data;
}

export async function updateOrgRole(roleId: string, payload: Partial<{
  position: string;
  level: number;
  period: string;
  quote: string;
  photo: string;
  group_name: string;
  sort_order: number;
}>) {
  const { data, error } = await supabase.from("org_roles").update(payload).eq("id", roleId).select().single();
  if (error) throw error;
  return data;
}

export async function deleteOrgRole(roleId: string) {
  // Fetch role first to check if member still has other roles
  const { data: role } = await supabase.from("org_roles").select("member_id").eq("id", roleId).single();
  const { error } = await supabase.from("org_roles").delete().eq("id", roleId);
  if (error) throw error;
  if (role?.member_id) {
    // If member has no more roles, clear is_board flag
    const { count } = await supabase.from("org_roles").select("*", { count: "exact", head: true }).eq("member_id", role.member_id);
    if ((count || 0) === 0) {
      await supabase.from("members").update({ is_board: false }).eq("id", role.member_id);
    }
  }
  return true;
}

export async function updateAllOrgRolesPeriod(newPeriod: string) {
  const { error } = await supabase.from("org_roles").update({ period: newPeriod });
  if (error) throw error;
  return true;
}

// ── Legacy aliases (kept for any other import) ──
/** @deprecated use addOrgRole instead */
export async function addOrgMember(payload: any) {
  const { member_id, position, level, period, quote, photo, group_name } = payload;
  if (member_id) return addOrgRole({ member_id, position, level, period, quote, photo, group_name });
  // Legacy: insert directly into members table
  const { data, error } = await supabase.from("members").insert({ ...payload, is_board: true }).select().single();
  if (error) throw error;
  return data;
}
/** @deprecated use updateOrgRole instead */
export async function updateOrgMember(id: string, payload: any) {
  const { data, error } = await supabase.from("members").update({ ...payload, is_board: true }).eq("id", id).select().single();
  if (error) throw error;
  return data;
}
/** @deprecated use deleteOrgRole instead */
export async function deleteOrgMember(id: string) {
  const { data, error } = await supabase.from("members").update({ is_board: false, position: null, level: null, photo: null }).eq("id", id).select().single();
  if (error) throw error;
  return true;
}

export async function updateAllOrgMembersPeriod(newPeriod: string) {
  return updateAllOrgRolesPeriod(newPeriod);
}

export async function fetchFinanceSummary(periodId?: string) {
  try {
    let queryIuran = supabase.from("iuran").select("jumlah_bayar").in("status", ["lunas", "cicil"]);
    let querySponsor = supabase.from("sponsors").select("jumlah");
    let queryExpenses = supabase.from("expenses").select("jumlah");

    let queryKas = supabase.from("kas").select("jumlah");
    if (periodId) {
      queryIuran = queryIuran.eq("period_id", periodId);
      querySponsor = querySponsor.eq("period_id", periodId);
      queryExpenses = queryExpenses.eq("period_id", periodId);
      queryKas = queryKas.eq("period_id", periodId);
    }

    const [iuranRes, sponsorRes, expenseRes, kasRes] = await Promise.all([
      queryIuran, querySponsor, queryExpenses, queryKas
    ]);

    const totalIuran = iuranRes.data?.reduce((sum, d) => sum + Number(d.jumlah_bayar), 0) || 0;
    const totalSponsor = sponsorRes.data?.reduce((sum, d) => sum + Number(d.jumlah), 0) || 0;
    const totalExpenses = expenseRes.data?.reduce((sum, d) => sum + Number(d.jumlah), 0) || 0;
    const totalKas = kasRes.data?.reduce((sum, d) => sum + Number(d.jumlah), 0) || 0;

    return {
      totalIuran,
      totalSponsor,
      totalKas,
      totalExpenses,
      saldo: (totalIuran + totalSponsor + totalKas) - totalExpenses
    };
  } catch {
    return { totalIuran: 0, totalSponsor: 0, totalExpenses: 0, saldo: 0 };
  }
}

// ── Members (Anggota) ──
export async function fetchMembers() {
  try {
    const { data, error } = await supabase.from("members").select("*").order("name", { ascending: true });
    if (error) throw error;
    return data || [];
  } catch {
    return [];
  }
}

export async function addMember(payload: any) {
  const { data, error } = await supabase.from("members").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateMember(id: string, payload: any) {
  const { data, error } = await supabase.from("members").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteMember(id: string) {
  const { error } = await supabase.from("members").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// Backward compatibility for finance (optional)
export const fetchWarga = fetchMembers;
export const addWarga = addMember;
export const updateWarga = updateMember;
export const deleteWarga = deleteMember;

// ── Finance Periods ──
export async function fetchPeriods() {
  const { data, error } = await supabase.from("finance_periods").select("*").order("tahun", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function addPeriod(payload: any) {
  const { data, error } = await supabase.from("finance_periods").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updatePeriod(id: string, payload: any) {
  const { data, error } = await supabase.from("finance_periods").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deletePeriod(id: string) {
  const { error } = await supabase.from("finance_periods").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// ── Iuran ──
export async function fetchIuran(periodId?: string) {
  let query = supabase.from("iuran").select(`
    *,
    warga:warga_id(id, name, category)
  `).order("tanggal", { ascending: false });
  
  if (periodId) query = query.eq("period_id", periodId);

  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function addIuran(payload: any) {
  const { data, error } = await supabase.from("iuran").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateIuran(id: string, payload: any) {
  const { data, error } = await supabase.from("iuran").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function upsertIuranBulk(payload: any[]) {
  const { data, error } = await supabase.from("iuran").upsert(payload, { onConflict: 'warga_id,period_id' }).select();
  if (error) throw error;
  return data;
}

export async function deleteIuran(id: string) {
  const { error } = await supabase.from("iuran").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// ── Sponsors ──
export async function fetchSponsors(periodId?: string) {
  let query = supabase.from("sponsors").select("*").order("tanggal", { ascending: false });
  if (periodId) query = query.eq("period_id", periodId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function addSponsor(payload: any) {
  const { data, error } = await supabase.from("sponsors").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateSponsor(id: string, payload: any) {
  const { data, error } = await supabase.from("sponsors").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteSponsor(id: string) {
  const { error } = await supabase.from("sponsors").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// ── Expenses ──
export async function fetchExpenses(periodId?: string) {
  let query = supabase.from("expenses").select("*").order("tanggal", { ascending: false });
  if (periodId) query = query.eq("period_id", periodId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function addExpense(payload: any) {
  const { data, error } = await supabase.from("expenses").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateExpense(id: string, payload: any) {
  const { data, error } = await supabase.from("expenses").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteExpense(id: string) {
  const { error } = await supabase.from("expenses").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// ── Kas ──
export async function fetchKas(periodId?: string) {
  let query = supabase.from("kas").select("*").order("tanggal", { ascending: false });
  if (periodId) query = query.eq("period_id", periodId);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function addKas(payload: any) {
  const { data, error } = await supabase.from("kas").insert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function updateKas(id: string, payload: any) {
  const { data, error } = await supabase.from("kas").update(payload).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function deleteKas(id: string) {
  const { error } = await supabase.from("kas").delete().eq("id", id);
  if (error) throw error;
  return true;
}

// ── Site Settings ──
export async function fetchSettings() {
  const { data, error } = await supabase.from("site_settings").select("settings").eq("id", "main_settings").single();
  if (error) {
    if (error.code === 'PGRST116') return null; // Not found
    throw error;
  }
  return data?.settings;
}

export async function updateSettings(settings: any) {
  const { data, error } = await supabase.from("site_settings").upsert({ 
    id: "main_settings", 
    settings, 
    updated_at: new Date().toISOString() 
  }).select().single();
  if (error) throw error;
  return data?.settings;
}

// ── Messages ──
export async function fetchMessages(limit?: number) {
  let query = supabase.from("messages").select("*").order("created_at", { ascending: false });
  if (limit) query = query.limit(limit);
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

export async function fetchMessagesCount(unreadOnly = false) {
  let query = supabase.from("messages").select("*", { count: 'exact', head: true });
  if (unreadOnly) query = query.eq("is_read", false);
  const { count, error } = await query;
  if (error) throw error;
  return count || 0;
}

export async function deleteMessage(id: string) {
  const { error } = await supabase.from("messages").delete().eq("id", id);
  if (error) throw error;
  return true;
}

export async function updateMessageStatus(id: string, is_read: boolean) {
  const { data, error } = await supabase.from("messages").update({ is_read }).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

// ── Membership Requests (Pendaftaran Anggota) ──
export async function fetchMemberRequests() {
  const { data, error } = await supabase.from("member_requests").select("*").order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export async function addMemberRequest(payload: any) {
  const { data, error } = await supabase.from("member_requests").insert({ ...payload, status: 'pending' }).select().single();
  if (error) throw error;
  return data;
}

export async function updateMemberRequestStatus(id: string, status: 'approved' | 'rejected') {
  const { data, error } = await supabase.from("member_requests").update({ status }).eq("id", id).select().single();
  if (error) throw error;
  return data;
}

export async function approveMemberRequest(requestId: string) {
  // 1. Get request data
  const { data: request, error: fetchErr } = await supabase.from("member_requests").select("*").eq("id", requestId).single();
  if (fetchErr) throw fetchErr;

  // 2. Insert into members
  // Based on migration schema and CitizenModal:
  const memberPayload = {
    name: request.name,
    dusun: request.dusun,
    rt: request.rt,
    phone: request.phone,
    photo: request.photo,
    category: 'kampung', // Changed from Pemuda to satisfy check constraint (kampung/perantau)
    is_board: false,
    status_aktif: true   // Using the correct column name from migration
  };
  
  const { error: insertErr } = await supabase.from("members").insert(memberPayload);
  
  if (insertErr) {
    console.error("MEMBER_INSERT_CRITICAL_FAILURE:", insertErr);
    throw insertErr;
  }

  // 3. Update request status to approved
  const { error: updateErr } = await supabase.from("member_requests").update({ status: 'approved' }).eq("id", requestId);
  if (updateErr) throw updateErr;

  return true;
}

export async function deleteMemberRequest(id: string) {
  const { error } = await supabase.from("member_requests").delete().eq("id", id);
  if (error) throw error;
  return true;
}
