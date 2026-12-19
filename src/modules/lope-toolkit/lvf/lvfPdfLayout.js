import { STROM_LETTERS } from './lvfDataModel.js';

export const PDF_PAGE = Object.freeze({
  width: 210,
  height: 297,
  margin: 12.7,
  footerHeight: 7,
});

export const PDF_CONTENT_WIDTH = PDF_PAGE.width - PDF_PAGE.margin * 2;
export const PDF_TOP = PDF_PAGE.margin;
export const PDF_BOTTOM = PDF_PAGE.height - PDF_PAGE.margin - PDF_PAGE.footerHeight;

const PT_TO_MM = 0.3527778;
const DEFAULT_SIZE = 10;
const DEFAULT_LINE_HEIGHT = 1.2;
// Match the DOCX export: 96 DPI images and Word's 120/40 dxa cell margins.
const DOCX_PIXEL_MM = 25.4 / 96;
const DOCX_CELL_PADDING_X = (120 / 1440) * 25.4;
const DOCX_CELL_PADDING_Y = (40 / 1440) * 25.4;

export const cleanPdfText = (value) => {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .trim();
};

export const pdfColorToRgb = (color, fallback = [34, 34, 34]) => {
  if (Array.isArray(color) && color.length >= 3) {
    return color.slice(0, 3).map((value) => Math.max(0, Math.min(255, Math.round(Number(value) || 0))));
  }
  if (typeof color === 'string') {
    const match = color.match(/^#?([0-9a-f]{6})$/i);
    if (match) {
      const value = match[1];
      return [0, 2, 4].map((offset) => parseInt(value.slice(offset, offset + 2), 16));
    }
  }
  return fallback;
};

const lineHeight = (size = DEFAULT_SIZE) => size * PT_TO_MM * DEFAULT_LINE_HEIGHT;

const makeRun = (text, options = {}) => ({
  text: cleanPdfText(text),
  bold: Boolean(options.bold),
  italic: Boolean(options.italic),
  size: options.size || DEFAULT_SIZE,
  color: options.color || '#222222',
});

/**
 * A small table renderer for jsPDF. It deliberately uses rows and cells
 * instead of free-floating text so PDF and DOCX have the same visual rhythm.
 * Rows that are taller than a page are sliced per line; no content is simply
 * drawn below the page boundary.
 */
export class PdfTableLayout {
  constructor(pdf, options = {}) {
    this.pdf = pdf;
    this.config = options.config || null;
    this.fontFamily = options.fontFamily || 'helvetica';
    this.y = PDF_TOP;
    this.pageNumber = 1;
  }

  get usableHeight() {
    return PDF_BOTTOM - PDF_TOP;
  }

  get remainingHeight() {
    return PDF_BOTTOM - this.y;
  }

  setFont(bold = false, italic = false) {
    const style = italic ? 'italic' : bold ? 'bold' : 'normal';
    this.pdf.setFont(this.fontFamily, style);
  }

  setTextColor(color) {
    this.pdf.setTextColor(...pdfColorToRgb(color));
  }

  setFillColor(color) {
    this.pdf.setFillColor(...pdfColorToRgb(color));
  }

  sanitizeText(value) {
    const clean = cleanPdfText(value);
    const font = this.pdf.internal.getFont?.();
    const cmap = font?.metadata?.cmap?.unicode?.codeMap;
    if (!cmap) {
      // Standard PDF fonts are limited to WinAnsi. Keep its common Dutch
      // punctuation and replace anything else rather than emitting garbage.
      const winAnsi = { '•': '•', '—': '—', '–': '–', '‘': '‘', '’': '’', '“': '“', '”': '”', '…': '…', '€': '€' };
      return Array.from(clean).map((char) => {
        if (char === '\n' || char === '\t') return char;
        const code = char.codePointAt(0);
        return code >= 32 && code <= 255 ? char : (winAnsi[char] || '?');
      }).join('');
    }
    return Array.from(clean).map((char) => {
      if (char === '\n' || char === '\t') return char;
      return cmap[char.codePointAt(0)] !== undefined ? char : '?';
    }).join('');
  }

  addPage() {
    this.pdf.addPage();
    this.pageNumber += 1;
    this.y = PDF_TOP;
  }

  ensureSpace(height) {
    if (height <= 0) return;
    if (height > this.usableHeight) {
      // Callers that can split content use drawRowInSlices instead. This
      // method is only for small spacers and standalone blocks.
      height = this.usableHeight;
    }
    if (this.y + height > PDF_BOTTOM) this.addPage();
  }

  wrapText(value, options, width) {
    const size = options.size || DEFAULT_SIZE;
    const placeholder = options.placeholder || '';
    const clean = cleanPdfText(value);
    let text = clean || placeholder;
    if (!text) return [];

    const prefix = options.prefix || '';
    const indent = options.indent || 0;
    this.setFont(Boolean(options.prefixBold), Boolean(options.italic));
    this.pdf.setFontSize(size);
    const prefixWidth = prefix ? this.pdf.getTextWidth(prefix) : 0;
    const available = Math.max(1, width - indent - prefixWidth);
    this.setFont(Boolean(options.bold), Boolean(options.italic));
    text = this.sanitizeText(text);
    if (!text) return [];
    const wrapped = this.pdf.splitTextToSize(text, available);

    return wrapped.map((line, index) => {
      const runs = [];
      if (index === 0 && prefix) {
        runs.push(makeRun(prefix, { ...options, bold: options.prefixBold !== false }));
      }
      runs.push(makeRun(line, options));
      return {
        kind: 'text',
        runs,
        indent: indent + (index > 0 ? prefixWidth : 0),
        height: lineHeight(size),
      };
    });
  }

  paragraphToLines(paragraph, width) {
    if (!paragraph) return [];
    const type = paragraph.type || 'text';

    if (type === 'space') {
      return [{ kind: 'space', height: Math.max(0, paragraph.height || 0) }];
    }

    if (type === 'image') {
      if (!paragraph.dataUrl) return [];
      const aspectRatio = Number(paragraph.aspectRatio) > 0
        ? Number(paragraph.aspectRatio)
        : 1;
      const maxWidth = Math.max(1, width);
      const maxHeight = Math.max(
        1,
        Math.min(paragraph.maxHeightMm || this.usableHeight - 4, this.usableHeight - 4),
      );
      // Use the same integer-pixel calculations as lvfExportDocx.js. This
      // prevents tiny width/height differences between PDF and DOCX exports.
      const maxWidthPx = Math.max(1, Math.floor(maxWidth / DOCX_PIXEL_MM));
      const preferredWidthPx = paragraph.widthMm
        ? Math.max(1, Math.round(paragraph.widthMm / DOCX_PIXEL_MM))
        : maxWidthPx;
      let imageWidthPx = Math.min(preferredWidthPx, maxWidthPx);
      let imageHeightPx = Math.round(imageWidthPx * aspectRatio);
      const maxHeightPx = Math.max(1, Math.floor(maxHeight / DOCX_PIXEL_MM));
      if (imageHeightPx > maxHeightPx) {
        imageHeightPx = maxHeightPx;
        imageWidthPx = Math.max(1, Math.round(imageHeightPx / aspectRatio));
      }
      return [{
        kind: 'image',
        dataUrl: paragraph.dataUrl,
        width: imageWidthPx * DOCX_PIXEL_MM,
        height: imageHeightPx * DOCX_PIXEL_MM,
        align: paragraph.align || 'center',
      }];
    }

    if (type === 'labelValue') {
      const lines = [];
      const label = cleanPdfText(paragraph.label);
      if (label) {
        lines.push(...this.wrapText(label, {
          size: paragraph.size || DEFAULT_SIZE,
          bold: true,
          color: paragraph.labelColor || '#444444',
          italic: paragraph.italic,
        }, width));
      }
      lines.push(...this.wrapText(paragraph.value, {
        size: paragraph.size || DEFAULT_SIZE,
        color: paragraph.valueColor || '#222222',
        placeholder: paragraph.placeholder || '—',
        italic: paragraph.italic,
      }, width));
      if (paragraph.after !== 0) {
        lines.push({ kind: 'space', height: paragraph.after ?? 1.2 });
      }
      return lines;
    }

    if (type === 'prefixed') {
      const lines = [];
      if (paragraph.title) {
        lines.push(...this.wrapText(paragraph.title, {
          size: paragraph.size || DEFAULT_SIZE,
          bold: true,
          color: paragraph.titleColor || '#333333',
        }, width));
        lines.push({ kind: 'space', height: paragraph.titleAfter ?? 1.2 });
      }
      for (const item of paragraph.items || []) {
        const value = cleanPdfText(item.value);
        lines.push(...this.wrapText(value || '—', {
          size: item.size || paragraph.size || 9,
          prefix: item.prefix,
          prefixBold: true,
          color: value ? (item.color || '#222222') : '#999999',
        }, width));
        lines.push({ kind: 'space', height: item.after ?? 0.7 });
      }
      if (paragraph.footnote) {
        lines.push({ kind: 'space', height: paragraph.footnoteBefore ?? 1.2 });
        lines.push(...this.wrapText(paragraph.footnote, {
          size: paragraph.footnoteSize || 7,
          italic: true,
          color: '#999999',
        }, width));
      }
      if (paragraph.after) lines.push({ kind: 'space', height: paragraph.after });
      return lines;
    }

    // Plain text / bullet text
    const lines = this.wrapText(paragraph.text, {
      size: paragraph.size || DEFAULT_SIZE,
      bold: paragraph.bold,
      italic: paragraph.italic,
      color: paragraph.color || '#222222',
      prefix: paragraph.prefix || '',
      prefixBold: paragraph.prefixBold,
      indent: paragraph.indent || 0,
      placeholder: paragraph.placeholder || '',
    }, width);
    if (paragraph.after) lines.push({ kind: 'space', height: paragraph.after });
    return lines;
  }

  prepareCell(cell, width) {
    const paddingX = cell.paddingX ?? DOCX_CELL_PADDING_X;
    const paddingY = cell.paddingY ?? DOCX_CELL_PADDING_Y;
    const lines = [];
    for (const paragraph of cell.paragraphs || []) {
      lines.push(...this.paragraphToLines(paragraph, Math.max(1, width - paddingX * 2)));
    }
    const maxImageHeight = Math.max(1, this.usableHeight - paddingY * 2);
    lines.forEach((line) => {
      if (line.kind === 'image' && line.height > maxImageHeight) {
        const scale = maxImageHeight / line.height;
        line.width *= scale;
        line.height = maxImageHeight;
      }
    });
    const contentHeight = lines.reduce((total, line) => total + line.height, 0);
    return {
      ...cell,
      width,
      paddingX,
      paddingY,
      lines,
      height: contentHeight + paddingY * 2,
    };
  }

  prepareRow(row, columnWidths) {
    let columnIndex = 0;
    const cells = row.cells.map((cell) => {
      const span = Math.max(1, cell.span || 1);
      const width = columnWidths.slice(columnIndex, columnIndex + span)
        .reduce((total, value) => total + value, 0);
      columnIndex += span;
      return this.prepareCell(cell, width);
    });
    return {
      ...row,
      cells,
      height: Math.max(...cells.map((cell) => cell.height), 0),
    };
  }

  drawTextLine(line, x, y, width) {
    if (line.kind !== 'text') return;
    const runsWidth = line.runs.reduce((total, run) => {
      this.setFont(run.bold, run.italic);
      this.pdf.setFontSize(run.size);
      return total + this.pdf.getTextWidth(run.text);
    }, 0);
    let runX = x + (line.indent || 0);
    if (line.align === 'center') runX += Math.max(0, (width - runsWidth) / 2);
    if (line.align === 'right') runX += Math.max(0, width - runsWidth);

    for (const run of line.runs) {
      this.setFont(run.bold, run.italic);
      this.pdf.setFontSize(run.size);
      this.setTextColor(run.color);
      const baseline = y + Math.max(1, line.height - 0.8);
      this.pdf.text(run.text, runX, baseline);
      runX += this.pdf.getTextWidth(run.text);
    }
  }

  drawPreparedRow(row, selections, rowHeight) {
    const top = this.y;
    let x = PDF_PAGE.margin;
    row.cells.forEach((cell, index) => {
      const selection = selections[index];
      if (cell.shading) {
        this.setFillColor(cell.shading);
        this.pdf.rect(x, top, cell.width, rowHeight, 'F');
      }
      let lineY = top + cell.paddingY;
      for (const line of selection.lines) {
        if (line.kind === 'text') {
          this.drawTextLine(line, x + cell.paddingX, lineY, cell.width - cell.paddingX * 2);
        } else if (line.kind === 'image') {
          const imageX = line.align === 'left'
            ? x + cell.paddingX
            : x + (cell.width - line.width) / 2;
          this.pdf.addImage(line.dataUrl, 'PNG', imageX, lineY, line.width, line.height);
        }
        lineY += line.height;
      }
      x += cell.width;
    });
    this.y = top + rowHeight;
  }

  takeLines(lines, start, maxHeight) {
    const selected = [];
    let height = 0;
    let index = start;
    while (index < lines.length && height + lines[index].height <= maxHeight + 0.001) {
      selected.push(lines[index]);
      height += lines[index].height;
      index += 1;
    }
    // Always make progress when a single image is taller than the available
    // space. Images are scaled rather than dropped; ordinary text lines are
    // much smaller than a page and normally never need this branch.
    if (selected.length === 0 && index < lines.length && maxHeight > 0) {
      const line = lines[index];
      if (line.kind === 'image' && line.height > maxHeight) {
        const scale = maxHeight / line.height;
        selected.push({ ...line, width: line.width * scale, height: maxHeight });
        height = maxHeight;
      } else {
        selected.push(line);
        height = line.height;
      }
      index += 1;
    }
    return { lines: selected, height, next: index };
  }

  drawRowInSlices(row) {
    const indices = row.cells.map(() => 0);
    let hasContent = true;
    while (hasContent) {
      // A multi-page row starts on a fresh page. This avoids tiny slivers and
      // keeps all columns aligned on the same baseline.
      if (this.y > PDF_TOP) this.addPage();
      const available = this.remainingHeight;
      const selections = row.cells.map((cell, index) =>
        this.takeLines(cell.lines, indices[index], Math.max(0, available - cell.paddingY * 2)));
      const rowHeight = Math.max(...selections.map((selection, index) =>
        selection.height + row.cells[index].paddingY * 2), 0);
      if (rowHeight <= 0) break;
      this.drawPreparedRow(row, selections, rowHeight);
      selections.forEach((selection, index) => { indices[index] = selection.next; });
      hasContent = row.cells.some((cell, index) => indices[index] < cell.lines.length);
      if (hasContent) this.addPage();
    }
  }

  drawRow(row, columnWidths) {
    const prepared = this.prepareRow(row, columnWidths);
    if (prepared.height <= this.remainingHeight) {
      this.drawPreparedRow(prepared, prepared.cells.map((cell) => ({
        lines: cell.lines,
        height: cell.height - cell.paddingY * 2,
      })), prepared.height);
      return;
    }
    if (prepared.height <= this.usableHeight) {
      this.addPage();
      this.drawPreparedRow(prepared, prepared.cells.map((cell) => ({
        lines: cell.lines,
        height: cell.height - cell.paddingY * 2,
      })), prepared.height);
      return;
    }
    this.drawRowInSlices(prepared);
  }

  addTable({ columns, rows }) {
    const totalWeight = columns.reduce((total, value) => total + value, 0) || 1;
    const columnWidths = columns.map((value) => PDF_CONTENT_WIDTH * value / totalWeight);
    for (const row of rows) this.drawRow(row, columnWidths);
  }

  addText(text, options = {}) {
    this.addTable({
      columns: [1],
      rows: [{
        cells: [{
          span: 1,
          paragraphs: [{ type: 'text', text, ...options }],
          paddingX: options.indent || 0,
          paddingY: 0,
        }],
      }],
    });
  }

  addTitle(text) {
    this.addText(text, { size: 16, bold: true, color: '#1E293B', after: 2 });
  }

  addSubtitle(text) {
    this.addText(text, { size: 10, color: '#64748B', after: 2 });
  }

  addSpacer(height = 3) {
    if (height <= 0) return;
    // A spacer must never create a page by itself. The next table row will
    // paginate when needed; this also prevents a footer-only trailing page.
    this.y = Math.min(PDF_BOTTOM, this.y + height);
  }

  addFooter(leftText) {
    const totalPages = this.pdf.internal.getNumberOfPages();
    for (let page = 1; page <= totalPages; page += 1) {
      this.pdf.setPage(page);
      this.setFont(false, false);
      this.pdf.setFontSize(7.5);
      this.setTextColor('#94A3B8');
      const suffix = ` — pagina ${page} van ${totalPages}`;
      const suffixWidth = this.pdf.getTextWidth(suffix);
      const maxLeftWidth = Math.max(1, PDF_CONTENT_WIDTH - suffixWidth - 2);
      let text = this.sanitizeText(leftText) || 'LVF';
      if (this.pdf.getTextWidth(text) > maxLeftWidth) {
        while (text.length > 0 && this.pdf.getTextWidth(`${text}…`) > maxLeftWidth) {
          text = text.slice(0, -1);
        }
        text = text ? `${text}…` : '';
      }
      this.pdf.text(`${text}${suffix}`, PDF_PAGE.width / 2, PDF_PAGE.height - 5, {
        align: 'center',
      });
    }
  }
}

// Re-exported for document builders and tests that need the same STROM order.
export { STROM_LETTERS };
