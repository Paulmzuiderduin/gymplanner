import React, { useMemo, useState, useEffect, useCallback } from 'react';
import { Grid3X3, Magnet, Settings2, RotateCcw, X, Download, Pencil, Type } from 'lucide-react';
import PlattegrondCanvas from './PlattegrondCanvas';
import { PropertiesPanel } from './PropertiesPanel';
import { InventoryPanel } from './InventoryPanel';
import BoundedNumberInput from './BoundedNumberInput';
import FloorColorControl from './FloorColorControl';
import {
  generateId,
  clampPlacementToVenue as clampPlacement,
  remapPlacementToVenue,
  createTextPlacement,
  duplicatePlacement as dupPlacement,
  getMinSymbolSize,
  getTextLayout,
  isFiniteNumber,
  isTextPlacement,
  nextZIndex,
  normalizeStandalonePlacements,
  parseDimensionValue,
  withTextLayout,
} from './plannerUtils';
import { INVENTORY_CATEGORIES, INVENTORY_ITEMS, inventoryLookup } from '../inventory';
import { VENUE_TEMPLATES, venueLookup, getDefaultActiveLineModes, getLineModesForVenue, hallHint, normalizeFloorColor } from './venueLines';
import { linePreferences, DASH_PATTERNS, getDashPatternId } from '../linePreferences';
import { renderPlattegrondToPng } from './svgExport';

/**
 * StandalonePlanner — zelfstandig tekenprogramma zonder LVF-koppeling.
 *
 * Voor studenten en docenten die alleen een overzichtstekening willen maken
 * zonder de HAN LVF-workflow te doorlopen. Alle state wordt lokaal bewaard
 * in localStorage (apart van de lessen-data).
 */

const STORAGE_KEY = 'lo-standalone-planner';

const loadState = () => {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return null;
    // Valideer en normaliseer de geladen state voordat de canvas het ziet.
    const defaults = defaultState();
    const savedDimensions = parsed.venueDimensions;
    const venueDimensions = savedDimensions &&
      isFiniteNumber(savedDimensions.width) && savedDimensions.width > 0 &&
      isFiniteNumber(savedDimensions.height) && savedDimensions.height > 0
      ? { width: savedDimensions.width, height: savedDimensions.height }
      : defaults.venueDimensions;
    return {
      title: typeof parsed.title === 'string' ? parsed.title : defaults.title,
      venueTemplateId: venueLookup[parsed.venueTemplateId] ? parsed.venueTemplateId : defaults.venueTemplateId,
      venueDimensions,
      activeLineModes: Array.isArray(parsed.activeLineModes)
        ? parsed.activeLineModes.filter((id) => typeof id === 'string')
        : defaults.activeLineModes,
      floorColor: normalizeFloorColor(parsed.floorColor),
      placements: normalizeStandalonePlacements(parsed.placements, venueDimensions, inventoryLookup),
    };
  } catch {
    return null;
  }
};

const defaultState = () => {
  const venue = VENUE_TEMPLATES[0];
  return {
    title: 'Mijn overzichtstekening',
    venueTemplateId: venue.id,
    venueDimensions: { ...venue.defaultDimensions },
    activeLineModes: getDefaultActiveLineModes(venue, venue.defaultDimensions),
    floorColor: null,
    placements: [],
  };
};

