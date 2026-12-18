import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { ItemGlyphSVG } from './svgGlyphs';
import { getVenueBackground } from './venueLines';

/**
 * SVG-to-PNG utility for PDF export.
 *
 * Renders a plattegrond (venue + placements) as a standalone SVG string,
 * then converts it to a PNG data URL via canvas. This is fully data-driven:
 * it does not depend on what is currently rendered in the DOM.
 *
 * Used by lvfExport.js to embed overzichtstekening images in the PDF.
 */

const MIN_SYMBOL_SIZE = 0.6;

// ---------------------------------------------------------------------------
// Build a standalone SVG string for a plattegrond
// ---------------------------------------------------------------------------

const renderVenueLineElement = (el, index) => {
  const common = {
    stroke: el.stroke,
    'stroke-width': el.strokeWidth,
    fill: el.fill,
    'stroke-dasharray': el.dash,
  };

  switch (el.type) {
    case 'rect':
      return `<rect x="${el.x}" y="${el.y}" width="${el.width}" height="${el.height}" rx="${el.rx || 0}" ${Object.entries(common).map(([k, v]) => v ? `${k}="${v}"` : '').join(' ')} />`;
    case 'line':
      return `<line x1="${el.x1}" y1="${el.y1}" x2="${el.x2}" y2="${el.y2}" ${Object.entries(common).map(([k, v]) => v ? `${k}="${v}"` : '').join(' ')} />`;
    case 'circle':
      return `<circle cx="${el.cx}" cy="${el.cy}" r="${el.r}" ${Object.entries(common).map(([k, v]) => v ? `${k}="${v}"` : '').join(' ')} />`;
    case 'ellipse':
      return `<ellipse cx="${el.cx}" cy="${el.cy}" rx="${el.rx}" ry="${el.ry}" ${Object.entries(common).map(([k, v]) => v ? `${k}="${v}"` : '').join(' ')} />`;
    case 'path':
      return `<path d="${el.d}" ${Object.entries(common).map(([k, v]) => v ? `${k}="${v}"` : '').join(' ')} />`;
    default:
      return '';
  }
};

/**
 * Generates a standalone SVG string for a plattegrond.
 * Returns a string that can be used as an <img> src or converted to PNG.
 */
export const buildPlattegrondSvgString = ({
  venue,
  venueDimensions,
  placements,
  inventoryLookup,
  width = 800,
  lineMode = null,
}) => {
  const { width: w, height: h } = venueDimensions;
  const effectiveLineMode = lineMode || venue.defaultLineMode || 'all';
  const bg = getVenueBackground(venue, effectiveLineMode);
  const lineElements = venue.buildLineLayers
    ? venue.buildLineLayers(venueDimensions, effectiveLineMode)
    : [];
  const height = Math.round((width * h) / w);

  // Render venue lines
  const linesSvg = lineElements.map(renderVenueLineElement).join('\n');

  // Render placements using React's server renderer for the glyphs
  const placementsSvg = [...placements]
    .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
    .map((placement) => {
      const item = inventoryLookup[placement.inventoryItemId];
      if (!item) return '';

      const isFootprint = item.renderMode === 'footprint';
      const centerX = placement.xM + placement.widthM / 2;
      const centerY = placement.yM + placement.heightM / 2;

      if (isFootprint) {
        const glyph = renderToStaticMarkup(
          React.createElement(ItemGlyphSVG, {
            item,
            x: placement.xM,
            y: placement.yM,
            width: placement.widthM,
            height: placement.heightM,
            rotation: placement.rotation,
          })
        );
        return glyph;
      }

      // Symbol: fixed visual size centered on placement
      const symbolSize = Math.max(MIN_SYMBOL_SIZE, placement.widthM);
      const halfSize = symbolSize / 2;
      const glyph = renderToStaticMarkup(
        React.createElement(ItemGlyphSVG, {
          item,
          x: centerX - halfSize,
          y: centerY - halfSize,
          width: symbolSize,
          height: symbolSize,
          rotation: placement.rotation,
        })
      );
      return glyph;
    })
    .join('\n');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${width}" height="${height}">
  <rect x="0" y="0" width="${w}" height="${h}" fill="${bg.fill}" rx="${Math.min(w, h) * 0.02}" />
  ${linesSvg}
  ${placementsSvg}
</svg>`;
};

// ---------------------------------------------------------------------------
// Convert SVG string to PNG data URL
// ---------------------------------------------------------------------------

/**
 * Converts an SVG string to a PNG data URL using canvas.
 * Returns a Promise that resolves to the data URL.
 */
export const svgStringToPngDataUrl = (svgString, width = 800, height = 600) => {
  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined') {
      reject(new Error('svgStringToPngDataUrl requires a browser environment'));
      return;
    }

    const canvas = document.createElement('canvas');
    const scale = 2; // render at 2x for crisp output
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    const img = new Image();
    img.onload = () => {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, width, height);
      ctx.drawImage(img, 0, 0, width, height);
      resolve(canvas.toDataURL('image/png'));
    };
    img.onerror = () => {
      reject(new Error('Failed to load SVG as image'));
    };

    // Encode SVG as data URL
    const encoded = encodeURIComponent(svgString)
      .replace(/'/g, '%27')
      .replace(/"/g, '%22');
    img.src = `data:image/svg+xml;charset=utf-8,${encoded}`;
  });
};

// ---------------------------------------------------------------------------
// High-level: render plattegrond directly to PNG data URL
// ---------------------------------------------------------------------------

/**
 * Renders a plattegrond directly to a PNG data URL.
 * Combines buildPlattegrondSvgString + svgStringToPngDataUrl.
 */
export const renderPlattegrondToPng = async ({
  venue,
  venueDimensions,
  placements,
  inventoryLookup,
  width = 800,
  lineMode = null,
}) => {
  const { width: w, height: h } = venueDimensions;
  const pixelHeight = Math.round((width * h) / w);
  const svgString = buildPlattegrondSvgString({
    venue,
    venueDimensions,
    placements,
    inventoryLookup,
    width,
    lineMode,
  });
  return svgStringToPngDataUrl(svgString, width, pixelHeight);
};
