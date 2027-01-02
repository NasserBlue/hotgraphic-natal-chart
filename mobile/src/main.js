import "./styles/app.css";
import { GCC_CITIES, PUBLIC_WEB_URL, RELATIONSHIPS } from "./config.js";
import { ICONS } from "./icons.js";
import {
  clearAllOfflineData,
  deleteOfflineReport,
  getOfflineReport,
  listOfflineReports,
  prefGet,
  prefSet,
  saveReportOffline
} from "./services/storage.js";
import {
  hapticLight,
  hapticSuccess,
  initNativeShell,
  openExternalUrl,
  sharePdfBase64,
  shareTextLink,
  toggleMonthlyReminder
} from "./services/native.js";
import {
  ensureAuthClient,
  getSessionUser,
  handleOAuthDeepLink,
  signInWithEmailPassword,
  signInWithGoogleNative,
  signOutUser
} from "./services/auth.js";
import {
  askAdvisorRemote,
  deleteAccountRemote,
  deleteSavedReportRemote,
  fetchCompatibilityExample,
  fetchCredits,
  fetchReportPdfBase64,
  fetchSavedReportById,
  fetchSavedReports,
  generateCompatibilityProfile,
  generateSingleProfile,
  submitFeedbackRemote,
  submitSupportRemote
} from "./services/api.js";
import { esc, renderReportHtml } from "./ui/report-view.js";

const state = {
  lang: "ar",
  tab: "analyze", // analyze | match | library | account
  user: null,
  credits: 0,
  matchCredits: 0,
  isVip: false,
  hasUnlimited: false,
  welcomeDismissed: false,
  aiConsented: false,
  reminderEnabled: false,
  loading: false,
  loadingMsg: "",
  errorMsg: "",
  okMsg: "",
  // Forms (draft-saved)
  single: { name: "", gender: "male", birthDate: "", city: "" },
  matchStep: 1,
  match: {
    relationshipType: "",
    personA: { name: "", gender: "male", birthDate: "", city: "" },
    personB: { name: "", gender: "female", birthDate: "", city: "" }
  },
  // Library & Reader
  library: [],
  libSearch: "",
  activeReport: null, // { id, report, chatToken, chatCredits, offline }
  // Sheets & Modals
  sheet: null, // null | 'help' | 'sample' | 'chat' | 'consent' | 'delete-acct' | 'reviewer-login'
  pendingAction: null,
  chatHistory: [],
  chatBusy: false,
  chatError: "",
  pdfBusy: false,
  // Undo Delete Toast
  undoToast: null // { item, timer }
};

function t(ar, en) {
  return state.lang === "ar" ? ar : en;
}

function applyDir() {
  document.documentElement.lang = state.lang === "ar" ? "ar" : "en";
  document.documentElement.dir = state.lang === "ar" ? "rtl" : "ltr";
}

function saveDraft() {
  try {
    localStorage.setItem("hg_m_draft", JSON.stringify({ single: state.single, match: state.match }));
  } catch {}
}

function loadDraft() {
  try {
    const raw = localStorage.getItem("hg_m_draft");
    if (!raw) return;
    const d = JSON.parse(raw);
    if (d.single) state.single = { ...state.single, ...d.single };
    if (d.match?.personA) state.match.personA = { ...state.match.personA, ...d.match.personA };
    if (d.match?.personB) state.match.personB = { ...state.match.personB, ...d.match.personB };
    if (d.match?.relationshipType) state.match.relationshipType = d.match.relationshipType;
  } catch {}
}

async function syncUserAndLibrary() {
  state.user = await getSessionUser();
  const offlineList = await listOfflineReports();
  state.library = offlineList;
  if (offlineList.length > 0) state.welcomeDismissed = true;

  if (state.user) {
    try {
      const bal = await fetchCredits();
      state.credits = Number(bal.credits || 0);
      state.matchCredits = Number(bal.matchCredits || 0);
      state.isVip = Boolean(bal.isVip);
      state.hasUnlimited = Boolean(bal.hasUnlimited || bal.isVip);
    } catch {}
    try {
      const res = await fetchSavedReports();
      const cloud = res?.reports || [];
      const map = new Map(offlineList.map((r) => [String(r.id), r]));
      for (const c of cloud) {
        const prev = map.get(String(c.id));
        map.set(String(c.id), {
          id: String(c.id),
          createdAt: c.created_at,
          personName: c.person_name || prev?.personName || "Profile",
          sunSign: c.sun_sign || prev?.sunSign || "",
          moonSign: c.moon_sign || prev?.moonSign || "",
          birthDate: c.birth_date || prev?.birthDate || "",
          birthCity: c.birth_city || prev?.birthCity || "",
          gender: c.gender || prev?.gender || "male",
          type: c.sun_sign === "Compatibility" ? "compatibility" : (prev?.type || "single"),
          report: prev?.report || null,
          cachedOffline: Boolean(prev?.report)
        });
      }
      state.library = Array.from(map.values()).sort((a, b) => String(b.createdAt || "").localeCompare(String(a.createdAt || "")));
    } catch {}
  }
  render();
}

function renderTopBar() {
  const inReader = Boolean(state.activeReport);
  const titleMap = {
    analyze: t("خريطة HotGraphic", "HotGraphic Zodiac"),
    match: t("توافق شخصين", "Compatibility"),
    library: t("تقاريري المحفوظة", "My Library"),
    account: t("حسابي", "Account")
  };

  if (inReader) {
    const r = state.activeReport.report || {};
    const label = r.type === "compatibility"
      ? `${r.personA?.name || "A"} & ${r.personB?.name || "B"}`
      : (r.subject?.name || t("التقرير الفلكي", "Character Report"));
    return `
      <header class="top-bar">
        <div class="top-brand">
          <button type="button" class="top-icon-btn" data-act="close-reader" aria-label="${t("رجوع", "Back")}">${ICONS.back}</button>
          <span class="top-title">${esc(label)}</span>
        </div>
        <div class="top-actions">
          <button type="button" class="top-icon-btn" data-act="toggle-lang">${state.lang === "ar" ? "EN" : "عربي"}</button>
        </div>
      </header>`;
  }

  return `
    <header class="top-bar">
      <div class="top-brand">
        ${ICONS.brandMark}
        <span class="top-title">${titleMap[state.tab]}</span>
      </div>
      <div class="top-actions">
        <button type="button" class="top-icon-btn" data-act="toggle-lang">${state.lang === "ar" ? "EN" : "عربي"}</button>
        <button type="button" class="top-icon-btn" data-act="open-help" aria-label="${t("مساعدة", "Help")}">${ICONS.help}</button>
      </div>
    </header>`;
}

