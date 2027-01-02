// Strictly single-solid-color inline SVGs (ZERO colorful Unicode emojis)
const base = (size = 20) =>
  `width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;

export const ICONS = {
  brandMark: `<svg width="26" height="26" viewBox="0 0 42 42" fill="none" aria-hidden="true">
    <circle cx="21" cy="21" r="19" fill="#FFFFFF"/>
    <path d="M21 8 L22.8 19.2 L34 21 L22.8 22.8 L21 34 L19.2 22.8 L8 21 L19.2 19.2 Z" fill="#F26F24"/>
    <circle cx="21" cy="21" r="2.6" fill="#393747"/>
  </svg>`,
  analyze: `<svg ${base(22)}><circle cx="12" cy="12" r="9"/><path d="M12 5.5 L13.4 10.6 L18.5 12 L13.4 13.4 L12 18.5 L10.6 13.4 L5.5 12 L10.6 10.6 Z"/></svg>`,
  match: `<svg ${base(22)}><circle cx="9.2" cy="12" r="5.8"/><circle cx="14.8" cy="12" r="5.8"/></svg>`,
  library: `<svg ${base(22)}><path d="M5 4.5A2.5 2.5 0 0 1 7.5 2H19v18H7.5A2.5 2.5 0 0 0 5 22z"/><path d="M5 4.5V20"/><path d="M9.5 7h6M9.5 11h6"/></svg>`,
  account: `<svg ${base(22)}><circle cx="12" cy="8.5" r="4"/><path d="M4.5 20a7.5 7.5 0 0 1 15 0"/></svg>`,
  help: `<svg ${base(20)}><circle cx="12" cy="12" r="9.5"/><path d="M9.2 9.2a3 3 0 0 1 5.6 1.1c0 1.8-2.8 2.2-2.8 3.9"/><line x1="12" y1="17.5" x2="12.01" y2="17.5"/></svg>`,
  back: `<svg ${base(20)}><polyline points="15 18 9 12 15 6"/></svg>`,
  close: `<svg ${base(18)}><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>`,
  share: `<svg ${base(18)}><circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><line x1="8.6" y1="13.5" x2="15.4" y2="17.5"/><line x1="15.4" y1="6.5" x2="8.6" y2="10.5"/></svg>`,
  pdf: `<svg ${base(18)}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="12" y1="18" x2="12" y2="12"/><polyline points="9 15 12 18 15 15"/></svg>`,
  chat: `<svg ${base(18)}><path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8A8.5 8.5 0 0 1 12.5 3h.5A8.5 8.5 0 0 1 21 11.5z"/></svg>`,
  check: `<svg ${base(16)}><polyline points="20 6 9 17 4 12"/></svg>`,
  trash: `<svg ${base(16)}><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/></svg>`,
  bell: `<svg ${base(18)}><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></svg>`,
  shield: `<svg ${base(18)}><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></svg>`,
  offline: `<svg ${base(15)}><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>`,
  flag: `<svg ${base(15)}><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z"/><line x1="4" y1="22" x2="4" y2="15"/></svg>`,
  send: `<svg ${base(18)}><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>`,
  globe: `<svg ${base(16)}><circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/></svg>`,
  google: `<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M21.35 11.1h-9.18v2.98h5.27c-.23 1.24-.92 2.29-1.97 2.99v2.48h3.18c1.86-1.71 2.93-4.24 2.93-7.24 0-.42-.04-.82-.23-1.21zM12.17 22c2.65 0 4.88-.88 6.51-2.38l-3.18-2.48c-.88.59-2.01.94-3.33.94-2.56 0-4.73-1.73-5.51-4.05H3.38v2.56C5 19.81 8.33 22 12.17 22zM6.66 14.03a5.88 5.88 0 0 1 0-3.79V7.68H3.38a9.97 9.97 0 0 0 0 8.91l3.28-2.56zM12.17 6.18c1.44 0 2.74.5 3.76 1.47l2.82-2.82C17.04 3.24 14.82 2.27 12.17 2.27 8.33 2.27 5 4.46 3.38 7.68l3.28 2.56c.78-2.32 2.95-4.06 5.51-4.06z"/></svg>`
};
