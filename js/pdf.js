// Fabrique un vrai PDF au format A5, hors connexion et sans bibliothèque.
import { POLICES } from "./data/polices.js";
import { typo } from "./ui.js";
import { SCENES, genre } from "./data/tournage.js";

const W = 420, H = 595, MX = 52, HAUT = 70, BAS = 62;
const HI = "€\0‚ƒ„…†‡ˆ‰Š‹Œ\0Ž\0\0‘’“”•–—˜™š›œ\0žŸ";
// Texte -> octets WinAnsi (les émojis et signes inconnus sont retirés)
function win(s) {
  const out = [];
  for (const ch of String(s).normalize("NFC").replace(/[\u202f\u2009\u2007]/g, "\u00a0").replace(/\u2011/g, "-").replace(/\u2192/g, "–")) {
    const c = ch.codePointAt(0);
    if ((c >= 32 && c < 127) || (c >= 160 && c < 256)) out.push(c);
    else { const i = HI.indexOf(ch); if (i >= 0 && c) out.push(128 + i); else if (c === 9) out.push(32); }
  }
  return out;
}
const large = (oct, f, t) => oct.reduce((n, c) => n + (POLICES[f].w[c - 32] || 0), 0) * t / 1000;
const hex = (oct) => "<" + oct.map((c) => c.toString(16).padStart(2, "0")).join("") + ">";
const rgb = (h) => [1, 3, 5].map((i) => (parseInt(h.slice(i, i + 2), 16) / 255).toFixed(3)).join(" ");
const F = { texte: "F1", gras: "F2", ital: "F3", titre: "F4" };

function couper(txt, f, t, max) {
  const lignes = []; let cur = [], cw = 0; const sp = large([32], f, t);
  const pousse = () => { lignes.push(cur); cur = []; cw = 0; };
  for (const mot of typo(txt).split(/[ \t]+/).filter(Boolean)) {
    let m = win(mot); if (!m.length) continue;
    let w = large(m, f, t);
    if (cur.length && cw + sp + w > max) pousse();
    while (w > max) { let k = m.length; while (k > 1 && large(m.slice(0, k), f, t) > max) k--; cur.push(m.slice(0, k)); pousse(); m = m.slice(k); w = large(m, f, t); }
    cw += (cur.length ? sp : 0) + w; cur.push(m);
  }
  if (cur.length) lignes.push(cur);
  return lignes;
}
const joindre = (mots) => mots.reduce((a, m, i) => (i ? [...a, 32, ...m] : [...m]), []);

