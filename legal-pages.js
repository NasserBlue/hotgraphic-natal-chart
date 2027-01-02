/**
 * HotGraphic Asset #1 (Zodiac) — Public Bilingual Legal & Store-Compliance Pages
 * Serves /privacy, /terms, and /delete-account (accessible without login for Google Play & Apple App Review).
 * Strictly monochrome inline SVG icons (zero emojis), locked HotGraphic palette (#F26F24, #393747, #FFFFFF).
 */

function renderShell({ titleAr, titleEn, lang = "ar", bodyAr, bodyEn }) {
  const isEn = lang === "en";
  const dir = isEn ? "ltr" : "rtl";
  const title = isEn ? titleEn : titleAr;
  const toggleHref = isEn ? "?lang=ar" : "?lang=en";
  const toggleLabel = isEn ? "العربية" : "English";

  return `<!DOCTYPE html>
<html lang="${isEn ? "en" : "ar"}" dir="${dir}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title} — HotGraphic Zodiac</title>
  <link rel="icon" href="/favicon.ico" />
  <style>
    @font-face { font-family: "Janna LT"; src: url("/fonts/Janna-LT-Regular.ttf") format("truetype"); font-weight: 400 600; font-display: swap; }
    @font-face { font-family: "Janna LT"; src: url("/fonts/Janna-LT-Bold.ttf") format("truetype"); font-weight: 700 800; font-display: swap; }
    @font-face { font-family: "Basic Sans"; src: url("/fonts/Basic-Sans-Regular.ttf") format("truetype"); font-weight: 400 600; font-display: swap; }
    @font-face { font-family: "Basic Sans Heavy"; src: url("/fonts/Basic-Sans-Heavy.ttf") format("truetype"); font-weight: 700 900; font-display: swap; }
    :root { --orange: #F26F24; --charcoal: #393747; --border: #D1D1D1; --muted: #5B586B; --bg: #F7F7FA; }
    * { box-sizing: border-box; }
    body { margin: 0; background: var(--bg); color: var(--charcoal); font-family: ${isEn ? '"Basic Sans", system-ui, sans-serif' : '"Janna LT", Tahoma, sans-serif'}; line-height: 1.75; }
    .wrap { max-width: 820px; margin: 0 auto; padding: 24px 18px 60px; }
    .topbar {
      background: linear-gradient(135deg, #393747, #2D2B38); color: #FFFFFF; border-radius: 16px;
      padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; gap: 12px; flex-wrap: wrap;
    }
    .brand { display: inline-flex; align-items: center; gap: 10px; color: #FFFFFF; text-decoration: none; font-weight: 800; }
    .nav { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    .btn {
      display: inline-flex; align-items: center; gap: 6px; padding: 7px 13px; border-radius: 9px;
      text-decoration: none; font-weight: 700; font-size: 0.84rem; border: 1px solid rgba(255,255,255,0.28);
      color: #FFFFFF; background: rgba(255,255,255,0.12);
    }
    .btn:hover { background: rgba(255,255,255,0.22); }
    .card {
      margin-top: 18px; background: #FFFFFF; border: 1px solid var(--border); border-top: 4px solid var(--orange);
      border-radius: 16px; padding: 26px 24px; box-shadow: 0 10px 28px -18px rgba(57,55,71,0.18);
    }
    h1 { margin: 0 0 8px; font-size: 1.55rem; color: var(--charcoal); font-family: ${isEn ? '"Basic Sans Heavy", sans-serif' : '"Janna LT", sans-serif'}; }
    h2 { margin: 22px 0 8px; font-size: 1.08rem; color: var(--charcoal); border-bottom: 1px solid #ECECF2; padding-bottom: 6px; }
    p, li { color: #393747; font-size: 0.95rem; }
    ul { padding-inline-start: 20px; }
    .meta { font-size: 0.82rem; color: var(--muted); margin-bottom: 18px; }
    .callout { background: #FAFAFC; border: 1px solid var(--border); border-inline-start: 4px solid var(--charcoal); border-radius: 10px; padding: 14px 16px; margin: 14px 0; }
    .cta { display: inline-flex; align-items: center; gap: 8px; background: var(--orange); color: #FFFFFF; padding: 10px 18px; border-radius: 10px; text-decoration: none; font-weight: 700; margin-top: 8px; }
    footer { text-align: center; margin-top: 26px; font-size: 0.84rem; color: var(--muted); }
    footer a { color: var(--charcoal); font-weight: 700; text-decoration: none; margin: 0 8px; }
  </style>
</head>
<body>
  <div class="wrap">
    <header class="topbar">
      <a class="brand" href="/">
        <svg width="26" height="26" viewBox="0 0 42 42" fill="none" aria-hidden="true">
          <circle cx="21" cy="21" r="19" fill="#FFFFFF"/>
          <path d="M21 8 L22.8 19.2 L34 21 L22.8 22.8 L21 34 L19.2 22.8 L8 21 L19.2 19.2 Z" fill="#F26F24"/>
          <circle cx="21" cy="21" r="2.6" fill="#393747"/>
        </svg>
        <span>HotGraphic Zodiac</span>
      </a>
      <div class="nav">
        <a class="btn" href="${toggleHref}">${toggleLabel}</a>
        <a class="btn" href="/">${isEn ? "Open App" : "العودة للتطبيق"}</a>
      </div>
    </header>
    <main class="card">
      <h1>${title}</h1>
      <div class="meta">${isEn ? "Effective Date: January 2027 · HotGraphic Studio (Saudi Arabia)" : "تاريخ السريان: يناير 2027 · ستوديو HotGraphic (المملكة العربية السعودية)"}</div>
      ${isEn ? bodyEn : bodyAr}
    </main>
    <footer>
      <a href="/privacy?lang=${isEn ? "en" : "ar"}">${isEn ? "Privacy Policy" : "سياسة الخصوصية"}</a>
      <a href="/terms?lang=${isEn ? "en" : "ar"}">${isEn ? "Terms of Service" : "شروط الاستخدام"}</a>
      <a href="/delete-account?lang=${isEn ? "en" : "ar"}">${isEn ? "Delete Account" : "حذف الحساب"}</a>
      <a href="/start">${isEn ? "Overview" : "نظرة عامة"}</a>
    </footer>
  </div>
</body>
</html>`;
}

