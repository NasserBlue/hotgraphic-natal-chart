import { Capacitor, SystemBars, SystemBarsStyle } from "@capacitor/core";
import { App } from "@capacitor/app";
import { Browser } from "@capacitor/browser";
import { Filesystem, Directory } from "@capacitor/filesystem";
import { Haptics, ImpactStyle, NotificationType } from "@capacitor/haptics";
import { Keyboard } from "@capacitor/keyboard";
import { LocalNotifications } from "@capacitor/local-notifications";
import { Share } from "@capacitor/share";

const REMINDER_ID = 4201;
let lastHandledUrl = "";

export function isNativePlatform() {
  return Capacitor.isNativePlatform();
}

export async function initNativeShell({ onBack, onDeepLink } = {}) {
  // Always kill any stray PWA service worker inside native WebView
  if (isNativePlatform() && "serviceWorker" in navigator) {
    navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister())).catch(() => {});
  }

  if (!isNativePlatform()) return;

  try {
    await SystemBars.setStyle({ style: SystemBarsStyle.Dark });
  } catch {}

  try {
    Keyboard.addListener("keyboardWillShow", () => document.body.classList.add("kb-open"));
    Keyboard.addListener("keyboardWillHide", () => document.body.classList.remove("kb-open"));
  } catch {}

  try {
    App.addListener("backButton", () => {
      if (typeof onBack === "function") {
        const handled = onBack();
        if (!handled) App.exitApp();
      }
    });
  } catch {}

  const dispatchUrl = (url) => {
    if (!url || url === lastHandledUrl) return;
    lastHandledUrl = url;
    if (typeof onDeepLink === "function") onDeepLink(url);
  };

  try {
    App.addListener("appUrlOpen", (event) => dispatchUrl(event?.url));
    const launch = await App.getLaunchUrl();
    if (launch?.url) dispatchUrl(launch.url);
  } catch {}
}

export async function hapticLight() {
  if (!isNativePlatform() || !Capacitor.isPluginAvailable("Haptics")) return;
  try { await Haptics.impact({ style: ImpactStyle.Light }); } catch {}
}

export async function hapticSuccess() {
  if (!isNativePlatform() || !Capacitor.isPluginAvailable("Haptics")) return;
  try { await Haptics.notification({ type: NotificationType.Success }); } catch {}
}

export async function openExternalUrl(url) {
  if (!url) return;
  if (isNativePlatform() && Capacitor.isPluginAvailable("Browser")) {
    await Browser.open({ url });
  } else {
    window.open(url, "_blank", "noopener");
  }
}

export async function closeAuthBrowser() {
  if (isNativePlatform() && Capacitor.isPluginAvailable("Browser")) {
    try { await Browser.close(); } catch {}
  }
}

export async function sharePdfBase64({ base64, filename, title }) {
  const safeName = String(filename || "HotGraphic-Zodiac.pdf").replace(/[^a-zA-Z0-9._-]/g, "_");
  if (isNativePlatform() && Capacitor.isPluginAvailable("Filesystem") && Capacitor.isPluginAvailable("Share")) {
    const saved = await Filesystem.writeFile({
      path: safeName,
      data: base64,
      directory: Directory.Cache
    });
    await Share.share({
      title: title || "HotGraphic Zodiac PDF",
      url: saved.uri,
      dialogTitle: title || "Share A4 PDF Report"
    });
    return true;
  }

  // Web preview fallback
  const bin = atob(base64);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  const blob = new Blob([bytes], { type: "application/pdf" });
  const u = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = u;
  a.download = safeName;
  a.click();
  URL.revokeObjectURL(u);
  return true;
}

export async function shareTextLink({ title, text, url }) {
  if (isNativePlatform() && Capacitor.isPluginAvailable("Share")) {
    await Share.share({ title, text, url });
    return true;
  }
  await navigator.clipboard?.writeText(`${text}\n${url}`).catch(() => {});
  return true;
}

export async function toggleMonthlyReminder(enable, lang = "ar") {
  if (!isNativePlatform() || !Capacitor.isPluginAvailable("LocalNotifications")) {
    return { enabled: Boolean(enable), simulated: true };
  }
  if (!enable) {
    await LocalNotifications.cancel({ notifications: [{ id: REMINDER_ID }] }).catch(() => {});
    return { enabled: false };
  }
  let perm = await LocalNotifications.checkPermissions();
  if (perm.display !== "granted") {
    perm = await LocalNotifications.requestPermissions();
  }
  if (perm.display !== "granted") {
    return { enabled: false, denied: true };
  }
  const nextDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  await LocalNotifications.schedule({
    notifications: [
      {
        id: REMINDER_ID,
        title: lang === "ar" ? "تذكير HotGraphic Zodiac الشهري" : "HotGraphic Zodiac Monthly Check-In",
        body: lang === "ar"
          ? "لحظة هادئة لمراجعة خريطتك الفلكية ونقاط قوتك لهذا الشهر."
          : "Take a calm minute to revisit your natal chart strengths and balance this month.",
        schedule: { at: nextDate, repeats: true, every: "month" }
      }
    ]
  });
  return { enabled: true };
}
