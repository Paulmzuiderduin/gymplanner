/**
 * Noto Sans subsets (SIL Open Font License 1.1).
 * Source: https://github.com/google/fonts/tree/main/ofl/notosans
 * License: public/fonts/OFL.txt
 *
 * Fonts are loaded only when a PDF is exported, keeping the main app bundle
 * small and allowing the export to work offline from the local static assets.
 */

export const PDF_FONT_FAMILY = 'NotoSans';

export const PDF_FONT_FILES = {
  normal: { fileName: 'NotoSans-Regular.ttf', url: '/fonts/NotoSans-Regular.ttf' },
  bold: { fileName: 'NotoSans-Bold.ttf', url: '/fonts/NotoSans-Bold.ttf' },
  italic: { fileName: 'NotoSans-Italic.ttf', url: '/fonts/NotoSans-Italic.ttf' },
  bolditalic: { fileName: 'NotoSans-BoldItalic.ttf', url: '/fonts/NotoSans-BoldItalic.ttf' },
};

const defaultFontLoader = async ({ url }) => {
  if (typeof fetch === 'undefined') {
    throw new Error('PDF font loading requires fetch or a custom fontLoader');
  }
  const response = await fetch(url);
  if (!response.ok) throw new Error(`Could not load PDF font: ${url}`);
  const bytes = new Uint8Array(await response.arrayBuffer());
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return btoa(binary);
};

export const registerPdfFonts = async (pdf, fontLoader = defaultFontLoader) => {
  if (pdf.__lvfFontsRegistered) return PDF_FONT_FAMILY;
  for (const style of ['normal', 'bold', 'italic', 'bolditalic']) {
    const font = PDF_FONT_FILES[style];
    const data = await fontLoader(font);
    pdf.addFileToVFS(font.fileName, data);
    pdf.addFont(font.fileName, PDF_FONT_FAMILY, style);
  }
  pdf.__lvfFontsRegistered = true;
  return PDF_FONT_FAMILY;
};
