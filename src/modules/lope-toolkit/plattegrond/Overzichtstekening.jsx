import React from 'react';
import { ItemLegendIcon } from './svgGlyphs';
import { getDefaultActiveLineModes, getVenueViewBox } from './venueLines';
import PlattegrondCanvas from './PlattegrondCanvas';

/**
 * Overzichtstekening — unified overview drawing for lesson preparation forms.
 *
 * Combines three elements into one exportable unit:
 * 1. Plattegrond (floor plan with placed materials)
 * 2. Legenda (visual symbols used on the map with labels)
 * 3. Materialenlijst (list of materials with quantities)
 *
 * This component is designed to be captured with html2canvas for PDF export.
 */

// ---------------------------------------------------------------------------
// Legenda — shows each unique item type used on the map
// ---------------------------------------------------------------------------

const Legenda = ({ placements, inventoryLookup, title = 'Legenda' }) => {
  // Collect unique items used in placements
  const usedItems = new Map();
  placements.forEach((placement) => {
    const item = inventoryLookup[placement.inventoryItemId];
    if (!item) return;
    const color = placement.colorOverride || item.color || '#64748b';
    const key = `${item.id}::${color}`;
    if (!usedItems.has(key)) {
      usedItems.set(key, { ...item, color });
    }
  });

  const items = [...usedItems.values()];

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-3">
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">{title}</h4>
        <p className="text-xs text-slate-600">Geen materialen geplaatst</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">{title}</h4>
      <div className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-2">
        {items.map((item) => (
          <div key={`${item.id}-${item.color}`} className="flex min-w-0 items-center gap-2">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center">
              <ItemLegendIcon item={item} size={22} />
            </div>
            <span title={item.nameNl} className="min-w-0 break-words text-xs text-slate-700">
              {item.nameNl}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Materialenlijst — aggregated list with quantities
// ---------------------------------------------------------------------------

const MaterialenLijst = ({ placements, inventoryLookup, title = 'Materialen' }) => {
  // Aggregate quantities per item
  const aggregated = new Map();
  placements.forEach((placement) => {
    const item = inventoryLookup[placement.inventoryItemId];
    if (!item) return;
    const existing = aggregated.get(item.id);
    if (existing) {
      existing.quantity += placement.quantity || 1;
    } else {
      aggregated.set(item.id, {
        item,
        quantity: placement.quantity || 1,
      });
    }
  });

  const entries = [...aggregated.values()].sort((a, b) =>
    a.item.nameNl.localeCompare(b.item.nameNl, 'nl')
  );

  if (entries.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-3">
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">{title}</h4>
        <p className="text-xs text-slate-600">Geen materialen</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">{title}</h4>
      <table className="w-full text-xs">
        <caption className="sr-only">Benodigde materialen en aantallen</caption>
        <thead>
          <tr className="border-b border-slate-200 text-left text-slate-600">
            <th scope="col" className="py-1 pr-2 font-semibold">Materialen</th>
            <th scope="col" className="py-1 text-right font-semibold">Aantal</th>
          </tr>
        </thead>
        <tbody>
          {entries.map(({ item, quantity }) => (
            <tr key={item.id} className="border-b border-slate-100 last:border-0">
              <th scope="row" className="py-1 pr-2 text-left font-normal text-slate-700">{item.nameNl}</th>
              <td className="py-1 text-right font-semibold text-slate-900">
                {quantity}×
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Scale indicator
// ---------------------------------------------------------------------------

const ScaleIndicator = ({ venueDimensions, viewBox }) => {
  const barLengthM = 5;
  const visibleWidth = Number.isFinite(viewBox?.width) && viewBox.width > 0
    ? viewBox.width
    : venueDimensions.width;
  const percentage = Math.max(0, Math.min(100, (barLengthM / visibleWidth) * 100));

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
      <div className="w-full">
        <div
          className="relative h-2 w-full"
          title={`${barLengthM} meter, geschaald ten opzichte van de plattegrond`}
        >
          <div
            className="h-2 border-x-2 border-b-2 border-slate-500"
            style={{ width: `${percentage}%` }}
          />
        </div>
        <span className="mt-1 block whitespace-nowrap">{barLengthM} meter</span>
      </div>
      <span>
        Zaal: {venueDimensions.width} × {venueDimensions.height} m
      </span>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main Overzichtstekening component
// ---------------------------------------------------------------------------

export const Overzichtstekening = ({
  venue,
  venueDimensions,
  placements,
  inventoryLookup,
  title,
  subtitle,
  showLegenda = true,
  showMaterialen = true,
  showScale = true,
  activeLineModes = null,
  floorColor = null,
  id,
  className = '',
}) => {
  const effectiveLineModes = activeLineModes || getDefaultActiveLineModes(venue, venueDimensions);
  const lineElements = venue.buildLineLayers
    ? venue.buildLineLayers(venueDimensions, effectiveLineModes)
    : [];
  const viewBox = getVenueViewBox(venueDimensions, lineElements);
  const textLabels = placements.filter((placement) => placement.type === 'text');

  return (
    <div
      id={id}
      className={`overflow-hidden rounded-xl border border-slate-200 bg-white ${className}`}
      style={{ maxWidth: '800px' }}
    >
      {/* Header */}
      {(title || subtitle) && (
        <div className="border-b border-slate-100 bg-slate-50 px-4 py-3">
          {title && <h3 className="text-sm font-bold text-slate-900">{title}</h3>}
          {subtitle && <p className="mt-0.5 text-xs text-slate-600">{subtitle}</p>}
        </div>
      )}

      {/* Plattegrond */}
      <div className="p-4">
        <PlattegrondCanvas
          venue={venue}
          venueDimensions={venueDimensions}
          placements={placements}
          inventoryLookup={inventoryLookup}
          selectedPlacementId=""
          onSelectPlacement={() => {}}
          onUpdatePlacement={() => {}}
          onDeletePlacement={() => {}}
          showGrid={false}
          readOnly
          ariaLabel={title ? `Plattegrond: ${title}` : 'Plattegrond'}
          activeLineModes={effectiveLineModes}
          floorColor={floorColor}
          className="overflow-hidden rounded-lg border border-slate-200"
        />
      </div>

      {/* Scale indicator */}
      {showScale && (
        <div className="px-4 pb-2">
          <ScaleIndicator venueDimensions={venueDimensions} viewBox={viewBox} />
        </div>
      )}

      {/* Legenda + Materialen side by side */}
      {(showLegenda || showMaterialen) && (
        <div className="grid gap-3 border-t border-slate-100 bg-slate-50 p-4 sm:grid-cols-2">
          {showLegenda && (
            <Legenda placements={placements} inventoryLookup={inventoryLookup} />
          )}
          {showMaterialen && (
            <MaterialenLijst placements={placements} inventoryLookup={inventoryLookup} />
          )}
        </div>
      )}

      {textLabels.length > 0 && (
        <div className="border-t border-slate-100 bg-white p-4">
          <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-600">
            Tekstlabels
          </h4>
          <ul className="space-y-1 text-xs text-slate-700">
            {textLabels.map((placement, index) => (
              <li
                key={placement.id || index}
                className="whitespace-pre-wrap break-words"
                title={placement.text}
              >
                {placement.text}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Overzichtstekening;