function renderCreditStrip() {
  if (!state.user) {
    return `
      <div class="status-strip">
        <span class="credit-pill">${t("تقريران + توافق مجاناً عند الدخول", "2 Free Reports + 1 Free Match")}</span>
        <button type="button" class="btn btn-quiet" data-act="go-tab" data-tab="account">${t("تسجيل الدخول", "Sign In")}</button>
      </div>`;
  }
  const badge = state.hasUnlimited
    ? `<span class="credit-pill vip">${t("عضوية VIP مفتوحة", "VIP Unlimited")}</span>`
    : `<span class="credit-pill">${t(`الرصيد: ${state.credits} نقطة · توافق مجاني: ${state.matchCredits}`, `Points: ${state.credits} · Free Match: ${state.matchCredits}`)}</span>`;
  return `<div class="status-strip">${badge}<span style="font-size:0.78rem;color:var(--muted);">${esc(state.user.email || "")}</span></div>`;
}

function renderAnalyzeTab() {
  const ar = state.lang === "ar";
  const s = state.single;

  const welcome = !state.welcomeDismissed ? `
    <section class="welcome-card">
      <div class="welcome-head">
        <div>
          <h2 class="welcome-title">${t("اعرف شخصيتك ودليل التعامل معك في دقيقة", "Discover Your Character & How-to-Deal Guide in 60 Seconds")}</h2>
          <p class="welcome-sub">${t("أدخل الاسم وتاريخ الميلاد الميلادي وأقرب مدينة فقط — بدون الحاجة لساعة الميلاد.", "Just enter name, Gregorian birth date, and nearest city — no birth time needed.")}</p>
        </div>
        <button type="button" class="btn btn-quiet" style="min-height:34px;padding:4px 8px;" data-act="dismiss-welcome" aria-label="${t("إخفاء", "Dismiss")}">${ICONS.close}</button>
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;">
        <button type="button" class="btn btn-quiet" data-act="open-sample">${ICONS.analyze}<span>${t("شاهد مثال ناصر الحقيقي", "Preview Nasser's Real Sample")}</span></button>
      </div>
    </section>` : "";

  const loader = state.loading ? `
    <div class="loader-box">
      <div class="spinner"></div>
      <div style="font-weight:800;margin-bottom:4px;">${esc(state.loadingMsg || t("جاري حساب الخريطة الفلكية...", "Calculating natal chart..."))}</div>
      <div style="font-size:0.8rem;color:var(--muted);">${t("يستغرق عادة 30–60 ثانية · لا يُخصم أي رصيد عند حدوث خطأ.", "Usually 30–60 seconds · Zero credits deducted if an error occurs.")}</div>
    </div>` : "";

  return `
    <div class="screen-wrap">
      ${renderCreditStrip()}
      ${welcome}
      ${state.errorMsg ? `<div class="err-box">${esc(state.errorMsg)}</div>` : ""}
      ${state.okMsg ? `<div class="ok-box">${esc(state.okMsg)}</div>` : ""}
      ${loader}

      <section class="card">
        <div class="field">
          <label class="field-label" for="s-name">${t("اسم الشخص *", "Person Name *")}</label>
          <input id="s-name" class="input" type="text" value="${esc(s.name)}" placeholder="${t("مثال: ناصر", "e.g., Nasser")}" data-bind="single.name" />
        </div>

        <div class="field">
          <span class="field-label">${t("الجنس *", "Gender *")}</span>
          <div class="seg-row">
            <button type="button" class="seg-btn ${s.gender === "male" ? "active" : ""}" data-act="set-gender" data-target="single" data-val="male">${t("ذكر", "Male")}</button>
            <button type="button" class="seg-btn ${s.gender === "female" ? "active" : ""}" data-act="set-gender" data-target="single" data-val="female">${t("أنثى", "Female")}</button>
          </div>
        </div>

        <div class="field">
          <label class="field-label" for="s-date">${t("تاريخ الميلاد (ميلادي) *", "Birth Date (Gregorian) *")}</label>
          <input id="s-date" class="input" type="date" value="${esc(s.birthDate)}" data-bind="single.birthDate" />
          <div class="reassure-pill">${ICONS.check}<span>${t("لا تحتاج ساعة الميلاد", "No birth time needed")}</span></div>
        </div>

        <div class="field" style="margin-bottom:16px;">
          <label class="field-label" for="s-city">${t("مدينة الميلاد (أقرب مدينة)", "Birth City (Nearest City)")}</label>
          <input id="s-city" class="input" type="text" value="${esc(s.city)}" placeholder="${t("مثال: الرياض، السعودية", "e.g., Riyadh, Saudi Arabia")}" data-bind="single.city" />
          <div class="chip-scroll">
            ${GCC_CITIES.map((c) => {
              const val = ar ? c.ar : c.en;
              return `<button type="button" class="chip ${s.city === val ? "active" : ""}" data-act="pick-city" data-target="single" data-val="${esc(val)}">${esc(ar ? c.shortAr : c.shortEn)}</button>`;
            }).join("")}
          </div>
        </div>

        <button type="button" class="btn btn-orange btn-full" data-act="run-single" ${state.loading ? "disabled" : ""}>
          ${ICONS.analyze}<span>${t("أنشئ تقرير الشخصية الآن", "Generate Character Report")}</span>
        </button>
        <p class="sub-reassure">${t("حفظ تلقائي للمكتبة · قراءة بدون إنترنت · تصدير A4 PDF", "Auto-saved to Library · Offline reading · Native A4 PDF Share")}</p>
      </section>
    </div>`;
}

