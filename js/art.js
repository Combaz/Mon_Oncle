// Illustrations maison (SVG) des jeux d'observation. Aucune image extérieure.
const R = (x, y, w, h, f, o = "") => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" ${o}/>`;
const C = (x, y, r, f, o = "") => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${o}/>`;
const E = (x, y, a, b, f, o = "") => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}" ${o}/>`;
const P = (d, f = "none", o = "") => `<path d="${d}" fill="${f}" ${o}/>`;
const T = (x, y, s, t, f = "#2b1a10", font = "Limelight") => `<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" fill="${f}" stroke="none" font-family="${font}, serif">${t}</text>`;
const N = (n, fn) => Array.from({ length: n }, (_, i) => fn(i)).join("");
const INK = 'stroke="#2b1a10" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"';
const L = (d, w = 2, c = "#2b1a10") => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`;
export const at = (x, y, s, r, inner) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">${inner}</g>`;

// ---------- Objets anachroniques, centrés sur (0,0), environ 56 px de large
export const INTRUS = {
  phone: ["Un smartphone", "Le réseau devait être mauvais.", R(-13, -25, 26, 50, "#20242b", "rx=5") + R(-10, -20, 20, 38, "#7fc4e8", "rx=1") + R(-7, -16, 6, 6, "#f0b429") + R(1, -16, 6, 6, "#e0555b") + R(-7, -7, 6, 6, "#63b36b") + R(1, -7, 6, 6, "#fff") + C(0, 21.5, 1.6, "#ddd")],
  laptop: ["Un ordinateur portable", "Sans Wi-Fi, en plus.", P("M-22 -20h44v28h-44z", "#3b4048") + R(-18, -16, 36, 20, "#9fd3ee") + P("M-28 16l6 -8h44l6 8z", "#9aa1ab")],
  casque: ["Un casque audio", "Pour écouter quoi, exactement ?", L("M-20 6a20 22 0 0140 0", 5, "#22252b") + R(-26, 2, 12, 20, "#c2353c", "rx=5") + R(14, 2, 12, 20, "#c2353c", "rx=5")],
  skate: ["Une planche à roulettes", "Les années 50 n'y sont pas encore.", P("M-30 -6q4 6 10 6h40q6 0 10 -6l3 3q-5 9 -13 9h-40q-8 0 -13 -9z", "#e2662c") + C(-15, 11, 5, "#f3e7c8") + C(15, 11, 5, "#f3e7c8")],
  canette: ["Une canette", "Il n'y a même pas de distributeur.", R(-11, -20, 22, 40, "#cf2430", "rx=3") + E(0, -20, 11, 3.5, "#d7dbe0") + P("M-11 -4q11 -9 22 0v8q-11 -9 -22 0z", "#fff") + E(0, 20, 11, 3, "#aeb4bb")],
  drone: ["Un drone", "Interdit de survol, même à l'époque.", R(-10, -5, 20, 11, "#30343b", "rx=4") + L("M-10 -2L-24 -9M10 -2L24 -9", 3) + E(-24, -11, 12, 2.6, "#9aa1ab") + E(24, -11, 12, 2.6, "#9aa1ab") + C(0, 9, 4, "#58b6e0")],
  avion: ["Un avion de ligne", "L'aéroport n'est pas construit.", P("M-30 2q4 -7 14 -7h30q12 0 15 6q-3 5 -15 5h-34q-8 0 -10 -4z", "#f2f4f6") + P("M-2 3l-12 17h7l17 -17z", "#c9ced4") + P("M-26 -3l-6 -12h6l9 10z", "#c2353c") + N(5, (i) => C(-9 + i * 6, -1, 1.4, "#4b86ad"))],
  parabole: ["Une antenne parabolique", "Il n'y a qu'une chaîne, et c'est un pont-levis.", E(-2, -4, 22, 16, "#dfe3e8", 'transform="rotate(-35)"') + L("M-2 -4L14 -20", 2.4) + C(14, -20, 3.4, "#c2353c") + L("M2 8L4 24M-8 24h22", 3.4)],
  micro: ["Un four à micro-ondes", "Le gratin de Françoise mérite mieux.", R(-28, -17, 56, 34, "#d9dde1", "rx=3") + R(-23, -12, 34, 24, "#2f363f", "rx=2") + R(15, -12, 9, 5, "#7ee08a") + C(19.5, 0, 2, "#555") + C(19.5, 8, 2, "#555")],
  feu: ["Un feu tricolore", "Personne ne s'arrête, de toute façon.", R(-9, -30, 18, 42, "#23272d", "rx=5") + C(0, -22, 5, "#e2433b") + C(0, -9, 5, "#eab13a") + C(0, 4, 5, "#4bb35b") + R(-2, 12, 4, 18, "#444")],
  basket: ["Une chaussure de basket", "Pointure de Nicolas, au moins.", P("M-24 -14h16l6 11q14 3 22 8q4 4 3 9h-47z", "#f4f4f2") + P("M-24 14h47v5h-47z", "#c2353c") + L("M-8 -8l7 -4M-4 -3l7 -4M1 1l6 -4", 2, "#c2353c") + C(-15, -3, 5, "#2f5fa8")],
  reveil: ["Un réveil à affichage numérique", "Treize heures trente-sept, vraiment ?", R(-27, -14, 54, 28, "#23262c", "rx=5") + `<text x="0" y="8" font-size="20" text-anchor="middle" fill="#ff5246" stroke="none" font-family="monospace" font-weight="700">13:37</text>`],
  prise: ["Une prise électrique", "Il ne manque que le courant.", R(-17, -17, 34, 34, "#f6f4ee", "rx=5") + C(0, 0, 11, "#e2dfd5") + C(-5, 0, 2, "#222") + C(5, 0, 2, "#222") + C(0, -6, 1.6, "#999")],
  robot: ["Un aspirateur robot", "Le ménage se fait à la main, ici.", E(0, 4, 28, 12, "#23262c") + E(0, -1, 28, 12, "#4a4f58") + E(0, -2, 9, 4, "#9fd3ee") + C(17, 0, 2, "#7ee08a")],
  trott: ["Une trottinette électrique", "Garée n'importe où, évidemment.", L("M-22 20h38M16 20L8 -24M0 -25h15", 4, "#30343b") + C(-22, 22, 6, "#23262c") + C(17, 22, 6, "#23262c") + R(6, -22, 6, 8, "#63b36b")],
  cctv: ["Une caméra de surveillance", "Elle filme sans jamais dire « Action ! ».", R(-22, -9, 36, 17, "#eceff1", "rx=4") + C(14, -0.5, 7, "#23262c") + C(14, -0.5, 3, "#58b6e0") + L("M-10 8v10h-14", 4, "#8b929a") + C(-17, -4, 1.8, "#e2433b")],
  manette: ["Une manette de jeu", "La partie n'est pas commencée.", P("M-20 -12h40q9 2 9 22q-3 8 -10 2l-7 -8h-24l-7 8q-7 6 -10 -2q0 -20 9 -22z", "#3b4048") + P("M-17 -6h4v-4h4v4h4v4h-4v4h-4v-4h-4z", "#ddd") + C(12, -7, 2.6, "#e2433b") + C(18, -2, 2.6, "#4bb35b")],
};
const intrusSVG = (k) => `<g ${INK}>${INTRUS[k][2].replace(/rx=(\d)/g, 'rx="$1"')}</g>`;

