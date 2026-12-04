/**
 * Optional Supabase Cloud Persistence & JWT Auth Helper
 * - When SUPABASE_URL + SUPABASE_SERVICE_ROLE_KEY are configured, stores saved reports & analytics in PostgreSQL forever.
 * - When unset, degrades cleanly without breaking local or Render startup.
 */

import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = String(process.env.SUPABASE_URL || "").trim();
const SUPABASE_ANON_KEY = String(process.env.SUPABASE_ANON_KEY || "").trim();
const SUPABASE_SERVICE_ROLE_KEY = String(process.env.SUPABASE_SERVICE_ROLE_KEY || "").trim();

export const isSupabaseConfigured = Boolean(SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY);
export const isGoogleAuthConfigured = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

export const supabaseAdmin = isSupabaseConfigured
  ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false }
    })
  : null;

export function getPublicSupabaseConfig() {
  return {
    enabled: isGoogleAuthConfigured,
    url: isGoogleAuthConfigured ? SUPABASE_URL : "",
    anonKey: isGoogleAuthConfigured ? SUPABASE_ANON_KEY : ""
  };
}

/**
 * Verifies a user's Supabase access token from Authorization: Bearer <token>.
 * Returns { id, email } or null if unauthenticated / invalid.
 */
export async function getUserFromRequest(req) {
  if (!supabaseAdmin) return null;
  const auth = String(req.headers?.authorization || "");
  const match = auth.match(/^Bearer\s+(.+)$/i);
  if (!match) return null;
  try {
    const { data, error } = await supabaseAdmin.auth.getUser(match[1].trim());
    if (error || !data?.user) return null;
    return {
      id: data.user.id,
      email: data.user.email || ""
    };
  } catch {
    return null;
  }
}

export async function saveUserReport(user, report) {
  if (!supabaseAdmin || !user?.id || !report) return null;
  const sun = (report.planets || []).find((p) => p.planetKey === "Sun");
  const moon = (report.planets || []).find((p) => p.planetKey === "Moon");

  // Store lightweight report payload (SVGs regenerate or keep full JSON for instant reopen)
  const { data, error } = await supabaseAdmin
    .from("saved_reports")
    .insert({
      user_id: user.id,
      user_email: user.email || "",
      person_name: report.subject?.name || "Unnamed",
      gender: report.gender || "male",
      birth_date: report.subject?.birthDate || "",
      birth_city: report.subject?.city || "",
      language: report.language || "ar",
      sun_sign: sun?.sign || sun?.signKey || "",
      moon_sign: moon?.sign || moon?.signKey || "",
      report_json: report
    })
    .select("id, person_name, gender, birth_date, birth_city, language, sun_sign, moon_sign, created_at")
    .single();

  if (error) {
    console.warn("Supabase saveUserReport error:", error.message);
    return null;
  }
  return data;
}

export async function listUserReports(userId) {
  if (!supabaseAdmin || !userId) return [];
  const { data, error } = await supabaseAdmin
    .from("saved_reports")
    .select("id, person_name, gender, birth_date, birth_city, language, sun_sign, moon_sign, created_at")
    .eq("user_id", userId)
    .order("created_at", { ascending: false })
    .limit(50);

  if (error) {
    console.warn("Supabase listUserReports error:", error.message);
    return [];
  }
  return data || [];
}

export async function getUserReportById(userId, reportId) {
  if (!supabaseAdmin || !userId || !reportId) return null;
  const { data, error } = await supabaseAdmin
    .from("saved_reports")
    .select("id, report_json, created_at")
    .eq("id", reportId)
    .eq("user_id", userId)
    .single();

  if (error || !data) return null;
  return data;
}

export async function deleteUserReport(userId, reportId) {
  if (!supabaseAdmin || !userId || !reportId) return false;
  const { error } = await supabaseAdmin
    .from("saved_reports")
    .delete()
    .eq("id", reportId)
    .eq("user_id", userId);
  return !error;
}