function renderMatchTab() {
  const ar = state.lang === "ar";
  const m = state.match;
  const savedSingles = state.library.filter((x) => x.type !== "compatibility" && x.birthDate);

  const stepPills = `
    <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;flex-wrap:wrap;">
      <div style="display:flex;gap:6px;">
        <button type="button" class="chip ${state.matchStep === 1 ? "active" : ""}" data-act="match-step" data-step="1">${t("1. الشخص الأول", "1. Person A")}</button>
        <button type="button" class="chip ${state.matchStep === 2 ? "active" : ""}" data-act="match-step" data-step="2">${t("2. الشخص الثاني والعلاقة", "2. Person B & Type")}</button>
      </div>
      <button type="button" class="btn btn-quiet" data-act="open-compat-example">${t("شاهد مثال توافق", "View Example")}</button>
    </div>`;

  const savedChips = (target) => savedSingles.length ? `
    <div style="margin-bottom:12px;">
      <div style="font-size:0.78rem;color:var(--muted);font-weight:700;margin-bottom:4px;">${t("تعبئة سريعة من تقاريرك المحفوظة:", "Quick-fill from your saved profiles:")}</div>
      <div class="chip-scroll">
        ${savedSingles.slice(0, 6).map((p) => `<button type="button" class="chip" data-act="fill-from-saved" data-target="${target}" data-id="${esc(p.id)}">${esc(p.personName)}</button>`).join("")}
      </div>
    </div>` : "";

  const loader = state.loading ? `
    <div class="loader-box">
      <div class="spinner"></div>
      <div style="font-weight:800;">${esc(state.loadingMsg || t("جاري تحليل التوافق بين الشخصين...", "Analyzing two-person compatibility..."))}</div>
    </div>` : "";

  if (state.matchStep === 1) {
    const a = m.personA;
    return `
      <div class="screen-wrap">
        ${renderCreditStrip()}
        ${stepPills}
        ${state.errorMsg ? `<div class="err-box">${esc(state.errorMsg)}</div>` : ""}
        ${loader}
        <section class="card">
          ${savedChips("personA")}
          <div class="field">
            <label class="field-label">${t("اسم الشخص الأول *", "Person A Name *")}</label>
            <input class="input" type="text" value="${esc(a.name)}" placeholder="${t("مثال: ناصر", "e.g., Nasser")}" data-bind="match.personA.name" />
          </div>
          <div class="field">
            <span class="field-label">${t("الجنس *", "Gender *")}</span>
            <div class="seg-row">
              <button type="button" class="seg-btn ${a.gender === "male" ? "active" : ""}" data-act="set-gender" data-target="personA" data-val="male">${t("ذكر", "Male")}</button>
              <button type="button" class="seg-btn ${a.gender === "female" ? "active" : ""}" data-act="set-gender" data-target="personA" data-val="female">${t("أنثى", "Female")}</button>
            </div>
          </div>
          <div class="field">
            <label class="field-label">${t("تاريخ الميلاد (ميلادي) *", "Birth Date (Gregorian) *")}</label>
            <input class="input" type="date" value="${esc(a.birthDate)}" data-bind="match.personA.birthDate" />
          </div>
          <div class="field">
            <label class="field-label">${t("المدينة (اختياري)", "City (Optional)")}</label>
            <input class="input" type="text" value="${esc(a.city)}" placeholder="${t("الرياض، السعودية", "Riyadh, Saudi Arabia")}" data-bind="match.personA.city" />
            <div class="chip-scroll">
              ${GCC_CITIES.map((c) => {
                const val = ar ? c.ar : c.en;
                return `<button type="button" class="chip ${a.city === val ? "active" : ""}" data-act="pick-city" data-target="personA" data-val="${esc(val)}">${esc(ar ? c.shortAr : c.shortEn)}</button>`;
              }).join("")}
            </div>
          </div>
          <button type="button" class="btn btn-dark btn-full" data-act="match-next">${t("التالي: بيانات الشخص الثاني", "Next: Person B Details")}</button>
        </section>
      </div>`;
  }

  const b = m.personB;
  return `
    <div class="screen-wrap">
      ${renderCreditStrip()}
      ${stepPills}
      ${state.errorMsg ? `<div class="err-box">${esc(state.errorMsg)}</div>` : ""}
      ${loader}
      <section class="card">
        <div class="status-strip" style="margin-bottom:14px;background:#FAFAFC;padding:10px 12px;border-radius:12px;border:1px solid #E2E2EA;">
          <span style="font-size:0.84rem;font-weight:700;">${t("الشخص الأول:", "Person A:")} ${esc(m.personA.name || "-")}</span>
          <button type="button" class="btn btn-quiet" style="min-height:34px;padding:4px 10px;" data-act="match-step" data-step="1">${t("تعديل", "Edit")}</button>
        </div>

        <div class="field">
          <span class="field-label">${t("نوع العلاقة *", "Relationship Type *")}</span>
          <div class="chip-wrap">
            ${RELATIONSHIPS.map((r) => `<button type="button" class="chip ${m.relationshipType === r.id ? "active" : ""}" data-act="pick-rel" data-val="${r.id}">${esc(ar ? r.ar : r.en)}</button>`).join("")}
          </div>
        </div>

        ${savedChips("personB")}
        <div class="field">
          <label class="field-label">${t("اسم الشخص الثاني *", "Person B Name *")}</label>
          <input class="input" type="text" value="${esc(b.name)}" placeholder="${t("اسم الشريك / الصديق / الزميل", "Partner / Friend / Colleague")}" data-bind="match.personB.name" />
        </div>
        <div class="field">
          <span class="field-label">${t("الجنس *", "Gender *")}</span>
          <div class="seg-row">
            <button type="button" class="seg-btn ${b.gender === "male" ? "active" : ""}" data-act="set-gender" data-target="personB" data-val="male">${t("ذكر", "Male")}</button>
            <button type="button" class="seg-btn ${b.gender === "female" ? "active" : ""}" data-act="set-gender" data-target="personB" data-val="female">${t("أنثى", "Female")}</button>
          </div>
        </div>
        <div class="field">
          <label class="field-label">${t("تاريخ الميلاد (ميلادي) *", "Birth Date (Gregorian) *")}</label>
          <input class="input" type="date" value="${esc(b.birthDate)}" data-bind="match.personB.birthDate" />
        </div>
        <div class="field">
          <label class="field-label">${t("المدينة (اختياري)", "City (Optional)")}</label>
          <input class="input" type="text" value="${esc(b.city)}" placeholder="${t("جدة، السعودية", "Jeddah, Saudi Arabia")}" data-bind="match.personB.city" />
        </div>

        <button type="button" class="btn btn-orange btn-full" data-act="run-match" ${state.loading ? "disabled" : ""}>
          ${ICONS.match}<span>${t("أنشئ دليل التوافق الآن", "Generate Compatibility Guide")}</span>
        </button>
      </section>
    </div>`;
}

function renderLibraryTab() {
  const q = state.libSearch.trim().toLowerCase();
  const list = q
    ? state.library.filter((r) => (r.personName || "").toLowerCase().includes(q) || (r.sunSign || "").toLowerCase().includes(q))
    : state.library;

  return `
    <div class="screen-wrap">
      ${state.errorMsg ? `<div class="err-box">${esc(state.errorMsg)}</div>` : ""}
      <div class="field">
        <input class="input" type="search" value="${esc(state.libSearch)}" placeholder="${t("ابحث بالاسم أو البرج...", "Search by name or sign...")}" data-bind="libSearch" />
      </div>
      ${list.length ? list.map((item) => `
        <div class="lib-item">
          <div class="lib-main" data-act="open-saved" data-id="${esc(item.id)}">
            <div class="lib-name">${esc(item.personName)}</div>
            <div class="lib-meta">${esc([item.sunSign, item.moonSign, String(item.createdAt || "").slice(0, 10)].filter(Boolean).join(" · "))}</div>
            ${(item.report || item.cachedOffline) ? `<div class="offline-tag">${ICONS.offline}<span>${t("متاح بدون إنترنت", "Available Offline")}</span></div>` : ""}
          </div>
          <button type="button" class="btn btn-quiet" style="min-width:42px;padding:8px;" data-act="delete-saved" data-id="${esc(item.id)}" aria-label="${t("حذف", "Delete")}">${ICONS.trash}</button>
        </div>`).join("") : `
        <div class="card" style="text-align:center;padding:28px 18px;">
          <div style="font-weight:800;margin-bottom:6px;">${t("مكتبتك فارغة حالياً", "Your Library Is Empty")}</div>
          <p style="font-size:0.86rem;color:var(--muted);margin:0 0 14px;">${t("ستُحفظ جميع تقارير الشخصية والتوافق هنا تلقائياً لتتمكن من قراءتها حتى بدون إنترنت.", "Every character profile and compatibility guide you generate is cached here for instant offline reading.")}</p>
          <button type="button" class="btn btn-orange" data-act="go-tab" data-tab="analyze">${t("ابدأ أول تحليل الآن", "Start First Analysis")}</button>
        </div>`}
    </div>`;
}

