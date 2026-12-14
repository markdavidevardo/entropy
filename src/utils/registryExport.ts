import { downloadBlob, fileSafe } from './download.ts';
import { escapeHtml, printHtml } from './print.ts';
import { cellKey, readableOn, sheetToCsv, type RegistrySheet } from './registry.ts';

const stamp = () => new Date().toISOString().slice(0, 10);
const baseName = (sheet: RegistrySheet) => `${fileSafe(sheet.name, 'Registry')}_${stamp()}`;

export function exportRegistryCsv(sheet: RegistrySheet) {
  // The leading mark lets Excel read accented names correctly.
  downloadBlob(`${baseName(sheet)}.csv`, new Blob(['﻿', sheetToCsv(sheet)], { type: 'text/csv;charset=utf-8' }));
}

const rgb = (hex: string): [number, number, number] => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number];

export async function exportRegistryPdf(sheet: RegistrySheet) {
  const [{ default: JsPDF }, { default: autoTable }] = await Promise.all([import('jspdf'), import('jspdf-autotable')]);
  const doc = new JsPDF({ unit: 'pt', format: 'a4', orientation: 'landscape' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const margin = 28;

  const total = sheet.columns.reduce((sum, column) => sum + column.width, 0);
  const available = pageWidth - margin * 2;
  // Never shrink below 60%: a very wide sheet continues on further pages, with the first column repeated.
  const scale = Math.max(0.6, Math.min(1, available / total));
  autoTable(doc, {
    startY: margin,
    margin: { left: margin, right: margin, bottom: 28 },
    head: [sheet.columns.map(column => column.title)],
    body: sheet.rows.map(row => sheet.columns.map(column => sheet.cells[cellKey(row.id, column.id)] ?? '')),
    theme: 'grid',
    tableWidth: Math.min(total * scale, available),
    horizontalPageBreak: total * scale > available,
    horizontalPageBreakRepeat: 0,
    columnStyles: Object.fromEntries(sheet.columns.map((column, index) => [index, { cellWidth: column.width * scale }])),
    styles: { fontSize: 8, cellPadding: 4, lineColor: [215, 215, 215], lineWidth: 0.4, textColor: [30, 30, 30], overflow: 'linebreak' },
    headStyles: { fillColor: [10, 10, 10], textColor: [255, 255, 255], fontStyle: 'bold' },
    didParseCell: data => {
      if (data.section !== 'body') return;
      const key = cellKey(sheet.rows[data.row.index].id, sheet.columns[data.column.index].id);
      data.cell.styles.halign = sheet.aligns[key] ?? (data.column.index === 0 ? 'left' : 'center');
      const color = sheet.fills[key];
      const font = sheet.fonts[key];
      if (color) {
        data.cell.styles.fillColor = rgb(color);
        data.cell.styles.textColor = readableOn(color) === '#ffffff' ? [255, 255, 255] : [17, 17, 17];
      }
      if (font) data.cell.styles.textColor = rgb(font);
    },
    didDrawPage: data => {
      doc.setFontSize(8);
      doc.setTextColor(150, 150, 150);
      doc.text(`Page ${data.pageNumber}`, pageWidth / 2, doc.internal.pageSize.getHeight() - 14, { align: 'center' });
    },
  });
  downloadBlob(`${baseName(sheet)}.pdf`, doc.output('blob'));
}

export function printRegistry(sheet: RegistrySheet) {
  const head = sheet.columns.map(column => `<th style="width:${column.width}px">${escapeHtml(column.title)}</th>`).join('');
  const rows = sheet.rows.map(row => {
    const cells = sheet.columns.map((column, index) => {
      const key = cellKey(row.id, column.id);
      const fill = sheet.fills[key];
      const styles = [
        `text-align:${sheet.aligns[key] ?? (index === 0 ? 'left' : 'center')}`,
        fill ? `background:${fill};color:${readableOn(fill)}` : '',
        sheet.fonts[key] ? `color:${sheet.fonts[key]}` : '',
      ].filter(Boolean).join(';');
      return `<td style="${styles}">${escapeHtml(sheet.cells[key] ?? '')}</td>`;
    }).join('');
    return `<tr>${cells}</tr>`;
  }).join('');
  printHtml(sheet.name, `<table style="table-layout:fixed"><thead><tr>${head}</tr></thead><tbody>${rows}</tbody></table>`, '@page { size: landscape; } body { padding: 8mm; }');
}