// ---------- Personnages
export function perso(x, y, s, { peau = "#e6b98f", habit = "#6b3a2a", chapeau = "#3a2416", forme = "cowboy", moustache = false, cheveux = "#3a2416", noeud = null, debout = false } = {}) {
  const hats = {
    cowboy: E(0, -45, 27, 5, chapeau) + P("M-14 -46q2 -17 8 -15q6 4 12 0q6 -2 8 15z", chapeau),
    melon: E(0, -45, 20, 4, chapeau) + P("M-13 -45q0 -18 13 -18t13 18z", chapeau),
    haut: E(0, -45, 20, 4, chapeau) + R(-12, -70, 24, 25, chapeau) + R(-12, -52, 24, 5, "#a0242c"),
    beret: E(-3, -47, 18, 7, chapeau) + L("M-3 -53v-4", 2.5),
    casquemed: P("M-15 -30v-12q0 -14 15 -14t15 14v12h-6v-10h-18v10z", "#aeb6bd") + L("M0 -56v-8", 3, "#a0242c"),
    chignon: C(0, -58, 7, cheveux) + P("M-16 -34q-2 -20 16 -20t16 20q-6 -10 -16 -10t-16 10z", cheveux),
    rien: P("M-15 -36q-2 -18 15 -18t15 18q-6 -8 -15 -8t-15 8z", cheveux),
  };
  return at(x, y, s, 0, `<g ${INK}>` + (debout ? P("M-17 38h14v20h-14zM3 38h14v20h-14z", "#4a3a2e") + P("M-21 58h18v6h-20zM3 58h18l2 6h-20z", "#22201e") : "") +
    P("M-24 40q-4 -48 10 -56h28q14 8 10 56z", habit) + P("M-6 -16l6 12l6 -12z", "#f5e9cd") +
    (noeud ? P("M0 -10l-10 -6v12zM0 -10l10 -6v12z", noeud) : "") +
    C(0, -32, 14, peau) + C(-5, -34, 1.4, "#2b1a10") + C(5, -34, 1.4, "#2b1a10") + L("M0 -32l-2 5h3", 1.4) +
    (moustache ? P("M0 -25q-5 -4 -11 1q6 4 11 1q5 3 11 -1q-6 -5 -11 -1z", cheveux) : L("M-4 -23q4 3 8 0", 1.4)) + hats[forme] + `</g>`);
}
const bouteille = (x, y, f, h = 34) => `<g ${INK}>${P(`M${x - 6} ${y}v-${h * .6}q0 -5 3 -7v-${h * .3}h6v${h * .3}q3 2 3 7v${h * .6}z`, f)}${R(x - 6, y - h * .45, 12, 8, "#f5e9cd", 'stroke-width="1"')}</g>`;
const cadre = (x, y, w, h, t, f = "#efe0b8", s = 14) => `<g ${INK}>${R(x, y, w, h, f)}${T(x + w / 2, y + h / 2 + s / 3, s, t, "#6b1218", "Rye")}</g>`;
const planches = (x, y, w, h, n, a, b) => N(n, (i) => R(x, y + (h / n) * i, w, h / n + .5, i % 2 ? a : b)) + N(n, (i) => L(`M${x} ${y + (h / n) * i}h${w}`, 1, "rgba(43,26,16,.35)"));

