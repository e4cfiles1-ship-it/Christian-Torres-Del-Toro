const pptxgen = require("pptxgenjs");
const path = require("path");
const { applyTheme } = require("/root/.claude/skills/synced/842ca600-1073-4043-a0dc-e25fba91c5d6_381ba922-1a3d-4710-9f91-81cd90b72470/pptx/scripts/apply_theme.js");
const D = require("./motel_pptx_data.json");

const THEME = {
  name: "MOTEL",
  headFontFace: "Cambria",
  bodyFontFace: "Calibri",
  colors: {
    dk1: "1A1A1A", lt1: "FFFFFF", dk2: "6B6B6B", lt2: "F2F2F2",
    accent1: "8C1C13", accent2: "3A3A3A", accent3: "B5651D", accent4: "4F6D5E", accent5: "9A9A9A", accent6: "C9A227",
    hlink: "8C1C13", folHlink: "6B6B6B",
  },
};

(async () => {
  const pres = new pptxgen();
  pres.layout = "LAYOUT_WIDE"; // 13.333 x 7.5
  pres.theme = { headFontFace: THEME.headFontFace, bodyFontFace: THEME.bodyFontFace };
  pres.title = `${D.NAME} — MOTEL (THE SANCTUARY)`;
  pres.author = D.NAME;
  const C = pres.SchemeColor;
  const W = 13.333, H = 7.5, M = 0.6;

  pres.defineSlideMaster({
    title: "COVER",
    background: { color: C.background1 },
    objects: [
      { placeholder: { options: { name: "name", type: "body", x: M, y: 0.9, w: 5.4, h: 0.4, fontSize: 14, bold: true, color: C.text1, margin: 0 }, text: "Name" } },
      { placeholder: { options: { name: "title", type: "title", x: M, y: 1.6, w: 5.4, h: 1.3, fontSize: 60, italic: true, color: C.text1, margin: 0, valign: "top", align: "left" }, text: "Title" } },
      { placeholder: { options: { name: "sub", type: "body", x: M, y: 3.0, w: 5.4, h: 0.9, fontSize: 20, color: C.text2, margin: 0, valign: "top" }, text: "Subtitle" } },
      { placeholder: { options: { name: "foot", type: "body", x: M, y: H - 1.0, w: 5.4, h: 0.4, fontSize: 12, color: C.text2, margin: 0 }, text: "Footer" } },
    ],
  });
  pres.defineSlideMaster({
    title: "TEXT",
    background: { color: C.background1 },
    objects: [
      { placeholder: { options: { name: "title", type: "title", x: M, y: 0.5, w: W - 2 * M, h: 0.7, fontSize: 36, bold: true, color: C.text1, margin: 0, align: "left" }, text: "Title" } },
      { placeholder: { options: { name: "kicker", type: "body", x: M, y: 1.2, w: W - 2 * M, h: 0.4, fontSize: 14, italic: true, color: C.text2, margin: 0 }, text: "Kicker" } },
    ],
  });
  pres.defineSlideMaster({
    title: "PLATE",
    background: { color: C.background1 },
    objects: [
      { placeholder: { options: { name: "num", type: "body", x: M, y: H - 0.62, w: 0.5, h: 0.32, fontSize: 12, bold: true, color: C.text1, margin: 0 }, text: "00" } },
      { placeholder: { options: { name: "cap", type: "body", x: M + 0.5, y: H - 0.62, w: 7.5, h: 0.32, fontSize: 12, color: C.text2, margin: 0 }, text: "Caption" } },
      { placeholder: { options: { name: "sec", type: "body", x: W - M - 4, y: H - 0.62, w: 4, h: 0.32, fontSize: 11, color: C.text2, align: "right", margin: 0 }, text: "Section" } },
    ],
  });

  // Cover
  pres.addSection({ title: "Front" });
  let s = pres.addSlide({ masterName: "COVER", sectionTitle: "Front" });
  s.addText(D.NAME.toUpperCase(), { placeholder: "name" });
  s.addText("MOTEL", { placeholder: "title" });
  s.addText([{ text: "(THE SANCTUARY)", options: { breakLine: true } }, { text: "Hialeah and Miami, 2012–2026" }], { placeholder: "sub" });
  s.addText("The motel, the bathhouse, the locker, the stall", { placeholder: "foot" });
  const cv = D.palacio[0]; s.addImage({ path: cv.path, x: 6.5, y: 2.2, w: 6.233, h: 6.233 * cv.ih / cv.iw, objectName: "Cover image" });

  // About + record
  s = pres.addSlide({ masterName: "TEXT", sectionTitle: "Front" });
  s.addText(D.NAME, { placeholder: "title" });
  s.addText("Born in Hialeah, Florida, 1991. Lives and works in Hialeah, Florida.", { placeholder: "kicker" });
  s.addText(D.BIO, { x: M, y: 1.9, w: 7.2, h: 3.6, fontSize: 16, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "Bio" });
  s.addText([{ text: "CONTACT", options: { fontSize: 11, bold: true, color: C.text2, breakLine: true } }, { text: D.CONTACT, options: { fontSize: 14, color: C.text1 } }],
    { x: 8.6, y: 1.9, w: 4.1, h: 0.9, valign: "top", margin: 0, isTextBox: true, objectName: "Contact" });
  s = pres.addSlide({ masterName: "TEXT", sectionTitle: "Front" });
  s.addText("Record", { placeholder: "title" });
  s.addText("Selected, with dates", { placeholder: "kicker" });
  s.addTable(D.REC.map(([d, t]) => [{ text: d, options: { bold: true } }, { text: t }]), { x: M, y: 1.85, w: 7.6, colW: [1.3, 6.3], fontSize: 12, color: C.text1, fontFace: THEME.bodyFontFace, valign: "top",
    border: { type: "none" }, margin: [0.04, 0.08, 0.04, 0], rowH: 0.5, objectName: "Record table" });
  s.addText([{ text: "ALSO", options: { fontSize: 11, bold: true, color: C.text2, breakLine: true } },
    ...D.ALSO.map((a, i) => ({ text: a, options: { fontSize: 12, color: C.text1, breakLine: i < D.ALSO.length - 1, paraSpaceBefore: 8 } }))],
    { x: 8.7, y: 1.85, w: 4.0, h: 3.6, valign: "top", margin: 0, isTextBox: true, objectName: "Also" });

  // MOTEL in his words (THE WORK no. 24)
  s = pres.addSlide({ masterName: "TEXT", sectionTitle: "Front" });
  s.addText("MOTEL (THE SANCTUARY)", { placeholder: "title" });
  s.addText("In the artist’s words, from THE WORK, November 27, 2026", { placeholder: "kicker" });
  s.addText(`“${D.MOTEL_WHAT}”`, { x: M, y: 1.9, w: 11.5, h: 1.0, fontSize: 22, italic: true, fontFace: THEME.headFontFace, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "What it is" });
  s.addText(`“${D.MOTEL_THESIS}”`, { x: M, y: 3.1, w: 11.5, h: 1.2, fontSize: 17, italic: true, fontFace: THEME.headFontFace, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "Thesis" });
  s.addText(`“${D.MOTEL_PROCESS}”`, { x: M, y: 4.6, w: 11.5, h: 1.6, fontSize: 14, italic: true, fontFace: THEME.headFontFace, color: C.text2, valign: "top", margin: 0, isTextBox: true, objectName: "Process" });

  let n = 0; const list = [];
  const plate = (p, sec, cap, note, maxPpi) => {
    n += 1; list.push(`${String(n).padStart(2, "0")}   ${cap}`);
    const sl = pres.addSlide({ masterName: "PLATE", sectionTitle: sec });
    const bw = W - 2 * M, bh = H - 0.5 - 0.95;
    let k = Math.min(bw / p.iw, bh / p.ih); if (maxPpi) k = Math.min(k, 1 / maxPpi);
    const w = p.iw * k, h = p.ih * k;
    sl.addImage({ path: p.path, x: M + (bw - w) / 2, y: 0.5 + (bh - h) / 2, w, h, objectName: `Plate ${String(n).padStart(2, "0")}`, altText: cap });
    sl.addText(String(n).padStart(2, "0"), { placeholder: "num" });
    sl.addText(cap, { placeholder: "cap" });
    sl.addText(sec, { placeholder: "sec" });
    if (note) sl.addNotes(note);
  };
  const divider = (sec, title, sub) => {
    pres.addSection({ title: sec });
    const sl = pres.addSlide({ masterName: "TEXT", sectionTitle: sec });
    sl.addText(title, { placeholder: "title" }); sl.addText(sub, { placeholder: "kicker" });
    return sl;
  };

  // I · The motel: the Palacio
  s = divider("I · The motel", "I · The motel", "The Palacio Inn, Okeechobee Road, Hialeah, 2012–2024. In the artist’s words, from THE WORK");
  s.addText(`“${D.Q1}”`, { x: M, y: 1.9, w: 11.0, h: 2.3, fontSize: 20, italic: true, fontFace: THEME.headFontFace, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "Quote" });
  s.addText(`“${D.Q2}”`, { x: M, y: 4.3, w: 11.0, h: 1.2, fontSize: 15, italic: true, fontFace: THEME.headFontFace, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "Thesis" });
  s.addText([{ text: "Twelve chapters, in strict order", options: { fontSize: 11, bold: true, color: C.text2, breakLine: true } }, { text: D.W12, options: { fontSize: 14, color: C.accent1 } }],
    { x: M, y: 6.0, w: W - 2 * M, h: 0.8, valign: "top", margin: 0, isTextBox: true, objectName: "Twelve words" });
  for (const p of D.palacio) plate(p, "I · The motel", p.cap, `Palacio packet v3 plate ${p.n}. Version: ${p.src}. ${p.why}`);

  // II · The rooms
  divider("II · The rooms", "II · The rooms", "The rooms by the hour");
  for (const p of D.rooms) plate(p, "II · The rooms", "MOTEL (THE SANCTUARY)  ·  n.d.", `${p.note}`, 1 / 130);

  // III · The bathhouse, the locker: AQUA
  s = divider("III · The bathhouse, the locker", "III · The bathhouse, the locker", "AQUA, Miami, 2026. " + D.EP_title + ", in the artist’s words");
  const cut = D.EP.findIndex(t => t.startsWith("Then I realized"));
  const runs = arr => arr.map((t, i) => ({ text: t, options: { breakLine: i < arr.length - 1 } }));
  s.addText(runs(D.EP.slice(0, cut)), { x: M, y: 1.85, w: 5.9, h: 5.0, fontSize: 14, color: C.text1, valign: "top", margin: 0, paraSpaceAfter: 7, isTextBox: true, objectName: "Text column 1" });
  s.addText(runs(D.EP.slice(cut)), { x: M + 6.25, y: 1.85, w: 5.9, h: 5.0, fontSize: 14, color: C.text1, valign: "top", margin: 0, paraSpaceAfter: 7, isTextBox: true, objectName: "Text column 2" });
  for (const p of D.aqua.slice(0, 10)) plate(p, "III · The bathhouse, the locker", p.cap, `AQUA packet v2 plate ${p.n}, final PDF page ${p.pg}.`);

  // IV · The stall
  pres.addSection({ title: "IV · The stall" });
  plate(D.stall, "IV · The stall", "MOTEL (THE SANCTUARY)  ·  n.d.", D.stall.note, 1 / 130);

  // Close: the theater under the sand
  pres.addSection({ title: "Close" });
  s = pres.addSlide({ masterName: "TEXT", sectionTitle: "Close" });
  s.addText("The theater under the sand", { placeholder: "title" });
  s.addText("In the artist’s words, from AQUA", { placeholder: "kicker" });
  const sp = D.aqua[10]; const iw = 6.0, ih = iw * sp.ih / sp.iw;
  s.addImage({ path: sp.path, x: M, y: 1.85, w: iw, h: ih, objectName: "Federico y el Público", altText: sp.cap });
  n += 1; list.push(`${String(n).padStart(2, "0")}   ${sp.cap}`);
  s.addText([{ text: String(n), options: { bold: true, color: C.text1 } }, { text: "   " + sp.cap, options: { color: C.text2 } }],
    { x: M, y: 1.85 + ih + 0.12, w: iw, h: 0.3, fontSize: 11, margin: 0, isTextBox: true, objectName: "Close caption" });
  s.addText([{ text: D.CLOSE, options: { breakLine: true } }, { text: D.NAME, options: { italic: true, color: C.text2 } }],
    { x: M + 6.4, y: 1.85, w: 5.75, h: 5.0, fontSize: 14, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "Statement" });

  // Plate list, three columns
  s = pres.addSlide({ masterName: "TEXT", sectionTitle: "Close" });
  s.addText("Plates", { placeholder: "title" });
  s.addText(D.NAME + "  ·  " + D.CONTACT, { placeholder: "kicker" });
  const third = Math.ceil(list.length / 3);
  [0, 1, 2].forEach(ci => {
    const col = list.slice(ci * third, (ci + 1) * third);
    s.addText(col.map((t, i) => ({ text: t, options: { breakLine: i < col.length - 1 } })),
      { x: M + ci * 4.1, y: 1.8, w: 4.0, h: 5.4, fontSize: 10, color: C.text1, valign: "top", margin: 0, paraSpaceAfter: 2, isTextBox: true, objectName: `Plate list ${ci + 1}` });
  });

  const out = path.join(__dirname, "Torres_del_Toro_MOTEL_The_Sanctuary_Packet.pptx");
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("wrote", out);
})();
