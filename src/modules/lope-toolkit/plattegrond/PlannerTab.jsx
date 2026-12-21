import React, { useMemo, useRef, useState } from 'react';
import { Copy, Grid3X3, Magnet, Settings2, RotateCcw, X, Type } from 'lucide-react';
import PlattegrondCanvas from './PlattegrondCanvas';
import { PropertiesPanel } from './PropertiesPanel';
import { InventoryPanel } from './InventoryPanel';
import BoundedNumberInput from './BoundedNumberInput';
import FloorColorControl from './FloorColorControl';
import { INVENTORY_CATEGORIES, INVENTORY_ITEMS, inventoryLookup } from '../inventory';
import { VENUE_TEMPLATES, venueLookup, getDefaultActiveLineModes, getLineModesForVenue, hallHint } from './venueLines';
import { getSectionPlacements, setSectionPlacements } from '../lvf/lvfDataModel';
import { linePreferences, DASH_PATTERNS, getDashPatternId } from '../linePreferences';
import {
  generateId,
  clampPlacementToVenue,
  remapPlacementToVenue,
  copyPlacements,
  createTextPlacement,
  duplicatePlacement as dupPlacement,
  getMinSymbolSize,
  getTextLayout,
  isTextPlacement,
  nextZIndex,
  parseDimensionValue,
  withTextLayout,
} from './plannerUtils';

/**
 * PlannerTab — phase-based material placement editor.
 *
 * Key design: tabs for Inleiding / Kern / Afsluiting at the top.
 * Placements are edited DIRECTLY in the LVF phase data.
 * Each phase has its own independent plattegrond; materials and text labels
 * can optionally be copied to another phase.
 *
 * Line modes: HAN gymplanner style — each sport is an independent toggle.
 * Multiple sports can be active simultaneously (activeLineModes array).
 */

const PHASE_TABS = [
  { id: 'inleiding', label: 'Inleiding', color: '#1D4ED8' },
  { id: 'kern', label: 'Kern', color: '#15803D' },
  { id: 'afsluiting', label: 'Afsluiting', color: '#B45309' },
];

