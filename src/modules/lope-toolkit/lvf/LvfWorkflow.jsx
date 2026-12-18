import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  Check,
  Circle,
  Plus,
  Trash2,
  Copy,
} from 'lucide-react';
import PlattegrondCanvas from '../plattegrond/PlattegrondCanvas';
import { inventoryLookup, INVENTORY_ITEMS } from '../inventory';
import { venueLookup, VENUE_TEMPLATES } from '../plattegrond/venueLines';
import {
  VERSCHIJNINGSVORMEN,
  DIDACTISCHE_ROLLEN,
  ONDERWIJS_TYPES,
  LEERLIJNEN_PO,
  LEERLIJNEN_VO,
  DOELDOMEINEN,
  REFLECTIE_MODELLEN,
  STROM_LETTERS,
  LVF_FORMATS,
  getFormatConfig,
  getSvsCriteria,
  getLvfCompletion,
  getSectionPlacements,
  setSectionPlacements,
  addArrangement,
  removeArrangement,
  getKernArrangementen,
  migrateLvfFormat,
} from './lvfDataModel';

/**
 * LvfWorkflow — structured lesson preparation form supporting all 4 HAN formats.
 *
 * Renders conditionally based on the format config:
 * - N1 (Propedeuse): single beweegdoel, simple kern (3 arrangementen), no doeldomein
 * - N2 (Hoofdfase-1): differentiated beweegdoel, split kern, no doeldomein
 * - N3 (Hoofdfase-2): differentiated, split kern, doeldomein
 * - N4 (Hoofdfase-3): same as N3 + verantwoording sectie
 */

// ---------------------------------------------------------------------------
// Reusable form primitives
// ---------------------------------------------------------------------------

const Field = ({ label, children, hint }) => (
  <label className="grid gap-1.5">
    <span className="text-xs font-semibold text-slate-700">{label}</span>
    {children}
    {hint && <span className="text-[10px] text-slate-400">{hint}</span>}
  </label>
);

const TextInput = ({ value, onChange, placeholder, type = 'text' }) => (
  <input
    type={type}
    value={value || ''}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    className="w-full rounded-lg border-slate-200 text-sm shadow-sm focus:border-blue-400 focus:ring-blue-400"
  />
);

const TextArea = ({ value, onChange, placeholder, rows = 3 }) => (
  <textarea
    value={value || ''}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    rows={rows}
    className="w-full rounded-lg border-slate-200 text-sm shadow-sm focus:border-blue-400 focus:ring-blue-400"
  />
);

const Select = ({ value, onChange, options, placeholder = 'Kies een item...' }) => (
  <select
    value={value || ''}
    onChange={(e) => onChange(e.target.value)}
    className="w-full rounded-lg border-slate-200 text-sm shadow-sm focus:border-blue-400 focus:ring-blue-400"
  >
    <option value="">{placeholder}</option>
    {options.map((opt) => (
      <option key={opt} value={opt}>{opt}</option>
    ))}
  </select>
);

const Section = ({ title, subtitle, isOpen, onToggle, isComplete, children }) => (
  <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
    <button
      type="button"
      onClick={onToggle}
      className="flex w-full items-center gap-3 px-5 py-4 text-left transition hover:bg-slate-50"
    >
      {isOpen ? (
        <ChevronDown size={18} className="shrink-0 text-slate-400" />
      ) : (
        <ChevronRight size={18} className="shrink-0 text-slate-400" />
      )}
      <div className="min-w-0 flex-1">
        <h3 className="text-sm font-bold text-slate-900">{title}</h3>
        {subtitle && <p className="mt-0.5 text-xs text-slate-500">{subtitle}</p>}
      </div>
      {isComplete ? (
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-green-100">
          <Check size={14} className="text-green-600" />
        </span>
      ) : (
        <span className="flex h-6 w-6 items-center justify-center rounded-full bg-slate-100">
          <Circle size={10} className="text-slate-300" />
        </span>
      )}
    </button>
    {isOpen && <div className="border-t border-slate-100 px-5 py-4">{children}</div>}
  </div>
);