// ---------- L'INTRUS DANS LE DÉCOR : 360 x 420
export const DECORS = [
  {
    id: "saloon", t: "Saloon, Arizona, 1880", ok: "Tout le reste était parfaitement d'époque.",
    svg: () => planches(0, 0, 360, 290, 12, "#8a5a34", "#7d4f2c") + planches(0, 290, 360, 130, 5, "#5d3a20", "#6b4526") + `<g ${INK}>` +
      R(16, 62, 150, 112, "#5a3720") + R(24, 70, 134, 44, "#3a2416") + R(24, 122, 134, 44, "#3a2416") + "</g>" +
      bouteille(40, 114, "#4b7a4a") + bouteille(60, 114, "#b5843a") + bouteille(80, 114, "#7a2a2a") + bouteille(146, 114, "#3f6f84") + bouteille(40, 166, "#b5843a") + bouteille(62, 166, "#3f6f84") + bouteille(84, 166, "#4b7a4a") + bouteille(106, 166, "#7a2a2a") + `<g ${INK}>` +
      P("M238 130h50v150h-50zM290 130h50v150h-50z", "#a4713f") + N(7, (i) => L(`M243 ${145 + i * 18}h40M295 ${145 + i * 18}h40`, 2.4, "#6b4526")) + R(230, 100, 8, 190, "#4b2d18") + R(340, 100, 8, 190, "#4b2d18") + R(226, 92, 126, 14, "#4b2d18") +
      L("M190 0v40", 3) + C(190, 52, 13, "#f7d98a") + P("M172 44h36l-8 -10h-20z", "#4b2d18") +
      R(0, 214, 210, 18, "#a06a3a") + R(6, 232, 198, 74, "#6b4025") + N(4, (i) => R(16 + i * 48, 244, 38, 50, "#5a3420")) + "</g>" +
      cadre(246, 18, 86, 58, "WANTED") + perso(120, 196, .95, { habit: "#efe6d2", forme: "rien", moustache: true, noeud: "#2b1a10" }) + `<g ${INK}>` + R(6, 214, 204, 18, "#a06a3a") +
      E(250, 356, 74, 18, "#8f5b30") + P("M242 372h16v34h-16z", "#5a3420") + E(250, 408, 30, 6, "#5a3420") + R(222, 346, 13, 17, "#fff8e6", 'transform="rotate(-12 228 354)"') + R(240, 344, 13, 17, "#fff8e6") + T(246, 357, 11, "♠") + C(286, 352, 5, "#c2353c") + C(292, 356, 5, "#2f5fa8") + "</g>",
    spots: [["canette", 121, 97, .72, 0], ["phone", 208, 352, .72, 62], ["prise", 191, 150, .72, 0], ["cctv", 40, 36, .95, 12], ["micro", 44, 197, .62, 0], ["basket", 118, 392, .95, -6], ["reveil", 190, 88, .7, 0], ["skate", 316, 398, .95, -8], ["casque", 180, 202, .62, 0], ["manette", 60, 340, .8, 14]],
  },
  {
    id: "chateau", t: "Château fort, 1350", ok: "Le reste du royaume était en règle.",
    svg: () => R(0, 0, 360, 260, "#a9cbd6") + E(70, 60, 44, 12, "#e6eff0") + E(280, 40, 50, 12, "#e6eff0") + P("M0 260q90 -60 180 -20t180 -14v200h-360z", "#7f9b57") + `<g ${INK}>` +
      R(70, 130, 220, 150, "#b9ad97") + N(7, (i) => R(70 + i * 33, 116, 20, 16, "#b9ad97")) +
      R(36, 86, 60, 200, "#a89b84") + N(3, (i) => R(34 + i * 24, 70, 16, 18, "#a89b84")) + R(264, 86, 60, 200, "#a89b84") + N(3, (i) => R(262 + i * 24, 70, 16, 18, "#a89b84")) +
      P("M58 140q8 -16 16 0v26h-16zM286 140q8 -16 16 0v26h-16z", "#3a2f26") + L("M66 70v-34") + P("M66 36l28 8l-28 9z", "#a0242c") + L("M294 70v-34") + P("M294 36l28 8l-28 9z", "#a0242c") +
      P("M146 280v-58q34 -40 68 0v58z", "#4b3524") + N(4, (i) => L(`M${156 + i * 16} ${206 + (i % 3 ? -6 : 6)}v72`, 2, "#22170f")) + P("M140 280h80l22 60h-124z", "#8a5f38") + N(5, (i) => L(`M${137 - i * 4} ${290 + i * 11}h${86 + i * 8}`, 1.4)) + "</g>" +
      P("M0 306h118l-8 34h-110zM242 306h118v34h-110z", "#6fa1b2") + N(26, (i) => L(`M${78 + (i % 9) * 24} ${148 + Math.floor(i / 9) * 22}h9`, 1.2, "rgba(43,26,16,.35)")) +
      perso(92, 352, .95, { forme: "casquemed", habit: "#8f99a1", debout: true }) + L("M122 330v80", 4, "#5a3720") + P("M122 312l-7 18h14z", "#c9d0d5", INK) + `<g ${INK}>` + R(236, 372, 108, 10, "#8a5f38") + L("M246 382v34M334 382v34", 6, "#5a3720") + E(262, 368, 16, 5, "#d9c193") + E(262, 362, 12, 7, "#b5753a") + "</g>",
    spots: [["parabole", 278, 58, .8, 0], ["avion", 178, 46, 1, -8], ["feu", 232, 252, .9, 0], ["trott", 336, 266, .8, 0], ["cctv", 178, 158, .8, 0], ["canette", 300, 356, .7, 0], ["drone", 130, 92, .8, 6], ["manette", 326, 361, .62, 0], ["basket", 34, 392, .9, 0], ["skate", 176, 388, .95, 4]],
  },
  {
    id: "grotte", t: "Caverne préhistorique, un mardi", ok: "Le mammouth, lui, avait une autorisation.", caillou: [318, 330, 44],
    svg: () => R(0, 0, 360, 420, "#6d4d38") + P("M0 0h360v420h-30q20 -170 -20 -260q-60 -90 -140 -84q-90 6 -124 96q-28 90 -16 248h-30z", "#4a3225") + P("M46 420q-14 -160 14 -250q34 -84 120 -88q80 -4 126 86q38 90 20 252z", "#8a654a") + P("M46 320q130 -34 284 0v100h-290z", "#a27b58") + `<g fill="none" stroke="#7a2412" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">` +
      P("M116 214q-4 -36 24 -42q28 -8 50 8q18 4 20 30M116 214q-12 8 -8 26M130 206v26M190 206v26M210 212v20M116 196q-14 0 -18 18") + P("M250 160l8 14l-8 16M258 174h16M274 160v28M240 150v44", "none", 'stroke-width="3"') + "</g>" + C(258, 146, 6, "#7a2412") +
      `<g ${INK}>` + P("M156 372l50 -10M152 360l56 14", "none", 'stroke-width="7" stroke="#4b2d18"') + P("M180 366q-26 -20 -8 -44q4 12 8 12q-2 -22 14 -34q-2 18 12 32q10 22 -12 34z", "#e2762c") + P("M182 364q-12 -12 0 -26q12 12 4 26z", "#f7d14f") +
      P("M276 366q-8 -44 24 -56q30 -10 48 14q14 26 2 46z", "#8d877c") + L("M300 326q8 -6 16 0M322 342l10 4", 1.6) + P("M30 392l44 -8M66 376q14 -2 10 10q-10 8 -14 -4z", "#e9dfc8") + "</g>" +
      perso(104, 330, .95, { habit: "#a9743b", forme: "rien", cheveux: "#2b1a10", moustache: true, debout: true }) + L("M134 300v78", 5, "#5a3720") + P("M134 282l-8 20h16z", "#aaa394", INK),
    spots: [["prise", 74, 236, .75, 0], ["phone", 236, 384, .75, 70], ["laptop", 310, 300, .72, -4], ["canette", 212, 402, .75, -80], ["robot", 130, 400, .9, 0], ["skate", 286, 402, .9, -5], ["reveil", 226, 246, .72, 0], ["casque", 170, 118, .85, 0], ["basket", 46, 356, .8, 0], ["cctv", 262, 108, .8, 0]],
  },
  {
    id: "paris", t: "Paris, printemps 1900", ok: "La tour Eiffel, elle, avait déjà onze ans.",
    svg: () => R(0, 0, 360, 300, "#cfd9cf") + P("M194 6l-3 34l-8 90l-16 60h14l12 -34h16l12 34h14l-16 -60l-8 -90l-3 -34z", "#8b7b6a") + L("M176 130h36M170 160h48", 3, "#7a6a59") + `<g ${INK}>` +
      R(0, 90, 128, 222, "#e0cfa9") + P("M-4 90h136l-14 -40h-110z", "#5f6f7c") + N(6, (i) => R(14 + (i % 3) * 38, 106 + Math.floor(i / 3) * 60, 22, 38, "#4b5b66") + L(`M${10 + (i % 3) * 38} ${146 + Math.floor(i / 3) * 60}h30`, 3)) + R(8, 236, 112, 76, "#7a2a2a") + R(16, 262, 60, 44, "#f0e2bd") + R(84, 256, 28, 56, "#4a1c0e") + T(64, 252, 14, "CAFÉ", "#f5dc9c") +
      R(276, 70, 90, 242, "#d6c49b") + P("M270 70h100v-34h-86z", "#5f6f7c") + N(4, (i) => R(288 + (i % 2) * 38, 88 + Math.floor(i / 2) * 62, 22, 38, "#4b5b66")) +
      R(292, 214, 48, 96, "#2f5d47") + P("M286 214q30 -34 60 0z", "#3c7359") + R(298, 224, 36, 54, "#efe0b8") + T(316, 246, 8, "LUMIÈRE", "#6b1218") + T(316, 262, 7, "ce soir", "#2b1a10", "Lora") + "</g>" +
      R(0, 312, 360, 20, "#c4b69a") + R(0, 332, 360, 88, "#9a8f80") + N(30, (i) => E(12 + (i % 10) * 37 + (Math.floor(i / 10) % 2) * 18, 346 + Math.floor(i / 10) * 27, 14, 5, "rgba(60,50,40,.18)")) + `<g ${INK}>` + L("M152 312v-120", 5, "#2f3b36") + R(143, 168, 18, 24, "#f7e7a5") + P("M140 168h24l-12 -14z", "#2f3b36") +
      R(214, 268, 48, 6, "#6b4025") + R(214, 288, 48, 6, "#6b4025") + L("M220 268v44M256 268v44", 4) + "</g>" +
      perso(110, 352, .92, { debout: true, forme: "haut", habit: "#2f3440", chapeau: "#22252b", moustache: true, noeud: "#a0242c" }) + perso(180, 356, .88, { debout: true, forme: "chignon", habit: "#8a4a6a", cheveux: "#7a3a1c" }),
    spots: [["parabole", 96, 42, .72, 0], ["avion", 246, 34, .9, -10], ["feu", 268, 296, .85, 0], ["trott", 34, 356, .95, 0], ["cctv", 110, 228, .62, 0], ["canette", 238, 254, .62, 0], ["drone", 150, 92, .85, -5], ["phone", 232, 366, .72, 14], ["skate", 304, 392, 1, -4], ["reveil", 46, 284, .72, 0]],
  },
  {
    id: "plateau", t: "Plateau de cinéma muet, 1921", ok: "Le reste du matériel sortait du bon magasin.",
    svg: () => R(0, 0, 360, 300, "#574a40") + N(8, (i) => R(i * 45, 0, 2, 300, "#463b32")) + planches(0, 300, 360, 120, 5, "#7a5a3d", "#6d4f35") + `<g ${INK}>` +
      R(140, 60, 206, 220, "#bfa77d") + P("M140 200q50 -60 100 -14t106 -20v114h-206z", "#8a6a48") + C(300, 100, 20, "#f3e2b0") + P("M190 280v-50q0 -12 12 -12v40M190 250h-14v-22", "none", 'stroke-width="9" stroke="#5f7348"') + L("M140 60v232M346 60v232", 6, "#5a3720") +
      P("M20 40l44 -16l12 34l-44 16z", "#2b2622") + P("M64 24l12 34l76 40l-40 -90z", "rgba(255,240,190,.28)", 'stroke="none"') + L("M34 74v-74", 4) + "</g>" +
      perso(226, 262, 1.05, { debout: true, forme: "melon", habit: "#2f2a28", chapeau: "#1d1a18", moustache: true, noeud: "#a0242c" }) + `<g ${INK}>` +
      L("M84 292L56 402M84 292L112 402M84 292v112", 5, "#5a3720") + R(56, 232, 56, 60, "#6b4025") + C(72, 222, 17, "#2b2622") + C(100, 222, 17, "#2b2622") + C(72, 222, 5, "#aaa") + C(100, 222, 5, "#aaa") + R(112, 252, 16, 16, "#22201e") + C(66, 264, 4, "#d9a94f") +
      L("M276 330L328 404M328 330L276 404M272 330h60", 5, "#5a3720") + R(272, 298, 60, 22, "#a0242c") + T(302, 313, 9, "RÉALISATEUR", "#f5dc9c", "Lora") + P("M168 396l34 -18v30l-34 -6z", "#c9a257") + R(196, 330, 44, 30, "#8a5f38") + L("M196 345h44M218 330v30", 1.4) + "</g>",
    spots: [["laptop", 218, 316, .7, 0], ["cctv", 190, 44, .85, 0], ["canette", 254, 384, .75, 0], ["drone", 290, 34, .9, 8], ["basket", 150, 356, .8, 0], ["reveil", 176, 92, .7, 0], ["phone", 334, 366, .7, 16], ["manette", 32, 396, .85, -10], ["robot", 208, 398, .8, 0]],
  },
  {
    id: "classe", t: "Salle de classe, 1952", ok: "Le poêle et les encriers étaient bien à leur place.",
    svg: () => R(0, 0, 360, 210, "#d8cda6") + R(0, 210, 360, 60, "#7f9079") + planches(0, 270, 360, 150, 5, "#9a6f45", "#8c6239") + `<g ${INK}>` +
      R(96, 40, 180, 116, "#2f4a3c") + R(96, 156, 180, 7, "#8a5f38") + "</g>" + `<text x="186" y="78" font-size="17" text-anchor="middle" fill="#f1f1e6" font-family="Lora, serif" font-style="italic">Lundi 6 octobre 1952</text><text x="186" y="112" font-size="21" text-anchor="middle" fill="#f1f1e6" font-family="Lora, serif">7 × 8 = 56</text>` + `<g ${INK}>` +
      R(294, 44, 54, 76, "#efe0b8") + P("M308 60l16 -6l14 14l-4 22l-18 10l-14 -16z", "#8fb07a") +
      R(16, 150, 46, 110, "#3a3632") + R(24, 176, 30, 26, "#e2762c") + L("M39 150v-150", 10, "#3a3632") + E(39, 150, 26, 6, "#3a3632") + L("M20 260v14M58 260v14", 5) +
      R(212, 212, 120, 12, "#8a5f38") + R(220, 224, 104, 62, "#6b4025") + C(304, 192, 15, "#6fa1b2") + P("M296 184q8 -4 10 4t-6 8z", "#8fb07a") + L("M304 207v5M296 212h16", 3) + "</g>" + perso(150, 238, .95, { debout: true, forme: "beret", habit: "#7d8187", moustache: true, noeud: "#3f6f84" }) + `<g ${INK}>` +
      N(2, (i) => P(`M${22 + i * 176} 336h128l10 16h-148z`, "#a8773f") + R(20 + i * 176, 352, 132, 12, "#6b4025") + L(`M${32 + i * 176} 364v46M${140 + i * 176} 364v46`, 6, "#5a3720") + C(136 + i * 176, 342, 4, "#23304a") + P(`M${50 + i * 176} 340h36l4 9h-44z`, "#fff8e6")) + "</g>",
    spots: [["laptop", 246, 200, .72, 0], ["manette", 118, 336, .62, 0], ["cctv", 78, 24, .85, 10], ["robot", 180, 396, .95, 0], ["reveil", 322, 146, .72, 0], ["casque", 278, 330, .62, 0], ["phone", 298, 260, .7, 0], ["micro", 94, 296, .75, 0], ["skate", 92, 398, .9, 5], ["basket", 338, 402, .75, 0]],
  },
];
export function decorSVG(d, keep) {
  const spots = d.spots.filter((s) => keep.includes(s[0]));
  return `<svg viewBox="0 0 360 420" class="decor-svg" role="img" aria-label="${d.t}">${d.svg()}${spots.map(([k, x, y, s, r]) => `<g data-k="${k}">${at(x, y, s, r, intrusSVG(k))}</g>`).join("")}<g id="marks"></g></svg>`;
}

