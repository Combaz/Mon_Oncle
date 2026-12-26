import { S, save, addTickets, checkTrophies, rankIndex, addToCarnet, dayKey } from "../store.js";
import { REPLIQUES, EMOJIS, IMPOSTURES, FREBUGUE_IMPOSTURE, PITCH, CADAVRE, SALOON } from "../data/jeux.js";
import { topbar, esc, $, $$, shuffle, pick, filmbar, BRAVO, OUPS, modal, confetti, words, toast, go } from "../ui.js";
import { sfx } from "../sound.js";
import { isFrebugue, foundTrace } from "../frebugue.js";
import { MOTS } from "../data/dico.js";
import { RECITS } from "../data/nouveaux.js";
import { DECORS, PHOTOS } from "../art.js";
import { partie } from "../partie.js";
import { carteAccueil } from "./tournage.js";

const cnt = (o) => Object.keys(o).length;
const rerender = () => dispatchEvent(new HashChangeEvent("hashchange"));

const NIV = [null, ["🍿", "Grand public", "Les films que tout le monde a vus"], ["🎟️", "Cinéphile", "Les classiques et les films cultes"], ["🤪", "Projectionniste fou", "Des pépites et des émojis tordus"]];
const emoNiv = (n) => EMOJIS.map((e, i) => i).filter((i) => EMOJIS[i][2] === n);

