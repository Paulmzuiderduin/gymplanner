import { itemGlyphToSvgString } from './svgGlyphStrings.js';
import { getPlattegrondOverviewModel, renderPlattegrondOverview } from './plattegrondOverview.js';
import { getVenueBackground, getDefaultActiveLineModes, getVenueViewBox } from './venueLines.js';
import { getPlacementCenter, getTextLayout, getTextLinePositions } from './plannerUtils.js';

/**
 * SVG-to-PNG utility for PDF export.
 *
 * Renders a plattegrond (venue + placements) as a standalone SVG string,
 * then converts it to a PNG data URL via canvas. This is fully data-driven:
 * it does not depend on what is currently rendered in the DOM.
 *
 * Used by lvfExport.js to embed overzichtstekening images in the PDF.
 */

/**
 * Minimum symboolgrootte, relatief aan de zaalafmetingen.
 * Zelfde logica als PlattegrondCanvas: bij grote zalen schalen pictogrammen mee.
 */
const getMinSymbolSize = (venueDimensions) => {
  const minDim = Math.min(venueDimensions.width, venueDimensions.height);
  return Math.max(0.6, minDim * 0.045);
};

const escapeXml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;');

// ---------------------------------------------------------------------------
// Build a standalone SVG string for a plattegrond
// ---------------------------------------------------------------------------