export async function livrePDF(b) {
  const g = genre(b.genre), pages = [];
  let ops = [], y = 0, num = false;
  const txt = (oct, x, yy, f, t, col = "#2a1a10", tw = 0) => ops.push(`BT /${F[f]} ${t} Tf ${rgb(col)} rg ${tw.toFixed(3)} Tw ${x.toFixed(2)} ${yy.toFixed(2)} Td ${hex(oct)} Tj ET`);
  const centre = (s, yy, f, t, col, max = W - 2 * MX, inter = 1.25) => { for (const l of couper(s, f, t, max)) { const o = joindre(l); txt(o, (W - large(o, f, t)) / 2, yy, f, t, col); yy -= t * inter; } return yy; };
  const rect = (x, yy, w, h, col) => ops.push(`${rgb(col)} rg ${x} ${yy} ${w} ${h} re f`);
  const cadre = (x, yy, w, h, col, e) => ops.push(`${rgb(col)} RG ${e} w ${x} ${yy} ${w} ${h} re S`);
  const rond = (x, yy, r, col, plein = true) => { const k = r * .5523; ops.push(`${rgb(col)} ${plein ? "rg" : "RG 2 w"} ${x + r} ${yy} m ${x + r} ${yy + k} ${x + k} ${yy + r} ${x} ${yy + r} c ${x - k} ${yy + r} ${x - r} ${yy + k} ${x - r} ${yy} c ${x - r} ${yy - k} ${x - k} ${yy - r} ${x} ${yy - r} c ${x + k} ${yy - r} ${x + r} ${yy - k} ${x + r} ${yy} c ${plein ? "f" : "S"}`); };
  const page = (avecNum) => { if (ops.length) finir(); ops = []; num = avecNum; y = H - HAUT; };
  const finir = () => { if (num) centre(String(pages.length + 1), 34, "ital", 9, "#8a6c4a"); pages.push(ops.join("\n")); ops = []; };

  // Couverture
  page(false);
  rect(0, 0, W, H, g.c2); rect(0, H * .34, W, H * .66, g.c1); rect(0, H * .34 - 5, W, 5, "#dcb062");
  cadre(18, 18, W - 36, H - 36, "#f5dc9c", 1.6); cadre(24, 24, W - 48, H - 48, "#f5dc9c", .6);
  rond(W / 2, H * .34, 52, "#1a110c"); rond(W / 2, H * .34, 52, "#dcb062", false); rond(W / 2, H * .34, 7, "#dcb062");
  for (let i = 0; i < 6; i++) rond(W / 2 + 29 * Math.cos(i * Math.PI / 3), H * .34 + 29 * Math.sin(i * Math.PI / 3), 10.5, "#dcb062");
  centre(b.auteur, H - 78, "ital", 17, "#fff6df");
  const tt = b.titre.length > 34 ? 28 : b.titre.length > 18 ? 34 : 42;
  const nb = couper(b.titre, "titre", tt, W - 90).length;
  centre(b.titre, H * .67 + (nb - 1) * tt * .55 + 8, "titre", tt, "#fff2c2", W - 90, 1.12);
  centre(`${g.nom} en dix scènes`, 112, "ital", 14, "#f5dc9c"); centre("Une production Mon Oncle", 58, "texte", 10, "#d9c193");

  // Page de titre
  page(false);
  let yy = centre(b.titre, H * .66, "titre", 26, "#6b1218"); centre(b.auteur, yy - 14, "ital", 14, "#3a2416");
  if (b.dedicace) centre(b.dedicace, H * .34, "ital", 12, "#5b4029", W - 150, 1.5);
  const d1 = new Date(b.debut).toLocaleDateString("fr-FR"), d2 = new Date(b.fin || Date.now()).toLocaleDateString("fr-FR");
  centre(d1 === d2 ? `Tournage : le ${d1}` : `Tournage : du ${d1} au ${d2}`, 64, "texte", 9, "#8a6c4a");

  // Scènes
  const T = 11.5, IL = 17.2, max = W - 2 * MX, sp = large([32], "texte", T);
  b.scenes.forEach((s, i) => {
    if (!s.text.trim()) return;
    page(true); y = H - 104;
    centre(`Scène ${i + 1}`, y + 26, "ital", 12, "#8a6c4a"); y = centre(s.titre || SCENES[i].t, y, "titre", 21, "#6b1218") - 16;
    for (const par of s.text.replace(/\r/g, "").split(/\n+/).filter((p) => p.trim())) {
      const alinea = 16; const mots = typo(par.trim());
      // première ligne en retrait : on coupe d'abord avec une largeur réduite
      const l1 = couper(mots, "texte", T, max - alinea)[0]; if (!l1) continue;
      const reste = mots.split(/[ \t]+/).filter((m) => win(m).length);
      const suite = l1.length < reste.length ? couper(reste.slice(l1.length).join(" "), "texte", T, max) : [];
      const lignes = [l1, ...suite];
      lignes.forEach((l, k) => {
        if (y < BAS) { page(true); }
        const o = joindre(l), larg = max - (k ? 0 : alinea), fin = k === lignes.length - 1;
        const libre = larg - large(o, "texte", T), esp = l.length - 1;
        // Tw s'applique aux espaces (code 32) : texte justifié
        txt(o, MX + (k ? 0 : alinea), y, "texte", T, "#2a1a10", !fin && esp > 0 && libre / esp < sp * 2.2 ? libre / esp : 0);
        y -= IL;
      });
      y -= 3;
    }
  });

  // Générique
  page(false); rect(0, 0, W, H, "#120c09"); y = H - 92;
  y = centre("Générique", y, "titre", 26, "#f5dc9c") - 20;
  const role = (r, q) => { y = centre(r, y, "texte", 9, "#b9a585"); y = centre(q, y - 5, "ital", 12.5, "#fff6df", W - 110) - 10; };
  role("Écrit et réalisé par", b.auteur);
  const vus = (t) => b.scenes.flatMap((s) => s.ing).filter((i) => i.t === t && i.ok).map((i) => i.x);
  const p = vus("perso").slice(0, 5), o = vus("objet").slice(0, 4), l = vus("lieu").slice(0, 4);
  if (p.length) role("Avec, par ordre d'apparition", p.join(", "));
  if (o.length) role("Accessoires", o.join(", "));
  if (l.length) role("Décors", l.join(", "));
  role("Producteur", "Julien, le neveu"); centre("FIN", 78, "titre", 34, "#f5dc9c");
  finir();

  return assembler(pages, b);
}