function hub() {
  const g = S.games, m = g.mot, motFait = m.jour === dayKey() && m.fini;
  const card = (href, icon, t, s, p, neuf) => `<a class="ticket" href="${href}" data-sfx="projector"><div class="row"><div class="tk-icon">${icon}</div><div style="flex:1;min-width:0"><div class="tk-title">${t}${neuf ? ' <span class="neuf">nouveau</span>' : ""}</div><div class="tk-sub">${s}</div>${p != null ? `<div style="margin-top:6px">${filmbar(p)}</div>` : ""}</div></div></a>`;
  const pl = (n, w) => `${n} ${w}${n > 1 ? "s" : ""}`;
  return {
    html: `${topbar("Jeux")}
    ${carteAccueil()}
    <h2 class="section">Ouvrez l'œil</h2>
    <div class="stack">
      ${card("#/jeux/intrus", "👁️", "L'intrus dans le décor", `Trouvez les anachronismes · ${cnt(g.intrus)}/${DECORS.length} décors`, cnt(g.intrus) / DECORS.length, !cnt(g.intrus))}
      ${card("#/jeux/temoin", "🕵️", "Témoin oculaire", `10 secondes pour tout retenir · ${pl(g.temoin, "enquête")}`, Math.min(g.temoin, 10) / 10, !g.temoin)}
      ${card("#/jeux/chambre", "📷", "La chambre noire", `Reconnaissez le film qui se révèle · ${cnt(g.photos)}/${PHOTOS.length}`, cnt(g.photos) / PHOTOS.length, !cnt(g.photos))}
    </div>
    <h2 class="section">Mots et répliques</h2>
    <div class="stack">
      ${card("#/jeux/mot", "🔠", "Le mot du jour", motFait ? "Trouvé ou perdu : revenez demain, ou jouez-en un autre" : "Un mot à deviner en six essais", Math.min(m.gagne, 30) / 30, !m.joue)}
      ${card("#/jeux/repliques", "💬", "Répliques cultes", `Complétez les phrases mythiques · ${cnt(g.rep)}/${REPLIQUES.length}`, cnt(g.rep) / REPLIQUES.length)}
      ${card("#/jeux/emojis", "🎞️", "Le film en émojis", `Trois niveaux de difficulté · ${cnt(g.emo)}/${EMOJIS.length}`, cnt(g.emo) / EMOJIS.length)}
      ${card("#/jeux/imposture", "🎭", "Vrai mot ou imposture ?", `Démasquez les faux mots · ${cnt(g.imp)}/${IMPOSTURES.length}`, cnt(g.imp) / IMPOSTURES.length)}
      ${card("#/jeux/montage", "✂️", "Le montage", `Remettez films et scènes dans l'ordre · ${pl(g.montage, "partie")}`, cnt(g.recits) / RECITS.length, !g.montage)}
    </div>
    <h2 class="section">À vos plumes</h2>
    <div class="stack">
      ${card("#/jeux/cadavre", "🃏", "Cadavre exquis", `Écrivez sans voir la suite · ${pl(g.cadavre, "partie")}`, Math.min(g.cadavre, 5) / 5)}
      ${card("#/jeux/saloon", "🍺", "Le Saloon des définitions", `Définissez des mots inventés · ${cnt(g.saloon)}/${SALOON.length}`, cnt(g.saloon) / SALOON.length)}
      ${card("#/jeux/pitch", "🎰", "Le pitch absurde", `La machine tire, vous écrivez · ${pl(g.pitch, "pitch").replace("pitchs", "pitchs")}`, Math.min(g.pitch, 10) / 10)}
    </div>`,
  };
}

// ---------- Moteur des jeux à choix (répliques, émojis, impostures) ----------
function roundGame({ title, store, items, rounds = 10, render, frebugue, jeu, ids = items.map((_, i) => i), gain = 3, back = "#/jeux" }) {
  return {
    html: `${topbar(title, { back })}<div id="stage"></div>`,
    mount(root) {
      const stage = $("#stage", root);
      const fresh = shuffle(ids.filter((i) => !S.games[store][i]));
      const old = shuffle(ids.filter((i) => S.games[store][i]));
      const list = [...fresh, ...old].slice(0, rounds).map((i) => ({ i }));
      if (frebugue && frebugue.cond()) list.splice(3, 0, { freb: true });
      let k = 0, good = 0, earned = 0, scored = list.filter((x) => !x.freb).length, done = 0;
      const next = () => {
        if (k >= list.length) return end();
        const it = list[k];
        stage.innerHTML = `<div class="q-head"><span>${it.freb ? "Manche spéciale ?!" : `Manche ${done + 1} / ${scored}`}</span><span>${good} ✓</span></div>`;
        const box = document.createElement("div"); stage.append(box);
        render(box, it, (ok, extraHtml) => {
          if (!it.freb) {
            done++;
            if (ok) { good++; earned += S.games[store][it.i] ? 1 : gain; S.games[store][it.i] = 1; save(); sfx.good(); } else sfx.fail();
          }
          const after = document.createElement("div");
          after.innerHTML = `${extraHtml || ""}<div class="spacer"></div><button class="btn block">${k + 1 >= list.length ? "Voir le résultat" : "Manche suivante"}</button>`;
          box.append(after);
          after.querySelector("button").onclick = () => { k++; next(); };
          after.querySelector("button").scrollIntoView({ behavior: "smooth", block: "nearest" });
        });
      };
      const end = () => {
        stage.innerHTML = `<div class="paper result-hero"><div class="score" style="color:#7a151c">${good}<span style="font-size:1.6rem">/${scored}</span></div>
          <div class="verdict" style="color:#3a2416">${good >= 9 ? "Cinéphile absolu" : good >= 7 ? "Fin connaisseur" : good >= 5 ? "Spectateur averti" : "Spectateur du dernier rang"}</div>
          <div class="quote" style="color:#7c5a38">${pick(good >= 6 ? BRAVO : OUPS)}</div>${earned ? `<p><b>+${earned} tickets</b></p>` : ""}</div>
          <div class="spacer"></div><div class="stack"><button class="btn block" id="again">Rejouer</button><a class="btn block ghost" href="${back}">Retour</a></div>`;
        if (good >= 9) { sfx.fanfare(); confetti(40); }
        $("#again", stage).onclick = rerender;
        addTickets(earned, title); checkTrophies(); partie(jeu);
      };
      next();
    },
  };
}

function choiceButtons(box, options, correct, done) {
  const wrap = document.createElement("div"); wrap.className = "answers";
  wrap.innerHTML = options.map((a, j) => `<button class="answer" data-a="${esc(a)}"><span class="letter">${"ABCD"[j]}</span><span>${esc(a)}</span></button>`).join("");
  box.append(wrap);
  $$(".answer", wrap).forEach((b) => (b.onclick = () => {
    const ok = b.dataset.a === correct;
    $$(".answer", wrap).forEach((x) => { x.disabled = true; if (x.dataset.a === correct) x.classList.add("ok"); else if (x !== b) x.classList.add("dim"); });
    if (!ok) b.classList.add("ko");
    done(ok);
  }));
}

const repliques = () => roundGame({
  title: "Répliques cultes", jeu: "repliques", store: "rep", items: REPLIQUES,
  render(box, { i }, done) {
    const r = REPLIQUES[i];
    box.innerHTML = `<div class="paper"><div class="small muted" style="margin-bottom:6px">Complétez la réplique :</div><div class="question" style="font-style:italic">« ${esc(r[0]).replace("___", '<span style="border-bottom:2px solid #7a151c;padding:0 22px"></span>')} »</div></div>`;
    choiceButtons(box, shuffle([r[1], r[2], r[3], r[4]]), r[1], (ok) => done(ok, `<div class="explain">🎬 ${esc(r[5])}</div>`));
  },
});

function emojiHub() {
  return {
    html: `${topbar("Le film en émojis", { back: "#/jeux" })}<p class="muted">Trois salles, trois niveaux. Entrez où vous voulez.</p><div class="stack">${[1, 2, 3].map((n) => { const l = emoNiv(n), ok = l.filter((i) => S.games.emo[i]).length; return `<a class="ticket" href="#/jeux/emojis/${n}" data-sfx="projector"><div class="row"><div class="tk-icon">${NIV[n][0]}</div><div style="flex:1"><div class="tk-title">${NIV[n][1]}</div><div class="tk-sub">${NIV[n][2]}<br>${ok}/${l.length} trouvés · ${n * 2} tickets par film</div><div style="margin-top:6px">${filmbar(ok / l.length)}</div></div></div></a>`; }).join("")}</div>`,
  };
}
const emojis = (n) => roundGame({
  title: NIV[n][1], jeu: "emojis", store: "emo", items: EMOJIS, ids: emoNiv(+n), gain: n * 2, back: "#/jeux/emojis",
  render(box, { i }, done) {
    const e = EMOJIS[i];
    const wrong = shuffle(EMOJIS.filter((x) => x[1] !== e[1] && x[2] === e[2])).slice(0, 3).map((x) => x[1]);
    box.innerHTML = `<div class="paper"><div class="small muted center">Quel film se cache derrière ces émojis ?</div><div class="emoji-big">${e[0]}</div></div>`;
    choiceButtons(box, shuffle([e[1], ...wrong]), e[1], (ok) => done(ok));
  },
});

const imposture = () => roundGame({
  title: "Vrai mot ou imposture ?", jeu: "imposture", store: "imp", items: IMPOSTURES,
  frebugue: { cond: () => !S.freb.impClue && rankIndex() >= 1 },
  render(box, it, done) {
    const m = it.freb ? [FREBUGUE_IMPOSTURE[0], FREBUGUE_IMPOSTURE[1], null, ""] : IMPOSTURES[it.i];
    box.innerHTML = `<div class="paper center"><div class="imposture-word">${esc(m[0])}</div><p style="font-style:italic;font-size:1.1rem">${esc(m[1])}</p></div>
      <div class="row" style="margin-top:14px"><button class="btn" data-v="1">📖 Vrai mot</button><button class="btn velvet" data-v="0">🎭 Imposture</button></div><div class="res"></div>`;
    $$("[data-v]", box).forEach((b) => (b.onclick = () => {
      $$("[data-v]", box).forEach((x) => (x.disabled = true));
      if (it.freb) {
        S.freb.impClue = true; save(); sfx.mystery();
        $(".res", box).innerHTML = `<div class="center" style="margin-top:16px;color:#c9b28a"><span class="verdict-stamp">NON IDENTIFIÉ</span></div><div class="explain">Aucun dictionnaire n'ose se prononcer. Certains disent que ce mot n'existe que si quelqu'un l'écrit… dans <i>son</i> dictionnaire.</div>`;
        return done(null);
      }
      const ok = (b.dataset.v === "1") === m[2];
      $(".res", box).innerHTML = `<div class="center" style="margin-top:16px;color:${ok ? "#8fd07e" : "#f08a7f"}"><span class="verdict-stamp">${m[2] ? "VRAI MOT" : "IMPOSTURE"}</span></div>${m[3] ? `<div class="explain">${esc(m[3])}</div>` : ""}`;
      done(ok);
    }));
  },
});

