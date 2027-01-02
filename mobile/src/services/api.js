import { API_BASE } from "../config.js";
import { getAccessToken } from "./auth.js";

async function apiFetch(path, { method = "GET", body = null, auth = false } = {}) {
  const headers = {};
  if (body !== null) headers["Content-Type"] = "application/json";
  if (auth) {
    const token = await getAccessToken();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method,
    headers,
    body: body !== null ? JSON.stringify(body) : undefined
  });
  const ct = res.headers.get("content-type") || "";
  if (ct.includes("application/json")) {
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
    return data;
  }
  if (!res.ok) throw new Error(`Request failed (${res.status})`);
  return res;
}

export function fetchCredits() {
  return apiFetch("/api/credits", { auth: true });
}

export function fetchSavedReports() {
  return apiFetch("/api/reports", { auth: true });
}

export function fetchSavedReportById(id) {
  return apiFetch(`/api/reports/${encodeURIComponent(id)}`, { auth: true });
}

export function deleteSavedReportRemote(id) {
  return apiFetch(`/api/reports/${encodeURIComponent(id)}`, { method: "DELETE", auth: true });
}

export function deleteAccountRemote() {
  return apiFetch("/api/account", { method: "DELETE", auth: true });
}

export function generateSingleProfile(payload) {
  return apiFetch("/api/reports/generate-with-credit", { method: "POST", body: payload, auth: true });
}

export function generateCompatibilityProfile(payload) {
  return apiFetch("/api/compatibility/generate-with-credit", { method: "POST", body: payload, auth: true });
}

export function fetchCompatibilityExample(language = "ar") {
  return apiFetch(`/api/compatibility/example?lang=${encodeURIComponent(language)}`);
}

export async function fetchSampleSingleReport(language = "ar") {
  // Lightweight public sample summary fallback if online sample endpoint isn't JSON
  return apiFetch(`/api/compatibility/example?lang=${encodeURIComponent(language)}`);
}

export async function fetchReportPdfBase64(report) {
  const token = await getAccessToken();
  const headers = { "Content-Type": "application/json" };
  if (token) headers["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}/api/zodiac/pdf`, {
    method: "POST",
    headers,
    body: JSON.stringify({ report })
  });
  if (!res.ok) {
    let msg = `PDF generation failed (${res.status})`;
    try { msg = (await res.json()).error || msg; } catch {}
    throw new Error(msg);
  }
  const buf = await res.arrayBuffer();
  const bytes = new Uint8Array(buf);
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

export function askAdvisorRemote(isCompat, payload) {
  const route = isCompat ? "/api/compatibility/chat" : "/api/credits/chat";
  return apiFetch(route, { method: "POST", body: payload, auth: true });
}

export function submitFeedbackRemote(payload) {
  return apiFetch("/api/feedback", { method: "POST", body: payload, auth: true });
}

export function submitSupportRemote(payload) {
  return apiFetch("/api/support", { method: "POST", body: payload, auth: true });
}
