import { jsPDF } from "jspdf";
import {
  AlignmentType, BorderStyle, Document, HeadingLevel, Packer, Paragraph,
  ShadingType, Table, TableCell, TableRow, TextRun, WidthType,
} from "docx";
import { buildWorkspaceLedgers } from "./project-ledger.mjs";

const money = (amount) => new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(Number(amount) || 0);
const pdfMoney = (amount) => `INR ${new Intl.NumberFormat("en-IN", { maximumFractionDigits: 0 }).format(Number(amount) || 0)}`;
const date = (value) => value ? new Intl.DateTimeFormat("en-IN", { day: "2-digit", month: "short", year: "numeric" }).format(new Date(`${value}T12:00:00`)) : "—";
const safeName = (value) => String(value || "workspace").normalize("NFKD").replace(/[^\w-]+/g, "-").replace(/^-|-$/g, "").toLowerCase() || "workspace";
const saveBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

function ledgerRows(ledger, formatMoney = money) {
  return ledger.rows.map((row) => [
    date(row.date), row.type, row.description,
    row.quantity == null ? "—" : `${row.quantity.toLocaleString("en-IN")} ${row.unit}`,
    row.reference || "—", formatMoney(row.amount),
  ]);
}

export async function downloadLedgerDocx(data, projects, title = "Project Ledger") {
  const ledgers = buildWorkspaceLedgers(data, projects);
  const children = [
    new Paragraph({ text: title, heading: HeadingLevel.TITLE }),
    new Paragraph({ children: [new TextRun({ text: "Buildwell Field Desk · Local workspace report", color: "61717C" })] }),
    new Paragraph({ children: [new TextRun({ text: "Prepared for record-keeping and tax-preparation support. Verify entries and classifications with your accountant; this is not a tax filing or tax-compliance certificate.", italics: true, color: "697782" })] }),
  ];

  for (const ledger of ledgers) {
    const project = ledger.project;
    children.push(new Paragraph({ text: project.name, heading: HeadingLevel.HEADING_1 }));
    children.push(new Paragraph({ children: [new TextRun({ text: `${project.id}  |  ${project.type || "Project"}  |  Client: ${project.client || "—"}  |  Site: ${project.location || "—"}` })] }));
    children.push(new Paragraph({ children: [new TextRun({ text: `Contract: ${money(project.contract)}  |  Client bills: ${money(ledger.totals.clientBillings)}  |  Client collections: ${money(ledger.totals.clientCollections)}`, bold: true })] }));
    children.push(new Paragraph({ children: [new TextRun({ text: `Material receipts: ${money(ledger.totals.materialReceipts)}  |  Worker cost: ${money(ledger.totals.workerCost)}  |  Vehicle cost: ${money(ledger.totals.vehicleCost)}  |  Direct expenses: ${money(ledger.totals.directExpenses)}  |  Recorded costs: ${money(ledger.totals.recordedCosts)}  |  Supplier paid: ${money(ledger.totals.supplierPayments)}  |  Contractor paid: ${money(ledger.totals.contractorPayments)}`, bold: true })] }));
    const header = ["Date", "Ledger entry", "Description", "Quantity", "Reference", "Amount"];
    const body = ledgerRows(ledger);
    const tableRows = [header, ...(body.length ? body : [["—", "No entries", "No ledger entries recorded for this project.", "—", "—", money(0)]])].map((values, rowIndex) => new TableRow({
      tableHeader: rowIndex === 0,
      children: values.map((value, cellIndex) => new TableCell({
        width: { size: [16, 18, 33, 14, 12, 20][cellIndex], type: WidthType.PERCENTAGE },
        shading: rowIndex === 0 ? { fill: "EAF0F3", type: ShadingType.CLEAR } : undefined,
        children: [new Paragraph({ children: [new TextRun({ text: String(value), bold: rowIndex === 0 || cellIndex === 5 })] })],
      })),
    }));
    children.push(new Table({ width: { size: 100, type: WidthType.PERCENTAGE }, rows: tableRows }));
    children.push(new Paragraph({ text: "Site material-use quantities are listed separately from receipts and do not reduce receipt totals.", spacing: { before: 100, after: 180 } }));
  }

  const doc = new Document({
    sections: [{ properties: { page: { margin: { top: 720, right: 680, bottom: 720, left: 680 } } }, children }],
  });
  const blob = await Packer.toBlob(doc);
  saveBlob(blob, `buildwell-${safeName(projects.length === 1 ? projects[0].name : "all-projects")}-ledger.docx`);
}

