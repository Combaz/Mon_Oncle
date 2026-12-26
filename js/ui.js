// Outils d'interface partagés.
import { S, save } from "./store.js";
import { sfx } from "./sound.js";

export const $ = (sel, root = document) => root.querySelector(sel);
export const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
export function esc(s) { return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c])); }
// Espaces insécables : jamais de » ou de ? tout seul en début de ligne
export const typo = (s) => String(s).replace(/ (?=[»?!:;])/g, "\u00a0").replace(/« /g, "«\u00a0");
export const norm = (s) => String(s || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]/g, "");
export function shuffle(a) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export function seeded(seedStr) { let h = 2166136261; for (const c of seedStr) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return () => { h ^= h << 13; h ^= h >>> 17; h ^= h << 5; return ((h >>> 0) % 100000) / 100000; }; }
export const go = (hash) => { location.hash = hash; };
export function fmtDate(ts) { return new Date(ts).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" }); }
export const words = (t) => (String(t).trim().match(/[^\s]+/g) || []).length;

// ---------- Icônes (SVG maison) ----------
export const ICON = {
  back: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M15 5l-7 7 7 7"/></svg>',
  soundOn: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12"/></svg>',
  soundOff: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9h4l5-4v14l-5-4H4z" fill="currentColor"/><path d="M17 9l5 6M22 9l-5 6"/></svg>',
  ticket: '<svg viewBox="0 0 24 24"><path fill="#7a151c" d="M3 7a2 2 0 012-2h14a2 2 0 012 2v2a2 2 0 000 4v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4a2 2 0 000-4z"/><path stroke="#f5dc9c" stroke-dasharray="1.5 1.5" d="M15 6v13"/><path fill="#f5dc9c" d="M8.5 9.2l.9 1.9 2 .3-1.5 1.4.4 2-1.8-1-1.8 1 .4-2-1.5-1.4 2-.3z"/></svg>',
  clap: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><rect x="6" y="20" width="36" height="22" rx="2" fill="currentColor" fill-opacity=".12"/><path d="M6 20l3-10 34-0-3 10z" fill="currentColor" fill-opacity=".2"/><path d="M14 10l-4 10M23 10l-4 10M32 10l-4 10M41 10l-4 10"/><path d="M12 28h24M12 34h16"/></svg>',
  reel: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6"><circle cx="24" cy="24" r="18" fill="currentColor" fill-opacity=".12"/><circle cx="24" cy="24" r="3"/><circle cx="24" cy="13" r="4"/><circle cx="24" cy="35" r="4"/><circle cx="13" cy="24" r="4"/><circle cx="35" cy="24" r="4"/></svg>',
  sphinx: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"><path d="M18 16a6 6 0 1112 0c0 4-6 5-6 10" /><circle cx="24" cy="33" r="1.6" fill="currentColor"/><path d="M8 42h32" /><circle cx="24" cy="24" r="19" fill="currentColor" fill-opacity=".1" stroke-dasharray="3 4"/></svg>',
  book: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M8 10c6-2 11-1 16 3 5-4 10-5 16-3v28c-6-2-11-1-16 3-5-4-10-5-16-3z" fill="currentColor" fill-opacity=".12"/><path d="M24 13v28"/><path d="M12 17c3-.6 6 0 8 1.4M12 23c3-.6 6 0 8 1.4M28 18.4c2-1.4 5-2 8-1.4"/></svg>',
  star: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linejoin="round"><path d="M24 4l5 12 13 1-10 8 4 13-12-7-12 7 4-13-10-8 13-1z" fill="currentColor" fill-opacity=".15"/><circle cx="24" cy="24" r="4"/></svg>',
  note: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><rect x="10" y="6" width="26" height="36" rx="2" fill="currentColor" fill-opacity=".12"/><path d="M16 15h14M16 21h14M16 27h8"/><path d="M38 14l4 4-14 14-5 1 1-5z" fill="currentColor" fill-opacity=".25"/></svg>',
  trophy: '<svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"><path d="M14 6h20v10a10 10 0 01-20 0z" fill="currentColor" fill-opacity=".15"/><path d="M14 10H7c0 7 4 10 8 10M34 10h7c0 7-4 10-8 10M24 26v8M16 42h16l-2-8H18z"/></svg>',
  chart: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  gear: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M4.2 4.2l2.1 2.1M17.7 17.7l2.1 2.1M2 12h3M19 12h3M4.2 19.8l2.1-2.1M17.7 6.3l2.1-2.1"/></svg>',
  scroll: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M7 3h11a2 2 0 012 2v2h-4M7 3a2 2 0 00-2 2v14a2 2 0 002 2h10a2 2 0 002-2V7M9 9h6M9 13h6M9 17h4"/></svg>',
  rankStar: '<svg viewBox="0 0 60 60"><defs><linearGradient id="gs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff0bd"/><stop offset=".6" stop-color="#d9a94f"/><stop offset="1" stop-color="#8f6524"/></linearGradient></defs><circle cx="30" cy="30" r="28" fill="#2b1810" stroke="#9a7330" stroke-width="2"/><path d="M30 8l6.5 14.5 15.5 1.5-11.7 10.4 3.4 15.4L30 42l-13.7 7.8 3.4-15.4L8 24l15.5-1.5z" fill="url(#gs)" stroke="#5a3a14" stroke-width="1"/></svg>',
  paw: '<svg viewBox="0 0 64 64"><g fill="#c9b28a" opacity=".85"><ellipse cx="32" cy="42" rx="13" ry="11"/><path d="M14 22l6 12-9-3z"/><ellipse cx="25" cy="20" rx="4.5" ry="6.5" transform="rotate(-12 25 20)"/><path d="M36 12c6 2 6 10 0 12l-3-6z"/><ellipse cx="49" cy="28" rx="4" ry="6" transform="rotate(25 49 28)"/></g></svg>',
};

// ---------- Barre du haut ----------
export function topbar(title, { back = "#/", western = false, right = "" } = {}) {
  return `<header class="topbar ${western ? "western" : ""}">
    <a class="iconbtn" href="${back}" aria-label="Retour" data-sfx="tap">${ICON.back}</a>
    <div class="title">${title}</div>
    ${right || ticketsChip()}
  </header>`;
}
export function ticketsChip() { return `<a class="chip-tickets" href="#/progression" aria-label="Mes tickets">${ICON.ticket}<span data-tickets>${S.tickets}</span></a>`; }
export function refreshTickets() { $$("[data-tickets]").forEach((el) => (el.textContent = S.tickets)); }
export function filmbar(p) { return `<div class="filmbar" role="progressbar" aria-valuenow="${Math.round(p * 100)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${Math.max(0, Math.min(100, p * 100))}%"></i></div>`; }

// ---------- Toast / modale ----------
let toastTimer;
export function toast(msg, ms = 2600) {
  $(".toast")?.remove(); clearTimeout(toastTimer);
  const el = document.createElement("div"); el.className = "toast"; el.innerHTML = msg; document.body.append(el);
  toastTimer = setTimeout(() => el.remove(), ms);
}

const modalQueue = []; let modalOpen = false;
// buttons: [{label, cls, value}] ; renvoie une promesse avec la valeur choisie
export function modal(html, buttons = [{ label: "Fermer", value: true }], { paperClass = "paper" } = {}) {
  return new Promise((resolve) => { modalQueue.push({ html, buttons, paperClass, resolve }); if (!modalOpen) nextModal(); });
}
function nextModal() {
  const m = modalQueue.shift(); if (!m) { modalOpen = false; return; }
  modalOpen = true;
  const ov = document.createElement("div"); ov.className = "overlay";
  ov.innerHTML = `<div class="modal ${m.paperClass}" role="dialog" aria-modal="true">${m.html}<div class="actions">${m.buttons.map((b, i) => `<button class="btn ${b.cls || ""}" data-i="${i}">${b.label}</button>`).join("")}</div></div>`;
  document.body.append(ov);
  ov.addEventListener("click", (e) => {
    const b = e.target.closest("[data-i]"); if (!b) return;
    sfx.tap(); ov.remove(); m.resolve(m.buttons[+b.dataset.i].value); nextModal();
  });
}
export const confirmBox = (html, yes = "Oui", no = "Annuler") => modal(html, [{ label: yes, value: true, cls: "velvet" }, { label: no, value: false, cls: "ghost" }]);

export function rewardPop(n) {
  const el = document.createElement("div"); el.className = "reward-pop"; el.textContent = `+${n} 🎟️`;
  document.body.append(el); setTimeout(() => el.remove(), 1500);
}
export function confetti(n = 40) {
  const colors = ["#f5dc9c", "#dcb062", "#a0242c", "#f5e9cd", "#8fd07e"];
  for (let i = 0; i < n; i++) {
    const c = document.createElement("i"); c.className = "confetti";
    c.style.left = Math.random() * 100 + "vw"; c.style.background = pick(colors);
    c.style.animationDuration = 1.8 + Math.random() * 1.8 + "s"; c.style.animationDelay = Math.random() * .4 + "s";
    c.style.borderRadius = Math.random() > .5 ? "50%" : "2px";
    document.body.append(c); setTimeout(() => c.remove(), 4500);
  }
}

// ---------- Messages ----------
export const BRAVO = [
  "« Bravo, mon Dounet ! » — Nicole",
  "Coupez ! C'est dans la boîte.",
  "Nicolas a vérifié : c'est 100 % logique.",
  "Même les trois oncles sont d'accord. C'est historique.",
  "M. Hulot soulève son chapeau.",
  "Franck aurait ajusté sa cravate pour applaudir.",
  "Françoise dit que ça mérite un gratin.",
  "Karine est fière de son grand frère.",
  "Le projectionniste en a fait tomber sa bobine.",
  "Une standing ovation au premier rang !",
  "Audiard aurait trouvé une réplique pour ça.",
];
export const OUPS = [
  "Coupez ! On la refait.",
  "Les oncles en débattront au prochain dîner.",
  "Même le projectionniste s'est endormi.",
  "Pas grave : Charlot aussi tombait souvent.",
  "« Ne t'en fais pas, Dounet. » — Nicole",
  "On mettra ça au bêtisier, il sera très drôle.",
];

// ---------- Partage ----------
export async function shareText(title, text) {
  try {
    if (navigator.share) { await navigator.share({ title, text }); return; }
  } catch (e) { if (e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); toast("Texte copié : il n'y a plus qu'à le coller !"); }
  catch { toast("Impossible de partager ici, désolé."); }
}

export function setSound(v) { S.sound = v; save(); }
export const install = { prompt: null };
