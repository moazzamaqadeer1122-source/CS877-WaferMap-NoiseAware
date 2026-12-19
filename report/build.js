const fs = require("fs");
const { Document, Packer, Paragraph, TextRun, Table, TableRow, TableCell, ImageRun, AlignmentType, WidthType,
  BorderStyle, SectionType, Footer, PageNumber, ShadingType, VerticalAlign } = require("docx");

const FONT = "Times New Roman";
const COL = 5040, FULL = 10440;
const sz = (pt) => Math.round(pt * 2);

// ---------- inline markup: *italic*, **bold** ----------
function runs(text, base = {}) {
  const out = [];
  const re = /(\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let last = 0, m;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(new TextRun({ text: text.slice(last, m.index), font: FONT, ...base }));
    const t = m[0];
    if (t.startsWith("**")) out.push(new TextRun({ text: t.slice(2, -2), bold: true, font: FONT, ...base }));
    else out.push(new TextRun({ text: t.slice(1, -1), italics: true, font: FONT, ...base }));
    last = m.index + t.length;
  }
  if (last < text.length) out.push(new TextRun({ text: text.slice(last), font: FONT, ...base }));
  return out;
}
const P = (text, o = {}) => new Paragraph({ children: runs(text, { size: sz(10) }), alignment: AlignmentType.JUSTIFIED,
  indent: o.noIndent ? undefined : { firstLine: 245 }, spacing: { after: 0, line: 240 }, ...o.p });
const H1 = (text) => new Paragraph({ children: [new TextRun({ text, font: FONT, size: sz(10), bold: true, allCaps: true })],
  alignment: AlignmentType.LEFT, spacing: { before: 200, after: 80 }, keepNext: true });
const H2 = (text) => new Paragraph({ children: [new TextRun({ text, font: FONT, size: sz(10), italics: true, bold: true })],
  spacing: { before: 140, after: 60 }, keepNext: true });
const gap = (after = 80) => new Paragraph({ children: [], spacing: { after } });

// ---------- tables (IEEE style: horizontal rules only) ----------
const NB = { style: BorderStyle.NONE, size: 0, color: "FFFFFF" };
const RULE = { style: BorderStyle.SINGLE, size: 6, color: "000000" };
function caption(num, title) {
  return [
    new Paragraph({ children: [new TextRun({ text: `TABLE ${num}`, font: FONT, size: sz(8) })], alignment: AlignmentType.CENTER, spacing: { before: 120, after: 0 }, keepNext: true }),
    new Paragraph({ children: [new TextRun({ text: title, font: FONT, size: sz(8), smallCaps: true })], alignment: AlignmentType.CENTER, spacing: { after: 60 }, keepNext: true }),
  ];
}
function table(width, cols, head, rows, opt = {}) {
  const fsz = sz(opt.font || 7.5);
  const ws = cols.map((c) => Math.round((c / cols.reduce((a, b) => a + b, 0)) * width));
  ws[ws.length - 1] = width - ws.slice(0, -1).reduce((a, b) => a + b, 0);
  const mk = (cells, i, isHead, last) => new TableRow({
    cantSplit: true, tableHeader: isHead,
    children: cells.map((t, j) => new TableCell({
      width: { size: ws[j], type: WidthType.DXA }, verticalAlign: VerticalAlign.CENTER,
      margins: { top: 25, bottom: 25, left: 60, right: 60 },
      shading: (opt.shade || []).includes(i) && !isHead ? { type: ShadingType.CLEAR, fill: "EDEDED", color: "auto" } : undefined,
      borders: { left: NB, right: NB, top: isHead ? RULE : NB, bottom: isHead || last ? RULE : NB },
      children: [new Paragraph({ keepNext: !last, keepLines: true, alignment: j === 0 || (opt.leftCols || []).includes(j) ? AlignmentType.LEFT : AlignmentType.CENTER,
        children: runs(String(t), isHead ? { size: fsz, bold: true } : { size: fsz }) })],
    })),
  });
  return new Table({ width: { size: width, type: WidthType.DXA }, columnWidths: ws, alignment: AlignmentType.CENTER,
    rows: [mk(head, -1, true, false), ...rows.map((r, i) => mk(r, i, false, i === rows.length - 1))] });
}
function note(text, width) {
  return new Paragraph({ children: runs(text, { size: sz(7) }), alignment: AlignmentType.JUSTIFIED, spacing: { before: 40, after: 140 } });
}
function figure(file, wIn, num, cap) {
  const px = (in_) => Math.round(in_ * 96);
  const buf = fs.readFileSync(file);
  const w = buf.readUInt32BE(16), h = buf.readUInt32BE(20);
  return [
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 120, after: 40 }, keepNext: true,
      children: [new ImageRun({ type: "png", data: buf, transformation: { width: px(wIn), height: Math.round(px(wIn) * h / w) },
        altText: { title: `Fig. ${num}`, description: cap, name: `fig${num}` } })] }),
    new Paragraph({ alignment: AlignmentType.JUSTIFIED, spacing: { after: 140 },
      children: [new TextRun({ text: `Fig. ${num}. `, font: FONT, size: sz(8), bold: true }), ...runs(cap, { size: sz(8) })] }),
  ];
}

// ---------- page / sections ----------
const page = { size: { width: 12240, height: 15840 }, margin: { top: 1080, bottom: 1300, left: 900, right: 900, footer: 600 } };
const footer = new Footer({ children: [new Paragraph({ alignment: AlignmentType.CENTER, children: [
  new TextRun({ text: "CS877 Project Deliverable 3 · M. Qadeer (581273) · Results and Discussion · page ", font: FONT, size: sz(8) }),
  new TextRun({ children: [PageNumber.CURRENT], font: FONT, size: sz(8) })] })] });
const sec = (children, cols, first = false) => ({
  properties: { page, ...(first ? {} : { type: SectionType.CONTINUOUS }), column: cols === 2 ? { count: 2, space: 360, equalWidth: true } : { count: 1 } },
  footers: { default: footer }, children });

const C = require("./content.js")({ P, H1, H2, gap, caption, table, note, figure, runs, COL, FULL, FONT, sz, Paragraph, TextRun, AlignmentType });
const doc = new Document({
  creator: "Moazzama Qadeer", title: C.title,
  styles: { default: { document: { run: { font: FONT, size: sz(10) } } } },
  sections: C.sections.map((s, i) => sec(s.children, s.cols, i === 0)),
});
Packer.toBuffer(doc).then((b) => { fs.writeFileSync(process.argv[2] || "report.docx", b); console.log("written"); });