export function renderPrivacyPage(lang = "ar") {
  return renderShell({
    lang,
    titleAr: "سياسة الخصوصية",
    titleEn: "Privacy Policy",
    bodyAr: `
      <p>نحترم خصوصيتك في <strong>HotGraphic Zodiac</strong> (الويب وتطبيقات Android و iOS). توضح هذه السياسة البيانات التي نجمعها، كيف نستخدمها، وكيف يمكنك حذف حسابك وبياناتك بالكامل في أي وقت.</p>
      <h2>1. البيانات التي نجمعها</h2>
      <ul>
        <li><strong>بيانات الحساب:</strong> عنوان بريدك الإلكتروني ومعرّف المصادقة عند تسجيل الدخول عبر Google أو Apple أو البريد الإلكتروني (عبر Supabase Auth).</li>
        <li><strong>بيانات التحليل التي تُدخلها:</strong> الاسم، الجنس، تاريخ الميلاد الميلادي، وأقرب مدينة لحساب المواقع الفلكية وتوليد تقارير الشخصية أو التوافق.</li>
        <li><strong>التقارير المحفوظة والمحادثات:</strong> تقاريرك التي تختار حفظها في مكتبتك، وملاحظات الدعم أو التقييمات التي ترسلها طوعاً.</li>
        <li><strong>سجلات التشغيل الأساسية:</strong> بيانات تقنية غير شخصية لمراقبة الاستقرار والأداء (بدون بيع للبيانات وبدون شبكات إعلانات).</li>
      </ul>
      <h2>2. استخدام الذكاء الاصطناعي والجهات الخارجية</h2>
      <p>لصياغة النصوص المخصصة والإجابة عن أسئلتك داخل المستشار الذكي، نرسل البيانات التي تُدخلها (الاسم، المواقع الفلكية المحسوبة، ونص سؤالك) عبر اتصال مشفّر HTTPS إلى مزوّدي نماذج الذكاء الاصطناعي المعتمدين لدينا (مثل Google Gemini أو OpenRouter/Groq عند التبديل الاحتياطي). لا نبيع بياناتك لأي طرف ثالث ولا نستخدمها في الإعلانات المستهدفة.</p>
      <h2>3. تخزين البيانات وأمانها</h2>
      <p>تُحفظ الحسابات والتقارير السحابية على خوادم <strong>Supabase</strong> المحمية بسياسات أمان مستوى الصف (RLS) وتشفير النقل HTTPS. في تطبيق الجوال، قد تُحفظ نسخة محلية من تقاريرك على جهازك لتتمكن من قراءتها بدون إنترنت، وتُمسح فوراً عند تسجيل الخروج أو حذف الحساب.</p>
      <h2>4. حقوقك وحذف الحساب نهائياً</h2>
      <p>يمكنك حذف أي تقرير فردي فوراً من قسم <strong>تقاريري</strong>، كما يمكنك حذف حسابك وجميع بياناتك نهائياً من داخل التطبيق عبر <strong>حسابي ← حذف الحساب نهائياً</strong> أو عبر صفحة <a href="/delete-account?lang=ar">طلب حذف الحساب</a>.</p>
      <h2>5. التواصل</h2>
      <p>لأي استفسار حول الخصوصية تواصل معنا عبر البريد: <a href="mailto:HotGraphic.KSA@gmail.com">HotGraphic.KSA@gmail.com</a>.</p>`,
    bodyEn: `
      <p>At <strong>HotGraphic Zodiac</strong> (web, Android, and iOS apps), your privacy comes first. This policy explains what data we collect, how it is processed, and how you can permanently delete your account at any time.</p>
      <h2>1. Data We Collect</h2>
      <ul>
        <li><strong>Account Identity:</strong> Your email address and authentication identifier when signing in with Google, Apple, or email (managed via Supabase Auth).</li>
        <li><strong>Profile Inputs:</strong> Name, gender, Gregorian birth date, and nearest city entered to calculate planetary positions and generate character or compatibility reports.</li>
        <li><strong>Saved Library & Messages:</strong> Reports saved to your library, advisor questions you submit, and any voluntary reviews or support messages.</li>
        <li><strong>Basic Diagnostics:</strong> Non-advertising operational telemetry used strictly to monitor uptime and fix errors. We never sell your personal data or run third-party ad trackers.</li>
      </ul>
      <h2>2. AI Processing & Third-Party Services</h2>
      <p>To craft personalized reports and answer advisor questions, your submitted inputs (name, computed astronomical placements, and prompt text) are sent over encrypted HTTPS to our AI model providers (such as Google Gemini or OpenRouter/Groq failover). We do not sell user data to third parties.</p>
      <h2>3. Storage & Security</h2>
      <p>Cloud accounts and saved reports are stored in <strong>Supabase</strong> protected by Row-Level Security (RLS) and HTTPS encryption in transit. On mobile, previously viewed reports may be cached locally on your device for offline reading and are wiped immediately when you sign out or delete your account.</p>
      <h2>4. Your Rights & Permanent Account Deletion</h2>
      <p>You may delete individual saved reports anytime in your <strong>Library</strong>, or permanently delete your entire account and associated personal data inside the app via <strong>Account → Delete Account</strong>, or via our public <a href="/delete-account?lang=en">Account Deletion page</a>.</p>
      <h2>5. Contact Us</h2>
      <p>Questions about privacy? Email us at <a href="mailto:HotGraphic.KSA@gmail.com">HotGraphic.KSA@gmail.com</a>.</p>`
  });
}