// ---------- Pitch absurde ----------
function pitch() {
  return {
    html: `${topbar("Le pitch absurde", { back: "#/jeux" })}
      <p class="muted">La machine tire un film au hasard. À vous d'en écrire le synopsis, comme pour convaincre un producteur.</p>
      <div class="slot" id="slot"></div>
      <div class="spacer"></div><button class="btn block ghost" id="spin">🎰 Relancer la machine</button>
      <div class="paper" style="margin-top:16px">
        <label class="lbl" for="pt">Titre du film</label><input id="pt" type="text" maxlength="80" placeholder="Ex. : Le Plombier de la Lune">
        <label class="lbl" for="ps">Synopsis</label><textarea id="ps" class="lined" style="min-height:220px" placeholder="Il était une fois…"></textarea>
        <div class="small muted" id="wc">0 mot · 15 minimum</div>
      </div>
      <div class="spacer"></div><button class="btn block velvet" id="save">Envoyer au producteur (+10 🎟️)</button>`,
    mount(root) {
      let cur = {};
      const heroes = S.freb.trace ? [...PITCH.heros, "un Frébugue, enfin retrouvé"] : PITCH.heros;
      const keys = [["genre", "Genre", PITCH.genres], ["heros", "Héros", heroes], ["lieu", "Lieu", PITCH.lieux], ["enjeu", "Enjeu", PITCH.enjeux]];
      const spin = () => {
        sfx.projector(10);
        $("#slot", root).innerHTML = keys.map(([k, l]) => `<div class="reel spin" data-k="${k}"><div class="k">${l}</div><div class="v">…</div></div>`).join("");
        keys.forEach(([k, , arr], j) => {
          const el = $(`[data-k="${k}"]`, root); let t = 0;
          const iv = setInterval(() => { el.querySelector(".v").textContent = pick(arr); if (++t > 6 + j * 4) { clearInterval(iv); cur[k] = pick(arr); el.querySelector(".v").textContent = cur[k]; el.classList.remove("spin"); sfx.tick(); } }, 70);
        });
      };
      spin();
      $("#spin", root).onclick = spin;
      $("#ps", root).oninput = () => { const n = words($("#ps", root).value); $("#wc", root).textContent = `${n} mot${n > 1 ? "s" : ""} · 15 minimum`; };
      $("#save", root).onclick = () => {
        const text = $("#ps", root).value.trim();
        if (words(text) < 15) { sfx.fail(); return toast("Un producteur exigeant veut au moins 15 mots !"); }
        const prompt = `${cap(cur.genre)} avec ${cur.heros}, ${cur.lieu}, qui ${cur.enjeu}.`;
        addToCarnet({ type: "pitch", title: $("#pt", root).value.trim() || "Pitch sans titre", prompt, text });
        S.games.pitch++; save();
        addTickets(10, "pitch"); checkTrophies(); partie("pitch");
        modal(`<div class="center"><div style="font-size:3rem">🎬</div><h3>Le producteur a signé !</h3></div><p>Votre pitch est rangé dans votre carnet. ${pick(BRAVO)}</p>`, [{ label: "Un autre pitch", value: "again" }, { label: "Voir mon carnet", value: "carnet", cls: "ghost" }]).then((v) => (v === "carnet" ? go("#/carnet") : rerender()));
      };
    },
  };
}
const cap = (s) => (s ? s[0].toUpperCase() + s.slice(1) : "");

