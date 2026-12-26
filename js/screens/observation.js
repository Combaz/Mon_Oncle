// Jeux d'observation : L'intrus dans le décor, Témoin oculaire, La chambre noire. Et Le montage, Le mot du jour.
import { S, save, addTickets, checkTrophies, rankIndex, dayKey } from "../store.js";
import { topbar, esc, $, $$, shuffle, pick, modal, toast, confetti, BRAVO, OUPS, norm } from "../ui.js";
import { sfx } from "../sound.js";
import { DECORS, INTRUS, decorSVG, temoin, PHOTOS, PHOTO_CAILLOU, photoSVG } from "../art.js";
import { FILMS, RECITS, MOTS_JOUR } from "../data/nouveaux.js";
import { partie } from "../partie.js";

const refaire = () => dispatchEvent(new HashChangeEvent("hashchange"));
function resultat(stage, { score, sur, verdict, tickets, jeu, plus = "" }) {
  const bien = score / sur >= .6;
  stage.innerHTML = `<div class="paper result-hero"><div class="score" style="color:#7a151c">${score}<span style="font-size:1.6rem">/${sur}</span></div><div class="verdict" style="color:#3a2416">${verdict}</div>
    <div class="quote" style="color:#7c5a38">${pick(bien ? BRAVO : OUPS)}</div>${plus}${tickets ? `<p><b>+${tickets} tickets</b></p>` : ""}</div>
    <div class="spacer"></div><div class="stack"><button class="btn block" id="again">Rejouer</button><a class="btn block ghost" href="#/jeux">Retour aux jeux</a></div>`;
  if (score === sur) { sfx.fanfare(); confetti(50); }
  $("#again", stage).onclick = refaire; scrollTo(0, 0);
  addTickets(tickets, jeu); checkTrophies(); partie(jeu);
}
const suite = (stage, label, fn) => { const d = document.createElement("div"); d.innerHTML = `<div class="spacer"></div><button class="btn block">${label}</button>`; stage.append(d); const b = $("button", d); b.onclick = fn; b.scrollIntoView({ behavior: "smooth", block: "nearest" }); };