export function renderTermsPage(lang = "ar") {
  return renderShell({
    lang,
    titleAr: "شروط الاستخدام",
    titleEn: "Terms of Service",
    bodyAr: `
      <div class="callout"><strong>تنويه مهم:</strong> تقارير HotGraphic Zodiac والتحليلات الفلكية وردود المستشار الذكي مُصممة لأغراض <strong>التأمل الذاتي، الوعي الشخصي، والترفيه الثقافي فقط</strong>، ولا تُعد بأي حال استشارة طبية أو نفسية أو قانونية أو مالية.</div>
      <h2>1. قبول الشروط</h2>
      <p>باستخدامك موقع أو تطبيق HotGraphic Zodiac فإنك توافق على هذه الشروط وعلى <a href="/privacy?lang=ar">سياسة الخصوصية</a>.</p>
      <h2>2. الرصيد والتقارير الرقمية</h2>
      <ul>
        <li>تُستخدم النقاط الشاملة (Universal Points) لاستخراج تقارير الشخصية الفردية أو أدلة التوافق، ولا تنتهي صلاحيتها.</li>
        <li>لا يُخصم أي رصيد عند حدوث خطأ تقني في الخادم أو فشل توليد التقرير.</li>
        <li>تخضع عمليات الشراء داخل تطبيقات Google Play أو Apple App Store لشروط الفوترة والاسترداد الخاصة بكل متجر.</li>
      </ul>
      <h2>3. الاستخدام المسؤول</h2>
      <p>يُمنع إساءة استخدام المستشار الذكي أو محاولة استخراج المحتوى بشكل آلي غير مصرّح به (تتوفر واجهات رسمية لوكلاء الذكاء الاصطناعي عبر <code>/mcp</code> على الويب).</p>
      <h2>4. الدعم والتواصل</h2>
      <p>للمساعدة أو الملاحظات: <a href="mailto:HotGraphic.KSA@gmail.com">HotGraphic.KSA@gmail.com</a>.</p>`,
    bodyEn: `
      <div class="callout"><strong>Important Disclaimer:</strong> HotGraphic Zodiac reports, natal chart profiles, compatibility guides, and AI advisor answers are provided strictly for <strong>self-reflection, personal insight, and cultural entertainment</strong>. They are not medical, psychological, legal, or financial advice.</div>
      <h2>1. Acceptance of Terms</h2>
      <p>By using the HotGraphic Zodiac website or mobile application, you agree to these Terms and our <a href="/privacy?lang=en">Privacy Policy</a>.</p>
      <h2>2. Credits & Digital Reports</h2>
      <ul>
        <li>Universal Points unlock single character profiles or two-person compatibility reports and do not expire.</li>
        <li>Credits are never deducted if an AI or server generation fails.</li>
        <li>Purchases completed via Google Play or Apple App Store are billed and governed by the respective store's billing and refund policies.</li>
      </ul>
      <h2>3. Acceptable Use</h2>
      <p>Do not abuse the AI advisor or scrape endpoints without authorization (official AI-agent access is documented via <code>/mcp</code> on web).</p>
      <h2>4. Support & Contact</h2>
      <p>Need help? Contact us at <a href="mailto:HotGraphic.KSA@gmail.com">HotGraphic.KSA@gmail.com</a>.</p>`
  });
}

