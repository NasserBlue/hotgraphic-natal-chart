/**
 * HotGraphic Zodiac — Bilingual (AR/EN) MCP & AI-Agent Connection Notice + Interactive Modal
 * Calm, non-intrusive developer/AI-builder guide for Antigravity, Gemini, Claude, ChatGPT & Cursor.
 * Zero emojis, zero orange-on-charcoal, live RTL/LTR sync.
 */
(function () {
  if (window.__hgMcpWidgetLoaded) return;
  window.__hgMcpWidgetLoaded = true;

  const ORIGIN = window.location.origin.startsWith("http") ? window.location.origin : "https://chart.hotgraphicksa.com";
  const PROD_ORIGIN = "https://chart.hotgraphicksa.com";
  const MCP_URL = PROD_ORIGIN + "/mcp";
  const OPENAPI_URL = PROD_ORIGIN + "/openapi.json";
  const LLMS_URL = PROD_ORIGIN + "/llms.txt";
  const SKILL_CMD = "npx skills add NasserBlue/hotgraphic-agent-skills";
  const SKILLS_REPO = "https://github.com/NasserBlue/hotgraphic-agent-skills";
  const MCP_JSON = JSON.stringify({
    mcpServers: {
      "hotgraphic-zodiac": {
        url: MCP_URL,
        transport: "http"
      }
    }
  }, null, 2);

  const TOOLS = [
    { name: "ephemeris_calc", price: "$0.05", ar: "حساب 10 كواكب وعجلة SVG فورية بدون ذكاء اصطناعي", en: "10-planet astronomical ephemeris + SVG wheel (<70ms)" },
    { name: "synastry_math", price: "$0.05", ar: "حساب التوافق الفلكي والزوايا والعناصر لشخصين", en: "Two-person synastry aspects & element compatibility" },
    { name: "natal_chart_profile", price: "$0.50", ar: "التحليل الشخصي الكامل + الخريطة الفلكية + نقاط القوة", en: "Full executive character profile & natal chart guide" },
    { name: "compatibility_report", price: "$0.50", ar: "تقرير التوافق الشامل بين شخصين + فرص التكامل", en: "Full two-person relationship & team compatibility report" }
  ];

  const SVG_NODE = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><path d="M10 6.5h4M6.5 10v4M17.5 10v4M10 17.5h4"/></svg>';
  const SVG_COPY = '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>';
  const SVG_X = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>';

  let activeTab = "ide";

  function isArabic() {
    const langSel = document.getElementById("language");
    if (langSel && (langSel.value === "ar" || langSel.value === "en")) return langSel.value === "ar";
    const d = (document.documentElement.dir || "").toLowerCase();
    const l = (document.documentElement.lang || "").toLowerCase();
    if (d === "ltr" || l.startsWith("en")) return false;
    return true;
  }

  function injectStyles() {
    if (document.getElementById("hg-mcp-css")) return;
    const s = document.createElement("style");
    s.id = "hg-mcp-css";
    s.textContent = `
      .hg-mcp-strip {
        width: min(1080px, calc(100% - 32px)); margin: 28px auto 18px; padding: 16px 20px;
        background: #FFFFFF; color: #393747; border: 1px solid #D1D1D1;
        border-inline-start: 4px solid #F26F24; border-radius: 14px;
        display: flex; justify-content: space-between; align-items: center; gap: 16px; flex-wrap: wrap;
        box-shadow: 0 8px 24px -16px rgba(57,55,71,0.16);
      }
      .hg-mcp-strip-left { display: flex; align-items: flex-start; gap: 12px; flex: 1; min-width: 240px; }
      .hg-mcp-ic-box {
        width: 36px; height: 36px; border-radius: 10px; background: #F4F4F7; color: #393747;
        border: 1px solid #E2E2E8; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0;
      }
      .hg-mcp-strip-title { font-weight: 800; font-size: 0.96rem; color: #393747; margin: 0 0 3px; }
      .hg-mcp-strip-sub { font-size: 0.84rem; color: #5B586B; margin: 0; line-height: 1.55; }
      .hg-mcp-strip-actions { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .hg-mcp-btn-primary {
        background: #F26F24; color: #FFFFFF; border: none; border-radius: 10px; padding: 9px 16px;
        font: inherit; font-size: 0.85rem; font-weight: 700; cursor: pointer;
        display: inline-flex; align-items: center; gap: 7px; transition: filter 140ms ease;
      }
      .hg-mcp-btn-primary:hover { filter: brightness(0.93); }
      .hg-mcp-btn-quiet {
        background: #FFFFFF; color: #393747; border: 1px solid #D1D1D1; border-radius: 10px; padding: 8px 13px;
        font: inherit; font-size: 0.82rem; font-weight: 700; cursor: pointer; text-decoration: none;
        display: inline-flex; align-items: center; gap: 6px;
      }
      .hg-mcp-btn-quiet:hover { border-color: #393747; }
      #hg-mcp-header-pill {
        background: rgba(255,255,255,0.12) !important; color: #FFFFFF !important; border: 1px solid rgba(255,255,255,0.28) !important;
        border-radius: 9px !important; padding: 6px 12px !important; min-height: 34px !important; font: inherit; font-size: 0.8rem !important; font-weight: 700 !important;
        cursor: pointer; display: inline-flex !important; align-items: center !important; gap: 6px !important; transition: background 140ms ease;
      }
      #hg-mcp-header-pill:hover { background: rgba(255,255,255,0.22) !important; }
      .hg-mcp-backdrop {
        position: fixed; inset: 0; background: rgba(34, 32, 44, 0.62); z-index: 9999;
        display: none; align-items: center; justify-content: center; padding: 16px;
      }
      .hg-mcp-backdrop.open { display: flex; }
      .hg-mcp-dialog {
        width: min(720px, 100%); max-height: 90vh; background: #FFFFFF; color: #393747;
        border-radius: 16px; overflow: hidden; display: flex; flex-direction: column;
        box-shadow: 0 24px 60px rgba(0,0,0,0.32); border: 1px solid #D1D1D1;
      }
      .hg-mcp-head {
        background: #393747; color: #FFFFFF; padding: 16px 20px;
        display: flex; justify-content: space-between; align-items: center; gap: 12px;
      }
      #hg-mcp-modal .hg-mcp-head h3 { margin: 0 !important; color: #FFFFFF !important; background: transparent !important; font-size: 1.04rem; display: inline-flex; align-items: center; gap: 9px; }
      #hg-mcp-modal .hg-mcp-close {
        background: rgba(255,255,255,0.16) !important; color: #FFFFFF !important; border: 1px solid rgba(255,255,255,0.34) !important;
        width: 36px !important; height: 36px !important; min-width: 36px !important; min-height: 36px !important;
        padding: 0 !important; margin: 0 !important; border-radius: 9px !important; cursor: pointer !important;
        display: inline-flex !important; align-items: center !important; justify-content: center !important; flex-shrink: 0 !important;
      }
      #hg-mcp-modal .hg-mcp-close:hover { background: rgba(255,255,255,0.28) !important; }
      #hg-mcp-modal .hg-mcp-close svg { width: 17px !important; height: 17px !important; stroke: #FFFFFF !important; flex-shrink: 0 !important; }
      #hg-mcp-modal .hg-mcp-body { padding: 18px 20px; overflow-y: auto; flex: 1; background: #FFFFFF !important; color: #393747 !important; }
      #hg-mcp-modal .hg-mcp-tabs { display: flex; gap: 6px; flex-wrap: wrap; margin-bottom: 14px; }
      #hg-mcp-modal .hg-mcp-tab {
        padding: 7px 14px !important; min-height: 34px !important; border-radius: 999px !important;
        border: 1px solid #D1D1D1 !important; background: #F5F5F8 !important; color: #393747 !important;
        font: inherit; font-size: 0.82rem !important; font-weight: 700 !important; cursor: pointer;
      }
      #hg-mcp-modal .hg-mcp-tab.active { background: #393747 !important; color: #FFFFFF !important; border-color: #393747 !important; }
      #hg-mcp-modal .hg-mcp-code-wrap {
        position: relative; background: #F4F5F8 !important; border: 1px solid #CFD3DC !important; border-radius: 10px !important;
        padding: 12px 14px !important; margin: 8px 0 12px !important; direction: ltr !important; text-align: left !important;
      }
      #hg-mcp-modal .hg-mcp-code-wrap pre {
        margin: 0 !important; padding: 2px 114px 2px 0 !important; background: transparent !important;
        color: #1F1D2B !important; border: none !important; box-shadow: none !important; border-radius: 0 !important;
        font-family: ui-monospace, Consolas, monospace !important; font-size: 0.82rem !important; line-height: 1.5 !important;
        white-space: pre-wrap !important; word-break: break-all !important; overflow-x: auto !important;
      }
      #hg-mcp-modal .hg-mcp-copy-btn {
        position: absolute !important; top: 8px !important; right: 8px !important;
        background: #FFFFFF !important; color: #2D2B38 !important; border: 1px solid #C6C9D4 !important;
        border-radius: 7px !important; padding: 5px 10px !important; min-height: 28px !important; white-space: nowrap !important;
        font-size: 0.75rem !important; font-weight: 700 !important; line-height: 1.2 !important;
        cursor: pointer !important; display: inline-flex !important; align-items: center !important; gap: 5px !important;
      }
      #hg-mcp-modal .hg-mcp-copy-btn:hover { border-color: #393747 !important; background: #F8F8FA !important; }
      #hg-mcp-modal .hg-mcp-note {
        background: #FAFAFC !important; color: #393747 !important; border: 1px solid #E2E2E8 !important;
        border-inline-start: 3.5px solid #393747 !important; border-radius: 10px !important;
        padding: 11px 14px !important; font-size: 0.83rem; line-height: 1.6; margin: 12px 0;
      }
      #hg-mcp-modal code { background: #EFEFF4 !important; color: #2D2B38 !important; padding: 1px 5px !important; border-radius: 5px !important; font-family: ui-monospace, Consolas, monospace !important; }
      #hg-mcp-modal .hg-mcp-btn-primary, #hg-mcp-notice .hg-mcp-btn-primary {
        background: #F26F24 !important; color: #FFFFFF !important; border: none !important;
        min-height: 38px !important; padding: 9px 16px !important; border-radius: 10px !important;
      }
      .hg-mcp-tools { display: grid; grid-template-columns: repeat(auto-fit, minmax(230px, 1fr)); gap: 8px; margin-top: 10px; }
      .hg-mcp-tool {
        background: #FFFFFF; border: 1px solid #E4E4EA; border-radius: 10px; padding: 9px 11px; font-size: 0.8rem;
      }
      .hg-mcp-tool-top { display: flex; justify-content: space-between; align-items: center; gap: 6px; margin-bottom: 3px; direction: ltr; }
      .hg-mcp-price { background: #FFF2EA; color: #A84009; border: 1px solid #FBD3BA; border-radius: 999px; padding: 1px 7px; font-size: 0.72rem; font-weight: 800; }
      @media print { #hg-mcp-notice, #hg-mcp-modal, #hg-mcp-header-pill { display: none !important; } }
      .hg-mcp-foot {
        padding: 12px 20px; border-top: 1px solid #E4E4EA; background: #FAFAFC;
        display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; font-size: 0.8rem;
      }
    `;
    document.head.appendChild(s);
  }

  function copyText(txt, btn, ar) {
    navigator.clipboard?.writeText(txt).catch(() => {});
    const orig = btn.innerHTML;
    btn.textContent = ar ? "تم النسخ" : "Copied";
    setTimeout(() => { btn.innerHTML = orig; }, 1400);
  }

  function renderModalContent() {
    const backdrop = document.getElementById("hg-mcp-modal");
    if (!backdrop) return;
    const ar = isArabic();
    const dlg = backdrop.querySelector(".hg-mcp-dialog");
    dlg.dir = ar ? "rtl" : "ltr";

    const title = ar ? "ربط HotGraphic Zodiac بوكلاء الذكاء الاصطناعي (MCP)" : "Connect HotGraphic Zodiac to AI Agents (MCP)";
    const tabs = [
      { id: "ide", label: ar ? "Antigravity / Claude / Cursor" : "Antigravity / Claude / Cursor" },
      { id: "skill", label: ar ? "تثبيت Skill بسطر واحد" : "1-Line Open Skill" },
      { id: "web", label: ar ? "ChatGPT / Gemini / OpenAPI" : "ChatGPT / Gemini / OpenAPI" }
    ];

    let tabBody = "";
    if (activeTab === "ide") {
      tabBody = `
        <p style="margin:0 0 8px;font-size:0.86rem;">
          ${ar
            ? "أضف الخادم عن بُعد في إعدادات MCP داخل <strong>Antigravity</strong> أو <strong>Claude Desktop</strong> أو <strong>Cursor</strong>:"
            : "Add our remote MCP server in <strong>Antigravity</strong>, <strong>Claude Desktop</strong>, or <strong>Cursor</strong> MCP settings:"}
        </p>
        <div class="hg-mcp-code-wrap">
          <button type="button" class="hg-mcp-copy-btn" data-copy-val="mcp-url">${SVG_COPY}<span>${ar ? "نسخ الرابط" : "Copy URL"}</span></button>
          <pre>${MCP_URL}</pre>
        </div>
        <div style="font-size:0.8rem;font-weight:700;color:#5B586B;">${ar ? "ملف إعداد JSON جاهز للنسخ:" : "Ready mcpServers JSON config:"}</div>
        <div class="hg-mcp-code-wrap">
          <button type="button" class="hg-mcp-copy-btn" data-copy-val="mcp-json">${SVG_COPY}<span>${ar ? "نسخ JSON" : "Copy JSON"}</span></button>
          <pre>${MCP_JSON}</pre>
        </div>`;
    } else if (activeTab === "skill") {
      tabBody = `
        <p style="margin:0 0 8px;font-size:0.86rem;">
          ${ar
            ? "ثبّت حزمة المهارات المفتوحة مجاناً في <strong>Antigravity</strong> أو <strong>Claude Code</strong> أو <strong>Gemini CLI</strong> أو <strong>Codex</strong> ليتعرّف وكيلك تلقائياً على أدوات Zodiac و DISC:"
            : "Install our free Open Agent Skills pack in <strong>Antigravity</strong>, <strong>Claude Code</strong>, <strong>Gemini CLI</strong>, or <strong>Codex</strong> so your agent discovers Zodiac &amp; DISC automatically:"}
        </p>
        <div class="hg-mcp-code-wrap">
          <button type="button" class="hg-mcp-copy-btn" data-copy-val="skill-cmd">${SVG_COPY}<span>${ar ? "نسخ الأمر" : "Copy Cmd"}</span></button>
          <pre>${SKILL_CMD}</pre>
        </div>`;
    } else {
      tabBody = `
        <p style="margin:0 0 8px;font-size:0.86rem;">
          ${ar
            ? "للربط مع <strong>ChatGPT</strong> (Actions / Connectors) أو <strong>Gemini</strong> أو أي وكيل مخصص عبر HTTPS:"
            : "Connect inside <strong>ChatGPT</strong> (Actions / MCP Connectors), <strong>Gemini</strong>, or any custom AI agent via HTTPS:"}
        </p>
        <div style="font-size:0.78rem;font-weight:700;color:#5B586B;">${ar ? "نقطة الربط عن بُعد MCP (JSON-RPC 2.0)" : "Remote MCP Endpoint (JSON-RPC 2.0)"}</div>
        <div class="hg-mcp-code-wrap">
          <button type="button" class="hg-mcp-copy-btn" data-copy-val="mcp-url">${SVG_COPY}<span>${ar ? "نسخ" : "Copy"}</span></button>
          <pre>${MCP_URL}</pre>
        </div>
        <div style="font-size:0.78rem;font-weight:700;color:#5B586B;">${ar ? "مخطط OpenAPI 3.1 (لـ ChatGPT Actions و Gemini)" : "OpenAPI 3.1 Schema (ChatGPT Actions / Gemini)"}</div>
        <div class="hg-mcp-code-wrap">
          <button type="button" class="hg-mcp-copy-btn" data-copy-val="openapi-url">${SVG_COPY}<span>${ar ? "نسخ" : "Copy"}</span></button>
          <pre>${OPENAPI_URL}</pre>
        </div>
        <div style="font-size:0.78rem;font-weight:700;color:#5B586B;">${ar ? "دليل الاستكشاف للوكلاء (llms.txt)" : "AI Discovery Guide (llms.txt)"}</div>
        <div class="hg-mcp-code-wrap">
          <button type="button" class="hg-mcp-copy-btn" data-copy-val="llms-url">${SVG_COPY}<span>${ar ? "نسخ" : "Copy"}</span></button>
          <pre>${LLMS_URL}</pre>
        </div>`;
    }

    dlg.innerHTML = `
      <div class="hg-mcp-head">
        <h3>${SVG_NODE}<span>${title}</span></h3>
        <button type="button" class="hg-mcp-close" id="hg-mcp-close-btn" aria-label="${ar ? "إغلاق" : "Close"}">${SVG_X}</button>
      </div>
      <div class="hg-mcp-body">
        <div class="hg-mcp-tabs" role="tablist">
          ${tabs.map((t) => `<button type="button" class="hg-mcp-tab ${activeTab === t.id ? "active" : ""}" data-mcp-tab="${t.id}">${t.label}</button>`).join("")}
        </div>
        ${tabBody}
        <div class="hg-mcp-note">
          <strong>${ar ? "هل أحتاج مفتاح API أو اشتراك شهري؟" : "Do I need an API key or monthly subscription?"}</strong><br/>
          ${ar
            ? "لا! الاستكشاف عبر <code>/mcp</code> و <code>/openapi.json</code> مجاني تماماً وبدون مفاتيح. عند استدعاء أداة مدفوعة، يتم التسديد تلقائياً لكل طلب عبر بروتوكول <strong>Dual-Chain x402 (Base &amp; Solana USDC)</strong> بدءاً من <strong>$0.05</strong> فقط."
            : "No! Discovery via <code>/mcp</code> and <code>/openapi.json</code> is 100% free with zero API keys. Paid tool calls settle automatically per request via <strong>Dual-Chain x402 (Base &amp; Solana USDC)</strong> starting at just <strong>$0.05</strong>."}
        </div>
        <div style="font-weight:800;font-size:0.86rem;margin-top:8px;">${ar ? "الأدوات المتاحة عبر MCP:" : "Available MCP Tools:"}</div>
        <div class="hg-mcp-tools">
          ${TOOLS.map((t) => `
            <div class="hg-mcp-tool">
              <div class="hg-mcp-tool-top"><code style="font-weight:700;">${t.name}</code><span class="hg-mcp-price">${t.price}</span></div>
              <div style="color:#5B586B;line-height:1.45;">${ar ? t.ar : t.en}</div>
            </div>`).join("")}
        </div>
      </div>
      <div class="hg-mcp-foot">
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <a class="hg-mcp-btn-quiet" href="${ORIGIN}/mcp" target="_blank" rel="noopener">${ar ? "فحص /mcp مباشرة" : "Inspect Live /mcp"}</a>
          <a class="hg-mcp-btn-quiet" href="${SKILLS_REPO}" target="_blank" rel="noopener">${ar ? "مستودع Open Skills" : "Open Skills GitHub"}</a>
        </div>
        <button type="button" class="hg-mcp-btn-primary" id="hg-mcp-done-btn">${ar ? "حسناً" : "Done"}</button>
      </div>`;

    dlg.querySelector("#hg-mcp-close-btn")?.addEventListener("click", closeModal);
    dlg.querySelector("#hg-mcp-done-btn")?.addEventListener("click", closeModal);
    dlg.querySelectorAll("[data-mcp-tab]").forEach((b) => {
      b.addEventListener("click", () => {
        activeTab = b.dataset.mcpTab;
        renderModalContent();
      });
    });
    const map = { "mcp-url": MCP_URL, "mcp-json": MCP_JSON, "skill-cmd": SKILL_CMD, "openapi-url": OPENAPI_URL, "llms-url": LLMS_URL };
    dlg.querySelectorAll("[data-copy-val]").forEach((b) => {
      b.addEventListener("click", () => copyText(map[b.dataset.copyVal] || "", b, ar));
    });
  }

  function openModal() {
    let backdrop = document.getElementById("hg-mcp-modal");
    if (!backdrop) {
      backdrop = document.createElement("div");
      backdrop.id = "hg-mcp-modal";
      backdrop.className = "hg-mcp-backdrop";
      backdrop.setAttribute("role", "dialog");
      backdrop.setAttribute("aria-modal", "true");
      backdrop.innerHTML = '<div class="hg-mcp-dialog"></div>';
      backdrop.addEventListener("click", (e) => { if (e.target === backdrop) closeModal(); });
      document.body.appendChild(backdrop);
    }
    renderModalContent();
    backdrop.classList.add("open");
  }

  function closeModal() {
    document.getElementById("hg-mcp-modal")?.classList.remove("open");
  }

  function renderStripAndPill() {
    const ar = isArabic();
    const strip = document.getElementById("hg-mcp-notice");
    if (strip) {
      strip.dir = ar ? "rtl" : "ltr";
      strip.innerHTML = `
        <div class="hg-mcp-strip-left">
          <div class="hg-mcp-ic-box">${SVG_NODE}</div>
          <div>
            <div class="hg-mcp-strip-title">${ar ? "هل تستخدم وكلاء الذكاء الاصطناعي؟ اربط Zodiac عبر MCP الآن" : "Using AI Agents? Connect HotGraphic Zodiac via MCP"}</div>
            <p class="hg-mcp-strip-sub">${ar
              ? "جرّب الأداة مباشرة داخل Antigravity أو Gemini أو Claude أو ChatGPT أو Cursor بدون مفاتيح API — دفع فوري لكل استدعاء بدءاً من $0.05 عبر Dual-Chain Base &amp; Solana x402 (USDC)."
              : "Use this engine directly inside Antigravity, Gemini, Claude, ChatGPT, or Cursor with zero API keys — pay-per-call from $0.05 via Dual-Chain Base &amp; Solana x402 (USDC)."}</p>
          </div>
        </div>
        <div class="hg-mcp-strip-actions">
          <button type="button" class="hg-mcp-btn-primary" id="hg-mcp-open-btn">${SVG_NODE}<span>${ar ? "طريقة الربط بالـ MCP" : "How to Connect MCP"}</span></button>
        </div>`;
      strip.querySelector("#hg-mcp-open-btn")?.addEventListener("click", openModal);
    }

    const pill = document.getElementById("hg-mcp-header-pill");
    if (pill) {
      pill.innerHTML = `${SVG_NODE}<span>${ar ? "ربط MCP" : "MCP / AI"}</span>`;
    }

    if (document.getElementById("hg-mcp-modal")?.classList.contains("open")) {
      renderModalContent();
    }
  }

  function mount() {
    injectStyles();
    if (!document.getElementById("hg-mcp-notice")) {
      const strip = document.createElement("section");
      strip.id = "hg-mcp-notice";
      strip.className = "hg-mcp-strip";
      const footer = document.querySelector("footer");
      if (footer && footer.parentNode) {
        footer.parentNode.insertBefore(strip, footer);
      } else {
        const container = document.querySelector(".container, .wrap, main") || document.body;
        container.appendChild(strip);
      }
    }

    const headerActions = document.querySelector(".hg-header-actions, .nav-actions, .top-actions, .hdr-actions");
    if (headerActions && !document.getElementById("hg-mcp-header-pill")) {
      const pill = document.createElement("button");
      pill.type = "button";
      pill.id = "hg-mcp-header-pill";
      pill.className = "hg-mcp-header-pill";
      pill.addEventListener("click", openModal);
      headerActions.insertBefore(pill, headerActions.firstChild);
    }

    renderStripAndPill();

    document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeModal(); });
    document.getElementById("language")?.addEventListener("change", renderStripAndPill);
    if (typeof MutationObserver !== "undefined") {
      new MutationObserver(renderStripAndPill).observe(document.documentElement, { attributes: true, attributeFilter: ["lang", "dir"] });
    }
    window.openHotGraphicMcpModal = openModal;
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mount);
  else mount();
})();
