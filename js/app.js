// Point d'entrée : routeur, ouverture, événements globaux.
import { S, save, on, registerVisit, checkTrophies } from "./store.js";
import { $, rewardPop, refreshTickets, modal, confetti, go, install, typo } from "./ui.js";
import { sfx, unlock } from "./sound.js";
import "./frebugue.js";
import { homeScreen, seanceRoute } from "./screens/home.js";
import { quizRoutes } from "./screens/quiz.js";
import { jeuxRoutes } from "./screens/jeux.js";
import { devRoutes } from "./screens/devinettes.js";
import { dicoRoutes } from "./screens/dico.js";
import { defisRoutes } from "./screens/defis.js";
import { tournageRoutes } from "./screens/tournage.js";
import { observationRoutes } from "./screens/observation.js";
import { diversRoutes, introScreen } from "./screens/divers.js";

const app = $("#app");

const routes = [
  [/^\/?$/, homeScreen],
  seanceRoute,
  ...tournageRoutes, ...quizRoutes, ...jeuxRoutes, ...observationRoutes, ...devRoutes, ...dicoRoutes, ...defisRoutes, ...diversRoutes,
];

let cleanup = null;
function render() {
  const path = decodeURIComponent(location.hash.replace(/^#/, "")) || "/";
  if (typeof cleanup === "function") { try { cleanup(); } catch {} }
  cleanup = null;
  for (const [re, fn] of routes) {
    const m = path.match(re);
    if (m) {
      const out = fn(...m.slice(1));
      app.innerHTML = `<div class="screen">${out.html}</div>`;
      window.scrollTo(0, 0);
      if (out.mount) cleanup = out.mount(app.firstElementChild) || null;
      return;
    }
  }
  go("#/");
}

// Typographie française appliquée à tout texte affiché (jamais aux champs de saisie)
const soigner = (n) => {
  if (n.nodeType === 3) { if (n.parentNode?.nodeName !== "TEXTAREA") { const t = typo(n.data); if (t !== n.data) n.data = t; } }
  else if (n.nodeType === 1 && n.nodeName !== "TEXTAREA" && n.nodeName !== "svg") n.childNodes.forEach(soigner);
};
new MutationObserver((l) => l.forEach((m) => m.addedNodes.forEach(soigner))).observe(document.body, { childList: true, subtree: true });

// Sons sur les liens / boutons marqués
document.addEventListener("click", (e) => {
  unlock();
  const el = e.target.closest("[data-sfx]");
  if (el && sfx[el.dataset.sfx]) sfx[el.dataset.sfx]();
}, true);

// ---------- Récompenses globales ----------
on("reward", ({ n }) => { rewardPop(n); sfx.ding(); refreshTickets(); });
on("trophy", (t) => {
  setTimeout(() => { sfx.fanfare(); confetti(50); }, 300);
  modal(`<div class="trophy-pop"><div class="label">Trophée débloqué</div><div class="medal">${t.m}</div><h3>${t.t}</h3><p>${t.d}</p></div>`, [{ label: "Dans la vitrine !", value: true }]);
});
on("rank", ({ rank, index }) => {
  setTimeout(() => sfx.fanfare(), 200);
  confetti(80);
  modal(`<div class="trophy-pop"><div class="label">Promotion</div><div class="medal">${rank.icon}</div><h3>Vous êtes maintenant ${rank.name} !</h3><p>${rank.desc}</p>${index === 3 ? "<p><i>« Je l'ai toujours dit, mon Dounet ira loin. » — Nicole</i></p>" : ""}</div>`, [{ label: "Merci, merci…", value: true }]);
});

// ---------- Installation (Android / Chrome) ----------
window.addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); install.prompt = e; document.dispatchEvent(new Event("installable")); });
window.addEventListener("appinstalled", () => { install.prompt = null; });

// ---------- Service worker (hors connexion + mises à jour) ----------
const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
if (isLocal && "serviceWorker" in navigator) navigator.serviceWorker.getRegistrations().then((rs) => rs.forEach((r) => r.unregister()));
if ("serviceWorker" in navigator && location.protocol !== "file:" && !isLocal) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.register("./sw.js").catch((e) => console.warn("SW", e));
  navigator.serviceWorker.addEventListener("controllerchange", () => {
    if (!hadController) return;
    modal(`<h3>Nouvelle bobine !</h3><p>Une mise à jour de Mon Oncle vient d'arriver. On recharge la salle ?</p>`, [{ label: "Recharger", value: true }]).then(() => location.reload());
  });
}

// ---------- Démarrage ----------
window.addEventListener("hashchange", render);
registerVisit();
if (!S.introSeen && !location.hash.includes("/intro")) location.hash = "#/intro";
render();
if (S.introSeen) setTimeout(checkTrophies, 600);

// Petit accès de test (console) : window.monOncle
window.monOncle = { S, save };
