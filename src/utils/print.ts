export const escapeHtml = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const PAGE_CSS = `
@page { margin: 0; }
* { box-sizing: border-box; }
html, body { margin: 0; padding: 0; }
body { padding: 14mm; font-family: "Segoe UI", Arial, sans-serif; font-size: 11pt; color: #111; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
h1 { font-size: 16pt; margin: 0 0 10pt; }
table { border-collapse: collapse; width: 100%; }
th, td { border: 0.5pt solid #bbb; padding: 4pt 6pt; font-size: 9pt; vertical-align: top; word-break: break-word; }
th { background: #0a0a0a; color: #fff; text-align: left; }
thead { display: table-header-group; }
tr { break-inside: avoid; }
.note { break-after: page; }
.note:last-child { break-after: auto; }
.note h2 { font-size: 15pt; margin: 0 0 8pt; }
.note p { white-space: pre-wrap; margin: 0; line-height: 1.5; }
`;

/**
 * Prints an HTML body through the system print dialog (the default printer).
 * The document title is the file name suggested for "Save as PDF"; it is never the app name.
 */
export function printHtml(title: string, body: string, extraCss = ''): void {
  const frame = document.createElement('iframe');
  frame.setAttribute('aria-hidden', 'true');
  frame.style.cssText = 'position:fixed;right:0;bottom:0;width:0;height:0;border:0;opacity:0;pointer-events:none';
  document.body.appendChild(frame);
  const doc = frame.contentDocument;
  const win = frame.contentWindow;
  if (!doc || !win) {
    frame.remove();
    return;
  }
  doc.open();
  doc.write(`<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(title)}</title><style>${PAGE_CSS}${extraCss}</style></head><body>${body}</body></html>`);
  doc.close();
  const run = () => {
    win.focus();
    win.print();
    setTimeout(() => frame.remove(), 1000);
  };
  setTimeout(run, 150);
}
