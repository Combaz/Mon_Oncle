import { S, save, addTickets, checkTrophies, rankIndex } from "../store.js";
import { CATS, DEVINETTES } from "../data/devinettes.js";
import { topbar, esc, $, filmbar, pick, BRAVO, modal } from "../ui.js";
import { sfx } from "../sound.js";
import { partie } from "../partie.js";

const visible = (d) => !d.rank || rankIndex() >= d.rank;
const inCat = (cat) => DEVINETTES.map((d, i) => [d, i]).filter(([d]) => d.cat === cat && visible(d));

function hub() {
  return {
    html: `${topbar("Devinettes")}
      <p class="muted">Écrivez votre réponse : les petites fautes sont pardonnées. Un indice coûte quelques tickets.</p>
      <div class="stack">${CATS.map((c) => {
        const list = inCat(c.id), done = list.filter(([, i]) => S.dev.solved[i]).length;
        return `<a class="ticket" href="#/devinettes/${c.id}" data-sfx="projector"><div class="row"><div class="tk-icon">${c.icon}</div><div style="flex:1">
          <div class="tk-title">${c.name}</div><div class="tk-sub">${c.desc} · ${done}/${list.length}</div><div style="margin-top:6px">${filmbar(done / list.length)}</div></div></div></a>`;
      }).join("")}</div>`,
  };
}

function cat(id) {
  const c = CATS.find((x) => x.id === id); if (!c) return { html: "", mount() { location.hash = "#/devinettes"; } };
  const list = inCat(id);
  return {
    html: `${topbar(`${c.icon} ${c.name}`, { back: "#/devinettes" })}
      <div>${list.map(([d, i], k) => `<a class="list-btn ${S.dev.solved[i] ? "done" : ""}" href="#/devinette/${i}">
        <span class="ico">${S.dev.solved[i] ? "✅" : S.dev.seen[i] ? "👁️" : "❔"}</span>
        <span class="grow"><span class="t">Devinette n° ${k + 1}</span><span class="s">${esc(d.q)}</span></span></a>`).join("")}</div>`,
  };
}

// ---------- Vérification tolérante des réponses écrites
const VIDES = new Set("le la les l un une des du de d mon ma mes ton ta tes son sa ses notre votre vos c est ce sont cest qui il elle on a au aux et je suis tu vous bien sur evidemment euh ou".split(" "));
const mots = (t) => String(t).toLowerCase().replace(/œ/g, "oe").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, " ").trim().split(" ").filter(Boolean);
function ecart(a, b) { let p = Array.from({ length: b.length + 1 }, (_, i) => i); for (let i = 1; i <= a.length; i++) { const q = [i]; for (let j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); p = q; } return p[b.length]; }
const proche = (a, b) => a === b || a === b + "s" || b === a + "s" || (Math.max(a.length, b.length) >= 5 && !/\d/.test(a + b) && ecart(a, b) <= (b.length >= 9 ? 2 : 1));
export function juste(d, saisie) {
  const tout = mots(saisie); if (!tout.length) return false;
  if (d.n != null) { const n = String(saisie).replace(/[\s\u00a0\u202f]/g, "").match(/\d+([.,]\d+)?/); return !!n && Number(n[0].replace(",", ".")) === d.n; }
  // Jeux de lettres : le mot exact est demandé (pas de tolérance trompeuse)
  const pareil = d.cat === "lettres" ? (a, b) => a === b || a === b + "s" : proche;
  const util = tout.filter((m) => !VIDES.has(m)), s = util.length ? util : tout;
  return (d.r || []).some((r) => {
    const rt = mots(r), ru = rt.filter((m) => !VIDES.has(m)), k = ru.length ? ru : rt;
    if (pareil(s.join(""), k.join(""))) return true;
    return s.length <= k.length + 3 && k.every((w) => s.some((m) => pareil(m, w))) && !/^(pas|ni|non)\b/.test(tout.join(" "));
  });
}

