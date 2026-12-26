// Le lien entre tous les jeux et Le Tournage : chaque partie jouée rapporte un ingrédient.
import { S, save } from "./store.js";
import { esc, modal, pick, go } from "./ui.js";
import { sfx } from "./sound.js";
import { SCENES, TYPES, genre } from "./data/tournage.js";

const QUI_DONNE = {
  quiz: "perso", million: "perso", repliques: "replique", emojis: "lieu", imposture: "objet", saloon: "replique", pitch: "imprevu", cadavre: "imprevu",
  devinette: "objet", seance: "perso", defi: "lieu", intrus: "objet", temoin: "perso", photo: "lieu", mot: "replique", montage: "imprevu",
};
// Petits jeux rapides : il en faut trois pour faire une « partie »
const PETITS = { devinette: 3, saloon: 3 };

export const film = () => S.tournage.books.find((b) => b.id === S.tournage.cur) || null;
export const NOMBRE = SCENES.length;

export function tirer(b, type, evite = []) {
  const g = genre(b.genre);
  const types = [type, ...Object.keys(TYPES)].filter((t) => !evite.includes(t));
  for (const t of types.length ? types : [type]) {
    const libre = g[t].filter((x) => !b.pris.includes(x));
    if (libre.length) { const x = pick(libre); b.pris.push(x); return { t, x, ok: false }; }
  }
  return { t: type, x: pick(g[type]), ok: false };
}

export function nouveauFilm(gid, titre, auteur) {
  const b = {
    id: "f" + Date.now().toString(36), genre: gid, titre: titre || "Sans titre pour l'instant", auteur: auteur || "Laurent", dedicace: "", debut: Date.now(), fin: null,
    variantes: SCENES.map(() => (Math.random() < .5 ? 0 : 1)), scenes: SCENES.map(() => ({ text: "", ok: false, ing: [] })), open: 0, sac: [], malle: [], pris: [],
  };
  b.scenes[0].ing = [tirer(b, "perso"), tirer(b, "lieu")];
  S.tournage.books.unshift(b); S.tournage.cur = b.id; save();
  return b;
}

// Débloque la scène suivante si la précédente est écrite et si le sac est plein
export function avancer(b) {
  if (!b || b.fin || b.open >= NOMBRE - 1) return false;
  if (!b.scenes[b.open].ok || b.sac.length < SCENES[b.open + 1].need) return false;
  b.open++; b.scenes[b.open].ing = b.sac; b.sac = []; save();
  return true;
}
export const manque = (b) => (b.open >= NOMBRE - 1 ? 0 : Math.max(0, SCENES[b.open + 1].need - b.sac.length));

export function partie(kind) {
  if (PETITS[kind]) {
    const n = (S.tournage.frac[kind] || 0) + 1; S.tournage.frac[kind] = n % PETITS[kind]; save();
    if (n < PETITS[kind]) return;
  }
  S.tournage.parties++; save();
  const b = film(); if (!b || b.fin) return;
  const enAttente = manque(b) > 0;
  if (!enAttente && b.malle.length >= 8) return;
  const ing = tirer(b, QUI_DONNE[kind] || "imprevu", enAttente ? b.sac.map((i) => i.t) : []);
  (enAttente ? b.sac : b.malle).push(ing); save();
  const n = b.open + 2;
  if (avancer(b)) {
    setTimeout(() => sfx.projector(10), 500);
    modal(`<div class="center"><div style="font-size:3rem">🎬</div><div class="ribbon">Le tournage</div><h3>Scène ${b.open + 1} débloquée !</h3></div>
      <p>« ${esc(SCENES[b.open].t)} » vous attend, avec ses ingrédients :</p>${liste(b.scenes[b.open].ing)}`,
      [{ label: "✍️ Écrire la scène", value: true }, { label: "Plus tard", value: false, cls: "ghost" }]).then((v) => v && go(`#/tournage/${b.id}/scene/${b.open}`));
    return;
  }
  const reste = manque(b);
  bandeau(ing, !enAttente ? "Rangé dans la malle aux accessoires" : reste ? `Encore ${reste} partie${reste > 1 ? "s" : ""} avant la scène ${n}` : `Écrivez la scène ${b.open + 1} pour ouvrir la suivante`);
}
export const liste = (ings) => `<div class="ings">${ings.map((i) => `<div class="ing"><span class="i">${TYPES[i.t].icon}</span><span><small>${TYPES[i.t].nom}</small>${esc(i.x)}</span></div>`).join("")}</div>`;

function bandeau(ing, sous) {
  document.querySelector(".ingr-pop")?.remove();
  const el = document.createElement("button"); el.className = "ingr-pop"; el.type = "button";
  el.innerHTML = `<span class="i">${TYPES[ing.t].icon}</span><span><small>Ingrédient pour votre film</small><b>${esc(ing.x)}</b><em>${sous}</em></span>`;
  el.onclick = () => { el.remove(); go("#/tournage"); };
  document.body.append(el); setTimeout(() => el.remove(), 5200);
}