// ---------- TÉMOIN OCULAIRE : scène composée au hasard, 360 x 300
export const COULEURS = { rouge: "#b3282f", bleu: "#2f5fa8", vert: "#3f7a4a", jaune: "#e2b23a", noir: "#22201e", violet: "#6d4790" };
const ANIMAUX = {
  "un chat": P("M-14 18q-4 -26 12 -28l2 -9l6 6h6l6 -6l2 9q10 12 0 28z", "#4a4038") + C(4, -5, 1.6, "#f5dc9c") + C(12, -5, 1.6, "#f5dc9c") + L("M-14 16q-14 0 -10 -16", 4, "#4a4038"),
  "un chien": P("M-16 18v-20q0 -8 10 -8h14q0 -10 10 -10q12 2 12 12h-6v26h-6v-12h-22v12z", "#a5713c") + P("M10 -16q-7 2 -6 13l6 -3z", "#5a3720") + C(20, -12, 1.6, "#22201e"),
  "un perroquet": P("M-4 18q-12 -8 -6 -26q4 -12 14 -10q10 4 8 16q0 14 -8 20l-2 14l-6 -2z", "#3f7a4a") + P("M10 -12q8 0 6 8l-7 -2z", "#e2b23a") + P("M-6 -4q8 2 8 16q-10 -2 -8 -16z", "#b3282f") + C(5, -11, 1.7, "#22201e"),
  "une poule": P("M-18 -2q2 14 16 18q16 0 18 -16l4 -14l-8 -2q-6 12 -16 10q-8 -2 -14 4z", "#efe6d2") + P("M8 -17q2 -7 5 -2q4 -4 5 3z", "#b3282f") + P("M20 -11l7 3l-7 2z", "#e2b23a") + L("M-2 16v6M4 16v6", 2) + C(15, -11, 1.4, "#22201e"),
};
const BOISSONS = {
  "un café": P("M-12 -4h22v10q0 8 -11 8t-11 -8z", "#fff8e6") + L("M10 -1q8 0 6 6q-2 4 -7 4", 2.4) + E(-1, -4, 11, 2.6, "#4b2d18") + L("M-4 -10q-3 -4 0 -8M3 -10q-3 -4 0 -8", 1.4, "#8a7a6a"),
  "une bière": R(-10, -16, 18, 30, "#e0a52e") + P("M-12 -16q4 -8 11 -5q8 -4 11 5z", "#fff8e6") + L("M8 -8q9 0 9 8t-9 8", 3),
  "un verre de vin": P("M-9 -18h18q1 15 -9 17q-10 -2 -9 -17z", "#8d1f2c") + L("M0 -1v13M-7 13h14", 2.4),
  "un cocktail": P("M-14 -16h28l-14 17z", "#e58a4a") + L("M0 1v12M-7 13h14", 2.4) + C(7, -18, 3.4, "#b3282f") + L("M-4 -14l8 -14", 1.8),
};
const METEO = {
  "du soleil": R(0, 0, 66, 78, "#9fd0e2") + C(44, 22, 12, "#f3c33f") + P("M0 62q30 -14 66 0v16h-66z", "#8bab5e"),
  "de la pluie": R(0, 0, 66, 78, "#7f8f9b") + N(12, (i) => L(`M${8 + (i % 4) * 16} ${12 + Math.floor(i / 4) * 22}l-4 10`, 2, "#d5e3ea")) + P("M0 66h66v12h-66z", "#5e6f57"),
  "de la neige": R(0, 0, 66, 78, "#8fa3b5") + N(14, (i) => C(8 + (i % 5) * 13, 10 + Math.floor(i / 5) * 18 + (i % 2) * 6, 2.6, "#fff")) + P("M0 60q30 -10 66 0v18h-66z", "#fff"),
  "la lune": R(0, 0, 66, 78, "#1f2b4a") + C(42, 22, 11, "#f5ecc4") + C(37, 19, 9, "#1f2b4a") + C(14, 16, 1.4, "#fff") + C(22, 40, 1.4, "#fff") + C(54, 48, 1.4, "#fff"),
};
const pk = (a) => a[Math.floor(Math.random() * a.length)];
export const LIEUX = [["Au saloon", "#8a5a34", "#7d4f2c"], ["Au buffet de la gare", "#5e7a73", "#547069"], ["Au bar du cinéma", "#7c3a3c", "#713234"], ["Au café du coin", "#b39a63", "#a88f59"]];
export function temoin() {
  const col = Object.keys(COULEURS);
  const lieu = pk(LIEUX);
  const s = {
    chapeau: pk(col), habit: pk(col), robe: pk(col), forme: pk(["cowboy", "melon", "haut"]), moustache: Math.random() < .5, bouteilles: 2 + Math.floor(Math.random() * 4), heure: 1 + Math.floor(Math.random() * 12),
    animal: pk(Object.keys(ANIMAUX)), boisson: pk(Object.keys(BOISSONS)), meteo: pk(Object.keys(METEO)), affiche: pk(["FIN", "WANTED", "CE SOIR", "COMPLET", "DUEL"]), lampes: 1 + Math.floor(Math.random() * 3),
  };
  while (s.habit === s.chapeau) s.habit = pk(col);
  while (s.robe === s.habit) s.robe = pk(col);
  const a = (s.heure % 12) * 30 * Math.PI / 180;
  const svg = `<svg viewBox="0 0 360 300" class="decor-svg" role="img" aria-label="La scène à mémoriser">` + planches(0, 0, 360, 220, 8, lieu[1], lieu[2]) + planches(0, 220, 360, 80, 3, "#5d3a20", "#6b4526") +
    N(s.lampes, (i) => { const x = 180 + (i - (s.lampes - 1) / 2) * 62; return L(`M${x} 0v14`, 3) + `<g ${INK}>${P(`M${x - 15} 24q15 -20 30 0z`, "#2f5d47")}${E(x, 25, 9, 4, "#f7e7a5")}</g>`; }) +
    `<g ${INK}><g transform="translate(18 50)">${METEO[s.meteo]}${R(0, 0, 66, 78, "none", 'stroke-width="5" stroke="#4b2d18"')}${L("M33 0v78M0 39h66", 3, "#4b2d18")}</g>` +
    C(126, 74, 22, "#f7efd9", 'stroke-width="4"') + N(12, (i) => C(126 + 17 * Math.sin(i * Math.PI / 6), 74 - 17 * Math.cos(i * Math.PI / 6), 1.3, "#2b1a10", 'stroke="none"')) + L("M126 74v-15", 2) + L(`M126 74l${10 * Math.sin(a)} ${-10 * Math.cos(a)}`, 3.6, "#a0242c") + "</g>" +
    cadre(262, 46, 82, 56, s.affiche, "#efe0b8", s.affiche.length > 6 ? 13 : 16) +
    perso(158, 192, 1.02, { forme: s.forme, chapeau: COULEURS[s.chapeau], habit: COULEURS[s.habit], moustache: s.moustache }) + perso(242, 196, .94, { forme: "chignon", habit: COULEURS[s.robe], cheveux: "#7a3a1c" }) +
    `<g ${INK}>` + R(0, 214, 360, 14, "#a06a3a") + R(0, 228, 360, 72, "#6b4025") + N(6, (i) => R(10 + i * 59, 240, 46, 48, "#5a3420")) + "</g>" + N(s.bouteilles, (i) => bouteille(16 + i * 18, 214, ["#4b7a4a", "#b5843a", "#7a2a2a", "#3f6f84"][i % 4])) +
    at(200, 200, 1, 0, `<g ${INK}>${BOISSONS[s.boisson]}</g>`) + at(318, 195, 1, 0, `<g ${INK}>${ANIMAUX[s.animal]}</g>`) + "</svg>";
  const autres = (val, pool) => { const o = pool.filter((x) => x !== val).sort(() => Math.random() - .5).slice(0, 3); return [val, ...o].sort(() => Math.random() - .5); };
  const nums = (v, min, max) => autres(v, Array.from({ length: max - min + 1 }, (_, i) => i + min)).sort((x, y) => x - y);
  const q = [
    ["De quelle couleur était le chapeau du monsieur ?", s.chapeau, autres(s.chapeau, col)],
    ["De quelle couleur était la veste du monsieur ?", s.habit, autres(s.habit, col)],
    ["De quelle couleur était la robe de la dame ?", s.robe, autres(s.robe, col)],
    ["Combien de bouteilles y avait-il sur le comptoir ?", s.bouteilles, nums(s.bouteilles, 2, 5)],
    ["Quelle heure indiquait la pendule ?", s.heure + " h", autres(s.heure + " h", Array.from({ length: 12 }, (_, i) => i + 1 + " h"))],
    ["Quel animal se trouvait sur le comptoir ?", s.animal, autres(s.animal, Object.keys(ANIMAUX))],
    ["Que buvait-on ?", s.boisson, autres(s.boisson, Object.keys(BOISSONS))],
    ["Que voyait-on par la fenêtre ?", s.meteo, autres(s.meteo, Object.keys(METEO))],
    ["Quel mot était écrit sur l'affiche ?", s.affiche, autres(s.affiche, ["FIN", "WANTED", "CE SOIR", "COMPLET", "DUEL"])],
    ["Combien de lampes pendaient au plafond ?", s.lampes, [1, 2, 3, 4]],
    ["Le monsieur avait-il une moustache ?", s.moustache ? "Oui" : "Non", ["Oui", "Non"]],
  ].map(([t, r, o]) => ({ t, r: String(r), o: o.map(String) })).sort(() => Math.random() - .5).slice(0, 5);
  return { svg, q, lieu: lieu[0] };
}