// ---------- L'intrus dans le décor
function intrus() {
  return {
    html: `${topbar("L'intrus dans le décor", { back: "#/jeux" })}<div id="stage"></div>`,
    mount(root) {
      const stage = $("#stage", root);
      const neufs = shuffle(DECORS.filter((d) => !S.games.intrus[d.id])), vieux = shuffle(DECORS.filter((d) => S.games.intrus[d.id]));
      const decors = [...neufs, ...vieux].slice(0, 2); let k = 0, trouves = 0, gain = 0;
      const jouer = () => {
        const d = decors[k], garde = shuffle(d.spots.map((s) => s[0])).slice(0, 5), vus = new Set(); let vies = 3, fini = false;
        const tete = () => `<span>Décor ${k + 1} / 2</span><span>${vus.size}/5 trouvés · ${"🎬".repeat(vies)}${vies ? "" : "—"}</span>`;
        stage.innerHTML = `<div class="q-head" id="tete">${tete()}</div><h3 class="deco gold" style="font-size:1.25rem">${d.t}</h3><p class="small muted" style="margin:2px 0 10px">Cinq objets n'ont rien à faire là. Touchez-les ! Trois erreurs, et on coupe.</p>
          <div class="cadre-photo">${decorSVG(d, garde)}</div><div id="dit" class="explain" style="min-height:52px">Ouvrez l'œil…</div>`;
        const svg = $("svg", stage), dit = $("#dit", stage), marks = $("#marks", stage);
        const rond = (s, c) => { marks.insertAdjacentHTML("beforeend", `<circle cx="${s[1]}" cy="${s[2]}" r="${Math.max(24, 32 * s[3])}" fill="none" stroke="${c}" stroke-width="4" class="rond"/>`); };
        const fin = () => {
          fini = true;
          if (vus.size === 5 && vies === 3) S.games.intrusParfait++;
          d.spots.filter((s) => garde.includes(s[0]) && !vus.has(s[0])).forEach((s) => rond(s, "#f08a7f"));
          trouves += vus.size; if (vus.size === 5) { gain += S.games.intrus[d.id] ? 4 : 12; S.games.intrus[d.id] = 1; } gain += vus.size; save();
          dit.innerHTML = vus.size === 5 ? `Tous démasqués ! ${esc(d.ok)}` : `Coupez ! Les intrus manqués sont entourés en rouge : ${d.spots.filter((s) => garde.includes(s[0]) && !vus.has(s[0])).map((s) => INTRUS[s[0]][0].toLowerCase()).join(", ")}.`;
          suite(stage, k ? "Voir le résultat" : "Décor suivant", () => { k++; k < 2 ? (jouer(), scrollTo(0, 0)) : resultat(stage, { score: trouves, sur: 10, verdict: trouves === 10 ? "Accessoiriste en chef" : trouves >= 7 ? "Script attentive" : trouves >= 4 ? "Figurant distrait" : "Lunettes conseillées", tickets: gain, jeu: "intrus" }); });
        };
        svg.onclick = (e) => {
          if (fini) return;
          const r = svg.getBoundingClientRect(), x = (e.clientX - r.left) * 360 / r.width, y = (e.clientY - r.top) * 420 / r.height;
          if (d.caillou && !S.freb.caillou && Math.hypot(x - d.caillou[0], y - d.caillou[1]) < d.caillou[2]) {
            const surIntrus = d.spots.some((s) => garde.includes(s[0]) && Math.hypot(x - s[1], y - s[2]) < 26);
            if (!surIntrus) { S.freb.caillou = true; save(); sfx.mystery(); modal(`<h3>Tiens…</h3><p>Ce gros caillou n'est pas un intrus. Il est tiède, et il porte la trace d'un bec. Ou d'une bouche. Ou des deux.</p>`, [{ label: "Je note ça quelque part", value: 1 }]); return; }
          }
          const s = d.spots.filter((q) => garde.includes(q[0]) && !vus.has(q[0])).map((q) => [q, Math.hypot(x - q[1], y - q[2])]).sort((a, c) => a[1] - c[1])[0];
          if (s && s[1] < Math.max(26, 34 * s[0][3])) { vus.add(s[0][0]); rond(s[0], "#8fd07e"); sfx.good(); dit.innerHTML = `<b>${INTRUS[s[0][0]][0]} !</b> ${INTRUS[s[0][0]][1]}`; if (vus.size === 5) fin(); }
          else if (!d.spots.some((q) => vus.has(q[0]) && Math.hypot(x - q[1], y - q[2]) < 30)) {
            vies--; sfx.fail(); marks.insertAdjacentHTML("beforeend", `<path d="M${x - 9} ${y - 9}l18 18M${x + 9} ${y - 9}l-18 18" stroke="#f08a7f" stroke-width="4" stroke-linecap="round"/>`);
            dit.textContent = pick(["Non, ça, c'est parfaitement d'époque.", "L'accessoiriste est vexé : c'est authentique.", "Raté ! Cet élément a tous ses papiers."]); if (!vies) fin();
          }
          $("#tete", stage).innerHTML = tete();
        };
      };
      jouer();
    },
  };
}