// ---------------------------------------------------------------------------
// STROM differentiation editor
// ---------------------------------------------------------------------------

const StromEditor = ({ value, onChange, label }) => (
  <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
    <p className="mb-2 text-xs font-bold text-slate-700">{label}</p>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
      {STROM_LETTERS.map(({ key, letter, label: letterLabel, description }) => (
        <label key={key} className="grid gap-1">
          <span className="text-[10px] font-bold text-slate-500" title={description}>
            {letter} — {letterLabel}
          </span>
          <input
            value={value?.[key] || ''}
            onChange={(e) => onChange({ ...value, [key]: e.target.value })}
            className="rounded-md border-slate-200 text-xs"
            placeholder="..."
          />
        </label>
      ))}
    </div>
    <p className="mt-1.5 text-[10px] text-slate-400">Omschrijf alleen de gebruikte letters</p>
  </div>
);

const DidactiekEditor = ({ value, onChange }) => {
  const updateAanwijzing = (index, text) => {
    const next = [...(value.beweegaanwijzingen || [])];
    next[index] = text;
    onChange({ ...value, beweegaanwijzingen: next });
  };

  return (
    <div className="space-y-4">
      <div>
        <p className="mb-2 text-xs font-bold text-slate-700">Beweegaanwijzingen</p>
        <div className="space-y-1.5">
          {(value.beweegaanwijzingen || ['', '', '', '', '']).map((aanwijzing, i) => (
            <div key={i} className="flex items-center gap-2">
              <span className="text-xs text-slate-400">—</span>
              <input
                value={aanwijzing}
                onChange={(e) => updateAanwijzing(i, e.target.value)}
                className="flex-1 rounded-md border-slate-200 text-sm"
                placeholder={`Aanwijzing ${i + 1}`}
              />
            </div>
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <StromEditor
          value={value.makkelijker}
          onChange={(v) => onChange({ ...value, makkelijker: v })}
          label="Maak de activiteit makkelijker"
        />
        <StromEditor
          value={value.moeilijker}
          onChange={(v) => onChange({ ...value, moeilijker: v })}
          label="Maak de activiteit moeilijker"
        />
      </div>
    </div>
  );
};

const ActiviteitEditor = ({ value, onChange }) => (
  <div className="space-y-3">
    <Field label="Leertaak">
      <TextArea
        value={value.leertaak}
        onChange={(v) => onChange({ ...value, leertaak: v })}
        placeholder="Wat gaat de leerling doen?"
        rows={2}
      />
    </Field>
    <Field label="Aandachtspunten">
      <TextArea
        value={value.aandachtspunten}
        onChange={(v) => onChange({ ...value, aandachtspunten: v })}
        placeholder="Waar let de docent op?"
        rows={2}
      />
    </Field>
    <Field label="(Spel)regels">
      <TextArea
        value={value.spelregels}
        onChange={(v) => onChange({ ...value, spelregels: v })}
        placeholder="Welke regels gelden?"
        rows={2}
      />
    </Field>
  </div>
);

// ---------------------------------------------------------------------------
// Phase plattegrond editor
// ---------------------------------------------------------------------------

const PhasePlattegrondEditor = ({
  lesson,
  sectionKey,
  lvf,
  onUpdateLvf,
  venue,
  venueDimensions,
}) => {
  const [selectedPlacementId, setSelectedPlacementId] = useState('');
  const [showInventory, setShowInventory] = useState(false);

  const placements = getSectionPlacements(lesson, sectionKey);
  const organisatie = lvf[sectionKey]?.organisatie || { placements: [], notities: '' };

  const updatePlacements = (updater) => {
    onUpdateLvf((l) => {
      const current = getSectionPlacements({ lvf: l }, sectionKey);
      const next = updater([...current]);
      setSectionPlacements(l, sectionKey, next);
    });
  };

  const generateId = () => {
    if (typeof crypto !== 'undefined' && crypto.randomUUID) return crypto.randomUUID();
    return Math.random().toString(36).substring(2, 15);
  };

  const placeItem = (itemId) => {
    const item = inventoryLookup[itemId];
    if (!item) return;

    const isFootprint = item.renderMode === 'footprint';
    const widthM = isFootprint ? item.width : 0.5;
    const heightM = isFootprint ? item.height : 0.5;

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

    updatePlacements((prev) => [...prev, placement]);
    setSelectedPlacementId(placement.id);
  };

  const updatePlacement = (placementId, updates) => {
    updatePlacements((prev) =>
      prev.map((p) => (p.id === placementId ? { ...p, ...updates } : p))
    );
  };

  const deletePlacement = (placementId) => {
    updatePlacements((prev) => prev.filter((p) => p.id !== placementId));
    if (selectedPlacementId === placementId) setSelectedPlacementId('');
  };

  const copyFromPlanner = () => {
    onUpdateLvf((l) => {
      const plannerPlacements = lesson.layoutPlacements || [];
      const copied = plannerPlacements.map((p) => ({
        ...p,
        id: `placement_${generateId()}`,
      }));
      setSectionPlacements(l, sectionKey, copied);
    });
  };

  const selectedPlacement = placements.find((p) => p.id === selectedPlacementId);
  const selectedItem = selectedPlacement ? inventoryLookup[selectedPlacement.inventoryItemId] : null;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={() => setShowInventory((v) => !v)}
          className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
            showInventory ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          <Plus size={13} />
          Materiaal toevoegen
        </button>
        {lesson.layoutPlacements?.length > 0 && (
          <button
            type="button"
            onClick={copyFromPlanner}
            className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1.5 text-xs font-semibold text-blue-700 hover:bg-blue-100"
          >
            <Copy size={13} />
            Kopieer vanuit planner
          </button>
        )}
        <span className="text-xs text-slate-400">
          {placements.length} materiaal{placements.length !== 1 ? 'en' : ''} geplaatst
        </span>
      </div>

      {showInventory && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <div className="grid grid-cols-2 gap-1 sm:grid-cols-3 lg:grid-cols-4">
            {INVENTORY_ITEMS.filter((item) =>
              item.allowedVenueKinds.includes(venue.kind)
            ).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => placeItem(item.id)}
                className="rounded-lg border border-transparent bg-white px-2 py-1.5 text-left text-xs hover:border-slate-300"
              >
                {item.nameNl}
              </button>
            ))}
          </div>
        </div>
      )}

      {placements.length > 0 ? (
        <div className="overflow-hidden rounded-xl border border-slate-300 bg-white">
          <PlattegrondCanvas
            venue={venue}
            venueDimensions={venueDimensions}
            placements={placements}
            inventoryLookup={inventoryLookup}
            selectedPlacementId={selectedPlacementId}
            onSelectPlacement={setSelectedPlacementId}
            onUpdatePlacement={updatePlacement}
            onDeletePlacement={deletePlacement}
            showGrid={true}
            snapToGrid={true}
          />
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
          <p className="text-xs text-slate-400">
            Nog geen materialen geplaatst. Klik op "Materiaal toevoegen" of kopieer vanuit de planner.
          </p>
        </div>
      )}

      {selectedPlacement && selectedItem && (
        <div className="flex flex-wrap items-center gap-3 rounded-xl bg-slate-50 p-3">
          <span className="text-xs font-semibold text-slate-700">{selectedItem.nameNl}</span>
          <label className="flex items-center gap-1 text-xs text-slate-600">
            Aantal
            <input
              type="number"
              min="1"
              max="99"
              value={selectedPlacement.quantity || 1}
              onChange={(e) => updatePlacement(selectedPlacement.id, { quantity: Number(e.target.value) || 1 })}
              className="w-16 rounded-md border-slate-200 text-xs"
            />
          </label>
          <label className="flex items-center gap-1 text-xs text-slate-600">
            Rotatie
            <input
              type="number"
              min="-180"
              max="180"
              step="15"
              value={selectedPlacement.rotation}
              onChange={(e) => updatePlacement(selectedPlacement.id, { rotation: Number(e.target.value) || 0 })}
              className="w-16 rounded-md border-slate-200 text-xs"
            />
          </label>
          <button
            type="button"
            onClick={() => deletePlacement(selectedPlacement.id)}
            className="ml-auto flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
          >
            <Trash2 size={12} />
            Verwijder
          </button>
        </div>
      )}

      <Field label="Organisatienotities (optioneel)">
        <TextArea
          value={organisatie.notities}
          onChange={(v) => onUpdateLvf((l) => { l[sectionKey].organisatie.notities = v; })}
          placeholder="Bijvoorbeeld: opstelling, looproutes, groepsindeling..."
          rows={2}
        />
      </Field>
    </div>
  );
};

