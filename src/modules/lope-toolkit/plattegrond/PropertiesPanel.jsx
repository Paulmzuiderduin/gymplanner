import React from 'react';
import { Minus, Plus, RotateCcw, Trash2, Type } from 'lucide-react';
import { ItemLegendIcon } from './svgGlyphs';
import BoundedNumberInput from './BoundedNumberInput';
import {
  MAX_MATERIAL_SCALE,
  MIN_MATERIAL_SCALE,
  formatMeters,
  getMaterialScale,
  getMinSymbolSize,
  getOriginalMaterialSize,
  getTextLayout,
  isTextPlacement,
  resetMaterialPlacement,
  resizeMaterialPlacement,
} from './plannerUtils';

/**
 * Gedeelde eigenschappen-panel voor PlannerTab en StandalonePlanner.
 * Toont materiaal- of tekst-eigenschappen afhankelijk van het type placement.
 */
export const PropertiesPanel = ({
  selectedPlacement,
  selectedItem,
  venueDimensions,
  onUpdatePlacement,
  onDeletePlacement,
  onDuplicatePlacement,
  onZOrder,
}) => {
  if (!selectedPlacement) {
    return (
      <div className="order-3 rounded-2xl border border-slate-200 bg-white/80 p-4">
        <h3 className="text-sm font-bold text-slate-900">Eigenschappen</h3>
        <p className="mt-3 text-xs text-slate-600">
          Selecteer een materiaal of tekstlabel op de plattegrond om eigenschappen te bewerken.
        </p>
      </div>
    );
  }

  const isText = isTextPlacement(selectedPlacement);

  return (
    <div className="order-3 rounded-2xl border border-slate-200 bg-white/80 p-4">
      <h3 className="text-sm font-bold text-slate-900">Eigenschappen</h3>

      {isText ? (
        <TextProperties
          placement={selectedPlacement}
          onUpdate={(updates) => onUpdatePlacement(selectedPlacement.id, updates)}
        />
      ) : (
        <MaterialProperties
          placement={selectedPlacement}
          item={selectedItem}
          venueDimensions={venueDimensions}
          onUpdate={(updates) => onUpdatePlacement(selectedPlacement.id, updates)}
        />
      )}

      {/* Z-order knoppen (gedeeld) */}
      <div className="mt-3 grid gap-1 text-xs font-medium text-slate-600">
        <span>Volgorde (z-laag)</span>
        <div className="grid grid-cols-4 gap-1">
          <button
            type="button"
            onClick={() => onZOrder('back')}
            aria-label="Naar heel achteren"
            className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
            title="Naar heel achteren"
          >
            ↔ Achter
          </button>
          <button
            type="button"
            onClick={() => onZOrder('backward')}
            aria-label="Eén laag naar achteren"
            className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
            title="Eén laag naar achteren"
          >
            ←
          </button>
          <button
            type="button"
            onClick={() => onZOrder('forward')}
            aria-label="Eén laag naar voren"
            className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
            title="Eén laag naar voren"
          >
            →
          </button>
          <button
            type="button"
            onClick={() => onZOrder('front')}
            aria-label="Naar heel voren"
            className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
            title="Naar heel voren"
          >
            Voor ↔
          </button>
        </div>
      </div>

      <div className="mt-3 flex gap-2">
        <button
          type="button"
          onClick={onDuplicatePlacement}
          className="flex-1 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
          title="Dupliceer (of ALT+sleep in de canvas)"
        >
          Dupliceer
        </button>
        <button
          type="button"
          onClick={() => onDeletePlacement(selectedPlacement.id)}
          aria-label="Selectie verwijderen"
          title="Selectie verwijderen"
          className="flex items-center justify-center gap-1 rounded-full bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100"
        >
          <Trash2 size={13} />
        </button>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Materiaal-eigenschappen
// ---------------------------------------------------------------------------

const MaterialProperties = ({ placement, item, venueDimensions, onUpdate }) => {
  if (!item) return null;

  const originalSize = getOriginalMaterialSize(item);
  const standardSymbolSize = getMinSymbolSize(venueDimensions);
  const scale = getMaterialScale(placement, item);
  const percentage = Math.round(scale * 100);
  const updateSize = (resized) => {
    if (!resized) return;
    onUpdate({
      widthM: resized.widthM,
      heightM: resized.heightM,
      xM: resized.xM,
      yM: resized.yM,
      sizeScale: resized.sizeScale,
    });
  };
  const applyScale = (nextScale) => {
    updateSize(resizeMaterialPlacement(placement, item, nextScale, venueDimensions));
  };
  const resetSize = () => {
    updateSize(resetMaterialPlacement(placement, item, venueDimensions));
  };

  return (
    <div className="mt-3 space-y-3">
      <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
        <ItemLegendIcon item={item} size={36} />
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-800">{item.nameNl}</p>
          <p className="text-xs text-slate-500">
            {item.renderMode === 'footprint'
              ? `${formatMeters(placement.widthM)}×${formatMeters(placement.heightM)} m`
              : 'Symbool'}
          </p>
        </div>
      </div>

      <label className="grid gap-1 text-xs font-medium text-slate-600">
        Aantal
        <BoundedNumberInput
          min={1}
          max={99}
          step={1}
          value={placement.quantity ?? 1}
          onCommit={(quantity) => onUpdate({ quantity })}
          className="rounded-lg border-slate-300 text-sm"
        />
      </label>

      <div className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="text-xs font-semibold text-slate-700">Grootte</span>
          <span className="text-xs font-medium text-slate-600">{percentage}%</span>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            aria-label="Materiaal verkleinen"
            title="Verkleinen (10%)"
            disabled={scale <= MIN_MATERIAL_SCALE}
            onClick={() => applyScale(scale - 0.1)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Minus size={15} />
          </button>
          <BoundedNumberInput
            aria-label="Materiaalgrootte in procent"
            min={MIN_MATERIAL_SCALE * 100}
            max={MAX_MATERIAL_SCALE * 100}
            step={5}
            value={percentage}
            onCommit={(value) => applyScale(value / 100)}
            className="min-w-0 flex-1 rounded-lg border-slate-300 bg-white text-center text-sm"
          />
          <button
            type="button"
            aria-label="Materiaal vergroten"
            title="Vergroten (10%)"
            disabled={scale >= MAX_MATERIAL_SCALE}
            onClick={() => applyScale(scale + 0.1)}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white text-slate-700 shadow-sm hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Plus size={15} />
          </button>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="text-[10px] text-slate-500">
            {item.renderMode === 'footprint'
              ? `Origineel: ${formatMeters(originalSize.widthM)} × ${formatMeters(originalSize.heightM)} m`
              : `Standaard: ${formatMeters(standardSymbolSize)} × ${formatMeters(standardSymbolSize)} m`}
          </p>
          <button
            type="button"
            onClick={resetSize}
            aria-label="Reset materiaalgrootte naar origineel"
            className="flex items-center gap-1 rounded-full bg-white px-2.5 py-1.5 text-[10px] font-semibold text-slate-600 shadow-sm hover:bg-slate-100"
          >
            <RotateCcw size={12} />
            Reset grootte
          </button>
        </div>
      </div>

      <label className="grid gap-1 text-xs font-medium text-slate-600">
        Rotatie (°)
        <BoundedNumberInput
          min={-180}
          max={180}
          step={15}
          value={placement.rotation ?? 0}
          onCommit={(rotation) => onUpdate({ rotation })}
          className="rounded-lg border-slate-300 text-sm"
        />
      </label>

      <div className="grid gap-1 text-xs font-medium text-slate-600">
        <span>Kleur</span>
        <div className="flex items-center gap-2">
          <input
            type="color"
            aria-label="Kleur materiaal"
            value={placement.colorOverride || item.color || '#64748b'}
            onChange={(e) => onUpdate({ colorOverride: e.target.value })}
            className="h-8 w-12 cursor-pointer rounded-lg border border-slate-300"
          />
          {placement.colorOverride && (
            <button
              type="button"
              onClick={() => onUpdate({ colorOverride: undefined })}
              className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500 hover:bg-slate-200"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <PositionFields placement={placement} onUpdate={onUpdate} />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Tekst-eigenschappen
// ---------------------------------------------------------------------------

const TextProperties = ({ placement, onUpdate }) => {
  const fontSize = placement.fontSize || 0.8;

  return (
    <div className="mt-3 space-y-3">
      <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-200">
          <Type size={18} className="text-slate-600" />
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-slate-800">Tekstlabel</p>
          <p className="text-xs text-slate-500">Vrij te plaatsen tekst</p>
        </div>
      </div>

      <label className="grid gap-1 text-xs font-medium text-slate-600">
        Tekst
        <textarea
          value={placement.text || ''}
          onChange={(e) => {
            const newText = e.target.value;
            const layout = getTextLayout(newText, fontSize);
            onUpdate({
              text: newText,
              widthM: Number(layout.width.toFixed(2)),
              heightM: Number(layout.height.toFixed(2)),
            });
          }}
          rows={2}
          className="rounded-lg border-slate-300 text-sm resize-none"
          placeholder="Voer tekst in..."
        />
      </label>

      <label className="grid gap-1 text-xs font-medium text-slate-600">
        Lettergrootte (m)
        <BoundedNumberInput
          min={0.3}
          max={5}
          step={0.1}
          value={fontSize}
          onCommit={(newSize) => {
            const layout = getTextLayout(placement.text, newSize);
            onUpdate({
              fontSize: newSize,
              widthM: Number(layout.width.toFixed(2)),
              heightM: Number(layout.height.toFixed(2)),
            });
          }}
          className="rounded-lg border-slate-300 text-sm"
        />
      </label>

      <div className="grid gap-1 text-xs font-medium text-slate-600">
        <span>Kleur</span>
        <input
          type="color"
          aria-label="Kleur tekstlabel"
          value={placement.color || '#1E293B'}
          onChange={(e) => onUpdate({ color: e.target.value })}
          className="h-8 w-12 cursor-pointer rounded-lg border border-slate-300"
        />
      </div>

      <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
        <input
          type="checkbox"
          checked={placement.fontWeight === 'bold'}
          onChange={(e) => onUpdate({ fontWeight: e.target.checked ? 'bold' : 'normal' })}
          className="rounded border-slate-300"
        />
        Vetgedrukt
      </label>

      <label className="grid gap-1 text-xs font-medium text-slate-600">
        Rotatie (°)
        <BoundedNumberInput
          min={-180}
          max={180}
          step={15}
          value={placement.rotation ?? 0}
          onCommit={(rotation) => onUpdate({ rotation })}
          className="rounded-lg border-slate-300 text-sm"
        />
      </label>

      <PositionFields placement={placement} onUpdate={onUpdate} />
    </div>
  );
};

// ---------------------------------------------------------------------------
// Gedeelde X/Y positie-velden
// ---------------------------------------------------------------------------

const PositionFields = ({ placement, onUpdate }) => (
  <div className="grid grid-cols-2 gap-2">
    <label className="grid gap-1 text-xs font-medium text-slate-600">
      X (m)
      <BoundedNumberInput
        min={0}
        step={0.25}
        value={placement.xM}
        onCommit={(xM) => onUpdate({ xM })}
        className="rounded-lg border-slate-300 text-sm"
      />
    </label>
    <label className="grid gap-1 text-xs font-medium text-slate-600">
      Y (m)
      <BoundedNumberInput
        min={0}
        step={0.25}
        value={placement.yM}
        onCommit={(yM) => onUpdate({ yM })}
        className="rounded-lg border-slate-300 text-sm"
      />
    </label>
  </div>
);
