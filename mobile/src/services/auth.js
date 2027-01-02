import { createClient } from "@supabase/supabase-js";
import { API_BASE, AUTH_CALLBACK_URL } from "../config.js";
import { prefGet, prefRemove, prefSet } from "./storage.js";
import { closeAuthBrowser, isNativePlatform, openExternalUrl } from "./native.js";

let supabase = null;
let initPromise = null;

const capStorageAdapter = {
  getItem: (key) => prefGet(key, null),
  setItem: (key, value) => prefSet(key, value),
  removeItem: (key) => prefRemove(key)
};

export async function ensureAuthClient() {
  if (supabase) return supabase;
  if (initPromise) return initPromise;
  initPromise = (async () => {
    try {
      const res = await fetch(`${API_BASE}/api/auth/config`);
      if (!res.ok) return null;
      const cfg = await res.json();
      if (!cfg?.enabled || !cfg.url || !cfg.anonKey) return null;
      supabase = createClient(cfg.url, cfg.anonKey, {
        auth: {
          flowType: "pkce",
          detectSessionInUrl: !isNativePlatform(),
          persistSession: true,
          autoRefreshToken: true,
          storage: capStorageAdapter
        }
      });
      return supabase;
    } catch {
      return null;
    }
  })();
  return initPromise;
}

export async function getSessionUser() {
  const sb = await ensureAuthClient();
  if (!sb) return null;
  const { data } = await sb.auth.getSession();
  return data?.session?.user || null;
}

export async function getAccessToken() {
  const sb = await ensureAuthClient();
  if (!sb) return "";
  const { data } = await sb.auth.getSession();
  return data?.session?.access_token || "";
}

export async function signInWithGoogleNative() {
  const sb = await ensureAuthClient();
  if (!sb) throw new Error("Cloud Sign-In is unavailable offline.");

  if (isNativePlatform()) {
    const { data, error } = await sb.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: AUTH_CALLBACK_URL,
        skipBrowserRedirect: true
      }
    });
    if (error) throw error;
    if (data?.url) await openExternalUrl(data.url);
    return;
  }

  const { error } = await sb.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: window.location.origin + window.location.pathname }
  });
  if (error) throw error;
}

export async function handleOAuthDeepLink(url) {
  if (!url || !url.startsWith(AUTH_CALLBACK_URL)) return false;
  await closeAuthBrowser();
  const sb = await ensureAuthClient();
  if (!sb) return false;
  const parsed = new URL(url);
  const code = parsed.searchParams.get("code");
  if (!code) return false;
  const { error } = await sb.auth.exchangeCodeForSession(code);
  if (error) throw error;
  return true;
}

export async function signInWithEmailPassword(email, password) {
  const sb = await ensureAuthClient();
  if (!sb) throw new Error("Cloud Sign-In is unavailable offline.");
  const { data, error } = await sb.auth.signInWithPassword({
    email: String(email || "").trim(),
    password: String(password || "")
  });
  if (error) throw error;
  return data.user;
}

export async function signOutUser() {
  const sb = await ensureAuthClient();
  if (sb) await sb.auth.signOut().catch(() => {});
}
