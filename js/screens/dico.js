import { S, save, addTickets, checkTrophies } from "../store.js";
import { MOTS, HONNEUR } from "../data/dico.js";
import { topbar, esc, $, $$, norm, toast, confirmBox, shareText, pick, go } from "../ui.js";
import { sfx } from "../sound.js";
import { isFrebugue, foundTrace } from "../frebugue.js";

const all = () => MOTS.map((m, i) => ({ id: "m" + i, w: m[0], n: m[1], d: m[2], e: m[3] }));
let tab = "dico", query = "";

function list() {
  return {
    html: `${topbar("Dictionnaire")}
      <div class="row"><input type="search" id="q" placeholder="Chercher un mot…" value="${esc(query)}" autocomplete="off" enterkeyhint="search"></div>
      <div class="tabs"><button data-t="dico" class="${tab === "dico" ? "on" : ""}">Le dictionnaire</button><button data-t="mine" class="${tab === "mine" ? "on" : ""}">Mes mots (${S.dico.mine.length})</button></div>
      <div class="row"><a class="btn small" href="#/dico/nouveau" data-sfx="tap">✒️ Inventer un mot</a><button class="btn small ghost" id="rnd">🎲 Au hasard</button></div>
      <div id="list"></div>`,
    mount(root) {
      const draw = () => {
        const q = norm(query);
        let html = "";
        if (tab === "dico") {
          const items = all().filter((m) => !q || norm(m.w).includes(q) || norm(m.d).includes(q)).sort((a, b) => a.w.localeCompare(b.w, "fr"));
          if (!q || norm(HONNEUR.w).includes(q)) html += `<a class="dico-item honor" href="#/dico/mot/${HONNEUR.id}"><span><span class="ribbon" style="margin:0 0 4px">Entrée d'honneur</span><br><b style="color:#f5dc9c">${esc(HONNEUR.w)}</b> <span class="n">${esc(HONNEUR.n)}</span></span><span>⚽</span></a>`;
          let letter = "";
          items.forEach((m) => {
            const L = norm(m.w)[0].toUpperCase();
            if (L !== letter) { letter = L; html += `<div class="dico-letter">${L}</div>`; }
            html += `<a class="dico-item ${S.dico.read[m.id] ? "read" : ""}" href="#/dico/mot/${m.id}"><span><b>${esc(m.w)}</b> <span class="n">${esc(m.n)}</span></span><span class="small muted">${S.dico.read[m.id] ? "lu" : "›"}</span></a>`;
          });
          if (!items.length && q) html += `<p class="muted center">Aucun mot ne correspond. C'est peut-être le moment de l'inventer ?</p><a class="btn block" href="#/dico/nouveau?w=${encodeURIComponent(query)}">Inventer « ${esc(query)} »</a>`;
          html += `<p class="small muted center" style="margin-top:16px">${Object.keys(S.dico.read).length} / ${MOTS.length + 1} entrées lues</p>`;
        } else {
          const items = S.dico.mine.filter((m) => !q || norm(m.w).includes(q)).sort((a, b) => a.w.localeCompare(b.w, "fr"));
          html += items.length ? items.map((m) => `<a class="dico-item read" href="#/dico/mot/${m.id}"><span><b>${esc(m.w)}</b> <span class="n">${esc(m.n)}</span></span><span>✒️</span></a>`).join("")
            : `<div class="paper center"><div style="font-size:2.4rem">✒️</div><p>Votre dictionnaire personnel est encore vierge.</p><p class="muted">Chaque mot inventé rapporte 10 tickets.</p></div>`;
        }
        $("#list", root).innerHTML = html;
      };
      draw();
      $("#q", root).oninput = (e) => {
        query = e.target.value; draw();
        if (isFrebugue(query)) { e.target.blur(); e.target.value = ""; query = ""; draw(); foundTrace(); }
      };
      $$("[data-t]", root).forEach((b) => (b.onclick = () => { tab = b.dataset.t; sfx.tap(); $$("[data-t]", root).forEach((x) => x.classList.toggle("on", x === b)); $$(".tabs button", root)[1].textContent = `Mes mots (${S.dico.mine.length})`; draw(); }));
      $("#rnd", root).onclick = () => go(`#/dico/mot/m${Math.floor(Math.random() * MOTS.length)}`);
    },
  };
}

function find(id) {
  if (id === HONNEUR.id) return { ...HONNEUR, honor: true };
  if (id.startsWith("m")) { const m = MOTS[+id.slice(1)]; return m && { id, w: m[0], n: m[1], d: m[2], e: m[3] }; }
  const u = S.dico.mine.find((x) => x.id === id); return u && { ...u, mine: true };
}