async function assembler(pages, b) {
  const enc = new TextEncoder(), morceaux = [], pos = []; let taille = 0;
  const add = (d) => { const u = typeof d === "string" ? enc.encode(d) : d; morceaux.push(u); taille += u.length; };
  const obj = (n, corps, flux) => { pos[n] = taille; add(`${n} 0 obj\n${corps}\n`); if (flux) { add("stream\n"); add(flux); add("\nendstream\n"); } add("endobj\n"); };
  add("%PDF-1.4\n%\u00e2\u00e3\n");
  const noms = Object.keys(F), P0 = 3 + noms.length * 3, info = P0 + pages.length * 2;
  const chaine = (s) => "<FEFF" + [...String(s)].flatMap((c) => c.length > 1 ? [c.charCodeAt(0), c.charCodeAt(1)] : [c.charCodeAt(0)]).map((c) => c.toString(16).padStart(4, "0")).join("") + ">";
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, `<< /Type /Pages /Count ${pages.length} /Kids [${pages.map((_, i) => `${P0 + i * 2} 0 R`).join(" ")}] >>`);
  const ttf = await Promise.all(noms.map(async (n) => { const r = await fetch(new URL(`../fonts/pdf/${n}.ttf`, import.meta.url)); if (!r.ok) throw new Error("police " + n); return new Uint8Array(await r.arrayBuffer()); }));
  noms.forEach((n, i) => {
    const q = POLICES[n], k = 3 + i * 3, nom = "MONONC+" + n;
    obj(k, `<< /Type /Font /Subtype /TrueType /BaseFont /${nom} /Encoding /WinAnsiEncoding /FirstChar 32 /LastChar 255 /Widths [${q.w.join(" ")}] /FontDescriptor ${k + 1} 0 R >>`);
    obj(k + 1, `<< /Type /FontDescriptor /FontName /${nom} /Flags 32 /FontBBox [${q.bbox.join(" ")}] /ItalicAngle ${n === "ital" ? -12 : 0} /Ascent ${q.asc} /Descent ${q.desc} /CapHeight 700 /StemV 80 /FontFile2 ${k + 2} 0 R >>`);
    obj(k + 2, `<< /Length ${ttf[i].length} /Length1 ${ttf[i].length} >>`, ttf[i]);
  });
  const res = `<< /Font << ${noms.map((n, i) => `/${F[n]} ${3 + i * 3} 0 R`).join(" ")} >> >>`;
  pages.forEach((c, i) => {
    const u = enc.encode(c), n = P0 + i * 2;
    obj(n, `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources ${res} /Contents ${n + 1} 0 R >>`);
    obj(n + 1, `<< /Length ${u.length} >>`, u);
  });
  obj(info, `<< /Title ${chaine(b.titre)} /Author ${chaine(b.auteur)} /Creator ${chaine("Mon Oncle")} >>`);
  const x = taille;
  add(`xref\n0 ${info + 1}\n0000000000 65535 f \n${Array.from({ length: info }, (_, i) => String(pos[i + 1]).padStart(10, "0") + " 00000 n \n").join("")}trailer\n<< /Size ${info + 1} /Root 1 0 R /Info ${info} 0 R >>\nstartxref\n${x}\n%%EOF`);
  return new Blob(morceaux, { type: "application/pdf" });
}
