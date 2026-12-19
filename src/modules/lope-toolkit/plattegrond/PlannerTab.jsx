import React, { useMemo, useState } from 'react';
import { Search, Trash2, Grid3X3, Magnet, Settings2, RotateCcw, X, ChevronDown, ChevronRight, Type } from 'lucide-react';
import PlattegrondCanvas from './PlattegrondCanvas';
import { ItemLegendIcon } from './svgGlyphs';
import { INVENTORY_CATEGORIES, INVENTORY_ITEMS, inventoryLookup } from '../inventory';
import { VENUE_TEMPLATES, venueLookup, getDefaultActiveLineModes, getLineModesForVenue, hallHint } from './venueLines';
import { getSectionPlacements, setSectionPlacements } from '../lvf/lvfDataModel';
import { linePreferences, DASH_PATTERNS, DEFAULT_LINE_STYLES } from '../linePreferences';

/**
 * PlannerTab — phase-based material placement editor.
 *
 * Key design: tabs for Inleiding / Kern / Afsluiting at the top.
 * Placements are edited DIRECTLY in the LVF phase data — no copying needed.
 * Each phase has its own independent plattegrond.
 *
 * Line modes: HAN gymplanner style — each sport is an independent toggle.
 * Multiple sports can be active simultaneously (activeLineModes array).
 */