// Bloc question + saisie, réutilisé par la séance du jour. fin({ trouve, indice })
export function poserDevinette(box, d, fin) {
  let indice = false, essais = 0;
  const num = d.n != null;
  box.innerHTML = `<div class="paper"><div class="question ${d.cat === "rebus" ? "rebus" : ""}">${esc(d.q)}</div><div id="hint"></div><div id="ans"></div></div><div class="spacer"></div>
    <div id="saisie"><div class="row"><input type="text" id="rep" ${num ? 'inputmode="decimal"' : ""} placeholder="Votre réponse" aria-label="Votre réponse" autocomplete="off" autocapitalize="off" enterkeyhint="done" maxlength="80" style="flex:1;font-size:1.1rem;min-width:0"><button class="btn" id="ok" style="flex:0 0 auto">Valider</button></div>
    <div id="msg" class="small center" style="min-height:24px;margin:8px 0 10px;color:#f0b9a8" role="status"></div>
    <div class="row" id="b2"><button class="btn ghost" id="hintb">💡 Un indice</button><button class="btn ghost" id="voir">Voir la réponse</button></div></div>`;
  const inp = $("#rep", box), msg = $("#msg", box);
  const reveler = () => { $("#ans", box).innerHTML = `<div class="explain" style="color:#3a2416;margin-top:14px"><b>Réponse :</b> ${esc(d.a)}</div>`; if (d.frebugue && !S.freb.riddle) { S.freb.riddle = true; save(); sfx.mystery(); } };
  const clore = (trouve) => { $("#saisie", box).remove(); reveler(); fin({ trouve, indice }); };
  const verifier = () => {
    if (!inp.value.trim()) { inp.focus(); return; }
    if (juste(d, inp.value)) { inp.blur(); return clore(true); }
    essais++; sfx.fail(); inp.classList.remove("shake"); void inp.offsetWidth; inp.classList.add("shake"); inp.select();
    msg.textContent = essais === 1 ? "Ce n'est pas ça. Encore un effort !" : indice ? "Toujours pas… Cherchez encore, ou regardez la réponse." : "Toujours pas… Un indice, peut-être ?";
  };
  $("#ok", box).onclick = verifier; inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); verifier(); } };
  $("#hintb", box).onclick = (e) => { indice = true; sfx.tap(); $("#hint", box).innerHTML = `<div class="explain" style="color:#5b4029;margin-top:12px">💡 ${esc(d.h)}</div>`; e.currentTarget.remove(); };
  $("#voir", box).onclick = async () => {
    if (!essais && !(await modal(`<h3>Langue au chat ?</h3><p>La réponse sera révélée, sans ticket.</p>`, [{ label: "Oui, je donne ma langue", value: true, cls: "velvet" }, { label: "Non, je cherche encore", value: false, cls: "ghost paperghost" }]))) return;
    if (!essais) { sfx.whoosh(); return clore(false); }
    // L'app a pu refuser une bonne réponse : c'est le joueur qui tranche
    const dit = inp.value.trim(); reveler();
    $("#saisie", box).innerHTML = `<p class="center muted" style="margin:0 0 10px">${dit ? `Vous aviez écrit « ${esc(dit)} ». ` : ""}Alors, honnêtement ?</p><div class="row"><button class="btn" id="y">J'avais bon ! ✅</button><button class="btn ghost" id="n">Raté</button></div>`;
    $("#y", box).onclick = () => clore(true); $("#n", box).onclick = () => { sfx.fail(); clore(false); };
  };
}

function one(idx) {
  idx = +idx; const d = DEVINETTES[idx];
  if (!d || !visible(d)) return { html: "", mount() { location.hash = "#/devinettes"; } };
  const list = inCat(d.cat); const pos = list.findIndex(([, i]) => i === idx);
  const suivantes = [...list.slice(pos + 1), ...list.slice(0, pos)], nx = suivantes.find(([, i]) => !S.dev.solved[i]) || suivantes[0];
  const catInfo = CATS.find((c) => c.id === d.cat);
  return {
    html: `${topbar(`${catInfo.icon} Devinette n° ${pos + 1}`, { back: `#/devinettes/${d.cat}` })}<div id="box"></div><div id="ctrl"></div>`,
    mount(root) {
      const box = $("#box", root), ctrl = $("#ctrl", root);
      const liens = () => `<div class="stack"><a class="btn block" href="#/devinette/${nx[1]}">Devinette suivante</a><a class="btn block ghost" href="#/devinettes/${d.cat}">Toutes les devinettes</a></div>`;
      S.dev.seen[idx] = 1; save();
      if (S.dev.solved[idx]) {
        box.innerHTML = `<div class="paper"><div class="question ${d.cat === "rebus" ? "rebus" : ""}">${esc(d.q)}</div><div class="explain" style="color:#3a2416;margin-top:14px"><b>Réponse :</b> ${esc(d.a)}</div></div><p class="center muted">Déjà résolue ✓</p>`;
        ctrl.innerHTML = liens(); return;
      }
      poserDevinette(box, d, ({ trouve, indice }) => {
        ctrl.innerHTML = `${trouve ? `<p class="center gold" style="margin:0 0 14px">${pick(BRAVO)}</p>` : ""}${liens()}`;
        if (trouve) { S.dev.solved[idx] = 1; save(); sfx.good(); addTickets(indice ? 5 : 8, "devinette"); checkTrophies(); }
        partie("devinette");
      });
    },
  };
}

export const devRoutes = [
  [/^\/devinettes$/, hub],
  [/^\/devinettes\/(\w+)$/, cat],
  [/^\/devinette\/(\d+)$/, one],
];