// ---------- Cadavre exquis : le vrai jeu surréaliste ----------
const FORME = [
  ["quand", "Quand ?", "Un moment", "Ex. : Un lundi de brouillard"], ["qui", "Qui ?", "Un personnage, une bête ou une chose, avec son article", "Ex. : la baleine"], ["adj", "Comment est-il ?", "Un adjectif", "Ex. : moustachu"],
  ["verbe", "Que fait-il ?", "Une action, au présent, à la 3ᵉ personne", "Ex. : dévore"], ["quoi", "Qui, ou quoi ?", "Ce qui subit l'action, avec son article", "Ex. : un accordéon"], ["ou", "Où ?", "Un endroit", "Ex. : sous un lit"], ["pourquoi", "Et pour finir ?", "Une raison ou une conséquence", "Ex. : parce que c'est mardi"],
];
const genreDe = (t) => { const m = t.trim().toLowerCase(); return /^(une|la|cette|ma|sa|ta|notre chère)\s/.test(m) ? "f" : /^(un|le|ce|mon|son|ton|du|au)\s/.test(m) ? "m" : null; };
const vide = (t) => t.trim().replace(/[.…!?,;]+$/, "").trim();
const bas = (t) => (/^(Un|Une|Le|La|Les|Des|Du|Au|Mon|Ma|Mes|Sur|Sous|Dans|Chez|Parce|Pour|Car|Et)\b/.test(t) ? t[0].toLowerCase() + t.slice(1) : t);
export function phraseExquise(p) {
  const v = p.verbe, q = p.quoi;
  const s = `${cap(p.quand)}, ${bas(p.qui)} ${bas(p.adj)} ${bas(v)} ${bas(q)} ${bas(p.ou)}${/^(et|sans|pour|afin|en|au|comme|dans)\b/i.test(p.pourquoi) ? " " : ", "}${bas(p.pourquoi)}.`;
  return s.replace(/\s+/g, " ");
}
function cadavre() {
  return {
    html: `${topbar("Cadavre exquis", { back: "#/jeux" })}<div id="stage"></div>`,
    mount(root) {
      const stage = $("#stage", root), feuillets = [];
      const accueil = () => {
        stage.innerHTML = `<div class="paper"><div class="center" style="font-size:2.6rem">🃏</div><p>Le jeu des surréalistes, inventé en 1925 autour d'une table : chacun écrit un morceau de phrase, <b>plie le papier</b> et passe au suivant.</p><p>Ici, vous écrivez quatre morceaux et la machine écrit les trois autres en cachette. Personne ne voit rien… jusqu'au <b>lever de rideau</b>.</p><p class="small muted" style="margin-bottom:0">Première phrase jamais obtenue : « Le cadavre exquis boira le vin nouveau. »</p></div><div class="spacer"></div><button class="btn block velvet" id="go">Plier la première feuille</button>`;
        $("#go", stage).onclick = feuille;
      };
      const feuille = () => {
        let miens; do { miens = shuffle(FORME.map((f) => f[0])).slice(0, 4); } while (!miens.includes("qui") && !miens.includes("verbe") && !miens.includes("quoi"));
        const p = {}; let sexe = null, k = 0;
        const machine = (c) => { if (c === "qui") { const [t, g] = pick(CADAVRE.qui); p.qui = t; sexe = g; } else if (c === "adj") { p.adj = pick(sexe ? CADAVRE.adj : CADAVRE.adj.filter((a) => a[0] === a[1]))[sexe === "f" ? 1 : 0]; } else p[c] = pick(CADAVRE[c]); };
        const pas = () => {
          while (k < FORME.length && !miens.includes(FORME[k][0])) { machine(FORME[k][0]); k++; }
          const bandes = FORME.map((f, i) => `<div class="pli ${i < k ? "fait" : i === k ? "cur" : ""}"><span>${f[1]}</span><b>${i < k ? (miens.includes(f[0]) ? "✍️ vous" : "🎭 la machine") : i === k ? "à vous" : "…"}</b></div>`).join("");
          if (k >= FORME.length) { stage.innerHTML = `<div class="feuille">${bandes}</div><div class="spacer"></div><button class="btn block velvet" id="lever">🎭 Lever le rideau</button>`; $("#lever", stage).onclick = reveler; scrollTo(0, 0); return; }
          const f = FORME[k]; let aide = f[2]; if (f[0] === "adj" && sexe) aide += sexe === "f" ? ", au féminin" : ", au masculin"; if (f[0] === "qui") aide += ", au singulier";
          stage.innerHTML = `<div class="q-head"><span>Feuillet ${feuillets.length + 1}</span><span>Les morceaux pliés restent secrets</span></div><div class="feuille">${bandes}</div>
            <div class="paper" style="margin-top:12px"><h3 class="deco" style="color:#6b1218;font-size:1.3rem">${f[1]}</h3><label class="lbl" for="in" style="margin-top:4px">${aide}</label><input id="in" type="text" maxlength="70" placeholder="${f[0] === "adj" && sexe === "f" ? "Ex. : moustachue" : f[3]}" autocomplete="off" enterkeyhint="next"></div>
            <div class="spacer"></div><button class="btn block" id="plier">Plier et passer</button>`;
          const inp = $("#in", stage); if (k) inp.focus({ preventScroll: true });
          const ok = () => { const t = vide(inp.value); if (t.length < 2) { sfx.fail(); return toast("Quelques lettres, même absurdes !"); } p[f[0]] = t; if (f[0] === "qui") sexe = genreDe(t); k++; sfx.whoosh(); pas(); };
          $("#plier", stage).onclick = ok; inp.onkeydown = (e) => { if (e.key === "Enter") { e.preventDefault(); ok(); } };
        };
        const reveler = () => {
          const phrase = phraseExquise(p); feuillets.push(phrase);
          stage.innerHTML = `<div class="theatre"><div class="mots">${esc(phrase)}</div><div class="rid g"></div><div class="rid d"></div></div>
            <div class="legende small">${FORME.map((f) => `<span class="${miens.includes(f[0]) ? "me" : "bot"}">${esc(f[0] === "quand" ? p.quand : bas(p[f[0]]))}</span>`).join(" ")}<br><span class="muted">En doré : vos morceaux. En gris : ceux de la machine.</span></div>
            <div class="spacer"></div><div class="stack"><button class="btn block" id="encore">Un autre feuillet</button><button class="btn block velvet" id="fin">Ranger au carnet (${feuillets.length} phrase${feuillets.length > 1 ? "s" : ""})</button></div>`;
          scrollTo(0, 0); sfx.projector(6); setTimeout(() => { $(".theatre", stage)?.classList.add("ouvert"); sfx.fanfare(); }, 500);
          $("#encore", stage).onclick = feuille;
          $("#fin", stage).onclick = async () => {
            addToCarnet({ type: "cadavre", title: `Cadavre exquis n° ${S.games.cadavre + 1}`, prompt: "Écrit à quatre mains avec la machine, papier plié.", text: feuillets.join("\n\n") });
            S.games.cadavre++; S.games.cadavreMax = Math.max(S.games.cadavreMax, feuillets.length); save();
            addTickets(4 + Math.min(feuillets.length, 8) * 3, "cadavre"); checkTrophies(); partie("cadavre");
            const v = await modal(`<div class="center"><div style="font-size:3rem">📜</div><h3>Exquis !</h3></div><p>${feuillets.length > 1 ? `Vos ${feuillets.length} phrases sont rangées` : "Votre phrase est rangée"} dans votre carnet. André Breton en aurait fait un poème.</p>`, [{ label: "Recommencer", value: "again" }, { label: "Voir mon carnet", value: "carnet", cls: "ghost paperghost" }]);
            v === "carnet" ? go("#/carnet") : rerender();
          };
        };
        pas();
      };
      accueil();
    },
  };
}

