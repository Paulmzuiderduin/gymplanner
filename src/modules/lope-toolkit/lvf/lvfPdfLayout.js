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

const cleanPdfTextValue = (value, trim) => {
  if (value === null || value === undefined) return '';
  const clean = String(value)
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F-\u009F]/g, '');
  return trim ? clean.trim() : clean;
};

export const cleanPdfText = (value) => cleanPdfTextValue(value, true);
const cleanPdfTextPreservingWhitespace = (value) => cleanPdfTextValue(value, false);

export const normalizeImageAspectRatio = (value, fallback = 1) => {
  const ratio = Number(value);
  const safeFallback = Number(fallback);
  if (Number.isFinite(ratio) && ratio > 0) return ratio;
  return Number.isFinite(safeFallback) && safeFallback > 0 ? safeFallback : 1;
};

const pixelLimit = (value) => {
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(1, Math.floor(number)) : 1;
};

/**
 * Fit an image into a pixel box without ever producing a zero/NaN/Infinity
 * dimension. The same helper is used by the PDF and DOCX exporters.
 */
export const fitImageToPixelBox = ({
  preferredWidthPx = 1,
  aspectRatio = 1,
  maxWidthPx = 1,
  maxHeightPx = 1,
} = {}) => {
  const maxWidth = pixelLimit(maxWidthPx);
  const maxHeight = pixelLimit(maxHeightPx);
  const ratio = normalizeImageAspectRatio(aspectRatio);
  const preferred = Number(preferredWidthPx);
  let width = Number.isFinite(preferred)
    ? Math.max(1, Math.round(preferred))
    : maxWidth;
  width = Math.min(maxWidth, width);

  const scaledHeight = width * ratio;
  let height;
  if (!Number.isFinite(scaledHeight) || scaledHeight > maxHeight) {
    height = maxHeight;
    const fittedWidth = height / ratio;
    width = Number.isFinite(fittedWidth)
      ? Math.max(1, Math.min(maxWidth, Math.floor(fittedWidth)))
      : 1;
    height = Math.round(width * ratio);
  } else {
    height = Math.round(scaledHeight);
  }

  return {
    width: Math.max(1, Math.min(maxWidth, Math.round(width))),
    height: Math.max(1, Math.min(maxHeight, Math.round(height))),
    aspectRatio: ratio,
  };
};

const pngSignature = [137, 80, 78, 71, 13, 10, 26, 10];
const readUint32 = (bytes, offset) => (
  ((bytes[offset] << 24) | (bytes[offset + 1] << 16)
    | (bytes[offset + 2] << 8) | bytes[offset + 3]) >>> 0
);