// ---------- Témoin oculaire
function temoinJeu() {
  return {
    html: `${topbar("Témoin oculaire", { back: "#/jeux" })}<div id="stage"></div>`,
    mount(root) {
      const stage = $("#stage", root); let k = 0, bon = 0, timer = null;
      const jouer = () => {
        const s = temoin(); let bonsIci = 0, n = 0;
        stage.innerHTML = `<div class="q-head"><span>Témoignage ${k + 1} / 2</span><span>${s.lieu}</span></div><div class="paper center"><div style="font-size:2.6rem">🕵️</div><p>Une scène va s'afficher pendant <b>10 secondes</b>. Regardez tout : les gens, les objets, la fenêtre…</p><p style="margin-bottom:0">Ensuite, l'inspecteur aura cinq questions.</p></div><div class="spacer"></div><button class="btn block velvet" id="go">Je suis prêt</button>`;
        $("#go", stage).onclick = () => {
          stage.innerHTML = `<div class="q-head"><span>${s.lieu}</span><span id="sec">10 s</span></div><div class="cadre-photo">${s.svg}</div><div class="compte"><i id="bar"></i></div>`;
          scrollTo(0, 0); const t0 = Date.now(); let avant = 10;
          timer = setInterval(() => { const r = 10 - (Date.now() - t0) / 1000; const c = Math.max(0, Math.ceil(r)); if (c !== avant) { avant = c; if (c <= 3 && c) sfx.tick(); } $("#sec", stage).textContent = c + " s"; $("#bar", stage).style.width = Math.max(0, r * 10) + "%"; if (r <= 0) { clearInterval(timer); sfx.whoosh(); poser(); } }, 100);
        };
        const poser = () => {
          if (n >= 5) {
            if (bonsIci === 5) S.games.temoinParfait++; save(); k++;
            stage.innerHTML = `<div class="q-head"><span>Vérification : ${bonsIci} / 5</span></div><div class="cadre-photo">${s.svg}</div>`;
            return suite(stage, k < 2 ? "Deuxième témoignage" : "Voir le résultat", () => { if (k < 2) return jouer(); S.games.temoin++; save(); resultat(stage, { score: bon, sur: 10, verdict: bon >= 9 ? "Mémoire photographique" : bon >= 7 ? "Témoin fiable" : bon >= 5 ? "Témoin hésitant" : "Vous regardiez ailleurs ?", tickets: bon * 2, jeu: "temoin" }); });
          }
          const q = s.q[n];
          stage.innerHTML = `<div class="q-head"><span>Question ${n + 1} / 5</span><span>${bonsIci} ✓</span></div><div class="paper question">${q.t}</div><div class="answers">${q.o.map((o, i) => `<button class="answer" data-o="${esc(o)}"><span class="letter">${"ABCD"[i]}</span><span>${esc(o[0].toUpperCase() + o.slice(1))}</span></button>`).join("")}</div>`;
          $$(".answer", stage).forEach((b) => (b.onclick = () => {
            const ok = b.dataset.o === q.r; $$(".answer", stage).forEach((x) => { x.disabled = true; if (x.dataset.o === q.r) x.classList.add("ok"); else if (x !== b) x.classList.add("dim"); });
            if (ok) { bon++; bonsIci++; sfx.good(); } else { b.classList.add("ko"); sfx.fail(); }
            n++; suite(stage, n < 5 ? "Question suivante" : "Revoir la scène", poser);
          }));
        };
      };
      jouer(); return () => clearInterval(timer);
    },
  };
}