function renderAccountTab() {
  return `
    <div class="screen-wrap">
      ${state.errorMsg ? `<div class="err-box">${esc(state.errorMsg)}</div>` : ""}
      ${state.okMsg ? `<div class="ok-box">${esc(state.okMsg)}</div>` : ""}

      <section class="card">
        ${state.user ? `
          <div style="font-weight:800;font-size:1rem;margin-bottom:4px;">${esc(state.user.email || t("مستخدم مسجّل", "Signed-in Account"))}</div>
          <div style="font-size:0.86rem;color:var(--muted);margin-bottom:12px;">
            ${state.hasUnlimited
              ? t("عضوية VIP مفتوحة (تقارير غير محدودة)", "VIP Unlimited Active")
              : t(`رصيد النقاط: ${state.credits} · التوافق المجاني: ${state.matchCredits}`, `Universal Points: ${state.credits} · Free Match: ${state.matchCredits}`)}
          </div>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button type="button" class="btn btn-quiet" data-act="refresh-account">${t("تحديث الرصيد", "Refresh Balance")}</button>
            <button type="button" class="btn btn-outline" data-act="sign-out">${t("تسجيل الخروج", "Sign Out")}</button>
          </div>` : `
          <div style="font-weight:800;font-size:1rem;margin-bottom:4px;">${t("سجّل الدخول لحفظ تقاريرك ومزامنة رصيدك", "Sign In to Sync Reports & Credits")}</div>
          <p style="font-size:0.84rem;color:var(--muted);margin:0 0 14px;">${t("احصل على تقريرين فرديين + دليل توافق واحد مجاناً عند إنشاء حسابك.", "Claim 2 free character reports + 1 free compatibility guide when signing in.")}</p>
          <button type="button" class="btn btn-orange btn-full" data-act="sign-in-google">${ICONS.google}<span>${t("المتابعة بحساب Google", "Continue with Google")}</span></button>
          <div style="text-align:center;margin-top:10px;">
            <button type="button" class="btn btn-quiet" data-act="open-reviewer-login">${t("الدخول بالبريد وكلمة المرور", "Sign In with Email & Password")}</button>
          </div>`}
      </section>

      <section class="card">
        <div class="acct-row">
          <span class="acct-label">${ICONS.globe}<span>${t("اللغة", "Language")}</span></span>
          <button type="button" class="btn btn-quiet" data-act="toggle-lang">${state.lang === "ar" ? "English" : "العربية"}</button>
        </div>
        <div class="acct-row">
          <div>
            <div class="acct-label">${ICONS.bell}<span>${t("تذكير التأمل الشهري", "Monthly Check-In Reminder")}</span></div>
            <div style="font-size:0.78rem;color:var(--muted);">${t("إشعار محلي هادئ مرة شهرياً (اختياري)", "Optional gentle offline monthly reminder")}</div>
          </div>
          <button type="button" class="btn ${state.reminderEnabled ? "btn-dark" : "btn-quiet"}" data-act="toggle-reminder">${state.reminderEnabled ? t("مفعّل", "On") : t("متوقف", "Off")}</button>
        </div>
        <div class="acct-row">
          <span class="acct-label">${ICONS.shield}<span>${t("سياسة الخصوصية", "Privacy Policy")}</span></span>
          <button type="button" class="btn btn-quiet" data-act="open-privacy">${t("عرض", "View")}</button>
        </div>
        <div class="acct-row">
          <span class="acct-label">${ICONS.shield}<span>${t("شروط الاستخدام", "Terms of Service")}</span></span>
          <button type="button" class="btn btn-quiet" data-act="open-terms">${t("عرض", "View")}</button>
        </div>
      </section>

      <section class="card">
        <div style="font-weight:800;margin-bottom:8px;">${t("تواصل مع الدعم الفني", "Contact Support")}</div>
        <textarea id="sup-msg" class="input" placeholder="${t("اكتب سؤالك أو ملاحظتك هنا...", "Write your question or feedback...")}"></textarea>
        <button type="button" class="btn btn-dark btn-full" style="margin-top:10px;" data-act="send-support">${ICONS.send}<span>${t("إرسال للدعم", "Send Support Message")}</span></button>
      </section>

      ${state.user ? `
        <section class="card" style="border-color:#FCA5A5;">
          <div style="font-weight:800;color:var(--warn);margin-bottom:4px;">${t("منطقة الخطر — حذف الحساب", "Danger Zone — Delete Account")}</div>
          <p style="font-size:0.82rem;color:var(--muted);margin:0 0 12px;">${t("حذف حسابك يزيل بريدك وتقاريرك المحفوظة وبياناتك المحلية نهائياً.", "Permanently deletes your account, saved reports, and local offline cache.")}</p>
          <button type="button" class="btn btn-danger btn-full" data-act="open-delete-acct">${ICONS.trash}<span>${t("حذف الحساب نهائياً", "Delete Account Permanently")}</span></button>
        </section>` : ""}
    </div>`;
}