const StandalonePlanner = ({ showToast }) => {
  // --- Persisted state ---
  const [state, setState] = useState(() => loadState() || defaultState());

  // --- Ephemeral UI state ---
  const [inventorySearch, setInventorySearch] = useState('');
  const [selectedPlacementId, setSelectedPlacementId] = useState('');
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [lineSettingsModeId, setLineSettingsModeId] = useState(null);
  const [lineOverridesVersion, setLineOverridesVersion] = useState(0);
  const [exporting, setExporting] = useState(false);
  const [openCategories, setOpenCategories] = useState(() => {
    return { toestellen: true, ballen: true };
  });

  // Debounce local persistence and surface failures instead of silently losing state.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
      } catch (error) {
        console.error('Standalone planner save failed:', error);
        showToast?.('Lokale opslag mislukt — controleer de opslagruimte');
      }
    }, 300);
    return () => window.clearTimeout(timer);
  }, [state]);

  const venue = venueLookup[state.venueTemplateId] || VENUE_TEMPLATES[0];
  const venueDimensions = state.venueDimensions || venue.defaultDimensions;
  const dimensionMax = venue.id === 'atletiek-standard' ? 500 : 100;
  const placements = state.placements || [];
  const activeLineModes = state.activeLineModes || [];

  const updateState = useCallback((updater) => {
    setState((prev) => {
      const next = { ...prev };
      updater(next);
      return next;
    });
  }, []);

  // Beschikbare belijning-varianten met fit-status
  const lineModes = useMemo(() => {
    if (venue.kind === 'outdoor') return [];
    return getLineModesForVenue(venue.kind, venueDimensions);
  }, [venue.kind, venueDimensions]);

  const fitHint = useMemo(() => {
    if (venue.kind === 'outdoor') return null;
    return hallHint({ width: venueDimensions.width, height: venueDimensions.height });
  }, [venue.kind, venueDimensions]);

  const selectedPlacement = placements.find((p) => p.id === selectedPlacementId) || null;
  const selectedIsText = selectedPlacement?.type === 'text';
  const selectedItem = selectedPlacement && !selectedIsText
    ? inventoryLookup[selectedPlacement.inventoryItemId]
    : null;

  // Filter inventory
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

  const updatePlacements = (updater) => {
    updateState((s) => {
      s.placements = updater([...(s.placements || [])]);
    });
  };

  const placeItem = (itemId) => {
    const item = inventoryLookup[itemId];
    if (!item) return;

    const isFootprint = item.renderMode === 'footprint';
    const symbolSize = getMinSymbolSize(venueDimensions);
    const widthM = isFootprint ? item.width : symbolSize;
    const heightM = isFootprint ? item.height : symbolSize;

    const maxZ = placements.reduce((max, p) => Math.max(max, p.zIndex || 0), 0);
    const count = placements.length;
    const xM = Math.max(0, Math.min(
      Math.max(0.5, (venueDimensions.width * 0.2) + (count % 5) * 2),
      venueDimensions.width - widthM - 0.5
    ));
    const yM = Math.max(0, Math.min(
      Math.max(0.5, (venueDimensions.height * 0.2) + Math.floor(count / 5) * 2),
      venueDimensions.height - heightM - 0.5
    ));

    const placement = clampPlacement({
      id: `placement_${generateId()}`,
      inventoryItemId: item.id,
      xM: Number(xM.toFixed(2)),
      yM: Number(yM.toFixed(2)),
      widthM,
      heightM,
      rotation: 0,
      quantity: 1,
      renderMode: item.renderMode,
      sizeScale: 1,
      zIndex: maxZ + 1,
    }, venueDimensions);

    updatePlacements((prev) => [...prev, { ...placement, zIndex: nextZIndex(prev) }]);
    setSelectedPlacementId(placement.id);
    showToast?.(`${item.nameNl} geplaatst`);
  };

  const addTextPlacement = () => {
    const defaultText = 'Nieuwe tekst';
    const fontSize = 0.8;
    const maxZ = placements.reduce((max, p) => Math.max(max, p.zIndex || 0), 0);
    const layout = getTextLayout(defaultText, fontSize);
    const placement = clampPlacement(createTextPlacement({
      text: defaultText,
      fontSize,
      xM: venueDimensions.width / 2 - layout.width / 2,
      yM: venueDimensions.height / 2 - layout.height / 2,
      zIndex: maxZ + 1,
    }), venueDimensions);

    updatePlacements((prev) => [...prev, { ...placement, zIndex: nextZIndex(prev) }]);
    setSelectedPlacementId(placement.id);
    showToast?.('Tekst toegevoegd');
  };

  const updatePlacement = (placementId, updates) => {
    updatePlacements((prev) =>
      prev.map((p) => (p.id === placementId ? withTextLayout(p, updates) : p))
    );
  };

  const deletePlacement = (placementId) => {
    updatePlacements((prev) => prev.filter((p) => p.id !== placementId));
    if (selectedPlacementId === placementId) {
      setSelectedPlacementId('');
    }
  };

  const duplicatePlacement = () => {
    if (!selectedPlacement) return;
    const maxZ = placements.reduce((max, p) => Math.max(max, p.zIndex || 0), 0);
    const copy = dupPlacement(selectedPlacement, venueDimensions, maxZ + 1, 1);
    updatePlacements((prev) => [...prev, { ...copy, zIndex: nextZIndex(prev) }]);
    setSelectedPlacementId(copy.id);
    showToast?.('Plaatsing gedupliceerd');
  };

  const handleDuplicateForCanvas = (placement) => {
    const maxZ = placements.reduce((max, p) => Math.max(max, p.zIndex || 0), 0);
    const copy = dupPlacement(placement, venueDimensions, maxZ + 1);
    updatePlacements((prev) => [...prev, { ...copy, zIndex: nextZIndex(prev) }]);
    return copy;
  };

  const handleZOrder = (direction) => {
    if (!selectedPlacement) return;
    updatePlacements((prev) => {
      const sorted = [...prev].sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));
      const idx = sorted.findIndex((p) => p.id === selectedPlacement.id);
      if (idx === -1) return prev;
      if (direction === 'forward' && idx < sorted.length - 1) {
        [sorted[idx], sorted[idx + 1]] = [sorted[idx + 1], sorted[idx]];
      } else if (direction === 'backward' && idx > 0) {
        [sorted[idx], sorted[idx - 1]] = [sorted[idx - 1], sorted[idx]];
      } else if (direction === 'front') {
        const [item] = sorted.splice(idx, 1);
        sorted.push(item);
      } else if (direction === 'back') {
        const [item] = sorted.splice(idx, 1);
        sorted.unshift(item);
      }
      return sorted.map((p, i) => ({ ...p, zIndex: i + 1 }));
    });
  };

  // -------------------------------------------------------------------------
  // Venue & line mode handlers
  // -------------------------------------------------------------------------

  const handleVenueChange = (venueTemplateId) => {
    const newVenue = venueLookup[venueTemplateId];
    if (!newVenue) return;
    const dims = { ...newVenue.defaultDimensions };
    const defaultModes = getDefaultActiveLineModes(newVenue, dims);
    updateState((s) => {
      s.venueTemplateId = venueTemplateId;
      s.venueDimensions = dims;
      s.activeLineModes = defaultModes;
      // Behoud relatieve posities bij de nieuwe zaalgrootte
      if (Array.isArray(s.placements)) {
        s.placements = s.placements.map((p) => remapPlacementToVenue(p, inventoryLookup[p.inventoryItemId], venueDimensions, dims));
      }
    });
    setSelectedPlacementId('');
  };

  const handleDimensionChange = (axis, value) => {
    const numeric = parseDimensionValue(value, dimensionMax);
    if (numeric === null) return;
    const newDims = { ...venueDimensions, [axis]: numeric };
    const modes = getLineModesForVenue(venue.kind, newDims);
    const filtered = state.activeLineModes && venue.kind !== 'outdoor'
      ? state.activeLineModes.filter((id) => {
          const mode = modes.find((item) => item.id === id);
          return !mode || mode.fits;
        })
      : null;
    updateState((s) => {
      s.venueDimensions = newDims;
      if (filtered) s.activeLineModes = filtered;
      // Behoud relatieve posities bij nieuwe dimensies
      if (Array.isArray(s.placements)) {
        s.placements = s.placements.map((p) => remapPlacementToVenue(p, inventoryLookup[p.inventoryItemId], venueDimensions, newDims));
      }
    });
  };

  const handleLineModeToggle = (modeId) => {
    const mode = lineModes.find((m) => m.id === modeId);
    if (mode && !mode.fits && !activeLineModes.includes(modeId)) {
      showToast?.(mode.reason || 'Deze belijning past niet in de zaal');
      return;
    }
    const next = activeLineModes.includes(modeId)
      ? activeLineModes.filter((m) => m !== modeId)
      : [...activeLineModes, modeId];
    updateState((s) => { s.activeLineModes = next; });
  };

  // --- Per-sport lijn-aanpassingen ---

  const getLineOverride = (modeId) => linePreferences.loadForVariant(modeId);

  const handleSaveLineOverride = (modeId, overrides) => {
    const saved = linePreferences.saveForVariant(modeId, overrides);
    setLineOverridesVersion((v) => v + 1);
    showToast?.(saved ? 'Belijning aangepast' : 'Belijning niet lokaal opgeslagen — controleer de opslagruimte');
  };

  const handleResetLineOverride = (modeId) => {
    const cleared = linePreferences.clearForVariant(modeId);
    setLineOverridesVersion((v) => v + 1);
    showToast?.(cleared ? 'Belijning hersteld naar standaard' : 'Herstel niet lokaal opgeslagen — controleer de opslagruimte');
  };

  // -------------------------------------------------------------------------
  // Export
  // -------------------------------------------------------------------------

  const handleExportPng = async () => {
    setExporting(true);
    showToast?.('PNG genereren...');
    try {
      const dataUrl = await renderPlattegrondToPng({
        venue,
        venueDimensions,
        placements,
        inventoryLookup,
        width: 1600,
        activeLineModes,
        floorColor: state.floorColor,
        includeOverview: true,
        title: state.title,
      });
      const link = document.createElement('a');
      const safeName = (state.title || 'plattegrond').replace(/[^a-z0-9]/gi, '-').toLowerCase();
      link.download = `${safeName}.png`;
      link.href = dataUrl;
      link.click();
      showToast?.('PNG gedownload');
    } catch (error) {
      console.error('Export failed:', error);
      showToast?.('Export mislukt — probeer opnieuw');
    } finally {
      setExporting(false);
    }
  };

  const handleClearAll = () => {
    if (!window.confirm('Alle materialen van de plattegrond verwijderen?')) return;
    updateState((s) => { s.placements = []; });
    setSelectedPlacementId('');
    showToast?.('Plattegrond geleegd');
  };

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3">
        {/* Titel */}
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          <Pencil size={14} className="text-slate-600" />
          <input
            value={state.title}
            onChange={(e) => updateState((s) => { s.title = e.target.value; })}
            className="w-48 rounded-lg border-slate-300 text-sm"
            placeholder="Naam tekening..."
          />
        </label>

        <div className="mx-2 h-6 w-px bg-slate-200" />

        {/* Venue selector */}
        <label className="flex items-center gap-2 text-sm font-medium text-slate-700">
          Ruimte
          <select
            value={state.venueTemplateId}
            onChange={(e) => handleVenueChange(e.target.value)}
            className="rounded-lg border-slate-300 text-sm"
          >
            {VENUE_TEMPLATES.map((v) => (
              <option key={v.id} value={v.id}>{v.nameNl}</option>
            ))}
          </select>
        </label>

        {venue.dimensionEditable && (
          <label className="flex items-center gap-1 text-sm text-slate-600">
            <BoundedNumberInput
              min={5}
              max={dimensionMax}
              step="0.5"
              value={venueDimensions.width}
              onCommit={(value) => handleDimensionChange('width', value)}
              aria-label="Ruimtebreedte in meters"
              className="w-20 rounded-lg border-slate-300 text-sm"
            />
            ×
            <BoundedNumberInput
              min={5}
              max={dimensionMax}
              step="0.5"
              value={venueDimensions.height}
              onCommit={(value) => handleDimensionChange('height', value)}
              aria-label="Ruimtelengte in meters"
              className="w-20 rounded-lg border-slate-300 text-sm"
            />
            m
          </label>
        )}

        <FloorColorControl
          venue={venue}
          activeLineModes={activeLineModes}
          value={state.floorColor}
          onChange={(floorColor) => updateState((s) => { s.floorColor = floorColor; })}
        />

        {/* Line mode toggles */}
        {lineModes.length > 0 && (
          <>
            <div className="mx-2 h-6 w-px bg-slate-200" />
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-500">Belijning</span>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => updateState((s) => { s.activeLineModes = []; })}
                  aria-pressed={activeLineModes.length === 0}
                  className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                    activeLineModes.length === 0
                      ? 'border-slate-400 bg-slate-200 text-slate-700'
                      : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                  }`}
                  title="Blanco zaal — geen sportbelijning"
                >
                  <span
                    className="h-2 w-2 rounded-full border border-slate-400"
                    style={{ backgroundColor: activeLineModes.length === 0 ? '#94A3B8' : 'transparent' }}
                  />
                  Blanco
                </button>
                {lineModes.map((mode) => {
                  const isActive = activeLineModes.includes(mode.id);
                  const isDisabled = !mode.fits && !isActive;
                  const hasOverride = !!getLineOverride(mode.id);
                  const effectiveColor = getLineOverride(mode.id)?.color || mode.color;
                  return (
                    <div key={mode.id} className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => handleLineModeToggle(mode.id)}
                        aria-pressed={isActive}
                        aria-describedby={isDisabled ? `line-reason-${mode.id}` : undefined}
                        disabled={isDisabled}
                        className={`flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold transition ${
                          isActive
                            ? 'border-transparent text-white'
                            : isDisabled
                              ? 'border-slate-100 bg-slate-50 text-slate-300 cursor-not-allowed'
                              : 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50'
                        }`}
                        style={isActive ? { backgroundColor: effectiveColor } : undefined}
                        title={isDisabled ? mode.reason : mode.label}
                      >
                        <span
                          className="h-2 w-2 rounded-full border"
                          style={{
                            backgroundColor: isActive ? 'rgba(255,255,255,0.9)' : isDisabled ? '#E2E8F0' : effectiveColor,
                            borderColor: isActive ? 'rgba(255,255,255,0.9)' : isDisabled ? '#E2E8F0' : effectiveColor,
                          }}
                        />
                        {mode.label}
                        {isDisabled && <span className="text-[10px]" aria-hidden="true">⌀</span>}
                        {hasOverride && !isDisabled && (
                          <span className="text-[10px] opacity-70" title="Aangepaste belijning" aria-hidden="true">✎</span>
                        )}
                      </button>
                      {isActive && !isDisabled && (
                        <button
                          type="button"
                          onClick={() => setLineSettingsModeId(lineSettingsModeId === mode.id ? null : mode.id)}
                          aria-label={`Belijning aanpassen: ${mode.label}`}
                          aria-expanded={lineSettingsModeId === mode.id}
                          aria-controls={`line-settings-${mode.id}`}
                          className={`rounded-full p-1 transition ${
                            lineSettingsModeId === mode.id
                              ? 'bg-slate-700 text-white'
                              : 'text-slate-600 hover:bg-slate-100 hover:text-slate-600'
                          }`}
                          title={`Belijning aanpassen: ${mode.label}`}
                        >
                          <Settings2 size={12} />
                        </button>
                      )}
                      {isDisabled && (
                        <span id={`line-reason-${mode.id}`} className="max-w-52 text-[10px] leading-tight text-slate-600">
                          {mode.reason}
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Per-sport belijning aanpassen — paneel */}
              {lineSettingsModeId && (() => {
                const mode = lineModes.find((m) => m.id === lineSettingsModeId);
                if (!mode) return null;
                const current = getLineOverride(mode.id);
                const currentColor = current?.color || mode.color;
                const currentWidth = current?.strokeWidth ?? 0.05;
                const currentDash = current?.dash ?? null;
                const currentDashId = getDashPatternId(currentDash);

                return (
                  <div id={`line-settings-${mode.id}`} key={mode.id} data-line-settings={mode.id} className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">
                        Belijning aanpassen: {mode.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLineSettingsModeId(null)}
                        aria-label={`Sluit belijninginstellingen voor ${mode.label}`}
                        className="rounded-full p-1 text-slate-600 hover:bg-slate-200 hover:text-slate-900"
                      >
                        <X size={14} />
                      </button>
                    </div>
                    <div className="flex flex-wrap items-end gap-3">
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500">Kleur</span>
                        <input
                          type="color"
                          defaultValue={currentColor}
                          data-line-color="true"
                          className="h-8 w-12 cursor-pointer rounded border border-slate-300"
                        />
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500">Dikte (cm)</span>
                        <select
                          defaultValue={String(currentWidth)}
                          data-line-width="true"
                          className="rounded-lg border-slate-300 text-xs py-1"
                        >
                          <option value="0.03">3 cm</option>
                          <option value="0.05">5 cm (NISAV)</option>
                          <option value="0.08">8 cm</option>
                          <option value="0.10">10 cm</option>
                          <option value="0.15">15 cm</option>
                        </select>
                      </label>
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500">Patroon</span>
                        <select
                          defaultValue={currentDashId}
                          data-line-dash="true"
                          className="rounded-lg border-slate-300 text-xs py-1"
                        >
                          {DASH_PATTERNS.map((p) => (
                            <option key={p.id} value={p.id}>{p.label}</option>
                          ))}
                        </select>
                      </label>
                      <div className="flex gap-1.5 ml-auto">
                        <button
                          type="button"
                          onClick={(event) => {
                            const panel = event.currentTarget.closest('[data-line-settings]');
                            const color = panel?.querySelector('[data-line-color]')?.value;
                            const width = parseFloat(panel?.querySelector('[data-line-width]')?.value);
                            const dashId = panel?.querySelector('[data-line-dash]')?.value;
                            const dash = DASH_PATTERNS.find((p) => p.id === dashId)?.value ?? null;
                            handleSaveLineOverride(mode.id, { color, strokeWidth: width, dash });
                            setLineSettingsModeId(null);
                          }}
                          className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white hover:bg-slate-700"
                        >
                          Toepassen
                        </button>
                        {current && (
                          <button
                            type="button"
                            onClick={() => {
                              handleResetLineOverride(mode.id);
                              setLineSettingsModeId(null);
                            }}
                            className="flex items-center gap-1 rounded-lg border border-slate-300 px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-100"
                            title="Herstel NISAV-standaard"
                          >
                            <RotateCcw size={12} />
                            Reset
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })()}

              {fitHint && (
                <span className="text-[10px] text-slate-600 mt-0.5">{fitHint}</span>
              )}
            </div>
          </>
        )}

        <div className="mx-2 h-6 w-px bg-slate-200" />

        <button
          type="button"
          onClick={() => setShowGrid((v) => !v)}
          aria-pressed={showGrid}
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
          aria-pressed={snapToGrid}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            snapToGrid ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Magnet size={14} />
          Snap
        </button>

        <button
          type="button"
          onClick={addTextPlacement}
          className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
          title="Tekstlabel toevoegen aan de plattegrond"
        >
          <Type size={14} />
          Tekst
        </button>

        <div className="mx-2 h-6 w-px bg-slate-200" />

        <button
          type="button"
          onClick={handleExportPng}
          disabled={exporting}
          className="flex items-center gap-1.5 rounded-full bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-500 disabled:opacity-50"
        >
          <Download size={14} />
          {exporting ? 'Exporteren...' : 'Export PNG'}
        </button>

        <button
          type="button"
          onClick={handleClearAll}
          className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-100"
          title="Alle materialen verwijderen"
        >
          Leegmaken
        </button>
      </div>

      {/* Main editor: inventory | canvas | properties */}
      <div className="grid gap-5 xl:grid-cols-[220px_minmax(0,1fr)_240px]">
        {/* Inventory sidebar — gedeelde component */}
        <InventoryPanel
          inventorySearch={inventorySearch}
          onSearchChange={setInventorySearch}
          inventoryByCategory={inventoryByCategory}
          openCategories={openCategories}
          onToggleCategory={(id) => setOpenCategories((prev) => ({ ...prev, [id]: !(prev[id] ?? false) }))}
          placements={placements}
          onPlaceItem={placeItem}
          subtitle="Klik om te plaatsen"
        />

        {/* SVG Canvas */}
        <div className="order-1 xl:order-2">
          <div className="overflow-hidden rounded-2xl border-2 border-slate-200 bg-white shadow-sm">
            <PlattegrondCanvas
              key={`sa-canvas-${lineOverridesVersion}`}
              venue={venue}
              venueDimensions={venueDimensions}
              placements={placements}
              inventoryLookup={inventoryLookup}
              selectedPlacementId={selectedPlacementId}
              onSelectPlacement={setSelectedPlacementId}
              onUpdatePlacement={updatePlacement}
              onDeletePlacement={deletePlacement}
              onDuplicatePlacement={handleDuplicateForCanvas}
              showGrid={showGrid}
              snapToGrid={snapToGrid}
              activeLineModes={activeLineModes}
              floorColor={state.floorColor}
            />
          </div>
          <p className="mt-2 text-center text-xs text-slate-600">
            Sleep = verplaatsen (Shift = recht, Alt = kopie) · Hoek = schalen · Blauw = roteren · +/− = grootte · 0 = reset · Delete = verwijderen
          </p>
        </div>

        {/* Properties panel — gedeelde component */}
        <PropertiesPanel
          selectedPlacement={selectedPlacement}
          selectedItem={selectedItem}
          venueDimensions={venueDimensions}
          onUpdatePlacement={updatePlacement}
          onDeletePlacement={deletePlacement}
          onDuplicatePlacement={duplicatePlacement}
          onZOrder={handleZOrder}
        />
      </div>
    </div>
  );
};

export default StandalonePlanner;