import { Preferences } from "@capacitor/preferences";

const DB_NAME = "hg_zodiac_offline_v1";
const STORE_NAME = "reports";

function openDb() {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === "undefined") return resolve(null);
    const req = indexedDB.open(DB_NAME, 1);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function prefGet(key, fallback = null) {
  try {
    const { value } = await Preferences.get({ key });
    return value !== null && value !== undefined ? value : fallback;
  } catch {
    try { return localStorage.getItem(key) ?? fallback; } catch { return fallback; }
  }
}

export async function prefSet(key, value) {
  const str = String(value ?? "");
  try {
    await Preferences.set({ key, value: str });
  } catch {
    try { localStorage.setItem(key, str); } catch {}
  }
}

export async function prefRemove(key) {
  try { await Preferences.remove({ key }); } catch {}
  try { localStorage.removeItem(key); } catch {}
}

export async function saveReportOffline(entry) {
  if (!entry?.id) return;
  try {
    const db = await openDb();
    if (!db) return;
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).put({
        id: String(entry.id),
        createdAt: entry.createdAt || entry.created_at || new Date().toISOString(),
        personName: entry.personName || entry.person_name || entry.report?.subject?.name || entry.report?.personA?.name || "Profile",
        sunSign: entry.sunSign || entry.sun_sign || entry.report?.subject?.sunSign || entry.report?.personA?.sunSign || "",
        moonSign: entry.moonSign || entry.moon_sign || entry.report?.subject?.moonSign || "",
        birthDate: entry.birthDate || entry.birth_date || entry.report?.subject?.birthDate || "",
        birthCity: entry.birthCity || entry.birth_city || entry.report?.subject?.city || "",
        gender: entry.gender || entry.report?.subject?.gender || "male",
        type: entry.report?.type || entry.type || "single",
        report: entry.report || null
      });
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {}
}

export async function listOfflineReports() {
  try {
    const db = await openDb();
    if (!db) return [];
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).getAll();
      req.onsuccess = () => {
        const list = (req.result || []).sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
        resolve(list);
      };
      req.onerror = () => resolve([]);
    });
  } catch {
    return [];
  }
}

export async function getOfflineReport(id) {
  try {
    const db = await openDb();
    if (!db) return null;
    return await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readonly");
      const req = tx.objectStore(STORE_NAME).get(String(id));
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
}

export async function deleteOfflineReport(id) {
  try {
    const db = await openDb();
    if (!db) return;
    await new Promise((resolve) => {
      const tx = db.transaction(STORE_NAME, "readwrite");
      tx.objectStore(STORE_NAME).delete(String(id));
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    });
  } catch {}
}

export async function clearAllOfflineData() {
  try {
    const db = await openDb();
    if (db) {
      await new Promise((resolve) => {
        const tx = db.transaction(STORE_NAME, "readwrite");
        tx.objectStore(STORE_NAME).clear();
        tx.oncomplete = () => resolve();
        tx.onerror = () => resolve();
      });
    }
  } catch {}
  try { await Preferences.clear(); } catch {}
  try { localStorage.clear(); } catch {}
}