// ---------------------------------------------------------------------------
// Main LVF Workflow component
// ---------------------------------------------------------------------------

const LvfWorkflow = ({ lesson, onUpdateLesson, onExportPdf }) => {
  const [openSections, setOpenSections] = useState({
    meta: true,
    leerlijn: false,
    verantwoording: false,
    inleiding: false,
    kern: false,
    afsluiting: false,
    persoonlijk: false,
    reflectie: false,
  });

  const lvf = lesson.lvf;
  if (!lvf) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
        <FileText size={32} className="mx-auto text-slate-300" />
        <p className="mt-3 text-sm text-slate-500">Geen LVF gegevens gevonden voor deze les.</p>
      </div>
    );
  }

  const config = getFormatConfig(lvf.format);
  const svsCriteria = getSvsCriteria(lvf.format);
  const venue = venueLookup[lesson.venueTemplateId] || VENUE_TEMPLATES[0];
  const venueDimensions = lesson.venueDimensions || venue.defaultDimensions;
  const completion = getLvfCompletion(lvf);
  const kernArrangementen = getKernArrangementen(lvf.kern);

  const toggleSection = (id) => {
    setOpenSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const updateLvf = (updater) => {
    onUpdateLesson((l) => {
      updater(l.lvf);
      l.lvf.updatedAt = new Date().toISOString();
    });
  };

  const updateMeta = (field, value) => {
    updateLvf((l) => { l.meta[field] = value; });
  };

  const sectionComplete = (id) => {
    return completion.sections.find((s) => s.id === id)?.complete || false;
  };

  const selectedBeroepsbekwaamheid = svsCriteria.find(
    (b) => b.id === lvf.persoonlijkDoel.beroepsbekwaamheidId
  );

  // Handle format change — migrate LVF data to the new format structure
  const handleFormatChange = (formatId) => {
    if (formatId === lvf.format) return;
    onUpdateLesson((l) => {
      l.lvf = migrateLvfFormat(l.lvf, formatId);
    });
  };

  return (
    <div className="space-y-4">
      {/* Format selector — all 4 formats now available */}
      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          Kies je LVF-formaat
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {LVF_FORMATS.map((format) => {
            const isActive = lvf.format === format.id;
            return (
              <button
                key={format.id}
                type="button"
                onClick={() => handleFormatChange(format.id)}
                className={`rounded-xl border p-3 text-left transition ${
                  isActive
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                }`}
                title={format.description}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{format.label}</span>
                  {isActive && <Check size={14} className="shrink-0" />}
                </div>
                <p className={`mt-1 text-[10px] ${isActive ? 'text-white/60' : 'text-slate-400'}`}>
                  Jaar {format.year}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Header with progress and export */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white px-5 py-4">
        <div>
          <h2 className="text-lg font-bold text-slate-900">{lvf.formatLabel}</h2>
          <p className="text-xs text-slate-500">
            {completion.completed} van {completion.total} velden ingevuld ({completion.percentage}%)
          </p>
        </div>
        <div className="flex items-center gap-3">
          <div className="h-2 w-32 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-green-500 transition-all"
              style={{ width: `${completion.percentage}%` }}
            />
          </div>
          <button
            type="button"
            onClick={onExportPdf}
            className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
          >
            <Download size={15} />
            Exporteer PDF
          </button>
        </div>
      </div>

      {/* Section: Algemene gegevens */}
      <Section
        title="Algemene gegevens"
        subtitle="Student, klas, datum, verschijningsvorm en didactische rol"
        isOpen={openSections.meta}
        onToggle={() => toggleSection('meta')}
        isComplete={sectionComplete('meta')}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Naam student">
            <TextInput value={lvf.meta.studentName} onChange={(v) => updateMeta('studentName', v)} placeholder="Je naam" />
          </Field>
          <Field label="LVF voor klas">
            <TextInput value={lvf.meta.classLabel} onChange={(v) => updateMeta('classLabel', v)} placeholder="Bijvoorbeeld: 2 vwo" />
          </Field>
          <Field label="Datum les">
            <TextInput type="date" value={lvf.meta.lessonDate} onChange={(v) => updateMeta('lessonDate', v)} />
          </Field>
          <Field label="Verschijningsvorm">
            <Select value={lvf.meta.verschijningsvorm} onChange={(v) => updateMeta('verschijningsvorm', v)} options={VERSCHIJNINGSVORMEN} placeholder="Kies een VV" />
          </Field>
          <Field label="Didactische rol">
            <Select value={lvf.meta.didactischeRol} onChange={(v) => updateMeta('didactischeRol', v)} options={DIDACTISCHE_ROLLEN} placeholder="Kies een rol" />
          </Field>
        </div>
      </Section>

      {/* Section: Leerlijn en beweegdoel */}
      <Section
        title="Leerlijn en beweegdoel"
        subtitle="Onderwijstype, leerlijn, beweegdoelen"
        isOpen={openSections.leerlijn}
        onToggle={() => toggleSection('leerlijn')}
        isComplete={sectionComplete('leerlijn')}
      >
        <div className="space-y-4">
          <Field label="Onderwijstype">
            <Select
              value={lvf.leerlijnEnBeweegdoel.onderwijsType}
              onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.onderwijsType = v; })}
              options={ONDERWIJS_TYPES}
            />
          </Field>

          {lvf.leerlijnEnBeweegdoel.onderwijsType.includes('PO') ? (
            <Field label="Leerlijn Primair / Speciaal onderwijs">
              <Select
                value={lvf.leerlijnEnBeweegdoel.leerlijnPO}
                onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.leerlijnPO = v; })}
                options={LEERLIJNEN_PO}
              />
            </Field>
          ) : (
            <Field label="Leerlijn / activiteitgebied VO / MBO">
              <Select
                value={lvf.leerlijnEnBeweegdoel.leerlijnVO}
                onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.leerlijnVO = v; })}
                options={LEERLIJNEN_VO}
              />
            </Field>
          )}

          {config.hasDoeldomein && (
            <Field label="Doelstelling doeldomein">
              <Select
                value={lvf.leerlijnEnBeweegdoel.doelstellingDoeldomein}
                onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.doelstellingDoeldomein = v; })}
                options={DOELDOMEINEN}
              />
            </Field>
          )}

          {/* Beweegdoel — differentiated or single based on format */}
          {config.beweegdoelDifferentiated ? (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-3 text-xs font-bold text-slate-700">Beweegdoel (gedifferentieerd)</p>
              <div className="space-y-3">
                <Field label="Onder gemiddelde beweger">
                  <TextArea
                    value={lvf.leerlijnEnBeweegdoel.beweegdoel?.onderGemiddelde}
                    onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.beweegdoel.onderGemiddelde = v; })}
                    rows={2}
                  />
                </Field>
                <Field label="Gemiddelde beweger">
                  <TextArea
                    value={lvf.leerlijnEnBeweegdoel.beweegdoel?.gemiddelde}
                    onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.beweegdoel.gemiddelde = v; })}
                    rows={2}
                  />
                </Field>
                <Field label="Boven gemiddelde beweger">
                  <TextArea
                    value={lvf.leerlijnEnBeweegdoel.beweegdoel?.bovenGemiddelde}
                    onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.beweegdoel.bovenGemiddelde = v; })}
                    rows={2}
                  />
                </Field>
              </div>
            </div>
          ) : (
            <Field label="Beweegdoel">
              <TextArea
                value={lvf.leerlijnEnBeweegdoel.beweegdoel}
                onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.beweegdoel = v; })}
                placeholder="Wat is het beweegdoel van deze les?"
                rows={3}
              />
            </Field>
          )}
        </div>
      </Section>

      {/* Section: Verantwoording keuzes (N4 only) */}
      {config.hasVerantwoording && lvf.verantwoording && (
        <Section
          title="Verantwoording keuzes"
          subtitle="Schrijf per les 1 verantwoording"
          isOpen={openSections.verantwoording}
          onToggle={() => toggleSection('verantwoording')}
          isComplete={sectionComplete('verantwoording')}
        >
          <div className="space-y-4">
            <Field label="Verantwoording doelen">
              <TextArea
                value={lvf.verantwoording.doelen}
                onChange={(v) => updateLvf((l) => { l.verantwoording.doelen = v; })}
                rows={3}
              />
            </Field>
            <Field label="Verantwoording verschijningsvorm">
              <TextArea
                value={lvf.verantwoording.verschijningsvorm}
                onChange={(v) => updateLvf((l) => { l.verantwoording.verschijningsvorm = v; })}
                rows={3}
              />
            </Field>
            <Field label="Verantwoording handelen tijdens de les (pedagogisch/vakdidactisch/vakinhoudelijk)">
              <TextArea
                value={lvf.verantwoording.handelen}
                onChange={(v) => updateLvf((l) => { l.verantwoording.handelen = v; })}
                rows={3}
              />
            </Field>
            <Field label="Verantwoording keuzes t.a.v. opbouw/samenhang lesonderdelen">
              <TextArea
                value={lvf.verantwoording.opbouw}
                onChange={(v) => updateLvf((l) => { l.verantwoording.opbouw = v; })}
                rows={3}
              />
            </Field>
          </div>
        </Section>
      )}

      {/* Section: Inleiding */}
      <Section
        title="Inleiding"
        subtitle="Eigen plattegrond, activiteit en methodiek, didactiek"
        isOpen={openSections.inleiding}
        onToggle={() => toggleSection('inleiding')}
        isComplete={sectionComplete('inleiding')}
      >
        <div className="space-y-6">
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Organisatie — plattegrond inleiding</h4>
            <PhasePlattegrondEditor
              lesson={lesson}
              sectionKey="inleiding"
              lvf={lvf}
              onUpdateLvf={updateLvf}
              venue={venue}
              venueDimensions={venueDimensions}
            />
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Activiteit en methodiek — Wat doet de leerling?</h4>
            <ActiviteitEditor
              value={lvf.inleiding.activiteitMethodiek}
              onChange={(v) => updateLvf((l) => { l.inleiding.activiteitMethodiek = v; })}
            />
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Didactiek — Wat doet de docent?</h4>
            <DidactiekEditor
              value={lvf.inleiding.didactiek}
              onChange={(v) => updateLvf((l) => { l.inleiding.didactiek = v; })}
            />
          </div>
        </div>
      </Section>

      {/* Section: Kern — renders differently based on kernType */}
      <Section
        title="Kern"
        subtitle={config.kernType === 'simple' ? 'Eigen plattegrond, arrangementen' : 'Eigen plattegrond, instructiekern en belevingskernen'}
        isOpen={openSections.kern}
        onToggle={() => toggleSection('kern')}
        isComplete={sectionComplete('kern')}
      >
        <div className="space-y-6">
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Organisatie — plattegrond kern</h4>
            <PhasePlattegrondEditor
              lesson={lesson}
              sectionKey="kern"
              lvf={lvf}
              onUpdateLvf={updateLvf}
              venue={venue}
              venueDimensions={venueDimensions}
            />
          </div>

          {/* Arrangementen — works for both simple and split kern */}
          <div>
            <div className="mb-3 flex items-center justify-between">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500">
                {config.kernType === 'simple' ? 'Activiteit en methodiek' : 'Instructiekern'}
              </h4>
              <button
                type="button"
                onClick={() => updateLvf((l) => addArrangement(l.kern))}
                className="flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-200"
              >
                <Plus size={13} />
                Arrangement toevoegen
              </button>
            </div>
            <div className="space-y-4">
              {kernArrangementen.map((arr, idx) => (
                <div key={arr.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="text-xs font-bold text-slate-700">{arr.label}</p>
                    {kernArrangementen.length > 1 && (
                      <button
                        type="button"
                        onClick={() => updateLvf((l) => removeArrangement(l.kern, arr.id))}
                        className="flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                      >
                        <Trash2 size={12} />
                        Verwijder
                      </button>
                    )}
                  </div>
                  <ActiviteitEditor
                    value={arr}
                    onChange={(v) => updateLvf((l) => {
                      const arrs = getKernArrangementen(l.kern);
                      if (arrs[idx]) Object.assign(arrs[idx], v);
                    })}
                  />
                </div>
              ))}
            </div>

            {/* Didactiek for kern */}
            <div className="mt-4">
              <p className="mb-2 text-xs font-bold text-slate-700">
                {config.kernType === 'simple' ? 'Didactiek' : 'Didactiek instructiekern'}
              </p>
              <DidactiekEditor
                value={config.kernType === 'simple' ? lvf.kern.didactiek : lvf.kern.instructiekern.didactiek}
                onChange={(v) => updateLvf((l) => {
                  if (config.kernType === 'simple') {
                    l.kern.didactiek = v;
                  } else {
                    l.kern.instructiekern.didactiek = v;
                  }
                })}
              />
            </div>
          </div>

          {/* Belevingskernen — only for split kern type (N2/N3/N4) */}
          {config.kernType === 'split' && lvf.kern.belevingskernen?.map((bev, idx) => (
            <div key={bev.id}>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">{bev.label}</h4>
              <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                <ActiviteitEditor
                  value={bev.activiteitMethodiek}
                  onChange={(v) => updateLvf((l) => {
                    l.kern.belevingskernen[idx].activiteitMethodiek = v;
                  })}
                />
                <div className="mt-4">
                  <p className="mb-2 text-xs font-bold text-slate-700">Didactiek</p>
                  <DidactiekEditor
                    value={bev.didactiek}
                    onChange={(v) => updateLvf((l) => {
                      l.kern.belevingskernen[idx].didactiek = v;
                    })}
                  />
                </div>
              </div>
            </div>
          ))}
        </div>
      </Section>

      {/* Section: Afsluiting */}
      <Section
        title="Afsluiting"
        subtitle="Eigen plattegrond, activiteit en methodiek, didactiek"
        isOpen={openSections.afsluiting}
        onToggle={() => toggleSection('afsluiting')}
        isComplete={sectionComplete('afsluiting')}
      >
        <div className="space-y-6">
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Organisatie — plattegrond afsluiting</h4>
            <PhasePlattegrondEditor
              lesson={lesson}
              sectionKey="afsluiting"
              lvf={lvf}
              onUpdateLvf={updateLvf}
              venue={venue}
              venueDimensions={venueDimensions}
            />
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Activiteit en methodiek — Wat doet de leerling?</h4>
            <ActiviteitEditor
              value={lvf.afsluiting.activiteitMethodiek}
              onChange={(v) => updateLvf((l) => { l.afsluiting.activiteitMethodiek = v; })}
            />
          </div>
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">Didactiek — Wat doet de docent?</h4>
            <DidactiekEditor
              value={lvf.afsluiting.didactiek}
              onChange={(v) => updateLvf((l) => { l.afsluiting.didactiek = v; })}
            />
          </div>
        </div>
      </Section>

      {/* Section: Persoonlijk doel — SVS based, format-specific criteria */}
      <Section
        title="Persoonlijk doel"
        subtitle={`Kies een beroepsbekwaamheid uit het ${config.svsLabel}`}
        isOpen={openSections.persoonlijk}
        onToggle={() => toggleSection('persoonlijk')}
        isComplete={sectionComplete('persoonlijk')}
      >
        <div className="space-y-4">
          <Field label={`Beroepsbekwaamheid (${config.svsLabel})`}>
            <select
              value={lvf.persoonlijkDoel.beroepsbekwaamheidId}
              onChange={(e) => updateLvf((l) => {
                l.persoonlijkDoel.beroepsbekwaamheidId = e.target.value;
                l.persoonlijkDoel.criterion = '';
              })}
              className="w-full rounded-lg border-slate-200 text-sm shadow-sm focus:border-blue-400 focus:ring-blue-400"
            >
              <option value="">Kies een beroepsbekwaamheid...</option>
              {svsCriteria.map((b) => (
                <option key={b.id} value={b.id}>{b.naam}</option>
              ))}
            </select>
          </Field>

          {selectedBeroepsbekwaamheid && (
            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
              <p className="mb-1 text-xs font-bold text-slate-700">{selectedBeroepsbekwaamheid.naam}</p>
              <p className="mb-3 text-[10px] text-slate-400">{selectedBeroepsbekwaamheid.dimensie}</p>
              <Field label="Criterion">
                <select
                  value={lvf.persoonlijkDoel.criterion}
                  onChange={(e) => updateLvf((l) => { l.persoonlijkDoel.criterion = e.target.value; })}
                  className="w-full rounded-lg border-slate-200 text-sm shadow-sm focus:border-blue-400 focus:ring-blue-400"
                >
                  <option value="">Kies een criterion...</option>
                  {selectedBeroepsbekwaamheid.criteria.map((c, i) => (
                    <option key={i} value={c}>{c}</option>
                  ))}
                </select>
              </Field>
            </div>
          )}

          <Field label="Beschrijving van het persoonlijke doel">
            <TextArea
              value={lvf.persoonlijkDoel.beschrijving}
              onChange={(v) => updateLvf((l) => { l.persoonlijkDoel.beschrijving = v; })}
              placeholder="Schrijf concreet op hoe je dit wilt realiseren..."
              rows={4}
            />
          </Field>
        </div>
      </Section>

      {/* Section: Feedback en reflectie */}
      <Section
        title="Feedback en weekreflectie"
        subtitle="Verwerking feedback en reflectie op persoonlijk doel"
        isOpen={openSections.reflectie}
        onToggle={() => toggleSection('reflectie')}
        isComplete={false}
      >
        <div className="space-y-4">
          <Field label="Feedback werkplekbegeleider en/of stagebezoek HAN-docent">
            <TextArea
              value={lvf.feedback.feedbackText}
              onChange={(v) => updateLvf((l) => { l.feedback.feedbackText = v; })}
              placeholder="Welke feedback is gegeven op jouw persoonlijke doel?"
              rows={3}
            />
          </Field>
          <Field label="Reflectiemodel">
            <Select
              value={lvf.weekreflectie.reflectiemodel}
              onChange={(v) => updateLvf((l) => { l.weekreflectie.reflectiemodel = v; })}
              options={REFLECTIE_MODELLEN}
              placeholder="Maak een keuze"
            />
          </Field>
          <Field label="Weekreflectie persoonlijk doel">
            <TextArea
              value={lvf.weekreflectie.reflectieText}
              onChange={(v) => updateLvf((l) => { l.weekreflectie.reflectieText = v; })}
              placeholder="Reflecteer de voortgang met behulp van het gekozen reflectiemodel..."
              rows={4}
            />
          </Field>
          <Field label="Bronnenlijst">
            <TextArea
              value={lvf.bronnenlijst.bronnen.join('\n')}
              onChange={(v) => updateLvf((l) => { l.bronnenlijst.bronnen = v.split('\n'); })}
              placeholder="Eén bron per regel..."
              rows={3}
            />
          </Field>
        </div>
      </Section>
    </div>
  );
};

export default LvfWorkflow;