const renderVenueLineElement = (el, index) => {
  const common = {
    stroke: el.stroke,
    'stroke-width': el.strokeWidth,
    fill: el.fill,
    'stroke-dasharray': el.dash,
    transform: el.transform,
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

/** Shared visible bounds for canvas, PNG and document image aspect ratios. */
export const getPlattegrondViewBox = ({
  venue,
  venueDimensions,
  activeLineModes = null,
}) => {
  const effectiveLineModes = activeLineModes || getDefaultActiveLineModes(venue, venueDimensions);
  const lineElements = venue.buildLineLayers
    ? venue.buildLineLayers(venueDimensions, effectiveLineModes)
    : [];
  return getVenueViewBox(venueDimensions, lineElements);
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
  activeLineModes = null,
  includeOverview = false,
  title = '',
}) => {
  const effectiveLineModes = activeLineModes || getDefaultActiveLineModes(venue, venueDimensions);
  const bg = getVenueBackground(venue, effectiveLineModes);
  const lineElements = venue.buildLineLayers
    ? venue.buildLineLayers(venueDimensions, effectiveLineModes)
    : [];
  const viewBox = getVenueViewBox(venueDimensions, lineElements);
  const overviewModel = includeOverview
    ? getPlattegrondOverviewModel({ placements, inventoryLookup, viewBox, title })
    : null;
  const totalViewBoxHeight = viewBox.height + (overviewModel?.heightUnits || 0);
  const height = Math.round((width * totalViewBoxHeight) / viewBox.width);

  // Render venue lines
  const linesSvg = lineElements.map(renderVenueLineElement).join('\n');

  // Render placements using string-based glyphs (no React dependency)
  const placementsSvg = [...placements]
    .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
    .map((placement) => {
      // Text placement — render as SVG <text> element
      if (placement.type === 'text') {
        const layout = getTextLayout(placement.text, placement.fontSize);
        const center = getPlacementCenter(placement);
        const centerX = center.xM;
        const centerY = center.yM;
        const color = placement.color || '#1E293B';
        const fontWeight = placement.fontWeight || 'bold';
        const rotation = placement.rotation || 0;
        const lines = getTextLinePositions(layout, centerX, centerY)
          .map((line) => `<tspan x="${line.x}" y="${line.y}" dominant-baseline="middle">${escapeXml(line.text || ' ')}</tspan>`)
          .join('');
        return `<text x="${centerX}" y="${centerY}" font-size="${layout.fontSize}" fill="${color}" font-weight="${fontWeight}" text-anchor="middle" dominant-baseline="middle" transform="rotate(${rotation} ${centerX} ${centerY})" font-family="Arial, sans-serif" xml:space="preserve">${lines}</text>`;
      }

      const item = inventoryLookup[placement.inventoryItemId];
      if (!item) return '';

      // Pas colorOverride toe (consistent met PlattegrondCanvas)
      const effectiveItem = placement.colorOverride
        ? { ...item, color: placement.colorOverride }
        : item;
      const isFootprint = effectiveItem.renderMode === 'footprint';
      const center = getPlacementCenter(placement);
      const centerX = center.xM;
      const centerY = center.yM;

      if (isFootprint) {
        return itemGlyphToSvgString(effectiveItem, {
          x: placement.xM,
          y: placement.yM,
          width: placement.widthM,
          height: placement.heightM,
          rotation: placement.rotation,
        });
      }

      // Symbol: fixed visual size centered on placement
      const symbolSize = Math.max(getMinSymbolSize(venueDimensions), placement.widthM);
      const halfSize = symbolSize / 2;
      return itemGlyphToSvgString(effectiveItem, {
        x: centerX - halfSize,
        y: centerY - halfSize,
        width: symbolSize,
        height: symbolSize,
        rotation: placement.rotation,
      });
    })
    .join('\n');

  const overviewSvg = overviewModel
    ? renderPlattegrondOverview(overviewModel, viewBox, viewBox.y + viewBox.height)
    : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${viewBox.x} ${viewBox.y} ${viewBox.width} ${totalViewBoxHeight}" width="${width}" height="${height}">
  <rect x="${viewBox.x}" y="${viewBox.y}" width="${viewBox.width}" height="${viewBox.height}" fill="${bg.fill}" rx="${Math.min(viewBox.width, viewBox.height) * 0.02}" />
  ${linesSvg}
  ${placementsSvg}
  ${overviewSvg}
</svg>`;
};

// ---------------------------------------------------------------------------
// Convert SVG string to PNG data URL
// ---------------------------------------------------------------------------

/**
 * Converts an SVG string to a PNG data URL using canvas.
 * Returns a Promise that resolves to the data URL.
 */
export const SVG_PNG_TIMEOUT_MS = 10000;
export const SVG_PNG_SCALE = 2;

export const svgStringToPngDataUrl = (svgString, width = 800, height = 600, options = {}) => {
  const requestedTimeout = typeof options === 'number' ? options : options?.timeoutMs;
  const timeoutMs = Number.isFinite(requestedTimeout) && requestedTimeout >= 0
    ? requestedTimeout
    : SVG_PNG_TIMEOUT_MS;

  return new Promise((resolve, reject) => {
    if (typeof document === 'undefined' || typeof Image === 'undefined') {
      reject(new Error('svgStringToPngDataUrl requires a browser environment'));
      return;
    }

    let img = null;
    let timer = null;
    let settled = false;
    const cleanup = () => {
      if (timer !== null) clearTimeout(timer);
      timer = null;
      if (img) {
        img.onload = null;
        img.onerror = null;
        img.onabort = null;
      }
    };
    const settle = (callback, value) => {
      if (settled) return;
      settled = true;
      cleanup();
      callback(value);
    };

    try {
      const canvas = document.createElement('canvas');
      const scale = SVG_PNG_SCALE; // render at 2x for crisp output
      canvas.width = width * scale;
      canvas.height = height * scale;
      const ctx = canvas.getContext('2d');
      if (!ctx) throw new Error('Canvas 2D context is unavailable');
      ctx.scale(scale, scale);

      img = new Image();
      timer = setTimeout(() => {
        settle(reject, new Error(`PNG export timed out after ${timeoutMs} ms`));
      }, timeoutMs);

      img.onload = () => {
        try {
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          const dataUrl = canvas.toDataURL('image/png');
          if (typeof dataUrl !== 'string' || !dataUrl.startsWith('data:image/png')) {
            throw new Error('Canvas did not produce a PNG data URL');
          }
          settle(resolve, dataUrl);
        } catch (err) {
          settle(reject, new Error(`Canvas rendering failed: ${err.message}`));
        }
      };
      img.onerror = () => settle(reject, new Error('Failed to load SVG as image'));
      img.onabort = () => settle(reject, new Error('SVG image loading was aborted'));

      // Encode SVG as data URL. De timeout voorkomt een eindeloos pending
      // export als een browser de image-loading event niet afvuurt.
      const encoded = encodeURIComponent(svgString)
        .replace(/'/g, '%27')
        .replace(/"/g, '%22');
      img.src = `data:image/svg+xml;charset=utf-8,${encoded}`;
    } catch (err) {
      settle(reject, new Error(`PNG export failed: ${err.message}`));
    }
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
  activeLineModes = null,
  includeOverview = false,
  title = '',
  timeoutMs = SVG_PNG_TIMEOUT_MS,
}) => {
  const viewBox = getPlattegrondViewBox({ venue, venueDimensions, activeLineModes });
  const overviewModel = includeOverview
    ? getPlattegrondOverviewModel({ placements, inventoryLookup, viewBox, title })
    : null;
  const totalViewBoxHeight = viewBox.height + (overviewModel?.heightUnits || 0);
  const pixelHeight = Math.round((width * totalViewBoxHeight) / viewBox.width);
  const svgString = buildPlattegrondSvgString({
    venue,
    venueDimensions,
    placements,
    inventoryLookup,
    // Supply a 2x intrinsic SVG so the canvas does not upscale a 1x raster.
    width: width * SVG_PNG_SCALE,
    activeLineModes,
    includeOverview,
    title,
  });
  return svgStringToPngDataUrl(svgString, width, pixelHeight, { timeoutMs });
};