/** Validate the data URL and the PNG chunk framing before handing it to a renderer. */
export const isPngDataUrl = (dataUrl) => {
  if (typeof dataUrl !== 'string' || typeof atob !== 'function') return false;
  const match = dataUrl.match(/^data:image\/png;base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) return false;

  let binary;
  try {
    binary = atob(match[1]);
  } catch {
    return false;
  }
  if (binary.length < 45) return false;
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  if (!pngSignature.every((value, index) => bytes[index] === value)) return false;

  let offset = pngSignature.length;
  let hasHeader = false;
  let hasEnd = false;
  while (offset + 12 <= bytes.length) {
    const length = readUint32(bytes, offset);
    if (length > bytes.length - offset - 12) return false;
    const type = String.fromCharCode(
      bytes[offset + 4], bytes[offset + 5], bytes[offset + 6], bytes[offset + 7],
    );
    if (!hasHeader) {
      if (type !== 'IHDR' || length !== 13) return false;
      if (readUint32(bytes, offset + 8) === 0 || readUint32(bytes, offset + 12) === 0) {
        return false;
      }
      hasHeader = true;
    }
    if (type === 'IEND') {
      if (length !== 0) return false;
      hasEnd = true;
      offset += 12;
      break;
    }
    offset += length + 12;
  }
  return hasHeader && hasEnd && offset === bytes.length;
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

const isDrawableLine = (line) => Boolean(line && (
  line.kind === 'image'
  || (line.kind === 'text' && line.runs?.some((run) => String(run.text || '').length > 0))
));
const hasDrawableContent = (lines, start = 0) => (
  (lines || []).slice(start).some(isDrawableLine)
);

const makeRun = (text, options = {}) => ({
  text: options.preserveWhitespace
    ? cleanPdfTextPreservingWhitespace(text)
    : cleanPdfText(text),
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
    const style = bold && italic
      ? 'bolditalic'
      : italic ? 'italic' : bold ? 'bold' : 'normal';
    try {
      this.pdf.setFont(this.fontFamily, style);
    } catch {
      // A partially loaded custom font must not prevent the export. Fall back
      // to jsPDF's built-in font while retaining the requested style when possible.
      this.fontFamily = 'helvetica';
      try {
        this.pdf.setFont('helvetica', style);
      } catch {
        this.pdf.setFont('helvetica', 'normal');
      }
    }
  }

  setTextColor(color) {
    this.pdf.setTextColor(...pdfColorToRgb(color));
  }

  setFillColor(color) {
    this.pdf.setFillColor(...pdfColorToRgb(color));
  }

  sanitizeText(value, options = {}) {
    const clean = options.preserveWhitespace
      ? cleanPdfTextPreservingWhitespace(value)
      : cleanPdfText(value);
    const font = this.pdf.internal.getFont?.();
    const cmap = font?.metadata?.cmap?.unicode?.codeMap;
    if (!cmap) {
      // Standard PDF fonts are limited to WinAnsi. Keep its common Dutch
      // punctuation and replace anything else rather than emitting garbage.
      const winAnsi = {
        '•': '•', '—': '—', '–': '–', '‘': '‘', '’': '’', '“': '“', '”': '”', '…': '…', '€': '€',
      };
      return Array.from(clean).map((char) => {
        if (char === '\n' || char === '\t') return char;
        const code = char.codePointAt(0);
        // C0/C1 controls are not printable fallback-font content. Remove them
        // instead of allowing control characters into the PDF stream.
        if (code < 32 || (code >= 127 && code <= 159)) return '';
        return code <= 255 ? char : (winAnsi[char] || '?');
      }).join('');
    }
    return Array.from(clean).map((char) => {
      if (char === '\n' || char === '\t') return char;
      const code = char.codePointAt(0);
      if (code < 32 || (code >= 127 && code <= 159)) return '';
      return cmap[code] !== undefined ? char : '?';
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

    const prefix = options.prefix === null || options.prefix === undefined
      ? ''
      : String(options.prefix);
    const indent = options.indent || 0;
    const prefixBold = options.prefixBold !== false;
    this.setFont(prefixBold, Boolean(options.italic));
    this.pdf.setFontSize(size);
    const sanitizedPrefix = this.sanitizeText(prefix, { preserveWhitespace: true });
    const prefixWidth = sanitizedPrefix ? this.pdf.getTextWidth(sanitizedPrefix) : 0;
    const available = Math.max(1, width - indent - prefixWidth);
    this.setFont(Boolean(options.bold), Boolean(options.italic));
    text = this.sanitizeText(text);
    if (!text) return [];
    const wrapped = this.pdf.splitTextToSize(text, available);

    return wrapped.map((line, index) => {
      const runs = [];
      if (index === 0 && sanitizedPrefix) {
        runs.push(makeRun(sanitizedPrefix, {
          ...options,
          bold: prefixBold,
          preserveWhitespace: true,
        }));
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
      if (!isPngDataUrl(paragraph.dataUrl)) {
        return this.wrapText('[Plattegrond kon niet worden gegenereerd]', {
          size: 9,
          color: '#CC0000',
        }, width);
      }
      const maxWidth = Math.max(1, Number(width) || 1);
      const requestedMaxHeight = Number(paragraph.maxHeightMm);
      const maxHeight = Math.max(
        1,
        Math.min(
          Number.isFinite(requestedMaxHeight) && requestedMaxHeight > 0
            ? requestedMaxHeight
            : this.usableHeight - 4,
          this.usableHeight - 4,
        ),
      );
      // Use the same integer-pixel calculations as lvfExportDocx.js. This
      // prevents tiny width/height differences between PDF and DOCX exports.
      const dimensions = fitImageToPixelBox({
        preferredWidthPx: paragraph.widthMm
          ? Number(paragraph.widthMm) / DOCX_PIXEL_MM
          : maxWidth / DOCX_PIXEL_MM,
        aspectRatio: paragraph.aspectRatio,
        maxWidthPx: maxWidth / DOCX_PIXEL_MM,
        maxHeightPx: maxHeight / DOCX_PIXEL_MM,
      });
      return [{
        kind: 'image',
        dataUrl: paragraph.dataUrl,
        width: dimensions.width * DOCX_PIXEL_MM,
        height: dimensions.height * DOCX_PIXEL_MM,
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
    // Trailing paragraph spacing is not content and must not force a new page.
    while (lines.length > 0 && lines[lines.length - 1].kind === 'space') lines.pop();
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
    const indent = line.indent || 0;
    const alignmentWidth = Math.max(0, width - indent);
    let runX = x + indent;
    if (line.align === 'center') runX += Math.max(0, (alignmentWidth - runsWidth) / 2);
    if (line.align === 'right') runX += Math.max(0, alignmentWidth - runsWidth);

    for (const run of line.runs) {
      this.setFont(run.bold, run.italic);
      this.pdf.setFontSize(run.size);
      this.setTextColor(run.color);
      const baseline = y + Math.max(1, line.height - 0.8);
      this.pdf.text(run.text, runX, baseline);
      runX += this.pdf.getTextWidth(run.text);
    }
  }

  drawImageFallback(x, y, width) {
    const lines = this.wrapText('[Plattegrond kon niet worden gegenereerd]', {
      size: 9,
      color: '#CC0000',
    }, Math.max(1, width));
    let lineY = y;
    for (const line of lines) {
      this.drawTextLine(line, x, lineY, width);
      lineY += line.height;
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
          try {
            this.pdf.addImage(line.dataUrl, 'PNG', imageX, lineY, line.width, line.height);
          } catch (error) {
            // jsPDF can reject a PNG after the data URL/framing checks (for
            // example, a corrupt IDAT chunk). Keep the rest of the LVF export.
            console.error('Failed to embed plattegrond for PDF:', error);
            this.drawImageFallback(
              x + cell.paddingX,
              lineY,
              cell.width - cell.paddingX * 2,
            );
          }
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

    // Leading spacing at a page boundary is not useful and can otherwise
    // cause a spacer-only page. Consume it without drawing it.
    while (index < lines.length && lines[index].kind === 'space') index += 1;

    while (index < lines.length && height + lines[index].height <= maxHeight + 0.001) {
      selected.push(lines[index]);
      height += lines[index].height;
      index += 1;
    }

    // If the next real line does not fit, omit spacing at the end of this
    // slice. Those spaces have already been consumed and will not be repeated
    // at the top of the next page.
    while (selected.length > 0 && selected[selected.length - 1].kind === 'space') {
      height -= selected.pop().height;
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
    let hasContent = row.cells.some((cell) => hasDrawableContent(cell.lines));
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
      hasContent = row.cells.some((cell, index) => hasDrawableContent(cell.lines, indices[index]));
      if (hasContent) this.addPage();
    }
  }

  drawRow(row, columnWidths) {
    const prepared = this.prepareRow(row, columnWidths);
    if (!prepared.cells.some((cell) => hasDrawableContent(cell.lines))) return;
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
