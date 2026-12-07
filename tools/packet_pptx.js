const pptxgen = require("pptxgenjs");
const path = require("path");
const { applyTheme } = require("/root/.claude/skills/synced/842ca600-1073-4043-a0dc-e25fba91c5d6_381ba922-1a3d-4710-9f91-81cd90b72470/pptx/scripts/apply_theme.js");
const D = require("./packet_pptx_data.json");

const THEME = {
  name: "Palacio",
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
  pres.title = `${D.NAME} — Palacio`;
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
  s.addText("Palacio", { placeholder: "title" });
  s.addText([{ text: "2012–2024", options: { breakLine: true } }, { text: "Hialeah, Florida" }], { placeholder: "sub" });
  s.addText("Selected plates and record", { placeholder: "foot" });
  s.addImage({ path: D.cover, x: 6.5, y: 0.9, w: 6.233, h: 4.155, objectName: "Cover image" });

  // About
  s = pres.addSlide({ masterName: "TEXT", sectionTitle: "Front" });
  s.addText(D.NAME, { placeholder: "title" });
  s.addText("Born in Hialeah, Florida, 1991. Lives and works in Hialeah, Florida.", { placeholder: "kicker" });
  s.addText(D.BIO, { x: M, y: 1.9, w: 7.2, h: 3.6, fontSize: 16, color: C.text1, valign: "top", margin: 0, isTextBox: true, paraSpaceAfter: 6, objectName: "Bio" });
  s.addText([{ text: "CONTACT", options: { fontSize: 11, bold: true, color: C.text2, breakLine: true } }, { text: D.CONTACT, options: { fontSize: 14, color: C.text1 } }],
    { x: 8.6, y: 1.9, w: 4.1, h: 0.9, valign: "top", margin: 0, isTextBox: true, objectName: "Contact" });
  s.addImage({ path: D.plates[0].path, x: 8.6, y: 3.2, w: 4.133, h: 4.133 * D.plates[0].ih / D.plates[0].iw, objectName: "Plate 01 thumbnail" });

  // Record
  s = pres.addSlide({ masterName: "TEXT", sectionTitle: "Front" });
  s.addText("Record", { placeholder: "title" });
  s.addText("Dates from the record and from the original files", { placeholder: "kicker" });
  const rows = D.REC.map(([d, t]) => [{ text: d, options: { bold: true } }, { text: t }]);
  s.addTable(rows, { x: M, y: 1.85, w: 7.6, colW: [1.3, 6.3], fontSize: 12, color: C.text1, fontFace: THEME.bodyFontFace, valign: "top",
    border: { type: "none" }, margin: [0.04, 0.08, 0.04, 0], rowH: 0.46, objectName: "Record table" });
  s.addText([{ text: "ALSO", options: { fontSize: 11, bold: true, color: C.text2, breakLine: true } },
    ...D.ALSO.map((a, i) => ({ text: a, options: { fontSize: 12, color: C.text1, breakLine: i < D.ALSO.length - 1, paraSpaceBefore: 8 } }))],
    { x: 8.7, y: 1.85, w: 4.0, h: 3.6, valign: "top", margin: 0, isTextBox: true, objectName: "Also" });
  s.addText("Plate dates are the dates recorded in the original files; n.d. where the file carries none.",
    { x: 8.7, y: 6.3, w: 4.0, h: 0.6, fontSize: 10, italic: true, color: C.text2, valign: "top", margin: 0, isTextBox: true, objectName: "Date note" });

  // His words
  s = pres.addSlide({ masterName: "TEXT", sectionTitle: "Front" });
  s.addText("Palacio", { placeholder: "title" });
  s.addText("In the artist’s words, from THE WORK, November 27, 2026", { placeholder: "kicker" });
  s.addText(`“${D.Q1}”`, { x: M, y: 1.9, w: 11.0, h: 2.3, fontSize: 22, italic: true, fontFace: THEME.headFontFace, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "Quote" });
  s.addText(`“${D.Q2}”`, { x: M, y: 4.3, w: 11.0, h: 1.2, fontSize: 16, italic: true, fontFace: THEME.headFontFace, color: C.text1, valign: "top", margin: 0, isTextBox: true, objectName: "Thesis" });
  s.addText([{ text: "Twelve chapters, in strict order", options: { fontSize: 11, bold: true, color: C.text2, breakLine: true } }, { text: D.W12, options: { fontSize: 14, color: C.accent1 } }],
    { x: M, y: 6.0, w: W - 2 * M, h: 0.8, valign: "top", margin: 0, isTextBox: true, objectName: "Twelve words" });

  // Plates
  let cur = null;
  for (const p of D.plates) {
    if (p.sec !== cur) { cur = p.sec; pres.addSection({ title: cur }); }
    s = pres.addSlide({ masterName: "PLATE", sectionTitle: cur });
    const bw = W - 2 * M, bh = H - 0.5 - 0.95;
    const k = Math.min(bw / p.iw, bh / p.ih), w = p.iw * k, h = p.ih * k;
    s.addImage({ path: p.path, x: M + (bw - w) / 2, y: 0.5 + (bh - h) / 2, w, h, objectName: `Plate ${String(p.n).padStart(2, "0")}`, altText: p.cap });
    s.addText(String(p.n).padStart(2, "0"), { placeholder: "num" });
    s.addText(p.cap, { placeholder: "cap" });
    s.addText(p.sec, { placeholder: "sec" });
    s.addNotes(`Version: ${p.src.startsWith("IMG_77") && p.src.includes("sent") ? p.src : "Backup Plus/" + p.src}\nWhy here: ${p.why}`);
  }

  // Plate list
  pres.addSection({ title: "Back" });
  s = pres.addSlide({ masterName: "TEXT", sectionTitle: "Back" });
  s.addText("Plates", { placeholder: "title" });
  s.addText(D.NAME + "  ·  " + D.CONTACT, { placeholder: "kicker" });
  const half = Math.ceil(D.plates.length / 2);
  [D.plates.slice(0, half), D.plates.slice(half)].forEach((col, ci) => {
    s.addText(col.map((p, i) => ({ text: `${String(p.n).padStart(2, "0")}   ${p.cap}`, options: { breakLine: i < col.length - 1 } })),
      { x: M + ci * 6.2, y: 1.9, w: 5.9, h: 5.0, fontSize: 12, color: C.text1, valign: "top", margin: 0, paraSpaceAfter: 4, isTextBox: true, objectName: `Plate list ${ci + 1}` });
  });

  const out = path.join(__dirname, "Torres_del_Toro_Palacio_Curator_Packet_v3.pptx");
  await pres.writeFile({ fileName: out });
  await applyTheme(out, THEME);
  console.log("wrote", out);
})();
