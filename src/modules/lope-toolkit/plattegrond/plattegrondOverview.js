import { itemGlyphToSvgString } from './svgGlyphStrings.js';

/**
 * Optional overview footer for standalone PNG exports.
 *
 * This module deliberately has no browser or React dependencies: the same
 * model is used to calculate the PNG height and to render the SVG footer.
 */

const escapeXml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const truncate = (value, maxCharacters) => {
  const text = String(value ?? '');
  if (text.length <= maxCharacters) return text;
  return `${text.slice(0, Math.max(1, maxCharacters - 1))}…`;
};

export const getPlattegrondOverviewModel = ({
  placements = [],
  inventoryLookup = {},
  viewBox,
  title = '',
}) => {
  const entriesByKey = new Map();
  for (const placement of placements) {
    if (placement.type === 'text') continue;
    const baseItem = inventoryLookup[placement.inventoryItemId];
    if (!baseItem) continue;
    const color = placement.colorOverride || baseItem.color || '#64748b';
    const item = { ...baseItem, color };
    const key = `${placement.inventoryItemId}::${color}`;
    const quantity = Number(placement.quantity);
    const entry = entriesByKey.get(key) || { item, quantity: 0 };
    entry.quantity += Number.isFinite(quantity) && quantity > 0 ? quantity : 1;
    entriesByKey.set(key, entry);
  }

  const entries = [...entriesByKey.values()]
    .sort((a, b) => String(a.item.nameNl || a.item.name || '').localeCompare(String(b.item.nameNl || b.item.name || ''), 'nl'));
  const fontSize = Math.max(0.8, viewBox.width * 0.018);
  const lineHeight = fontSize * 1.7;
  const headerHeight = fontSize * 3.2;
  const columns = 2;
  const rows = Math.max(1, Math.ceil(entries.length / columns));
  const heightUnits = headerHeight + rows * lineHeight + fontSize * 1.5;

  return {
    title: String(title || 'Plattegrond'),
    entries,
    fontSize,
    lineHeight,
    headerHeight,
    columns,
    rows,
    heightUnits,
  };
};

export const renderPlattegrondOverview = (model, viewBox, y) => {
  const { title, entries, fontSize, lineHeight, headerHeight, columns } = model;
  const columnWidth = viewBox.width / columns;
  const startY = y + headerHeight;
  const titleSize = fontSize * 1.25;
  const borderWidth = Math.max(0.04, fontSize * 0.06);
  const maxLabelCharacters = Math.max(8, Math.floor((columnWidth - fontSize * 2.2) / (fontSize * 0.56)));

  const entrySvg = entries.length
    ? entries.map((entry, index) => {
      const column = index % columns;
      const row = Math.floor(index / columns);
      const x = viewBox.x + column * columnWidth + fontSize * 0.5;
      const entryY = startY + row * lineHeight;
      const item = entry.item;
      const name = String(item.nameNl || item.name || item.inventoryItemId || 'Materialen');
      const label = truncate(name, maxLabelCharacters);
      const glyphSize = fontSize * 0.9;
      return `<g><title>${escapeXml(`${name} — ${entry.quantity}×`)}</title>${itemGlyphToSvgString(item, {
        x,
        y: entryY - glyphSize * 0.8,
        width: glyphSize,
        height: glyphSize,
      })}<text x="${x + glyphSize * 1.25}" y="${entryY}" font-size="${fontSize}" fill="#1E293B" font-family="Arial, sans-serif">${escapeXml(`${label} — ${entry.quantity}×`)}</text></g>`;
    }).join('\n')
    : `<text x="${viewBox.x + fontSize * 0.5}" y="${startY}" font-size="${fontSize}" fill="#475569" font-family="Arial, sans-serif">Geen materialen geplaatst</text>`;

  return `<g id="plattegrond-overview" font-family="Arial, sans-serif">
  <rect x="${viewBox.x}" y="${y}" width="${viewBox.width}" height="${model.heightUnits}" fill="#F8FAFC" stroke="#CBD5E1" stroke-width="${borderWidth}" />
  <text x="${viewBox.x + fontSize * 0.5}" y="${y + fontSize * 1.65}" font-size="${titleSize}" font-weight="bold" fill="#0F172A">${escapeXml(truncate(title, Math.max(12, Math.floor((viewBox.width - fontSize) / (titleSize * 0.56)))))}</text>
  ${entrySvg}
</g>`;
};