function renderSheet() {
  if (!state.sheet) return "";

  if (state.sheet === "help") {
    return `
      <div class="sheet-backdrop" data-act="close-sheet">
        <div class="sheet-panel" data-stop="1">
          <div class="sheet-head">
            <h3>${t("دليل الاستخدام السريع", "Quick Guide & Precision")}</h3>
            <button type="button" class="sheet-close" data-act="close-sheet" aria-label="Close">${ICONS.close}</button>
          </div>
          <div class="sheet-body">
            <ol style="margin:0 0 14px;padding-inline-start:20px;">
              <li><strong>${t("أدخل بيانات الميلاد:", "Enter birth details:")}</strong> ${t("الاسم وتاريخ الميلاد الميلادي وأقرب مدينة (لا تحتاج ساعة الميلاد).", "Name, Gregorian birth date, and nearest city (no birth time needed).")}</li>
              <li><strong>${t("احصل على التقرير والخريطة:", "Get report & natal chart:")}</strong> ${t("10 كواكب، نقاط القوة، ودليل التعامل بصيغة A4 PDF.", "10 planets, strengths, and practical How-to-Deal guide as A4 PDF.")}</li>
              <li><strong>${t("اقرأ بدون إنترنت أو اسأل المستشار:", "Read offline or ask advisor:")}</strong> ${t("تُحفظ تقاريرك محلياً في مكتبتك مع 10 أسئلة للمستشار الذكي.", "Reports cache locally in Library with 10 AI Advisor follow-ups.")}</li>
            </ol>
            <div class="card" style="background:#FAFAFC;margin-bottom:12px;">
              <div style="font-weight:800;margin-bottom:4px;">${t("الدقة الفلكية", "Astronomical Precision")}</div>
              <div style="font-size:0.84rem;color:var(--muted);">${t("يحسب محرك Astronomy-Engine المعاير مواقع 10 كواكب رئيسية مع ضبط التوقيت المحلي التاريخي للمدينة، لأغراض التأمل والوعي الشخصي فقط.", "Calibrated Astronomy-Engine computes 10 major planetary placements with historical city timezone calibration, for self-reflection only.")}</div>
            </div>
            <button type="button" class="btn btn-orange btn-full" data-act="open-sample">${t("استعرض مثالاً حقيقياً كاملاً", "View Real Sample Preview")}</button>
          </div>
        </div>
      </div>`;
  }

  if (state.sheet === "sample") {
    return `
      <div class="sheet-backdrop" data-act="close-sheet">
        <div class="sheet-panel" data-stop="1">
          <div class="sheet-head">
            <h3>${t("مثال حقيقي — ناصر الجبيلي", "Real Sample — Nasser Al-Jubaili")}</h3>
            <button type="button" class="sheet-close" data-act="close-sheet" aria-label="Close">${ICONS.close}</button>
          </div>
          <div class="sheet-body">
            <div class="report-hero">
              <h2>${t("ناصر الجبيلي", "Nasser Al-Jubaili")}</h2>
              <p>${t("26 مايو 1992 · الجبيل الصناعية، السعودية", "May 26, 1992 · Jubail Industrial City, KSA")}</p>
              <div class="sign-row">
                <span class="sign-badge">${t("الشمس: الجوزاء", "Sun: Gemini")}</span>
                <span class="sign-badge">${t("القمر: الحوت", "Moon: Pisces")}</span>
              </div>
            </div>
            <p style="font-size:0.9rem;">${t("يجمع هذا النمط بين سرعة البديهة والتحليل الإبداعي (شمس الجوزاء) والحدس العميق والهدوء الإنساني (قمر الحوت) — مما يصنع شخصية مرنة تبني أفكاراً مبتكرة وتجيد قراءة ما بين السطور.", "Combines agile creative thinking (Gemini Sun) with deep intuition and calm empathy (Pisces Moon) — crafting an adaptable mind that builds original ideas while reading people with quiet precision.")}</p>
            <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:12px;">
              <button type="button" class="btn btn-orange btn-full" data-act="close-sheet">${t("ابدأ تقريرك الشخصي الآن", "Create Your Own Report")}</button>
              <button type="button" class="btn btn-quiet btn-full" data-act="open-web-sample">${t("عرض التقرير الكامل PDF في المتصفح", "View Full Sample PDF")}</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  if (state.sheet === "consent") {
    return `
      <div class="sheet-backdrop" data-act="close-sheet">
        <div class="sheet-panel" data-stop="1">
          <div class="sheet-head">
            <h3>${t("موافقة معالجة الذكاء الاصطناعي", "AI Processing Consent")}</h3>
            <button type="button" class="sheet-close" data-act="close-sheet" aria-label="Close">${ICONS.close}</button>
          </div>
          <div class="sheet-body">
            <p style="margin-top:0;font-size:0.9rem;">${t("لتوليد تقريرك المخصص والرد على أسئلتك داخل المستشار الذكي، يتم إرسال البيانات التي تُدخلها (الاسم، المواقع الفلكية المحسوبة، ونص سؤالك) عبر اتصال مشفّر HTTPS إلى خادم HotGraphic ومزوّد الذكاء الاصطناعي.", "To generate your personalized report and advisor answers, your entered details (name, calculated placements, and question text) are transmitted over encrypted HTTPS to HotGraphic and our AI provider.")}</p>
            <p style="font-size:0.84rem;color:var(--muted);">${t("التقارير لأغراض التأمل الذاتي فقط ولا تُعد استشارة طبية أو نفسية. يمكنك حذف بياناتك وحسابك في أي وقت من تبويب حسابي.", "Reports are for self-reflection only and are not medical or psychological advice. You can delete your data anytime in Account.")}</p>
            <div style="display:flex;gap:10px;margin-top:14px;">
              <button type="button" class="btn btn-quiet" style="flex:1;" data-act="close-sheet">${t("إلغاء", "Cancel")}</button>
              <button type="button" class="btn btn-orange" style="flex:2;" data-act="accept-consent">${t("أوافق ومتابعة", "Agree & Continue")}</button>
            </div>
          </div>
        </div>
      </div>`;
  }

  if (state.sheet === "chat") {
    const chips = state.activeReport?.report?.type === "compatibility"
      ? [
          t("ما أكبر نقطة قوة بيننا؟", "What is our strongest dynamic?"),
          t("كيف نتفادى سوء الفهم اليومي؟", "How do we avoid daily friction?"),
          t("أفضل أسلوب تواصل يناسبنا؟", "Best communication rhythm for us?")
        ]
      : [
          t("ما أبرز نقطة قوة مهنية لديّ؟", "What is my top career strength?"),
          t("كيف أتعامل مع التوتر بفعالية؟", "How do I handle stress best?"),
          t("ما نصيحتك لتحسين علاقاتي؟", "Key advice for my relationships?")
        ];

    return `
      <div class="sheet-backdrop" data-act="close-sheet">
        <div class="sheet-panel" data-stop="1">
          <div class="sheet-head">
            <h3>${t("المستشار الذكي المباشر", "Live AI Advisor")}</h3>
            <button type="button" class="sheet-close" data-act="close-sheet" aria-label="Close">${ICONS.close}</button>
          </div>
          <div class="sheet-body">
            <div class="chip-scroll" style="margin-bottom:12px;">
              ${chips.map((c) => `<button type="button" class="chip" data-act="chat-chip" data-q="${esc(c)}">${esc(c)}</button>`).join("")}
            </div>
            ${state.chatError ? `<div class="err-box">${esc(state.chatError)}</div>` : ""}
            <div class="chat-log">
              ${state.chatHistory.length ? state.chatHistory.map((m) => `<div class="${m.role === "user" ? "chat-u" : "chat-a"}">${esc(m.text)}</div>`).join("") : `<div style="font-size:0.86rem;color:var(--muted);text-align:center;padding:18px 8px;">${t("اختر سؤالاً جاهزاً أو اكتب سؤالك بالأسفل.", "Tap a quick question above or type your own below.")}</div>`}
            </div>
          </div>
          <form class="chat-form" id="chat-form">
            <input id="chat-input" class="input" type="text" enterkeyhint="send" placeholder="${t("اسأل المستشار الذكي...", "Ask your advisor...")}" ${state.chatBusy ? "disabled" : ""} />
            <button type="submit" class="btn btn-orange" style="min-width:52px;padding:0 14px;" ${state.chatBusy ? "disabled" : ""}>${ICONS.send}</button>
          </form>
        </div>
      </div>`;
  }

  if (state.sheet === "reviewer-login") {
    return `
      <div class="sheet-backdrop" data-act="close-sheet">
        <div class="sheet-panel" data-stop="1">
          <div class="sheet-head">
            <h3>${t("الدخول بالبريد الإلكتروني", "Email & Password Sign In")}</h3>
            <button type="button" class="sheet-close" data-act="close-sheet" aria-label="Close">${ICONS.close}</button>
          </div>
          <div class="sheet-body">
            <form id="email-login-form">
              <div class="field">
                <label class="field-label">${t("البريد الإلكتروني", "Email")}</label>
                <input id="el-email" class="input" type="email" required autocomplete="email" />
              </div>
              <div class="field">
                <label class="field-label">${t("كلمة المرور", "Password")}</label>
                <input id="el-pass" class="input" type="password" required autocomplete="current-password" />
              </div>
              <button type="submit" class="btn btn-orange btn-full">${t("تسجيل الدخول", "Sign In")}</button>
            </form>
          </div>
        </div>
      </div>`;
  }

  if (state.sheet === "delete-acct") {
    return `
      <div class="sheet-backdrop" data-act="close-sheet">
        <div class="sheet-panel" data-stop="1">
          <div class="sheet-head">
            <h3>${t("تأكيد حذف الحساب نهائياً", "Confirm Permanent Account Deletion")}</h3>
            <button type="button" class="sheet-close" data-act="close-sheet" aria-label="Close">${ICONS.close}</button>
          </div>
          <div class="sheet-body">
            <p style="margin-top:0;font-size:0.9rem;">${t("سيتم حذف حسابك وجميع تقاريرك المحفوظة ورصيدك نهائياً من الخادم ومن هذا الجهاز، ولا يمكن التراجع عن هذا الإجراء.", "Your account, saved reports, and local offline data will be permanently erased. This action cannot be undone.")}</p>
            <div style="display:flex;gap:10px;margin-top:14px;">
              <button type="button" class="btn btn-quiet" style="flex:1;" data-act="close-sheet">${t("إلغاء", "Cancel")}</button>
              <button type="button" class="btn btn-danger" style="flex:1;" data-act="confirm-delete-acct">${t("نعم، احذف حسابي", "Yes, Delete Account")}</button>
            </div>
          </div>
        </div>
      </div>`;
  }
  return "";
}

function renderBottomBar() {
  if (state.activeReport) {
    return `
      <div class="reader-bar">
        <button type="button" class="btn btn-orange" data-act="open-chat">${ICONS.chat}<span>${t("اسأل المستشار", "Ask Advisor")}</span></button>
        <button type="button" class="btn btn-outline" data-act="share-pdf" ${state.pdfBusy ? "disabled" : ""}>${ICONS.pdf}<span>${state.pdfBusy ? t("جاري التجهيز...", "Preparing...") : t("مشاركة PDF", "Share PDF")}</span></button>
      </div>`;
  }

  const tabs = [
    { id: "analyze", icon: ICONS.analyze, label: t("تحليل", "Analyze") },
    { id: "match", icon: ICONS.match, label: t("التوافق", "Match") },
    { id: "library", icon: ICONS.library, label: t("تقاريري", "Library") },
    { id: "account", icon: ICONS.account, label: t("حسابي", "Account") }
  ];

  return `
    <nav class="tab-bar" role="tablist" aria-label="${t("التنقل الرئيسي", "Primary Navigation")}">
      ${tabs.map((item) => `
        <button type="button" class="tab-btn ${state.tab === item.id ? "active" : ""}" role="tab" aria-selected="${state.tab === item.id}" data-act="go-tab" data-tab="${item.id}">
          ${item.icon}
          <span>${item.label}</span>
        </button>`).join("")}
    </nav>`;
}

function render() {
  applyDir();
  const root = document.getElementById("app");
  let body = "";
  if (state.activeReport) {
    body = `<div class="screen-wrap">${renderReportHtml(state.activeReport.report, state.lang, { offline: state.activeReport.offline })}</div>`;
  } else if (state.tab === "analyze") body = renderAnalyzeTab();
  else if (state.tab === "match") body = renderMatchTab();
  else if (state.tab === "library") body = renderLibraryTab();
  else body = renderAccountTab();

  const toast = state.undoToast
    ? `<div class="toast"><span>${t("تم حذف التقرير", "Report removed")}</span><button type="button" class="toast-btn" data-act="undo-delete">${t("تراجع", "Undo")}</button></div>`
    : "";

  root.innerHTML = `
    ${renderTopBar()}
    <main class="app-scroll" id="app-scroll">${body}</main>
    ${renderBottomBar()}
    ${renderSheet()}
    ${toast}`;
}

async function ensureConsentThen(fn) {
  if (state.aiConsented) return fn();
  state.pendingAction = fn;
  state.sheet = "consent";
  render();
}

async function executeSingleGenerate() {
  const s = state.single;
  state.errorMsg = "";
  state.okMsg = "";
  if (!s.name.trim() || !s.birthDate) {
    state.errorMsg = t("يرجى إدخال الاسم وتاريخ الميلاد الميلادي أولاً.", "Please enter name and Gregorian birth date first.");
    render();
    return;
  }
  if (!state.user) {
    state.errorMsg = t("سجّل الدخول أولاً للمطالبة بتقريريك المجانيين.", "Please sign in first to claim your 2 free reports.");
    state.tab = "account";
    render();
    return;
  }
  state.loading = true;
  state.loadingMsg = t("جاري حساب الكواكب العشرة وبناء تقريرك...", "Computing 10 planets and crafting your profile...");
  render();
  try {
    const res = await generateSingleProfile({
      name: s.name.trim(),
      gender: s.gender,
      birthDate: s.birthDate,
      city: s.city.trim() || (state.lang === "ar" ? "الرياض، السعودية" : "Riyadh, Saudi Arabia"),
      language: state.lang
    });
    const entry = {
      id: res.savedId || `local-${Date.now()}`,
      createdAt: new Date().toISOString(),
      personName: s.name.trim(),
      sunSign: res.report?.sunSign || res.report?.subject?.sunSign || "",
      moonSign: res.report?.moonSign || res.report?.subject?.moonSign || "",
      birthDate: s.birthDate,
      birthCity: s.city.trim(),
      gender: s.gender,
      type: "single",
      report: res.report
    };
    await saveReportOffline(entry);
    state.welcomeDismissed = true;
    await prefSet("hg_welcome_done", "1");
    state.activeReport = { id: entry.id, report: res.report, chatToken: res.chatToken || "", chatCredits: res.chatCredits || 10, offline: false };
    state.chatHistory = [];
    await hapticSuccess();
    await syncUserAndLibrary();
  } catch (err) {
    state.errorMsg = err.message;
  } finally {
    state.loading = false;
    render();
  }
}

async function executeMatchGenerate() {
  const m = state.match;
  state.errorMsg = "";
  if (!m.relationshipType) {
    state.errorMsg = t("اختر نوع العلاقة أولاً.", "Please select a relationship type first.");
    render();
    return;
  }
  if (!m.personA.name.trim() || !m.personA.birthDate || !m.personB.name.trim() || !m.personB.birthDate) {
    state.errorMsg = t("يرجى إكمال الاسم وتاريخ الميلاد للشخصين.", "Please complete name and birth date for both people.");
    render();
    return;
  }
  if (!state.user) {
    state.errorMsg = t("سجّل الدخول أولاً لاستخراج دليل التوافق المجاني.", "Please sign in first to claim your free compatibility guide.");
    state.tab = "account";
    render();
    return;
  }
  state.loading = true;
  state.loadingMsg = t("جاري تحليل الكيمياء والتوازن بين الشخصين...", "Analyzing chemistry and balance between both charts...");
  render();
  try {
    const res = await generateCompatibilityProfile({
      personA: m.personA,
      personB: m.personB,
      relationshipType: m.relationshipType,
      language: state.lang
    });
    const entry = {
      id: res.savedId || `match-${Date.now()}`,
      createdAt: new Date().toISOString(),
      personName: `${m.personA.name.trim()} & ${m.personB.name.trim()}`,
      sunSign: "Compatibility",
      type: "compatibility",
      report: res.report
    };
    await saveReportOffline(entry);
    state.activeReport = { id: entry.id, report: res.report, chatToken: res.chatToken || "", chatCredits: res.chatCredits || 10, offline: false };
    state.chatHistory = [];
    await hapticSuccess();
    await syncUserAndLibrary();
  } catch (err) {
    state.errorMsg = err.message;
  } finally {
    state.loading = false;
    render();
  }
}

async function sendAdvisorQuestion(qText) {
  const question = String(qText || "").trim();
  if (!question || !state.activeReport?.report) return;
  state.chatError = "";
  state.chatBusy = true;
  state.chatHistory.push({ role: "user", text: question });
  render();
  try {
    const isCompat = state.activeReport.report.type === "compatibility";
    const res = await askAdvisorRemote(isCompat, {
      chatToken: state.activeReport.chatToken || "",
      report: state.activeReport.report,
      question,
      history: state.chatHistory.slice(-6)
    });
    state.chatHistory.push({ role: "assistant", text: res.answer || res.reply || "" });
  } catch (err) {
    state.chatError = err.message;
  } finally {
    state.chatBusy = false;
    render();
  }
}

// Global Event Delegation (Zero inline onclick!)
document.addEventListener("input", (e) => {
  const bind = e.target?.dataset?.bind;
  if (!bind) return;
  const val = e.target.value;
  if (bind === "libSearch") {
    state.libSearch = val;
    render();
    return;
  }
  const parts = bind.split(".");
  if (parts[0] === "single") state.single[parts[1]] = val;
  else if (parts[0] === "match") state.match[parts[1]][parts[2]] = val;
  saveDraft();
});

document.addEventListener("submit", async (e) => {
  if (e.target.id === "chat-form") {
    e.preventDefault();
    const inp = document.getElementById("chat-input");
    const q = inp?.value || "";
    if (inp) inp.value = "";
    await sendAdvisorQuestion(q);
  } else if (e.target.id === "email-login-form") {
    e.preventDefault();
    const email = document.getElementById("el-email")?.value || "";
    const pass = document.getElementById("el-pass")?.value || "";
    try {
      await signInWithEmailPassword(email, pass);
      state.sheet = null;
      state.okMsg = t("تم تسجيل الدخول بنجاح.", "Signed in successfully.");
      await syncUserAndLibrary();
    } catch (err) {
      state.errorMsg = err.message;
      state.sheet = null;
      render();
    }
  }
});

document.addEventListener("click", async (e) => {
  if (e.target.closest("[data-stop]") && !e.target.closest("[data-act]")) return;
  const el = e.target.closest("[data-act]");
  if (!el) return;
  const act = el.dataset.act;

  if (act === "go-tab") {
    state.tab = el.dataset.tab;
    state.activeReport = null;
    state.errorMsg = "";
    state.okMsg = "";
    await hapticLight();
    render();
  } else if (act === "toggle-lang") {
    state.lang = state.lang === "ar" ? "en" : "ar";
    await prefSet("hg_lang", state.lang);
    await hapticLight();
    render();
  } else if (act === "open-help") { state.sheet = "help"; render(); }
  else if (act === "open-sample") { state.sheet = "sample"; render(); }
  else if (act === "open-web-sample") { await openExternalUrl(`${PUBLIC_WEB_URL}/sample?lang=${state.lang}`); }
  else if (act === "open-reviewer-login") { state.sheet = "reviewer-login"; render(); }
  else if (act === "open-delete-acct") { state.sheet = "delete-acct"; render(); }
  else if (act === "close-sheet") { state.sheet = null; state.pendingAction = null; render(); }
  else if (act === "close-reader") { state.activeReport = null; render(); }
  else if (act === "dismiss-welcome") {
    state.welcomeDismissed = true;
    await prefSet("hg_welcome_done", "1");
    render();
  } else if (act === "set-gender") {
    const tgt = el.dataset.target;
    if (tgt === "single") state.single.gender = el.dataset.val;
    else state.match[tgt].gender = el.dataset.val;
    saveDraft();
    await hapticLight();
    render();
  } else if (act === "pick-city") {
    const tgt = el.dataset.target;
    if (tgt === "single") state.single.city = el.dataset.val;
    else state.match[tgt].city = el.dataset.val;
    saveDraft();
    await hapticLight();
    render();
  } else if (act === "match-step") {
    state.matchStep = Number(el.dataset.step) === 2 ? 2 : 1;
    render();
  } else if (act === "match-next") {
    if (!state.match.personA.name.trim() || !state.match.personA.birthDate) {
      state.errorMsg = t("أكمل اسم وتاريخ ميلاد الشخص الأول أولاً.", "Enter Person A name and birth date first.");
      render();
      return;
    }
    state.errorMsg = "";
    state.matchStep = 2;
    await hapticLight();
    render();
  } else if (act === "pick-rel") {
    state.match.relationshipType = el.dataset.val;
    saveDraft();
    await hapticLight();
    render();
  } else if (act === "fill-from-saved") {
    const item = state.library.find((x) => String(x.id) === String(el.dataset.id));
    if (item) {
      state.match[el.dataset.target] = {
        name: item.personName || "",
        gender: item.gender || "male",
        birthDate: item.birthDate || "",
        city: item.birthCity || ""
      };
      saveDraft();
      await hapticLight();
      render();
    }
  } else if (act === "run-single") {
    await ensureConsentThen(executeSingleGenerate);
  } else if (act === "run-match") {
    await ensureConsentThen(executeMatchGenerate);
  } else if (act === "accept-consent") {
    state.aiConsented = true;
    await prefSet("hg_ai_consent", "1");
    const fn = state.pendingAction;
    state.sheet = null;
    state.pendingAction = null;
    render();
    if (typeof fn === "function") await fn();
  } else if (act === "open-compat-example") {
    state.loading = true;
    state.loadingMsg = t("جاري تحميل مثال التوافق...", "Loading compatibility example...");
    render();
    try {
      const ex = await fetchCompatibilityExample(state.lang);
      state.activeReport = { id: "example", report: ex.report || ex, chatToken: "", offline: false };
      state.chatHistory = [];
    } catch (err) {
      state.errorMsg = err.message;
    } finally {
      state.loading = false;
      render();
    }
  } else if (act === "open-saved") {
    const id = el.dataset.id;
    const cached = await getOfflineReport(id);
    if (cached?.report) {
      state.activeReport = { id, report: cached.report, chatToken: "", offline: !navigator.onLine };
      state.chatHistory = [];
      render();
      return;
    }
    try {
      const res = await fetchSavedReportById(id);
      if (res?.report) {
        await saveReportOffline({ id, createdAt: res.createdAt, report: res.report });
        state.activeReport = { id, report: res.report, chatToken: "", offline: false };
        state.chatHistory = [];
        render();
      }
    } catch (err) {
      state.errorMsg = err.message;
      render();
    }
  } else if (act === "delete-saved") {
    const id = el.dataset.id;
    const item = state.library.find((x) => String(x.id) === String(id));
    if (!item) return;
    if (state.undoToast?.timer) clearTimeout(state.undoToast.timer);
    state.library = state.library.filter((x) => String(x.id) !== String(id));
    const timer = setTimeout(async () => {
      await deleteOfflineReport(id);
      if (state.user) await deleteSavedReportRemote(id).catch(() => {});
      state.undoToast = null;
      render();
    }, 6000);
    state.undoToast = { item, timer };
    render();
  } else if (act === "undo-delete") {
    if (state.undoToast) {
      clearTimeout(state.undoToast.timer);
      state.library.unshift(state.undoToast.item);
      state.undoToast = null;
      render();
    }
  } else if (act === "open-chat") {
    await ensureConsentThen(() => { state.sheet = "chat"; render(); });
  } else if (act === "chat-chip") {
    await sendAdvisorQuestion(el.dataset.q);
  } else if (act === "share-pdf") {
    if (!state.activeReport?.report) return;
    state.pdfBusy = true;
    render();
    try {
      const base64 = await fetchReportPdfBase64(state.activeReport.report);
      const r = state.activeReport.report;
      const slug = r.type === "compatibility"
        ? "HotGraphic-Zodiac-Match.pdf"
        : `HotGraphic-Zodiac-${String(r.subject?.name || "Profile").replace(/[^a-zA-Z0-9_-]/g, "").slice(0, 24) || "Profile"}.pdf`;
      await sharePdfBase64({ base64, filename: slug, title: t("تقرير HotGraphic الفلكي PDF", "HotGraphic Zodiac A4 PDF") });
      await hapticSuccess();
    } catch (err) {
      state.errorMsg = err.message;
    } finally {
      state.pdfBusy = false;
      render();
    }
  } else if (act === "compare-from-report") {
    const sub = state.activeReport?.report?.subject || {};
    const qs = new URLSearchParams({ tab: "match", pa_name: sub.name || "", pa_date: sub.birthDate || "", pa_city: sub.city || "" });
    const url = `${PUBLIC_WEB_URL}/?${qs.toString()}`;
    await shareTextLink({
      title: t("مقارنة التوافق — HotGraphic Zodiac", "Compatibility Invite — HotGraphic Zodiac"),
      text: t("جربت خريطة HotGraphic الفلكية! اضغط الرابط وأضف تاريخ ميلادك لنكتشف دليل التوافق بيننا:", "I just generated my HotGraphic Zodiac profile! Open this link to compare our positive compatibility guide:"),
      url
    });
  } else if (act === "report-ai") {
    await submitFeedbackRemote({
      category: "ai_quality",
      route: "/mobile/report",
      message: t("ملاحظة على دقة استجابة الذكاء الاصطناعي من تطبيق الجوال", "Flagged AI response from mobile app")
    }).catch(() => {});
    state.okMsg = t("تم إرسال ملاحظتك للمراجعة. شكراً لك.", "Thank you — your report has been sent for review.");
    render();
  } else if (act === "sign-in-google") {
    try { await signInWithGoogleNative(); }
    catch (err) { state.errorMsg = err.message; render(); }
  } else if (act === "sign-out") {
    await signOutUser();
    state.user = null;
    state.credits = 0;
    state.matchCredits = 0;
    state.isVip = false;
    state.hasUnlimited = false;
    await clearAllOfflineData();
    state.library = [];
    state.okMsg = t("تم تسجيل الخروج ومسح النسخة المحلية.", "Signed out and cleared local cache.");
    render();
  } else if (act === "refresh-account") {
    await syncUserAndLibrary();
  } else if (act === "toggle-reminder") {
    const res = await toggleMonthlyReminder(!state.reminderEnabled, state.lang);
    state.reminderEnabled = Boolean(res.enabled);
    await prefSet("hg_reminder", state.reminderEnabled ? "1" : "0");
    if (res.denied) state.errorMsg = t("تم رفض إذن الإشعارات من إعدادات النظام.", "Notification permission was denied by the OS.");
    render();
  } else if (act === "open-privacy") {
    await openExternalUrl(`${PUBLIC_WEB_URL}/privacy?lang=${state.lang}`);
  } else if (act === "open-terms") {
    await openExternalUrl(`${PUBLIC_WEB_URL}/terms?lang=${state.lang}`);
  } else if (act === "send-support") {
    const txt = (document.getElementById("sup-msg")?.value || "").trim();
    if (txt.length < 4) { state.errorMsg = t("اكتب رسالة قصيرة أولاً.", "Please write a brief message first."); render(); return; }
    try {
      await submitSupportRemote({ category: "feedback", message: txt, senderName: state.user?.email || "Mobile User" });
      state.okMsg = t("وصلت رسالتك لفريق الدعم. شكراً لك.", "Support message received. Thank you!");
    } catch (err) {
      state.errorMsg = err.message;
    }
    render();
  } else if (act === "confirm-delete-acct") {
    try {
      await deleteAccountRemote();
      await signOutUser();
      await clearAllOfflineData();
      state.user = null;
      state.library = [];
      state.sheet = null;
      state.okMsg = t("تم حذف حسابك وجميع بياناتك نهائياً.", "Your account and all personal data have been permanently deleted.");
    } catch (err) {
      state.errorMsg = err.message;
      state.sheet = null;
    }
    render();
  }
});

async function bootstrap() {
  loadDraft();
  state.lang = (await prefGet("hg_lang", "ar")) === "en" ? "en" : "ar";
  state.welcomeDismissed = (await prefGet("hg_welcome_done", "0")) === "1";
  state.aiConsented = (await prefGet("hg_ai_consent", "0")) === "1";
  state.reminderEnabled = (await prefGet("hg_reminder", "0")) === "1";
  render();

  await initNativeShell({
    onBack: () => {
      if (state.sheet) { state.sheet = null; render(); return true; }
      if (state.activeReport) { state.activeReport = null; render(); return true; }
      if (state.tab === "match" && state.matchStep === 2) { state.matchStep = 1; render(); return true; }
      if (state.tab !== "analyze") { state.tab = "analyze"; render(); return true; }
      return false;
    },
    onDeepLink: async (url) => {
      try {
        const handled = await handleOAuthDeepLink(url);
        if (handled) {
          state.okMsg = t("تم تسجيل الدخول بنجاح!", "Signed in successfully!");
          await syncUserAndLibrary();
        }
      } catch (err) {
        state.errorMsg = err.message;
        render();
      }
    }
  });

  await ensureAuthClient();
  await syncUserAndLibrary();
}

bootstrap();
