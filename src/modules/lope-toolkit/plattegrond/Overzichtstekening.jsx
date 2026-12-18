import React from 'react';
import { ItemLegendIcon } from './svgGlyphs';
import { getVenueBackground, getDefaultActiveLineModes } from './venueLines';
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
    if (item && !usedItems.has(item.id)) {
      usedItems.set(item.id, item);
    }
  });

  const items = [...usedItems.values()];

  if (items.length === 0) {
    return (
      <div className="rounded-lg border border-slate-200 bg-white p-3">
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">{title}</h4>
        <p className="text-xs text-slate-400">Geen materialen geplaatst</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">{title}</h4>
      <div className="grid grid-cols-2 gap-x-4 gap-y-1.5">
        {items.map((item) => (
          <div key={item.id} className="flex items-center gap-2">
            <div className="flex h-6 w-6 shrink-0 items-center justify-center">
              <ItemLegendIcon item={item} size={22} />
            </div>
            <span className="truncate text-xs text-slate-700">{item.nameNl}</span>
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
        <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">{title}</h4>
        <p className="text-xs text-slate-400">Geen materialen</p>
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-slate-200 bg-white p-3">
      <h4 className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-500">{title}</h4>
      <table className="w-full text-xs">
        <tbody>
          {entries.map(({ item, quantity }) => (
            <tr key={item.id} className="border-b border-slate-100 last:border-0">
              <td className="py-1 pr-2 text-slate-700">{item.nameNl}</td>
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

const ScaleIndicator = ({ venueDimensions }) => {
  // Draw a 5-meter scale bar
  const barLengthM = 5;
  const percentage = (barLengthM / venueDimensions.width) * 100;

  return (
    <div className="flex items-center gap-2 text-xs text-slate-500">
      <div className="relative" style={{ width: `${Math.max(60, percentage * 3)}px` }}>
        <div className="h-2 border-x-2 border-b-2 border-slate-400" />
      </div>
      <span>{barLengthM} meter</span>
      <span className="text-slate-300">|</span>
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
  id,
  className = '',
}) => {
  const effectiveLineModes = activeLineModes || getDefaultActiveLineModes(venue, venueDimensions);
  const bg = getVenueBackground(venue, effectiveLineModes);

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
          {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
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
          activeLineModes={effectiveLineModes}
          className="overflow-hidden rounded-lg border border-slate-200"
        />
      </div>

      {/* Scale indicator */}
      {showScale && (
        <div className="px-4 pb-2">
          <ScaleIndicator venueDimensions={venueDimensions} />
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
    </div>
  );
};

export default Overzichtstekening;