function entry(id) {
  const m = find(id); if (!m) return { html: "", mount() { go("#/dico"); } };
  const first = !S.dico.read[id] && !m.mine;
  return {
    html: `${topbar("Dictionnaire", { back: "#/dico" })}
      <article class="paper entry">
        ${m.honor ? `<div class="ribbon">Entrée d'honneur</div>` : m.mine ? `<div class="ribbon" style="background:#3a2416">Création de Laurent</div>` : ""}
        <div class="w">${esc(m.w)}</div><div class="n">${esc(m.n)}</div>
        <div class="d">${esc(m.d)}</div>
        ${m.e ? `<div class="e">${esc(m.e)}</div>` : ""}
        ${m.note ? `<div class="note">${esc(m.note)}</div>` : ""}
        ${m.honor ? `<p class="center" style="margin:16px 0 0;font-style:italic;color:#7c5a38">En hommage à Jean-Claude Tary.</p>` : ""}
        ${m.mine && m.date ? `<p class="small muted" style="margin-top:12px">Inventé le ${new Date(m.date).toLocaleDateString("fr-FR")}</p>` : ""}
      </article>
      <div class="spacer"></div>
      <div class="stack">
        <button class="btn block" id="share">📤 Partager ce mot</button>
        ${m.mine ? `<div class="row"><a class="btn ghost" href="#/dico/edit/${m.id}">Modifier</a><button class="btn ghost" id="del">Supprimer</button></div>` : `<button class="btn block ghost" id="rnd">🎲 Un autre mot au hasard</button>`}
      </div>`,
    mount(root) {
      if (first) { S.dico.read[id] = 1; if (m.honor) S.stats.honor = true; save(); addTickets(1, "lecture"); checkTrophies(); }
      $("#share", root).onclick = () => shareText(m.w, `${m.w} (${m.n}) : ${m.d}${m.e ? `\nExemple : ${m.e}` : ""}\n\n— Extrait du dictionnaire de Mon Oncle`);
      const rnd = $("#rnd", root); if (rnd) rnd.onclick = () => go(`#/dico/mot/m${Math.floor(Math.random() * MOTS.length)}`);
      const del = $("#del", root);
      if (del) del.onclick = async () => { if (await confirmBox(`<h3>Supprimer « ${esc(m.w)} » ?</h3><p>Le mot disparaîtra de votre dictionnaire.</p>`, "Supprimer")) { S.dico.mine = S.dico.mine.filter((x) => x.id !== m.id); save(); go("#/dico"); } };
    },
  };
}

const NATURES = ["n. m.", "n. f.", "n.", "adj.", "v.", "adv.", "interj.", "loc."];
function form(editId) {
  const params = new URLSearchParams(location.hash.split("?")[1] || "");
  const m = editId ? S.dico.mine.find((x) => x.id === editId) : null;
  const w0 = m?.w || params.get("w") || "";
  return {
    html: `${topbar(m ? "Modifier un mot" : "Inventer un mot", { back: "#/dico" })}
      <div class="paper">
        <label class="lbl" for="w">Le mot</label><input id="w" type="text" maxlength="40" value="${esc(w0)}" placeholder="Ex. : Bobinophile" autocomplete="off">
        <label class="lbl" for="n">Nature</label><select id="n">${NATURES.map((n) => `<option ${m?.n === n ? "selected" : ""}>${n}</option>`).join("")}</select>
        <label class="lbl" for="d">Définition</label><textarea id="d" rows="3" placeholder="Ce que ça veut dire…">${esc(m?.d || "")}</textarea>
        <label class="lbl" for="e">Exemple (facultatif)</label><textarea id="e" rows="2" placeholder="Une phrase qui l'utilise…">${esc(m?.e || "")}</textarea>
      </div>
      <div class="spacer"></div><button class="btn block velvet" id="save">${m ? "Enregistrer" : "Ajouter au dictionnaire (+10 🎟️)"}</button>`,
    mount(root) {
      $("#save", root).onclick = () => {
        const w = $("#w", root).value.trim(), d = $("#d", root).value.trim();
        if (isFrebugue(w)) {
          if (!S.dico.mine.some((x) => isFrebugue(x.w))) S.dico.mine.push({ id: "u" + Date.now().toString(36), w: "Frébugue", n: "n. m.", d: d || "Espèce disparue, la plus contradictoire de l'histoire naturelle.", e: $("#e", root).value.trim(), date: Date.now() });
          save(); return foundTrace();
        }
        if (!w || !d) { sfx.fail(); return toast("Il faut au moins un mot et une définition !"); }
        const dup = [...all(), ...S.dico.mine].some((x) => norm(x.w) === norm(w) && x.id !== m?.id);
        if (dup) { sfx.fail(); return toast("Ce mot existe déjà dans le dictionnaire !"); }
        if (m) { Object.assign(m, { w, n: $("#n", root).value, d, e: $("#e", root).value.trim() }); save(); toast("Mot modifié."); go(`#/dico/mot/${m.id}`); return; }
        const id = "u" + Date.now().toString(36);
        S.dico.mine.push({ id, w, n: $("#n", root).value, d, e: $("#e", root).value.trim(), date: Date.now() }); save();
        tab = "mine";
        sfx.fanfare(); addTickets(10, "mot"); checkTrophies();
        go(`#/dico/mot/${id}`);
      };
    },
  };
}

export const dicoRoutes = [
  [/^\/dico$/, list],
  [/^\/dico\/mot\/([\w-]+)$/, entry],
  [/^\/dico\/nouveau(?:\?.*)?$/, () => form(null)],
  [/^\/dico\/edit\/([\w-]+)$/, form],
];