export function downloadLedgerPdf(data, projects, title = "Project Ledger") {
  const ledgers = buildWorkspaceLedgers(data, projects);
  const pdf = new jsPDF({ orientation: "landscape", unit: "mm", format: "a4" });
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const left = 12;
  const right = pageWidth - 12;
  let y = 14;

  const addLine = (text, options = {}) => {
    const size = options.size || 8;
    const lines = pdf.splitTextToSize(String(text), right - left - (options.indent || 0));
    const lineHeight = options.lineHeight || size * 0.42;
    if (y + lines.length * lineHeight > pageHeight - 12) { pdf.addPage(); y = 14; }
    pdf.setFont("helvetica", options.bold ? "bold" : "normal");
    pdf.setFontSize(size);
    pdf.setTextColor(...(options.color || [40, 54, 64]));
    pdf.text(lines, left + (options.indent || 0), y);
    y += lines.length * lineHeight + (options.gap ?? 2);
  };

  addLine(title, { size: 17, bold: true, gap: 1 });
  addLine("Buildwell Field Desk · Local workspace report", { size: 9, color: [97, 113, 124], gap: 2 });
  addLine("For record-keeping and tax-preparation support only. Check entries and tax classifications with your accountant; this is not a tax filing or compliance certificate.", { size: 8, color: [105, 119, 130], gap: 5 });

  for (const ledger of ledgers) {
    if (y > pageHeight - 45) { pdf.addPage(); y = 14; }
    addLine(ledger.project.name, { size: 13, bold: true, gap: 1 });
    addLine(`${ledger.project.id}  |  ${ledger.project.type || "Project"}  |  Client: ${ledger.project.client || "—"}  |  Site: ${ledger.project.location || "—"}`, { size: 8, color: [89, 105, 116] });
    addLine(`Contract ${pdfMoney(ledger.project.contract)}     Client bills ${pdfMoney(ledger.totals.clientBillings)}     Client collections ${pdfMoney(ledger.totals.clientCollections)}`, { size: 8, bold: true, gap: 1 });
    addLine(`Receipts ${pdfMoney(ledger.totals.materialReceipts)}     Worker cost ${pdfMoney(ledger.totals.workerCost)}     Vehicle cost ${pdfMoney(ledger.totals.vehicleCost)}     Direct expenses ${pdfMoney(ledger.totals.directExpenses)}     Recorded costs ${pdfMoney(ledger.totals.recordedCosts)}     Supplier paid ${pdfMoney(ledger.totals.supplierPayments)}     Contractor paid ${pdfMoney(ledger.totals.contractorPayments)}`, { size: 8, bold: true, gap: 3 });

    const columns = [12, 32, 92, 171, 211, 243];
    const headers = ["DATE", "ENTRY", "DESCRIPTION", "QUANTITY", "REFERENCE", "AMOUNT"];
    const drawTableHeader = () => {
      pdf.setFillColor(234, 240, 243);
      pdf.rect(left, y - 4, right - left, 7, "F");
      pdf.setFont("helvetica", "bold");
      pdf.setFontSize(7);
      headers.forEach((header, index) => pdf.text(header, columns[index], y));
      y += 6;
    };
    drawTableHeader();
    const rows = ledgerRows(ledger, pdfMoney);
    if (!rows.length) rows.push(["—", "No entries", "No ledger entries recorded for this project.", "—", "—", pdfMoney(0)]);
    for (const row of rows) {
      const cells = row.map((value, index) => pdf.splitTextToSize(String(value), [19, 58, 76, 37, 31, 26][index]));
      const lineCount = Math.max(...cells.map((cell) => cell.length));
      const rowHeight = Math.max(7, lineCount * 3.6 + 2);
      if (y + rowHeight > pageHeight - 12) { pdf.addPage(); y = 14; drawTableHeader(); }
      pdf.setDrawColor(225, 231, 235);
      pdf.line(left, y + rowHeight - 2, right, y + rowHeight - 2);
      cells.forEach((cell, index) => pdf.text(cell, columns[index], y + 1));
      y += rowHeight;
    }
    addLine("Site material-use quantities are reported separately from receipts and do not reduce receipt totals.", { size: 7, color: [105, 119, 130], gap: 6 });
  }

  pdf.save(`buildwell-${safeName(projects.length === 1 ? projects[0].name : "all-projects")}-ledger.pdf`);
}