const PHASE_TABS = [
  { id: 'inleiding', label: 'Inleiding', color: '#3B82F6' },
  { id: 'kern', label: 'Kern', color: '#22C55E' },
  { id: 'afsluiting', label: 'Afsluiting', color: '#F59E0B' },
];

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
  initialPhase = 'inleiding',
}) => {
  const [activePhase, setActivePhase] = useState(initialPhase);
  const [inventorySearch, setInventorySearch] = useState('');
  const [selectedPlacementId, setSelectedPlacementId] = useState('');
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [lineSettingsModeId, setLineSettingsModeId] = useState(null);
  const [lineOverridesVersion, setLineOverridesVersion] = useState(0);
  const [openCategories, setOpenCategories] = useState(() => {
    // Standaard: eerste twee categorieën open
    return { toestellen: true, ballen: true };
  });

  const venue = venueLookup[lesson.venueTemplateId] || VENUE_TEMPLATES[0];
  const venueDimensions = lesson.venueDimensions || venue.defaultDimensions;
  const lvf = lesson.lvf;

  // activeLineModes komt DIRECT uit lesson — geen dubbele useState
  const activeLineModes = lesson.activeLineModes || getDefaultActiveLineModes(venue, venueDimensions);

  // Beschikbare belijning-varianten met fit-status voor de huidige zaalmaten
  const lineModes = useMemo(() => {
    if (venue.kind === 'outdoor') return [];
    return getLineModesForVenue(venue.kind, venueDimensions);
  }, [venue.kind, venueDimensions]);

  // Hint: welke sporten passen in deze zaal?
  const fitHint = useMemo(() => {
    if (venue.kind === 'outdoor') return null;
    return hallHint({ width: venueDimensions.width, height: venueDimensions.height });
  }, [venue.kind, venueDimensions]);

  // Get placements for the active phase directly from LVF
  const placements = lvf ? getSectionPlacements(lesson, activePhase) : (lesson.layoutPlacements || []);

  const selectedPlacement = placements.find((p) => p.id === selectedPlacementId) || null;
  const selectedIsText = selectedPlacement?.type === 'text';
  const selectedItem = selectedPlacement && !selectedIsText
    ? inventoryLookup[selectedPlacement.inventoryItemId]
    : null;

  const activePhaseTab = PHASE_TABS.find((t) => t.id === activePhase);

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
  // Placement operations — write directly to LVF phase
  // -------------------------------------------------------------------------

  const updatePlacements = (updater) => {
    onUpdateLesson((l) => {
      if (l.lvf) {
        const current = getSectionPlacements(l, activePhase);
        const next = updater([...current]);
        setSectionPlacements(l.lvf, activePhase, next);
      } else {
        // Fallback for lessons without LVF
        l.layoutPlacements = updater([...(l.layoutPlacements || [])]);
      }
    });
  };

  const placeItem = (itemId) => {
    const item = inventoryLookup[itemId];
    if (!item) return;

    const isFootprint = item.renderMode === 'footprint';
    const widthM = isFootprint ? item.width : 0.5;
    const heightM = isFootprint ? item.height : 0.5;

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
      zIndex: maxZ + 1,
    };

    updatePlacements((prev) => [...prev, placement]);
    setSelectedPlacementId(placement.id);
    showToast?.(`${item.nameNl} geplaatst in ${activePhaseTab?.label}`);
  };

  const addTextPlacement = () => {
    const defaultText = 'Nieuwe tekst';
    const fontSize = 0.8;
    const widthM = Math.max(2, defaultText.length * fontSize * 0.55);
    const heightM = fontSize * 1.4;
    const maxZ = placements.reduce((max, p) => Math.max(max, p.zIndex || 0), 0);

    const placement = {
      id: `placement_${generateId()}`,
      type: 'text',
      text: defaultText,
      fontSize,
      color: '#1E293B',
      fontWeight: 'bold',
      xM: Number(Math.max(0, venueDimensions.width / 2 - widthM / 2).toFixed(2)),
      yM: Number(Math.max(0, venueDimensions.height / 2 - heightM / 2).toFixed(2)),
      widthM: Number(widthM.toFixed(2)),
      heightM: Number(heightM.toFixed(2)),
      rotation: 0,
      zIndex: maxZ + 1,
    };

    updatePlacements((prev) => [...prev, placement]);
    setSelectedPlacementId(placement.id);
    showToast?.(`Tekst toegevoegd in ${activePhaseTab?.label}`);
  };

  const updatePlacement = (placementId, updates) => {
    updatePlacements((prev) =>
      prev.map((p) => (p.id === placementId ? { ...p, ...updates } : p))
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
    const copy = {
      ...selectedPlacement,
      id: `placement_${generateId()}`,
      xM: Math.max(0, Math.min(selectedPlacement.xM + 1, venueDimensions.width - selectedPlacement.widthM)),
      yM: Math.max(0, Math.min(selectedPlacement.yM + 1, venueDimensions.height - selectedPlacement.heightM)),
      zIndex: maxZ + 1,
    };
    updatePlacements((prev) => [...prev, copy]);
    setSelectedPlacementId(copy.id);
    showToast?.('Plaatsing gedupliceerd');
  };

  // Duplicate voor ALT+slepen in de canvas — retourneert de kopie zodat de canvas hem kan slepen
  const handleDuplicateForCanvas = (placement) => {
    const maxZ = placements.reduce((max, p) => Math.max(max, p.zIndex || 0), 0);
    const copy = {
      ...placement,
      id: `placement_${generateId()}`,
      xM: Math.max(0, Math.min(placement.xM + 0.5, venueDimensions.width - placement.widthM)),
      yM: Math.max(0, Math.min(placement.yM + 0.5, venueDimensions.height - placement.heightM)),
      zIndex: maxZ + 1,
    };
    updatePlacements((prev) => [...prev, copy]);
    return copy;
  };

  // Z-order: verplaats item naar voren of naar achteren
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
      // Her-number zIndex
      return sorted.map((p, i) => ({ ...p, zIndex: i + 1 }));
    });
  };

  // Clamp een placement binnen de venue bounds (rotatie-bewust via bounding box)
  const clampPlacementToVenue = (p, dims) => {
    const maxX = Math.max(0, dims.width - p.widthM);
    const maxY = Math.max(0, dims.height - p.heightM);
    return {
      ...p,
      xM: Math.max(0, Math.min(p.xM, maxX)),
      yM: Math.max(0, Math.min(p.yM, maxY)),
    };
  };

  const handleVenueChange = (venueTemplateId) => {
    const newVenue = venueLookup[venueTemplateId];
    if (!newVenue) return;

    const dims = newVenue.dimensionEditable ? newVenue.defaultDimensions : newVenue.defaultDimensions;
    const defaultModes = getDefaultActiveLineModes(newVenue, dims);
    onUpdateLesson((l) => {
      l.venueTemplateId = venueTemplateId;
      l.venueDimensions = newVenue.dimensionEditable ? newVenue.defaultDimensions : null;
      l.activeLineModes = defaultModes;
      // Clamp alle placements in alle fasen naar nieuwe zaalgrootte
      ['inleiding', 'kern', 'afsluiting'].forEach((phase) => {
        const placements = l.lvf?.[phase]?.organisatie?.placements;
        if (Array.isArray(placements)) {
          l.lvf[phase].organisatie.placements = placements.map((p) => clampPlacementToVenue(p, dims));
        }
      });
      if (Array.isArray(l.layoutPlacements)) {
        l.layoutPlacements = l.layoutPlacements.map((p) => clampPlacementToVenue(p, dims));
      }
    });
    setSelectedPlacementId('');
  };

  const handleDimensionChange = (axis, value) => {
    const numeric = Number(value);
    if (!Number.isFinite(numeric) || numeric <= 0) return;
    const newDims = {
      ...venueDimensions,
      [axis]: Number(numeric.toFixed(1)),
    };
    // Bereken gefilterde modi BUITEN de updater (geen side effects in state-updater)
    let filtered = null;
    if (lesson.activeLineModes && venue.kind !== 'outdoor') {
      const modes = getLineModesForVenue(venue.kind, newDims);
      filtered = lesson.activeLineModes.filter((id) => {
        const m = modes.find((mm) => mm.id === id);
        return !m || m.fits;
      });
    }
    onUpdateLesson((l) => {
      l.venueDimensions = newDims;
      if (filtered) l.activeLineModes = filtered;
      // Clamp placements naar nieuwe dimensies
      ['inleiding', 'kern', 'afsluiting'].forEach((phase) => {
        const placements = l.lvf?.[phase]?.organisatie?.placements;
        if (Array.isArray(placements)) {
          l.lvf[phase].organisatie.placements = placements.map((p) => clampPlacementToVenue(p, newDims));
        }
      });
      if (Array.isArray(l.layoutPlacements)) {
        l.layoutPlacements = l.layoutPlacements.map((p) => clampPlacementToVenue(p, newDims));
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
    onUpdateLesson((l) => {
      l.activeLineModes = next;
    });
  };

  // --- Per-sport lijn-aanpassingen (Optie B) ---

  const getLineOverride = (modeId) => {
    return linePreferences.loadForVariant(modeId);
  };

  const handleSaveLineOverride = (modeId, overrides) => {
    linePreferences.saveForVariant(modeId, overrides);
    setLineOverridesVersion((v) => v + 1); // trigger re-render
    showToast?.('Belijning aangepast');
  };

  const handleResetLineOverride = (modeId) => {
    linePreferences.clearForVariant(modeId);
    setLineOverridesVersion((v) => v + 1);
    showToast?.('Belijning hersteld naar standaard');
  };

  const handlePhaseChange = (phase) => {
    setActivePhase(phase);
    setSelectedPlacementId('');
  };

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="space-y-4">
      {/* Phase tabs — the primary navigation */}
      <div className="flex items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5">
        {PHASE_TABS.map((tab) => {
          const isActive = activePhase === tab.id;
          const phasePlacements = lvf ? getSectionPlacements(lesson, tab.id) : [];
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handlePhaseChange(tab.id)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
              style={isActive ? { backgroundColor: tab.color } : undefined}
            >
              {tab.label}
              <span className={`rounded-full px-2 py-0.5 text-xs ${
                isActive ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-500'
              }`}>
                {phasePlacements.length}
              </span>
            </button>
          );
        })}
      </div>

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
        )}

        {/* Line mode toggles — NISAV kleuren, fit-validatie per variant */}
        {lineModes.length > 0 && (
          <>
            <div className="mx-2 h-6 w-px bg-slate-200" />
            <div className="flex flex-col gap-1">
              <span className="text-xs font-medium text-slate-500">Belijning</span>
              <div className="flex flex-wrap gap-1.5">
                {/* Blanco optie — geen belijning */}
                <button
                  type="button"
                  onClick={() => {
                    onUpdateLesson((l) => { l.activeLineModes = []; });
                  }}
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
                        {isDisabled && <span className="text-[10px]">⌀</span>}
                        {hasOverride && !isDisabled && (
                          <span className="text-[10px] opacity-70" title="Aangepaste belijning">✎</span>
                        )}
                      </button>
                      {isActive && !isDisabled && (
                        <button
                          type="button"
                          onClick={() => setLineSettingsModeId(lineSettingsModeId === mode.id ? null : mode.id)}
                          className={`rounded-full p-1 transition ${
                            lineSettingsModeId === mode.id
                              ? 'bg-slate-700 text-white'
                              : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
                          }`}
                          title="Belijning aanpassen"
                        >
                          <Settings2 size={12} />
                        </button>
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

                return (
                  <div className="mt-2 rounded-lg border border-slate-200 bg-slate-50 p-3 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-700">
                        Belijning aanpassen: {mode.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => setLineSettingsModeId(null)}
                        className="text-slate-400 hover:text-slate-600"
                      >
                        <X size={14} />
                      </button>
                    </div>

                    <div className="flex flex-wrap items-end gap-3">
                      {/* Kleur */}
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500">Kleur</span>
                        <input
                          type="color"
                          defaultValue={currentColor}
                          id={`line-color-${mode.id}`}
                          className="h-8 w-12 cursor-pointer rounded border border-slate-300"
                        />
                      </label>

                      {/* Lijndikte */}
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500">Dikte (cm)</span>
                        <select
                          defaultValue={currentWidth}
                          id={`line-width-${mode.id}`}
                          className="rounded-lg border-slate-300 text-xs py-1"
                        >
                          <option value="0.03">3 cm</option>
                          <option value="0.05">5 cm (NISAV)</option>
                          <option value="0.08">8 cm</option>
                          <option value="0.10">10 cm</option>
                          <option value="0.15">15 cm</option>
                        </select>
                      </label>

                      {/* Streepjespatroon */}
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500">Patroon</span>
                        <select
                          defaultValue={currentDash ?? 'solid'}
                          id={`line-dash-${mode.id}`}
                          className="rounded-lg border-slate-300 text-xs py-1"
                        >
                          {DASH_PATTERNS.map((p) => (
                            <option key={p.id} value={p.id}>{p.label}</option>
                          ))}
                        </select>
                      </label>

                      {/* Acties */}
                      <div className="flex gap-1.5 ml-auto">
                        <button
                          type="button"
                          onClick={() => {
                            const color = document.getElementById(`line-color-${mode.id}`)?.value;
                            const width = parseFloat(document.getElementById(`line-width-${mode.id}`)?.value);
                            const dashId = document.getElementById(`line-dash-${mode.id}`)?.value;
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
                <span className="text-[10px] text-slate-400 mt-0.5">{fitHint}</span>
              )}
            </div>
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
          onClick={addTextPlacement}
          className="flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-200"
          title="Tekstlabel toevoegen aan de plattegrond"
        >
          <Type size={14} />
          Tekst
        </button>
      </div>

      {/* Main editor: inventory | canvas | properties */}
      <div className="grid gap-5 xl:grid-cols-[220px_minmax(0,1fr)_240px]">
        {/* Inventory sidebar */}
        <div className="order-2 rounded-2xl border border-slate-200 bg-white/80 p-4 xl:order-1">
          <h3 className="text-sm font-bold text-slate-900">Inventaris</h3>
          <p className="mt-0.5 text-xs text-slate-500">
            Klik om te plaatsen in <span style={{ color: activePhaseTab?.color }} className="font-semibold">{activePhaseTab?.label}</span>
          </p>

          <div className="relative mt-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            <input
              className="w-full rounded-lg border-slate-200 py-2 pl-9 text-sm"
              placeholder="Zoek materiaal..."
              value={inventorySearch}
              onChange={(e) => setInventorySearch(e.target.value)}
            />
          </div>

          <div className="mt-3 space-y-1 overflow-y-auto pr-1" style={{ maxHeight: '60vh' }}>
            {inventoryByCategory.map((category) => {
              const isOpen = openCategories[category.id] ?? false;
              return (
                <div key={category.id} className="border-b border-slate-100 pb-2 last:border-b-0">
                  <button
                    type="button"
                    onClick={() => setOpenCategories((prev) => ({ ...prev, [category.id]: !isOpen }))}
                    className="flex w-full items-center gap-2 rounded-md py-2 text-left transition hover:bg-slate-50"
                  >
                    {isOpen ? (
                      <ChevronDown size={14} className="shrink-0 text-slate-400" />
                    ) : (
                      <ChevronRight size={14} className="shrink-0 text-slate-400" />
                    )}
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-500">
                      {category.label}
                    </span>
                    <span className="ml-auto text-[10px] font-normal text-slate-400">
                      ({category.items.length})
                    </span>
                  </button>
                  {isOpen && (
                    <div className="mt-1 space-y-1 pl-5">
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
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* SVG Canvas */}
        <div className="order-1 xl:order-2">
          <div
            className="overflow-hidden rounded-2xl border-2 bg-white shadow-sm transition-colors"
            style={{ borderColor: activePhaseTab?.color || '#E2E8F0' }}
          >
            <PlattegrondCanvas
              key={`canvas-${lineOverridesVersion}`}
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
            />
          </div>
          <p className="mt-2 text-center text-xs text-slate-400">
            Sleep = verplaatsen · Shift = recht · Alt = kopie · Blauw handvat = roteer · Delete = verwijder
          </p>
        </div>

        {/* Properties panel */}
        <div className="order-3 rounded-2xl border border-slate-200 bg-white/80 p-4">
          <h3 className="text-sm font-bold text-slate-900">Eigenschappen</h3>
          {selectedPlacement && selectedIsText ? (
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
                  value={selectedPlacement.text || ''}
                  onChange={(e) => {
                    const newText = e.target.value;
                    const newWidth = Math.max(1, newText.length * (selectedPlacement.fontSize || 0.8) * 0.55);
                    updatePlacement(selectedPlacement.id, {
                      text: newText,
                      widthM: Number(newWidth.toFixed(2)),
                    });
                  }}
                  rows={2}
                  className="rounded-lg border-slate-200 text-sm resize-none"
                  placeholder="Voer tekst in..."
                />
              </label>

              <label className="grid gap-1 text-xs font-medium text-slate-600">
                Lettergrootte (m)
                <input
                  type="number"
                  min="0.3"
                  max="5"
                  step="0.1"
                  value={selectedPlacement.fontSize || 0.8}
                  onChange={(e) => {
                    const newSize = Number(e.target.value) || 0.8;
                    const newWidth = Math.max(1, (selectedPlacement.text || '').length * newSize * 0.55);
                    const newHeight = newSize * 1.4;
                    updatePlacement(selectedPlacement.id, {
                      fontSize: newSize,
                      widthM: Number(newWidth.toFixed(2)),
                      heightM: Number(newHeight.toFixed(2)),
                    });
                  }}
                  className="rounded-lg border-slate-200 text-sm"
                />
              </label>

              <div className="grid gap-1 text-xs font-medium text-slate-600">
                <span>Kleur</span>
                <input
                  type="color"
                  value={selectedPlacement.color || '#1E293B'}
                  onChange={(e) => updatePlacement(selectedPlacement.id, { color: e.target.value })}
                  className="h-8 w-12 cursor-pointer rounded-lg border border-slate-200"
                />
              </div>

              <label className="flex items-center gap-2 text-xs font-medium text-slate-600">
                <input
                  type="checkbox"
                  checked={selectedPlacement.fontWeight === 'bold'}
                  onChange={(e) => updatePlacement(selectedPlacement.id, {
                    fontWeight: e.target.checked ? 'bold' : 'normal',
                  })}
                  className="rounded border-slate-300"
                />
                Vetgedrukt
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

              {/* Z-order knoppen */}
              <div className="grid gap-1 text-xs font-medium text-slate-600">
                <span>Volgorde (z-laag)</span>
                <div className="grid grid-cols-4 gap-1">
                  <button
                    type="button"
                    onClick={() => handleZOrder('back')}
                    className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
                    title="Naar heel achteren"
                  >
                    ↔ Achter
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZOrder('backward')}
                    className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
                    title="Eén laag naar achteren"
                  >
                    ←
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZOrder('forward')}
                    className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
                    title="Eén laag naar voren"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZOrder('front')}
                    className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
                    title="Naar heel voren"
                  >
                    Voor ↔
                  </button>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={duplicatePlacement}
                  className="flex-1 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  title="Dupliceer (of ALT+sleep in de canvas)"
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
          ) : selectedPlacement && selectedItem ? (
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

              {/* Z-order knoppen (gymspiratie-pattern: voor-/achtergrond) */}
              <div className="grid gap-1 text-xs font-medium text-slate-600">
                <span>Volgorde (z-laag)</span>
                <div className="grid grid-cols-4 gap-1">
                  <button
                    type="button"
                    onClick={() => handleZOrder('back')}
                    className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
                    title="Naar heel achteren"
                  >
                    ↔ Achter
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZOrder('backward')}
                    className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
                    title="Eén laag naar achteren"
                  >
                    ← 
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZOrder('forward')}
                    className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
                    title="Eén laag naar voren"
                  >
                    →
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZOrder('front')}
                    className="rounded-lg bg-slate-100 px-2 py-1.5 text-[10px] font-semibold text-slate-600 hover:bg-slate-200"
                    title="Naar heel voren"
                  >
                    Voor ↔
                  </button>
                </div>
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={duplicatePlacement}
                  className="flex-1 rounded-full bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-200"
                  title="Dupliceer (of ALT+sleep in de canvas)"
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
    </div>
  );
};

export default PlannerTab;
