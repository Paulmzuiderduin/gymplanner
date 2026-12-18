import React, { useMemo, useState } from 'react';
import { Search, RotateCcw, Trash2, Grid3X3, Magnet } from 'lucide-react';
import PlattegrondCanvas from '../plattegrond/PlattegrondCanvas';
import Overzichtstekening from '../plattegrond/Overzichtstekening';
import { ItemLegendIcon } from '../plattegrond/svgGlyphs';
import { INVENTORY_CATEGORIES, INVENTORY_ITEMS, inventoryLookup } from '../inventory';
import { VENUE_TEMPLATES, venueLookup } from '../plattegrond/venueLines';

/**
 * PlannerTab — material placement editor using the new SVG-based PlattegrondCanvas.
 *
 * Layout: inventory sidebar | SVG canvas | properties panel
 * Below: overzichtstekening preview (plattegrond + legenda + materialenlijst)
 */

const generateId = () => {
  if (typeof crypto !== 'undefined' && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return Math.random().toString(36).substring(2, 15);
};

const PlannerTab = ({
  lesson,
  onUpdateLesson,
  showToast,
}) => {
  const [inventorySearch, setInventorySearch] = useState('');
  const [selectedPlacementId, setSelectedPlacementId] = useState('');
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [showOverzicht, setShowOverzicht] = useState(false);

  const venue = venueLookup[lesson.venueTemplateId] || VENUE_TEMPLATES[0];
  const venueDimensions = lesson.venueDimensions || venue.defaultDimensions;
  const placements = lesson.layoutPlacements || [];

  const selectedPlacement = placements.find((p) => p.id === selectedPlacementId) || null;
  const selectedItem = selectedPlacement ? inventoryLookup[selectedPlacement.inventoryItemId] : null;

  // Filter inventory by venue kind and search query
  const filteredInventory = useMemo(() => {
    const query = inventorySearch.trim().toLowerCase();
    return INVENTORY_ITEMS.filter((item) => {
      const matchesVenue = item.allowedVenueKinds.includes(venue.kind);
      const matchesQuery = query ? item.nameNl.toLowerCase().includes(query) : true;
      return matchesVenue && matchesQuery;
    });
  }, [venue.kind, inventorySearch]);

  const inventoryByCategory = useMemo(() => {
    return INVENTORY_CATEGORIES.map((category) => ({
      ...category,
      items: filteredInventory.filter((item) => item.category === category.id),
    })).filter((category) => category.items.length > 0);
  }, [filteredInventory]);

  // -------------------------------------------------------------------------
  // Placement operations
  // -------------------------------------------------------------------------

  const placeItem = (itemId) => {
    const item = inventoryLookup[itemId];
    if (!item) return;

    const isFootprint = item.renderMode === 'footprint';
    const widthM = isFootprint ? item.width : 0.5;
    const heightM = isFootprint ? item.height : 0.5;

    // Spawn position: spread placements across the venue
    const count = placements.length;
    const xM = Math.min(
      Math.max(0.5, (venueDimensions.width * 0.2) + (count % 5) * 2),
      venueDimensions.width - widthM - 0.5
    );
    const yM = Math.min(
      Math.max(0.5, (venueDimensions.height * 0.2) + Math.floor(count / 5) * 2),
      venueDimensions.height - heightM - 0.5
    );

    const placement = {
      id: `placement_${generateId()}`,
      inventoryItemId: item.id,
      xM: Number(xM.toFixed(2)),
      yM: Number(yM.toFixed(2)),
      widthM,
      heightM,
      rotation: 0,
      quantity: 1,
      renderMode: item.renderMode,
      zIndex: placements.length + 1,
    };

    onUpdateLesson((l) => {
      l.layoutPlacements.push(placement);
    });

    setSelectedPlacementId(placement.id);
    showToast?.(`${item.nameNl} geplaatst`);
  };

  const updatePlacement = (placementId, updates) => {
    onUpdateLesson((l) => {
      const placement = l.layoutPlacements.find((p) => p.id === placementId);
      if (placement) {
        Object.assign(placement, updates);
      }
    });
  };

  const deletePlacement = (placementId) => {
    onUpdateLesson((l) => {
      l.layoutPlacements = l.layoutPlacements.filter((p) => p.id !== placementId);
    });
    if (selectedPlacementId === placementId) {
      setSelectedPlacementId('');
    }
  };

  const duplicatePlacement = () => {
    if (!selectedPlacement) return;
    const copy = {
      ...selectedPlacement,
      id: `placement_${generateId()}`,
      xM: Math.min(selectedPlacement.xM + 1, venueDimensions.width - selectedPlacement.widthM),
      yM: Math.min(selectedPlacement.yM + 1, venueDimensions.height - selectedPlacement.heightM),
      zIndex: placements.length + 1,
    };
    onUpdateLesson((l) => {
      l.layoutPlacements.push(copy);
    });
    setSelectedPlacementId(copy.id);
    showToast?.('Plaatsing gedupliceerd');
  };

  const handleVenueChange = (venueTemplateId) => {
    const newVenue = venueLookup[venueTemplateId];
    if (!newVenue) return;

    onUpdateLesson((l) => {
      l.venueTemplateId = venueTemplateId;
      l.venueDimensions = newVenue.dimensionEditable ? newVenue.defaultDimensions : null;
      // Remove placements that aren't allowed in the new venue kind
      l.layoutPlacements = l.layoutPlacements.filter((p) => {
        const item = inventoryLookup[p.inventoryItemId];
        return item?.allowedVenueKinds.includes(newVenue.kind);
      });
    });
    setSelectedPlacementId('');
  };

  const handleDimensionChange = (axis, value) => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    onUpdateLesson((l) => {
      l.venueDimensions = {
        ...venueDimensions,
        [axis]: Number(numeric.toFixed(1)),
      };
    });
  };

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3">
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          Ruimte
          <select
            value={lesson.venueTemplateId}
            onChange={(e) => handleVenueChange(e.target.value)}
            className="rounded-lg border-slate-300 text-sm"
          >
            {VENUE_TEMPLATES.map((v) => (
              <option key={v.id} value={v.id}>{v.nameNl}</option>
            ))}
          </select>
        </label>

        {venue.dimensionEditable && (
          <>
            <label className="flex items-center gap-1 text-sm text-slate-600">
              <input
                type="number"
                min="5"
                max="100"
                step="0.5"
                value={venueDimensions.width}
                onChange={(e) => handleDimensionChange('width', e.target.value)}
                className="w-20 rounded-lg border-slate-300 text-sm"
              />
              ×
              <input
                type="number"
                min="5"
                max="100"
                step="0.5"
                value={venueDimensions.height}
                onChange={(e) => handleDimensionChange('height', e.target.value)}
                className="w-20 rounded-lg border-slate-300 text-sm"
              />
              m
            </label>
          </>
        )}

        <div className="mx-2 h-6 w-px bg-slate-200" />

        <button
          type="button"
          onClick={() => setShowGrid((v) => !v)}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            showGrid ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Grid3X3 size={14} />
          Raster
        </button>
        <button
          type="button"
          onClick={() => setSnapToGrid((v) => !v)}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            snapToGrid ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Magnet size={14} />
          Snap
        </button>

        <div className="mx-2 h-6 w-px bg-slate-200" />

        <button
          type="button"
          onClick={() => setShowOverzicht((v) => !v)}
          className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            showOverzicht ? 'bg-blue-600 text-white' : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
          }`}
        >
          {showOverzicht ? 'Verberg overzichtstekening' : 'Toon overzichtstekening'}
        </button>
      </div>

      {/* Main editor: inventory | canvas | properties */}
      <div className="grid gap-5 xl:grid-cols-[220px_minmax(0,1fr)_240px]">
        {/* Inventory sidebar */}
        <div className="order-2 rounded-2xl border border-slate-200 bg-white/80 p-4 xl:order-1">
          <h3 className="text-sm font-bold text-slate-900">Inventaris</h3>
          <p className="mt-0.5 text-xs text-slate-500">Klik om te plaatsen</p>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              className="w-full rounded-lg border-slate-200 py-2 pl-9 text-sm"
              placeholder="Zoek materiaal..."
              value={inventorySearch}
              onChange={(e) => setInventorySearch(e.target.value)}
            />
          </div>

          <div className="mt-3 space-y-3 overflow-y-auto pr-1" style={{ maxHeight: '60vh' }}>
            {inventoryByCategory.map((category) => (
              <div key={category.id}>
                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                  {category.label}
                </p>
                <div className="space-y-1">
                  {category.items.map((item) => {
                    const isUsed = placements.some((p) => p.inventoryItemId === item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => placeItem(item.id)}
                        className={`flex w-full items-center gap-2.5 rounded-xl border px-2.5 py-2 text-left transition ${
                          isUsed
                            ? 'border-slate-300 bg-slate-50'
                            : 'border-transparent hover:border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-100">
                          <ItemLegendIcon item={item} size={24} />
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-xs font-semibold text-slate-800">{item.nameNl}</p>
                          <p className="text-[10px] text-slate-400">
                            {item.renderMode === 'footprint'
                              ? `${item.width}×${item.height} m`
                              : 'symbool'}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SVG Canvas */}
        <div className="order-1 xl:order-2">
          <div className="overflow-hidden rounded-2xl border border-slate-300 bg-white shadow-sm">
            <PlattegrondCanvas
              venue={venue}
              venueDimensions={venueDimensions}
              placements={placements}
              inventoryLookup={inventoryLookup}
              selectedPlacementId={selectedPlacementId}
              onSelectPlacement={setSelectedPlacementId}
              onUpdatePlacement={updatePlacement}
              onDeletePlacement={deletePlacement}
              showGrid={showGrid}
              snapToGrid={snapToGrid}
            />
          </div>
          <p className="mt-2 text-center text-xs text-slate-400">
            Sleep materialen om te verplaatsen · Sleep het blauwe handvat om te roteren · Pijltjes = 5cm (Shift = 1m) · Delete = verwijderen · Esc = deselecteren
          </p>
        </div>

        {/* Properties panel */}
        <div className="order-3 rounded-2xl border border-slate-200 bg-white/80 p-4">
          <h3 className="text-sm font-bold text-slate-900">Eigenschappen</h3>
          {selectedPlacement && selectedItem ? (
            <div className="mt-3 space-y-3">
              <div className="flex items-center gap-3 rounded-xl bg-slate-50 p-3">
                <ItemLegendIcon item={selectedItem} size={36} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-800">{selectedItem.nameNl}</p>
                  <p className="text-xs text-slate-500">
                    {selectedItem.renderMode === 'footprint'
                      ? `${selectedPlacement.widthM}×${selectedPlacement.heightM} m`
                      : 'Symbool'}
                  </p>
                </div>
              </div>

              <label className="grid gap-1 text-xs font-medium text-slate-600">
                Aantal
                <input
                  type="number"
                  min="1"
                  max="99"
                  value={selectedPlacement.quantity || 1}
                  onChange={(e) => updatePlacement(selectedPlacement.id, { quantity: Number(e.target.value) || 1 })}
                  className="rounded-lg border-slate-200 text-sm"
                />
              </label>

              <label className="grid gap-1 text-xs font-medium text-slate-600">
                Rotatie (°)
                <input
                  type="number"
                  min="-180"
                  max="180"
                  step="15"
                  value={selectedPlacement.rotation}
                  onChange={(e) => updatePlacement(selectedPlacement.id, { rotation: Number(e.target.value) || 0 })}
                  className="rounded-lg border-slate-200 text-sm"
                />
              </label>

              <div className="grid gap-1 text-xs font-medium text-slate-600">
                <span>Kleur</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={selectedPlacement.colorOverride || selectedItem.color || '#64748b'}
                    onChange={(e) => updatePlacement(selectedPlacement.id, { colorOverride: e.target.value })}
                    className="h-8 w-12 cursor-pointer rounded-lg border border-slate-200"
                  />
                  {selectedPlacement.colorOverride && (
                    <button
                      type="button"
                      onClick={() => updatePlacement(selectedPlacement.id, { colorOverride: undefined })}
                      className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-semibold text-slate-500 hover:bg-slate-200"
                    >
                      Reset
                    </button>
                  )}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <label className="grid gap-1 text-xs font-medium text-slate-600">
                  X (m)
                  <input
                    type="number"
                    min="0"
                    step="0.25"
                    value={selectedPlacement.xM}
                    onChange={(e) => updatePlacement(selectedPlacement.id, { xM: Number(e.target.value) || 0 })}
                    className="rounded-lg border-slate-200 text-sm"
                  />
                </label>
                <label className="grid gap-1 text-xs font-medium text-slate-600">
                  Y (m)
                  <input
                    type="number"
                    min="0"
                    step="0.25"
                    value={selectedPlacement.yM}
                    onChange={(e) => updatePlacement(selectedPlacement.id, { yM: Number(e.target.value) || 0 })}
                    className="rounded-lg border-slate-200 text-sm"
                  />
                </label>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={duplicatePlacement}
                  className="flex-1 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                >
                  Dupliceer
                </button>
                <button
                  type="button"
                  onClick={() => deletePlacement(selectedPlacement.id)}
                  className="flex items-center justify-center gap-1 rounded-full bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ) : (
            <p className="mt-3 text-xs text-slate-400">
              Selecteer een materiaal op de plattegrond om eigenschappen te bewerken.
            </p>
          )}
        </div>
      </div>

      {/* Overzichtstekening preview */}
      {showOverzicht && (
        <div className="rounded-2xl border border-slate-200 bg-white/80 p-5">
          <h3 className="mb-4 text-sm font-bold text-slate-900">
            Overzichtstekening — voorbeeld voor export
          </h3>
          <Overzichtstekening
            id="overzichtstekening-preview"
            venue={venue}
            venueDimensions={venueDimensions}
            placements={placements}
            inventoryLookup={inventoryLookup}
            title={lesson.title}
            subtitle={`${venue.nameNl} · ${venueDimensions.width}×${venueDimensions.height} m`}
          />
        </div>
      )}
    </div>
  );
};

export default PlannerTab;