export function renderDeleteAccountPage(lang = "ar") {
  return renderShell({
    lang,
    titleAr: "حذف الحساب والبيانات",
    titleEn: "Account & Data Deletion",
    bodyAr: `
      <p>يمكنك حذف حسابك وجميع بياناتك الشخصية في <strong>HotGraphic Zodiac</strong> بشكل فوري ودائم بطريقتين:</p>
      <h2>الطريقة 1: الحذف الفوري من داخل التطبيق (موصى به)</h2>
      <ul>
        <li>افتح تطبيق <strong>HotGraphic Zodiac</strong> وسجّل الدخول بحسابك.</li>
        <li>انتقل إلى تبويب <strong>حسابي (Account)</strong> في أسفل الشاشة.</li>
        <li>اضغط على <strong>حذف الحساب نهائياً</strong> وأكّد الطلب — يتم المسح فوراً خلال ثوانٍ.</li>
      </ul>
      <h2>الطريقة 2: طلب الحذف عبر البريد الإلكتروني (إذا حذفت التطبيق)</h2>
      <p>أرسل رسالة من نفس البريد الإلكتروني المسجّل في حسابك إلى <a href="mailto:HotGraphic.KSA@gmail.com?subject=Delete%20HotGraphic%20Zodiac%20Account">HotGraphic.KSA@gmail.com</a> بعنوان <strong>Delete HotGraphic Zodiac Account</strong>، وسنؤكد إتمام الحذف الكامل خلال 48 ساعة كحد أقصى.</p>
      <h2>ما الذي يتم حذفه نهائياً؟</h2>
      <ul>
        <li>حساب المصادقة وبريدك الإلكتروني (Supabase Auth).</li>
        <li>جميع التقارير المحفوظة (الشخصية والتوافق) ورصيد النقاط.</li>
        <li>تذاكر الدعم المرتبطة بحسابك والبيانات المخزّنة محلياً على الجهاز.</li>
        <li>تُزال هويتك وبريدك بالكامل من سجلات الاستخدام والطلبات المالية (مع الإبقاء على الأرقام المحاسبية المجهولة فقط عند الحاجة النظامية).</li>
      </ul>
      <a class="cta" href="mailto:HotGraphic.KSA@gmail.com?subject=Delete%20HotGraphic%20Zodiac%20Account">طلب حذف الحساب بالبريد</a>`,
    bodyEn: `
      <p>You can permanently delete your <strong>HotGraphic Zodiac</strong> account and personal data immediately in two ways:</p>
      <h2>Option 1: Instant In-App Deletion (Recommended)</h2>
      <ul>
        <li>Open the <strong>HotGraphic Zodiac</strong> app and sign in to your account.</li>
        <li>Tap the <strong>Account</strong> tab in the bottom bar.</li>
        <li>Tap <strong>Delete Account Permanently</strong> and confirm — deletion completes immediately.</li>
      </ul>
      <h2>Option 2: Email Request (If You Already Uninstalled the App)</h2>
      <p>Email <a href="mailto:HotGraphic.KSA@gmail.com?subject=Delete%20HotGraphic%20Zodiac%20Account">HotGraphic.KSA@gmail.com</a> from your registered email address with the subject <strong>Delete HotGraphic Zodiac Account</strong>. We will complete and confirm permanent deletion within 48 hours.</p>
      <h2>What Data Is Permanently Deleted?</h2>
      <ul>
        <li>Your authentication identity and email address (Supabase Auth).</li>
        <li>All saved single and compatibility reports plus your credit balance record.</li>
        <li>Support messages linked to your account and any offline cached reports on your device.</li>
        <li>Your email and user ID are stripped/anonymized from operational logs and financial ledger rows (retaining only non-personal aggregate transaction figures where legally required).</li>
      </ul>
      <a class="cta" href="mailto:HotGraphic.KSA@gmail.com?subject=Delete%20HotGraphic%20Zodiac%20Account">Request Deletion via Email</a>`
  });
}