// ---------- LA CHAMBRE NOIRE : photos en noir et blanc, 300 x 220 [légende, dessin]
const G = ["#f2efe8", "#cfcac0", "#9d978c", "#66615a", "#36332f", "#171513"];
const ciel = (f) => R(0, 0, 300, 220, f);
export const PHOTOS = [
  ["E.T. l'extra-terrestre", ciel(G[4]) + C(170, 95, 78, G[0]) + C(145, 70, 12, G[1]) + C(200, 120, 16, G[1]) + `<g fill="none" stroke="${G[5]}" stroke-width="5">` + C(140, 118, 14, "none") + C(182, 112, 14, "none") + L("M140 118l18 -20l24 14M158 98l-4 20M176 90l6 22", 5, G[5]) + "</g>" + P("M150 98l14 -30l14 8l-6 24z", G[5]) + C(168, 62, 9, G[5]) + R(174, 80, 18, 14, G[5]) + C(184, 77, 6, G[5]) + P("M0 220v-30q40 -40 70 -10q20 -30 50 10q40 -20 80 6q50 -30 100 4v20z", G[5])],
  ["Les Dents de la mer", ciel(G[1]) + R(0, 60, 300, 160, G[3]) + L("M0 62q20 -8 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0", 4, G[0]) + P("M80 54q30 -6 62 -2q14 -12 22 -2q-4 8 -16 8q-34 6 -68 2z", G[5]) + L("M96 54l-20 -8M130 56l14 14", 4, G[5]) + P("M150 104q34 42 36 120h-76q2 -78 40 -120z", G[1]) + P("M128 166q22 -16 46 0l-6 20l-6 -8l-6 10l-6 -10l-6 10l-6 -10l-6 8z", G[5]) + C(136, 142, 4, G[5]) + C(166, 142, 4, G[5])],
  ["Titanic", ciel(G[4]) + N(16, (i) => C((i * 67) % 300, (i * 29) % 90, 1.4, G[0])) + R(0, 160, 300, 60, G[5]) + P("M30 118h170l22 0l-22 46h-150z", G[1]) + R(56, 98, 124, 20, G[0]) + N(4, (i) => R(66 + i * 30, 66, 14, 32, G[2]) + R(66 + i * 30, 66, 14, 7, G[5])) + N(12, (i) => C(50 + i * 13, 134, 2.4, G[4])) + P("M224 164l16 -76l20 -26l16 34l24 68z", G[0]) + P("M240 88l20 -26l4 102h-20z", G[1])],
  ["King Kong", ciel(G[2]) + P("M0 220v-60h30v-30h26v50h30v-26h28v66zM300 220v-70h-28v-26h-26v56h-30v40z", G[4]) + P("M130 220v-110l12 -14v-26h16v26l12 14v110z", G[3]) + L("M150 70v-30", 4, G[4]) + P("M134 128q-8 -40 6 -56q28 -14 54 2q12 22 0 58l-18 -8l-14 0z", G[5]) + C(168, 52, 19, G[5]) + E(168, 59, 12, 9, G[3]) + E(168, 47, 13, 5, G[3]) + L("M190 80l20 -32l-4 -26M144 82l-14 24l12 18", 13, G[5]) + C(163, 47, 2, G[0]) + C(173, 47, 2, G[0]) + P("M54 34l34 6l-2 6l-34 -4zM62 26l22 26", G[5], `stroke="${G[5]}" stroke-width="3"`) + P("M236 74l30 -6l2 6l-30 8z", G[5]) + L("M246 64l10 20", 3, G[5])],
  ["Les Temps modernes", ciel(G[1]) + C(90, 110, 72, G[3]) + N(12, (i) => `<rect x="80" y="22" width="20" height="24" fill="${G[3]}" transform="rotate(${i * 30} 90 110)"/>`) + C(90, 110, 44, G[2]) + C(90, 110, 12, G[4]) + C(224, 150, 50, G[4]) + N(10, (i) => `<rect x="216" y="90" width="16" height="20" fill="${G[4]}" transform="rotate(${i * 36} 224 150)"/>`) + C(224, 150, 26, G[3]) + at(156, 98, 1, 0, C(0, -16, 12, G[0]) + P("M-14 -22q0 -18 14 -18t14 18zM-19 -23h38v4h-38z", G[5]) + R(-5, -13, 10, 5, G[5]) + P("M-14 34q0 -36 14 -36t14 36z", G[5]) + L("M14 8L40 -8", 6, G[5]) + L("M38 -18l8 18", 4, G[5]))],
  ["Le Voyage dans la Lune", ciel(G[4]) + N(18, (i) => C((i * 53) % 300, (i * 37) % 210, 1.6, G[0])) + C(150, 114, 86, G[0]) + E(112, 92, 14, 9, G[1]) + E(112, 94, 6, 5, G[5]) + P("M176 58l40 -34l14 16l-34 40q-20 4 -20 -22z", G[3]) + C(184, 82, 16, G[2]) + L("M172 98q-4 14 -10 20", 5, G[3]) + P("M146 96q-14 34 -4 40q8 6 16 -2", "none", `stroke="${G[3]}" stroke-width="4"`) + P("M106 156q40 30 84 -4q-18 40 -50 34q-26 -4 -34 -30z", G[4]) + C(90, 140, 8, G[1]) + C(208, 128, 10, G[1])],
  ["Chantons sous la pluie", ciel(G[3]) + N(48, (i) => L(`M${(i * 41) % 300} ${(i * 23) % 190}l-6 16`, 1.6, G[1])) + R(0, 190, 300, 30, G[4]) + R(120, 40, 7, 156, G[5]) + R(110, 18, 27, 26, G[0]) + P("M106 18h35l-17 -14z", G[5]) + R(110, 190, 27, 8, G[5]) + L("M126 108L176 84M130 176L166 134M166 134l30 40M170 96l44 -10", 9, G[5]) + P("M160 88l20 -8l8 52l-24 6z", G[5]) + C(176, 66, 11, G[1]) + P("M160 60h34l-6 -4q-10 -14 -22 0z", G[5]) + P("M196 96q-4 -30 34 -34q34 6 30 34q-10 -8 -20 0q-10 -8 -22 0q-10 -8 -22 0z", G[5], 'transform="rotate(50 226 90)"') + L("M214 86l22 14", 3, G[5])],
  ["Star Wars", ciel(G[5]) + N(40, (i) => C((i * 71) % 300, (i * 47) % 220, 1.2, G[0])) + C(216, 70, 50, G[2]) + C(200, 54, 14, G[3]) + L("M166 74h100", 3, G[4]) + L("M40 196L136 96", 9, G[1]) + L("M40 196L136 96", 4, "#fff") + L("M180 200L84 106", 9, G[2]) + L("M180 200L84 106", 4, G[0]) + L("M40 196l-14 14M180 200l12 12", 10, G[3])],
  ["Mon Oncle", ciel(G[1]) + R(40, 40, 180, 130, G[0]) + R(30, 34, 200, 10, G[3]) + C(90, 78, 22, G[3]) + C(160, 78, 22, G[3]) + C(90, 78, 9, G[5]) + C(160, 78, 9, G[5]) + R(108, 120, 34, 50, G[3]) + R(0, 170, 300, 50, G[2]) + P("M124 170q-4 30 40 50h-60q-20 -30 -8 -50z", G[0]) + at(248, 128, 1, 6, C(0, -34, 11, G[1]) + P("M-17 -40h34l-6 -4q-2 -12 -11 -12t-11 12z", G[5]) + L("M8 -30l20 4v-7", 3, G[5]) + P("M-14 32l4 -54h20l8 54z", G[4]) + L("M-6 32v26M8 32v26", 6, G[5]) + L("M-14 0l-18 50", 3, G[5]))],
  ["Là-haut", ciel(G[1]) + E(60, 170, 44, 10, G[0]) + E(250, 190, 54, 12, G[0]) + N(22, (i) => { const x = 150 + ((i * 31) % 92) - 46, y = 58 + ((i * 17) % 60) - 30; return L(`M${x} ${y}L150 140`, .8, G[3]) + E(x, y, 11, 13, G[1 + (i % 4)]); }) + P("M116 160l34 -26l34 26z", G[4]) + R(122, 160, 56, 36, G[0]) + R(144, 174, 14, 22, G[4]) + R(128, 168, 10, 10, G[3]) + R(164, 168, 10, 10, G[3])],
  ["Psychose", ciel(G[1]) + N(9, (i) => L(`M0 ${i * 26}h300M${i * 36} 0v220`, 1, G[2])) + R(0, 0, 300, 10, G[4]) + N(10, (i) => P(`M${i * 30} 10q8 110 0 210h22q8 -100 0 -210z`, G[0], 'opacity=".75"')) + P("M180 220q-8 -90 24 -104q-14 -34 14 -40q30 0 22 38q34 10 32 106z", G[4]) + L("M206 128L150 82", 17, G[4]) + P("M150 90l-14 -10l8 -58q12 24 14 58z", G[3]) + L("M60 40h44M104 40l10 14", 7, G[3]) + E(114, 58, 16, 6, G[3])],
  ["Le Bon, la Brute et le Truand", ciel(G[1]) + C(150, 90, 54, G[0]) + R(0, 160, 300, 60, G[3]) + N(9, (i) => L(`M${20 + i * 34} 160v-22M${12 + i * 34} 146h16`, 4, G[4])) + [[54, 1.1], [150, .85], [246, 1.1]].map(([x, s]) => at(x, 150, s, 0, P("M-16 44l5 -66h22l5 66h-12l-4 -32l-4 32z", G[5]) + C(0, -32, 9, G[5]) + P("M-22 -36h44l-9 -5q-1 -13 -13 -10q-12 -3 -13 10z", G[5]) + L("M-10 -16l-10 26M10 -16l10 26", 6, G[5]))).join("")],
  ["Jurassic Park", ciel(G[2]) + P("M0 150q60 -30 120 -6t180 -14v90h-300z", G[4]) + N(5, (i) => L(`M${16 + i * 64} 220q4 -60 -4 -110`, 5, G[5]) + N(5, (k) => L(`M${12 + i * 64} 110q${-30 + k * 15} ${-14 + Math.abs(2 - k) * 8} ${-36 + k * 18} ${8 + Math.abs(2 - k) * 5}`, 4, G[5]))) + P("M104 220q-6 -70 34 -90q-14 -44 24 -52q40 -10 78 8q10 14 0 18l-46 2l44 8q2 12 -10 12l-46 2q14 30 10 92z", G[5]) + C(178, 90, 4, G[0]) + N(6, (i) => P(`M${196 + i * 7} 105l3 8l3 -8z`, G[0]))],
  ["Monte là-dessus !", ciel(G[1]) + P("M0 220v-50h40v-24h34v74zM300 220v-60h-40v60z", G[2]) + R(120, 0, 130, 220, G[0]) + N(4, (i) => R(222, 20 + i * 52, 18, 30, G[3])) + C(166, 82, 48, G[1], `stroke="${G[5]}" stroke-width="6"`) + N(12, (i) => R(164, 40, 4, 9, G[5], `transform="rotate(${i * 30} 166 82)"`)) + L("M166 82L136 112M166 82v-28", 6, G[5]) + at(124, 162, 1, 8, L("M0 -22L10 -48M4 -20L22 -46", 6, G[5]) + C(0, -28, 9, G[0]) + C(-4, -29, 4, "none", `stroke="${G[5]}" stroke-width="1.6"`) + C(5, -29, 4, "none", `stroke="${G[5]}" stroke-width="1.6"`) + E(0, -37, 14, 3, G[1], `stroke="${G[5]}"`) + P("M-9 -18h18l2 34h-22z", G[5]) + L("M-6 16l-12 24M6 16l4 26", 7, G[5]))],
  ["La Belle et le Clochard", ciel(G[4]) + C(250, 40, 18, G[1]) + R(0, 160, 300, 60, G[1]) + N(8, (i) => R(i * 40, 160 + (i % 2) * 20, 20, 20, G[2])) + E(150, 166, 52, 12, G[0]) + N(6, (i) => L(`M${116 + i * 12} 160q8 -14 16 0`, 4, G[2])) + C(150, 152, 7, G[3]) + L("M112 128q38 24 78 0", 3.4, G[0]) + P("M40 220q-4 -80 30 -106q22 -14 42 10l4 8q-6 12 -26 10q-4 40 0 78z", G[3]) + P("M62 104q-20 4 -18 42q18 -6 24 -30z", G[5]) + C(90, 122, 3.4, G[5]) + C(115, 130, 4, G[5]) + P("M260 220q4 -80 -30 -106q-22 -14 -42 10l-4 8q6 12 26 10q4 40 0 78z", G[2]) + P("M222 106l14 -26l10 34z", G[4]) + C(212, 122, 3.4, G[5]) + C(187, 130, 4, G[5])],
  ["La Fièvre du samedi soir", ciel(G[5]) + C(150, 30, 24, G[1]) + N(4, (i) => L(`M128 ${18 + i * 8}h44M${134 + i * 10} 8v44`, 1.4, G[3])) + N(7, (i) => P(`M150 54L${i * 50 - 20} 220h26z`, "#fff", 'opacity=".12"')) + N(12, (i) => P(`M${i * 25} 190h25v30h-25z`, i % 2 ? G[1] : G[3])) + at(144, 130, 1.1, 0, C(0, -44, 10, G[1]) + P("M-11 -46q0 -14 12 -14t11 14q-10 -6 -23 0z", G[4]) + P("M-14 -32h28l-4 34h-20z", G[0]) + P("M-5 -32h10l-5 14z", G[5]) + L("M12 -28L40 -66", 8, G[0]) + L("M-12 -28L-28 -4l14 8", 8, G[0]) + L("M-4 2L-26 56M6 2L22 56", 11, G[0]))],
  ["La Panthère rose", ciel(G[1]) + P("M0 180h300v40h-300z", G[3]) + E(150, 194, 60, 9, G[4]) + at(140, 118, 1.1, 0, P("M-14 70q-10 -60 4 -86h20q14 26 4 86z", G[2]) + E(0, -34, 24, 18, G[2]) + P("M-22 -44q-10 -16 2 -14l8 8zM22 -44q10 -16 -2 -14l-8 8z", G[2]) + E(-8, -40, 6, 8, "#fff") + E(8, -40, 6, 8, "#fff") + C(-6, -38, 2.6, G[5]) + C(10, -38, 2.6, G[5]) + E(0, -28, 6, 4, G[5]) + L("M-6 -26l-22 -4M-6 -23l-20 6M6 -26l22 -4M6 -23l20 6", 1.4, G[5]) + L("M12 -6l24 20l12 -20", 7, G[2]) + L("M14 62q50 10 40 -30q-2 -16 12 -14", 7, G[2]) + L("M46 -8l18 -14", 3, G[5]))],
  ["Le Magicien d'Oz", ciel(G[3]) + P("M50 0h110q-14 34 -30 56q-6 30 -22 48q6 34 -8 64q-10 -30 -6 -64q-14 -24 -16 -50q-20 -26 -28 -54z", G[1]) + L("M62 16h90M74 40h60M84 66h40M90 94h22", 4, G[2]) + at(214, 92, 1, 16, P("M-28 -2l28 -26l28 26z", G[5]) + R(-22, -2, 44, 32, G[1]) + R(-6, 10, 12, 20, G[4])) + P("M0 176h300v44h-300z", G[4]) + P("M130 220q20 -20 8 -30q-6 -8 6 -14h14q-10 8 -2 14q18 12 14 30z", G[0]) + N(9, (i) => L(`M${10 + i * 34} 190v-24M${4 + i * 34} 174h12`, 3, G[5]))],
  ["Harry Potter à l'école des sorciers", ciel(G[4]) + N(14, (i) => C((i * 61) % 300, (i * 31) % 100, 1.4, G[0])) + P("M0 220v-34l30 -6v-60l10 -22l10 22v40h26v-70l12 -26l12 26v90h40v-50l10 -20l10 20v44l60 20l80 -10v36z", G[5]) + N(12, (i) => R(36 + (i * 23) % 130, 130 + (i % 4) * 16, 4, 7, G[0])) + at(214, 82, 1.15, -8, L("M-46 14L36 2", 4, G[2]) + P("M-46 6l-24 6l2 14l24 -6z", G[2]) + P("M-14 -26q-24 8 -40 30l36 2z", G[5]) + P("M-14 8l4 -36h16l8 34z", G[5]) + C(0, -36, 11, G[0]) + P("M-11 -38q0 -14 12 -13t10 12q-10 -4 -22 1z", G[5]) + C(-3, -35, 3.6, "none", `stroke="${G[5]}" stroke-width="1.6"`) + C(6, -35, 3.6, "none", `stroke="${G[5]}" stroke-width="1.6"`) + L("M6 -20l22 16M4 4l16 18", 6, G[5]))],
  ["Le Père Noël est une ordure", ciel(G[4]) + R(0, 178, 300, 42, G[3]) + at(116, 116, 1.25, 0, P("M-36 56q-6 -70 18 -78h36q24 8 18 78z", G[3]) + R(-36, 26, 72, 9, G[5]) + R(-5, -22, 10, 78, G[0]) + C(0, -42, 17, G[1]) + P("M-17 -46q-4 -28 26 -24q16 4 16 22q-8 -12 -14 -10l6 12z", G[3]) + R(-19, -52, 38, 8, G[0]) + C(26, -44, 6, G[0]) + P("M-17 -40q0 34 17 34t17 -34q-8 8 -17 6t-17 -6z", G[0]) + C(-6, -43, 2, G[5]) + C(6, -43, 2, G[5]) + L("M30 -10l28 8", 11, G[3])) + R(186, 92, 60, 54, G[5]) + P("M176 88q40 -28 80 0l-6 10h-68z", G[2]) + C(216, 120, 17, G[1]) + N(8, (i) => C(216 + 11 * Math.cos(i * .785), 120 + 11 * Math.sin(i * .785), 2.4, G[5])) + N(14, (i) => C((i * 43) % 300, (i * 29) % 90, 2.4, G[0]))],
];
export const PHOTO_CAILLOU = ciel(G[2]) + R(0, 160, 300, 60, G[4]) + P("M90 164q-14 -56 30 -80q42 -22 74 6q36 30 20 74z", G[3]) + L("M124 108q12 -10 26 0M172 124l16 6M140 140q10 6 20 0", 3, G[5]) + P("M214 96l22 -8l-4 14z", G[1]) + L("M200 78l6 -14M210 82l10 -10", 3, G[1]);
export const photoSVG = (inner) => `<svg viewBox="0 0 300 220" class="photo-svg" role="img" aria-label="Photo en cours de développement">${inner}</svg>`;