const PlannerTab = ({
  lesson,
  onUpdateLesson,
  showToast,
  initialPhase = 'inleiding',
  activePhase: controlledPhase,
  onPhaseChange,
}) => {
  const [internalPhase, setInternalPhase] = useState(initialPhase);
  const activePhase = controlledPhase ?? internalPhase;
  const [inventorySearch, setInventorySearch] = useState('');
  const [selectedPlacementId, setSelectedPlacementId] = useState('');
  const [showGrid, setShowGrid] = useState(true);
  const [snapToGrid, setSnapToGrid] = useState(true);
  const [lineSettingsModeId, setLineSettingsModeId] = useState(null);
  const [lineOverridesVersion, setLineOverridesVersion] = useState(0);
  const phaseTabRefs = useRef([]);
  const [openCategories, setOpenCategories] = useState(() => {
    // Standaard: eerste twee categorieën open
    return { toestellen: true, ballen: true };
  });

  const venue = venueLookup[lesson.venueTemplateId] || VENUE_TEMPLATES[0];
  const venueDimensions = lesson.venueDimensions || venue.defaultDimensions;
  const dimensionMax = venue.id === 'atletiek-standard' ? 500 : 100;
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

    const placement = clampPlacementToVenue({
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
    showToast?.(`${item.nameNl} geplaatst in ${activePhaseTab?.label}`);
  };

  const addTextPlacement = () => {
    const defaultText = 'Nieuwe tekst';
    const fontSize = 0.8;
    const maxZ = placements.reduce((max, p) => Math.max(max, p.zIndex || 0), 0);
    const layout = getTextLayout(defaultText, fontSize);
    const placement = clampPlacementToVenue(createTextPlacement({
      text: defaultText,
      fontSize,
      xM: venueDimensions.width / 2 - layout.width / 2,
      yM: venueDimensions.height / 2 - layout.height / 2,
      zIndex: maxZ + 1,
    }), venueDimensions);

    updatePlacements((prev) => [...prev, { ...placement, zIndex: nextZIndex(prev) }]);
    setSelectedPlacementId(placement.id);
    showToast?.(`Tekst toegevoegd in ${activePhaseTab?.label}`);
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

  // Duplicate voor ALT+slepen in de canvas — retourneert de kopie zodat de canvas hem kan slepen
  const handleDuplicateForCanvas = (placement) => {
    const maxZ = placements.reduce((max, p) => Math.max(max, p.zIndex || 0), 0);
    const copy = dupPlacement(placement, venueDimensions, maxZ + 1);
    updatePlacements((prev) => [...prev, { ...copy, zIndex: nextZIndex(prev) }]);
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

  // Verplaats placements relatief mee en clamp alleen waar de nieuwe zaal dat vereist
  const handleVenueChange = (venueTemplateId) => {
    const newVenue = venueLookup[venueTemplateId];
    if (!newVenue) return;

    const dims = { ...newVenue.defaultDimensions };
    const defaultModes = getDefaultActiveLineModes(newVenue, dims);
    onUpdateLesson((l) => {
      l.venueTemplateId = venueTemplateId;
      l.venueDimensions = newVenue.dimensionEditable ? dims : null;
      l.activeLineModes = defaultModes;
      // Behoud relatieve posities in alle fasen bij de nieuwe zaalgrootte
      ['inleiding', 'kern', 'afsluiting'].forEach((phase) => {
        const placements = l.lvf?.[phase]?.organisatie?.placements;
        if (Array.isArray(placements)) {
          l.lvf[phase].organisatie.placements = placements.map((p) => remapPlacementToVenue(p, inventoryLookup[p.inventoryItemId], venueDimensions, dims));
        }
      });
      if (Array.isArray(l.layoutPlacements)) {
        l.layoutPlacements = l.layoutPlacements.map((p) => remapPlacementToVenue(p, inventoryLookup[p.inventoryItemId], venueDimensions, dims));
      }
    });
    setSelectedPlacementId('');
  };

  const handleDimensionChange = (axis, value) => {
    const numeric = parseDimensionValue(value, dimensionMax);
    if (numeric === null) return;
    const newDims = {
      ...venueDimensions,
      [axis]: numeric,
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
      // Behoud relatieve posities bij nieuwe dimensies
      ['inleiding', 'kern', 'afsluiting'].forEach((phase) => {
        const placements = l.lvf?.[phase]?.organisatie?.placements;
        if (Array.isArray(placements)) {
          l.lvf[phase].organisatie.placements = placements.map((p) => remapPlacementToVenue(p, inventoryLookup[p.inventoryItemId], venueDimensions, newDims));
        }
      });
      if (Array.isArray(l.layoutPlacements)) {
        l.layoutPlacements = l.layoutPlacements.map((p) => remapPlacementToVenue(p, inventoryLookup[p.inventoryItemId], venueDimensions, newDims));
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
    const saved = linePreferences.saveForVariant(modeId, overrides);
    setLineOverridesVersion((v) => v + 1); // trigger re-render
    showToast?.(saved ? 'Belijning aangepast' : 'Belijning niet lokaal opgeslagen — controleer de opslagruimte');
  };

  const handleResetLineOverride = (modeId) => {
    const cleared = linePreferences.clearForVariant(modeId);
    setLineOverridesVersion((v) => v + 1);
    showToast?.(cleared ? 'Belijning hersteld naar standaard' : 'Herstel niet lokaal opgeslagen — controleer de opslagruimte');
  };

  const handlePhaseChange = (phase) => {
    if (onPhaseChange) onPhaseChange(phase);
    else setInternalPhase(phase);
    setSelectedPlacementId('');
  };

  const handlePhaseTabKeyDown = (event, index) => {
    let nextIndex;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % PHASE_TABS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + PHASE_TABS.length) % PHASE_TABS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = PHASE_TABS.length - 1;
    else return;

    event.preventDefault();
    handlePhaseChange(PHASE_TABS[nextIndex].id);
    phaseTabRefs.current[nextIndex]?.focus();
  };

  const handleCopyPhase = (targetPhase) => {
    const targetTab = PHASE_TABS.find((tab) => tab.id === targetPhase);
    if (!lvf || !activePhaseTab || !targetTab || targetPhase === activePhase) return;

    const sourcePlacements = getSectionPlacements(lesson, activePhase);
    if (sourcePlacements.length === 0) {
      showToast?.('Geen plattegrond om te kopiëren');
      return;
    }

    const targetPlacements = getSectionPlacements(lesson, targetPhase);
    if (
      targetPlacements.length > 0 &&
      !window.confirm(
        `De plattegrond van ${targetTab.label} bevat al materiaal. De bestaande plattegrond wordt vervangen. Doorgaan?`,
      )
    ) {
      return;
    }

    // Maak de kopieën buiten de state-updater, met nieuwe id's zodat de
    // bronsfase en doelfase volledig onafhankelijk blijven.
    const copies = copyPlacements(sourcePlacements);
    onUpdateLesson((l) => {
      if (!l.lvf) return;
      setSectionPlacements(l.lvf, targetPhase, copies);
    });
    setSelectedPlacementId('');
    showToast?.(`Materiaal en tekstlabels gekopieerd van ${activePhaseTab.label} naar ${targetTab.label}`);
  };

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  return (
    <div className="space-y-4">
      {/* Phase tabs — the primary navigation */}
      <div className="flex items-center gap-1 rounded-2xl border border-slate-200 bg-white p-1.5" role="tablist" aria-label="Lesfasen">
        {PHASE_TABS.map((tab, index) => {
          const isActive = activePhase === tab.id;
          return (
            <button
              key={tab.id}
              ref={(element) => { phaseTabRefs.current[index] = element; }}
              id={`phase-tab-${tab.id}`}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-controls="phase-panel"
              tabIndex={isActive ? 0 : -1}
              onClick={() => handlePhaseChange(tab.id)}
              onKeyDown={(event) => handlePhaseTabKeyDown(event, index)}
              className={`flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold transition ${
                isActive
                  ? 'text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-50'
              }`}
              style={isActive ? { backgroundColor: tab.color } : undefined}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div
        role="tabpanel"
        id="phase-panel"
        aria-labelledby={`phase-tab-${activePhase}`}
        className="space-y-4"
      >
      {lvf && (
        <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200 bg-white px-4 py-3">
          <Copy size={14} className="text-slate-500" aria-hidden="true" />
          <span className="text-xs font-semibold text-slate-700">Kopieer plattegrond naar:</span>
          {PHASE_TABS.filter((tab) => tab.id !== activePhase).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleCopyPhase(tab.id)}
              disabled={placements.length === 0}
              aria-label={`Kopieer plattegrond van ${activePhaseTab?.label} naar ${tab.label}`}
              title={placements.length === 0 ? 'Plaats eerst materiaal in deze fase' : `Kopieer materiaal en tekstlabels naar ${tab.label}`}
              className="flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <span className="h-2 w-2 rounded-full" style={{ backgroundColor: tab.color }} />
              {tab.label}
            </button>
          ))}
          <span className="ml-auto text-xs text-slate-500">Materiaal en tekstlabels</span>
        </div>
      )}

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
            <BoundedNumberInput
              min={5}
              max={dimensionMax}
              step="0.5"
              value={venueDimensions.width}
              onCommit={(value) => handleDimensionChange('width', value)}
              aria-label="Zaalbreedte in meters"
              className="w-20 rounded-lg border-slate-300 text-sm"
            />
            ×
            <BoundedNumberInput
              min={5}
              max={dimensionMax}
              step="0.5"
              value={venueDimensions.height}
              onCommit={(value) => handleDimensionChange('height', value)}
              aria-label="Zaallengte in meters"
              className="w-20 rounded-lg border-slate-300 text-sm"
            />
            m
          </label>
        )}

        <FloorColorControl
          venue={venue}
          activeLineModes={activeLineModes}
          value={lesson.floorColor}
          onChange={(floorColor) => onUpdateLesson((l) => { l.floorColor = floorColor; })}
        />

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
                      {/* Kleur */}
                      <label className="flex flex-col gap-1">
                        <span className="text-[10px] font-medium text-slate-500">Kleur</span>
                        <input
                          type="color"
                          defaultValue={currentColor}
                          data-line-color="true"
                          className="h-8 w-12 cursor-pointer rounded border border-slate-300"
                        />
                      </label>

                      {/* Lijndikte */}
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

                      {/* Streepjespatroon */}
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

                      {/* Acties */}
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
        {/* Inventory sidebar — gedeelde component */}
        <InventoryPanel
          inventorySearch={inventorySearch}
          onSearchChange={setInventorySearch}
          inventoryByCategory={inventoryByCategory}
          openCategories={openCategories}
          onToggleCategory={(id) => setOpenCategories((prev) => ({ ...prev, [id]: !(prev[id] ?? false) }))}
          placements={placements}
          onPlaceItem={placeItem}
          subtitle={activePhaseTab ? `Klik om te plaatsen in ${activePhaseTab.label}` : 'Klik om te plaatsen'}
        />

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
              floorColor={lesson.floorColor}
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
    </div>
  );
};

export default PlannerTab;