// ---------- La chambre noire
const DUREE = 24;
function chambre() {
  return {
    html: `${topbar("La chambre noire", { back: "#/jeux" })}<div id="stage"></div>`,
    mount(root) {
      const stage = $("#stage", root); let timer = null, k = 0, pts = 0, gain = 0;
      const idx = PHOTOS.map((_, i) => i), l = [...shuffle(idx.filter((i) => !S.games.photos[i])), ...shuffle(idx.filter((i) => S.games.photos[i]))].slice(0, 5).map((i) => ({ i }));
      if (!S.freb.photo && rankIndex() >= 1) l.splice(2, 0, { freb: true });
      let vraies = 0;
      const jouer = () => {
        if (k >= l.length) return resultat(stage, { score: pts, sur: 25, verdict: pts >= 21 ? "L'œil du photographe" : pts >= 14 ? "Bel instinct" : pts >= 7 ? "Un peu surexposé" : "Pellicule voilée", tickets: gain, jeu: "photo" });
        const it = l[k], titre = it.freb ? null : PHOTOS[it.i][0]; if (!it.freb) vraies++;
        const choix = shuffle(it.freb ? shuffle(PHOTOS).slice(0, 4).map((p) => p[0]) : [titre, ...shuffle(PHOTOS.filter((p) => p[0] !== titre)).slice(0, 3).map((p) => p[0])]);
        stage.innerHTML = `<div class="q-head"><span>${it.freb ? "Photo non répertoriée" : `Photo ${vraies} / 5`}</span><span id="val">5 points</span></div>
          <div class="labo"><div class="lampe"></div><div class="bac"><div id="ph">${photoSVG(it.freb ? PHOTO_CAILLOU : PHOTOS[it.i][1])}</div></div></div>
          <p class="small muted center" style="margin:10px 0 0">Quel film se révèle ? Plus vous répondez tôt, plus vous marquez.</p>
          <div class="answers">${choix.map((o, i) => `<button class="answer" data-o="${esc(o)}"><span class="letter">${"ABCD"[i]}</span><span>${esc(o)}</span></button>`).join("")}</div>`;
        const ph = $("#ph", stage), t0 = Date.now(); let val = 5;
        const poser = (t) => { const r = t ** .6; ph.style.opacity = Math.min(1, .05 + r * 1.05); ph.style.filter = `blur(${((1 - r) * 15).toFixed(1)}px) contrast(${(.3 + r * .7).toFixed(2)})`; };
        poser(0);
        timer = setInterval(() => { const r = Math.min(1, (Date.now() - t0) / 1000 / DUREE); poser(r); val = Math.max(1, 5 - Math.floor(r * 5)); $("#val", stage).textContent = val + (val > 1 ? " points" : " point"); if (r >= 1) clearInterval(timer); }, 120);
        $$(".answer", stage).forEach((b) => (b.onclick = () => {
          clearInterval(timer); const vite = (Date.now() - t0) / 1000; poser(1); ph.style.transition = "opacity .5s, filter .5s";
          $$(".answer", stage).forEach((x) => { x.disabled = true; if (x.dataset.o === titre) x.classList.add("ok"); else if (x !== b) x.classList.add("dim"); });
          k++;
          if (it.freb) { S.freb.photo = true; save(); sfx.mystery(); stage.insertAdjacentHTML("beforeend", `<div class="explain">Aucun de ces titres ne convient… Derrière le gros caillou, on devine une plume, ou un poil. Cette photo ne compte pas, mais gardez-la en tête.</div>`); return suite(stage, "Photo suivante", jouer); }
          const ok = b.dataset.o === titre;
          if (ok) { pts += val; gain += S.games.photos[it.i] ? 1 : 1 + val; S.games.photos[it.i] = 1; if (vite < DUREE / 5) S.games.photoEclair++; sfx.good(); } else { b.classList.add("ko"); sfx.fail(); }
          save(); stage.insertAdjacentHTML("beforeend", `<div class="explain">${ok ? `Révélée en ${Math.max(1, Math.round(vite))} seconde${vite >= 1.5 ? "s" : ""} : +${val} point${val > 1 ? "s" : ""}.` : `C'était « ${esc(titre)} ».`}</div>`);
          suite(stage, k >= l.length ? "Voir le résultat" : "Photo suivante", jouer);
        }));
      };
      stage.innerHTML = `<div class="paper center"><div style="font-size:2.6rem">📷</div><p>Cinq photos plongent dans le révélateur. L'image apparaît peu à peu : reconnaissez le film le plus tôt possible.</p><p class="muted" style="margin-bottom:0">Un photographe n'oublie jamais l'odeur du fixateur.</p></div><div class="spacer"></div><button class="btn block velvet" id="go">🔴 Allumer la lampe rouge</button>`;
      $("#go", stage).onclick = jouer; return () => clearInterval(timer);
    },
  };
}

// ---------- Le montage
function montage() {
  return {
    html: `${topbar("Le montage", { back: "#/jeux" })}<div id="stage"></div>`,
    mount(root) {
      const stage = $("#stage", root); let k = 0, total = 0, gain = 0;
      const rec = [...shuffle(RECITS.map((_, i) => i).filter((i) => !S.games.recits[i])), ...shuffle(RECITS.map((_, i) => i).filter((i) => S.games.recits[i]))].slice(0, 2);
      const dates = () => { const o = []; for (const f of shuffle(FILMS)) { if (o.every((x) => Math.abs(x[1] - f[1]) >= 4)) o.push(f); if (o.length === 5) break; } return o.sort((a, b) => a[1] - b[1]); };
      const jouer = () => {
        const recit = k % 2 === 1, ri = rec[(k - 1) / 2];
        const ordre = recit ? RECITS[ri][1].map((t) => ({ t })) : dates().map((f) => ({ t: f[0], an: f[1], e: f[2] }));
        const melange = shuffle(ordre); while (melange.every((x, i) => x === ordre[i])) melange.reverse(); let choix = [];
        const dessiner = () => {
          stage.innerHTML = `<div class="q-head"><span>Manche ${k + 1} / 4</span><span>${total} ✓</span></div>
            <h3 class="deco gold" style="font-size:1.2rem">${recit ? `« ${esc(RECITS[ri][0])} »` : "Du plus ancien au plus récent"}</h3><p class="small muted" style="margin:2px 0 12px">${recit ? "Les scènes sont dans le désordre. Touchez-les dans l'ordre de l'histoire." : "Touchez les films dans leur ordre de sortie."}</p>
            <div class="bande">${melange.map((x) => { const p = choix.indexOf(x); return `<button class="plan-l ${p >= 0 ? "ok" : ""}" data-i="${melange.indexOf(x)}"><span class="num">${p >= 0 ? p + 1 : ""}</span><span class="grow"><b>${x.e ? x.e + " " : ""}${esc(x.t)}</b></span></button>`; }).join("")}</div>
            <div class="spacer"></div><div class="row"><button class="btn ghost" id="raz" ${choix.length ? "" : "disabled"}>Recommencer</button><button class="btn velvet" id="ok" ${choix.length === 5 ? "" : "disabled"}>✂️ Monter</button></div>`;
          $$(".plan-l", stage).forEach((b) => (b.onclick = () => { const x = melange[+b.dataset.i], p = choix.indexOf(x); sfx.tick(); p >= 0 ? (choix = choix.slice(0, p)) : choix.push(x); dessiner(); }));
          $("#raz", stage).onclick = () => { choix = []; dessiner(); };
          $("#ok", stage).onclick = () => {
            const n = choix.filter((x, i) => x === ordre[i]).length; total += n; gain += n + (n === 5 ? 3 : 0); if (n === 5) { sfx.good(); if (recit) S.games.recits[ri] = 1; } else sfx.fail(); save();
            stage.innerHTML = `<div class="q-head"><span>Manche ${k + 1} / 4</span><span>${n} / 5 bien placés</span></div><h3 class="deco gold" style="font-size:1.2rem">${n === 5 ? "Montage parfait !" : "Le bon montage était :"}</h3><div class="spacer"></div>
              <div class="bande">${ordre.map((x, i) => `<div class="plan-l ${choix[i] === x ? "ok" : "non"}"><span class="num">${i + 1}</span><span class="grow"><b>${x.e ? x.e + " " : ""}${esc(x.t)}</b>${x.an ? `<small>${x.an}</small>` : ""}</span><span>${choix[i] === x ? "✅" : "❌"}</span></div>`).join("")}</div>`;
            k++; suite(stage, k < 4 ? "Manche suivante" : "Voir le résultat", () => { if (k < 4) { jouer(); return scrollTo(0, 0); } S.games.montage++; if (total === 20) S.games.montageParfait++; save(); resultat(stage, { score: total, sur: 20, verdict: total >= 18 ? "Monteur de génie" : total >= 12 ? "Coupes franches" : total >= 7 ? "Quelques faux raccords" : "Film expérimental", tickets: gain, jeu: "montage" }); });
          };
        };
        dessiner();
      };
      jouer();
    },
  };
}

// ---------- Le mot du jour
const RANGS = ["AZERTYUIOP", "QSDFGHJKLM", "⏎WXCVBN⌫"];
export function noter(essai, mot) {
  const r = Array(mot.length).fill("non"), reste = [...mot];
  [...essai].forEach((c, i) => { if (c === mot[i]) { r[i] = "bien"; reste[i] = null; } });
  [...essai].forEach((c, i) => { if (r[i] !== "bien") { const p = reste.indexOf(c); if (p >= 0) { r[i] = "mal"; reste[p] = null; } } });
  return r;
}
function motJour(libre) {
  const M = S.games.mot, auj = dayKey();
  let mot, indice, essais, fini;
  if (libre) { [mot, indice] = pick(MOTS_JOUR); essais = []; fini = false; }
  else {
    const j = Math.floor(new Date(auj + "T12:00:00").getTime() / 864e5); [mot, indice] = MOTS_JOUR[(j * 53) % MOTS_JOUR.length];
    if (M.jour !== auj) { M.jour = auj; M.essais = []; M.fini = false; save(); } essais = M.essais; fini = M.fini;
  }
  return {
    html: `${topbar(libre ? "Encore un mot" : "Le mot du jour", { back: "#/jeux" })}<p class="small muted" id="aide" style="margin:0 0 10px"></p><div class="grille" id="g" style="--n:${mot.length}"></div><div id="bas"></div>`,
    mount(root) {
      let cur = ""; const G = $("#g", root), bas = $("#bas", root);
      $("#aide", root).textContent = `Un mot de ${mot.length} lettres, sans accent, venu du cinéma, de la photo, de l'écriture ou des années 80. Six essais.`;
      const dessiner = (anim) => {
        G.innerHTML = Array.from({ length: 6 }, (_, l) => { const e = essais[l], n = e && noter(e, mot); return `<div class="lig ${anim && l === essais.length - 1 ? "retourne" : ""}">${Array.from({ length: mot.length }, (_, i) => `<span class="${e ? n[i] : l === essais.length && cur[i] ? "plein" : ""}">${e ? e[i] : l === essais.length ? cur[i] || "" : ""}</span>`).join("")}</div>`; }).join("");
        if (fini) return;
        const etat = {}; essais.forEach((e) => noter(e, mot).forEach((r, i) => { const o = ["non", "mal", "bien"]; if (o.indexOf(r) > o.indexOf(etat[e[i]] || "")) etat[e[i]] = r; }));
        $$("[data-c]", bas).forEach((b) => { b.className = "tch " + (etat[b.dataset.c] || "") + (b.dataset.c === "⏎" || b.dataset.c === "⌫" ? " large" : ""); });
        const ind = $("#ind", bas); if (ind) ind.innerHTML = essais.length >= 3 ? `💡 ${esc(indice)}` : `<span class="muted">Un indice apparaîtra après trois essais.</span>`;
      };
      const taper = (c) => {
        if (fini) return;
        if (c === "⌫") cur = cur.slice(0, -1);
        else if (c === "⏎") {
          if (cur.length < mot.length) { sfx.fail(); return toast(`Il faut ${mot.length} lettres.`); }
          if (essais.includes(cur)) { sfx.fail(); return toast("Déjà essayé !"); }
          if (!/[AEIOUY]/.test(cur)) { sfx.fail(); return toast("Un mot sans voyelle ? Soyons sérieux deux secondes."); }
          essais.push(cur); const gagne = cur === mot; cur = ""; if (!libre) save(); sfx.whoosh(); dessiner(true);
          if (gagne || essais.length >= 6) terminer(gagne); return;
        } else if (cur.length < mot.length) cur += c;
        sfx.tick(); dessiner();
      };
      const terminer = (gagne) => {
        fini = true; M.joue++; if (gagne) M.gagne++;
        if (!libre) { M.fini = true; const h = new Date(); h.setDate(h.getDate() - 1); M.serie = gagne ? (M.dernier === dayKey(h) ? M.serie + 1 : 1) : 0; if (gagne) M.dernier = auj; M.record = Math.max(M.record, M.serie); }
        save(); gagne ? (sfx.fanfare(), confetti(40)) : sfx.fail(); fin();
        addTickets(gagne ? (libre ? 4 : 8) + (6 - essais.length) * 2 : 2, "mot"); checkTrophies(); partie("mot");
      };
      const fin = () => {
        const g = essais[essais.length - 1] === mot;
        bas.innerHTML = `<div class="paper center" style="margin-top:14px"><div class="small muted">${g ? `Trouvé en ${essais.length} essai${essais.length > 1 ? "s" : ""} !` : "Le mot était :"}</div><div class="deco" style="font-size:1.9rem;color:#6b1218;letter-spacing:.12em">${mot}</div><p style="margin:6px 0 0;font-style:italic">${esc(indice)}.</p>${!libre && M.serie > 1 ? `<p style="margin-bottom:0"><b>Série : ${M.serie} jours</b></p>` : ""}</div>
          <div class="spacer"></div><div class="stack"><button class="btn block" id="enc">Encore un mot</button><a class="btn block ghost" href="#/jeux">Retour aux jeux</a></div>${libre ? "" : `<p class="small muted center">Le prochain mot du jour arrive demain.</p>`}`;
        $("#enc", bas).onclick = () => (location.hash === "#/jeux/mot/libre" ? refaire() : (location.hash = "#/jeux/mot/libre"));
        $(".btn", bas).scrollIntoView({ behavior: "smooth", block: "nearest" });
      };
      const phys = (e) => { if (e.ctrlKey || e.metaKey || e.altKey) return; if (e.key === "Enter") { e.preventDefault(); taper("⏎"); } else if (e.key === "Backspace") taper("⌫"); else { const c = norm(e.key).toUpperCase(); if (/^[A-Z]$/.test(c) && e.key.length === 1) taper(c); } };
      if (fini) { dessiner(); fin(); return; }
      bas.innerHTML = `<div class="small center" id="ind" style="min-height:24px;margin:12px 0 8px;font-style:italic"></div><div class="clavier">${RANGS.map((r) => `<div>${[...r].map((c) => `<button data-c="${c}" aria-label="${c === "⏎" ? "Valider" : c === "⌫" ? "Effacer" : c}">${c === "⏎" ? "OK" : c}</button>`).join("")}</div>`).join("")}</div>`;
      bas.onclick = (e) => { const b = e.target.closest("[data-c]"); if (b) { b.blur(); taper(b.dataset.c); } };
      addEventListener("keydown", phys); dessiner(); return () => removeEventListener("keydown", phys);
    },
  };
}

export const observationRoutes = [
  [/^\/jeux\/intrus$/, intrus], [/^\/jeux\/temoin$/, temoinJeu], [/^\/jeux\/chambre$/, chambre], [/^\/jeux\/montage$/, montage],
  [/^\/jeux\/mot$/, () => motJour(false)], [/^\/jeux\/mot\/libre$/, () => motJour(true)],
];