// ---------- Saloon des définitions ----------
function saloon() {
  return {
    html: `${topbar("Le Saloon des définitions", { back: "#/jeux", western: true })}
      <p class="muted">Le barman pose un mot inventé sur le comptoir. Proposez votre définition, puis comparez avec celle de la maison.</p>
      <div id="stage"></div>`,
    mount(root) {
      const stage = $("#stage", root);
      const show = () => {
        const fresh = SALOON.map((_, i) => i).filter((i) => !S.games.saloon[i]);
        const i = fresh.length ? pick(fresh) : Math.floor(Math.random() * SALOON.length);
        const [w, d] = SALOON[i];
        stage.innerHTML = `<div class="wanted"><div class="w-sub">LE MOT DU COMPTOIR</div><div class="w-name" style="font-size:1.6rem">${esc(w)}</div>
          <textarea id="def" rows="3" placeholder="Votre définition…" style="background:#fff8e6"></textarea></div>
          <div class="spacer"></div><div class="row"><button class="btn wood" id="rev">Révéler</button><button class="btn ghost small" id="skip" style="flex:0 0 auto">Autre mot</button></div><div id="res"></div>`;
        $("#skip", stage).onclick = show;
        $("#rev", stage).onclick = () => {
          const mine = $("#def", stage).value.trim();
          if (mine.length < 3) { sfx.fail(); return toast("Le barman attend votre définition !"); }
          const first = !S.games.saloon[i];
          const inDico = MOTS.some((m) => m[0].toLowerCase() === w.toLowerCase());
          S.games.saloon[i] = mine; save();
          $("#res", stage).innerHTML = `<div class="paper" style="margin-top:14px"><div class="small muted">Votre définition</div><div class="typewriter">${esc(mine)}</div>
            <hr style="border:none;border-top:1px dashed #b59a6a;margin:12px 0"><div class="small muted">Celle de la maison</div><div style="font-style:italic">${esc(d)}</div></div>
            <div class="spacer"></div><div class="stack"><button class="btn block" data-j="me">La mienne est meilleure 😎</button><button class="btn block ghost" data-j="house">Chapeau, la maison 🎩</button>
            ${inDico ? `<p class="small muted center">Ce mot figure aussi dans le grand dictionnaire.</p>` : `<button class="btn block ghost small" id="add">➕ Ajouter ma définition à mon dictionnaire</button>`}</div>`;
          $("#rev", stage).disabled = true;
          $$("[data-j]", stage).forEach((b) => (b.onclick = () => {
            sfx.good(); addTickets(first ? 8 : 2, "saloon"); checkTrophies(); partie("saloon");
            toast(b.dataset.j === "me" ? "Le barman vous offre une tournée." : "Le barman apprécie votre fair-play.");
            show();
          }));
          if ($("#add", stage)) $("#add", stage).onclick = () => {
            if (isFrebugue(w)) return foundTrace();
            if (S.dico.mine.some((m) => m.w.toLowerCase() === w.toLowerCase())) return toast("Ce mot est déjà dans votre dictionnaire.");
            if (MOTS.some((m) => m[0].toLowerCase() === w.toLowerCase())) return toast("Ce mot figure déjà dans le grand dictionnaire : allez comparer !");
            S.dico.mine.push({ id: "u" + Date.now().toString(36), w, n: "n.", d: mine, e: "", date: Date.now() }); save();
            addTickets(10, "mot"); checkTrophies(); toast(`« ${esc(w)} » entre dans votre dictionnaire !`);
            $("#add", stage).disabled = true;
          };
        };
      };
      show();
    },
  };
}

export const jeuxRoutes = [
  [/^\/jeux$/, hub],
  [/^\/jeux\/repliques$/, repliques],
  [/^\/jeux\/emojis$/, emojiHub],
  [/^\/jeux\/emojis\/([123])$/, emojis],
  [/^\/jeux\/imposture$/, imposture],
  [/^\/jeux\/pitch$/, pitch],
  [/^\/jeux\/cadavre$/, cadavre],
  [/^\/jeux\/saloon$/, saloon],
];
