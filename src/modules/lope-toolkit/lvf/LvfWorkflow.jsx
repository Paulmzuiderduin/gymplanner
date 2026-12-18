import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronRight,
  Download,
  FileText,
  Check,
  Circle,
} from 'lucide-react';
import Overzichtstekening from '../plattegrond/Overzichtstekening';
import { inventoryLookup } from '../inventory';
import { venueLookup, VENUE_TEMPLATES } from '../plattegrond/venueLines';
import {
  VERSCHIJNINGSVORMEN,
  DIDACTISCHE_ROLLEN,
  KENMERKEN,
  ONDERWIJS_TYPES,
  LEERLIJNEN_PO,
  LEERLIJNEN_VO,
  DOELDOMEINEN,
  REFLECTIE_MODELLEN,
  SVS_VAARDIGHEDEN,
  STROM_LETTERS,
  LVF_FORMATS,
  getLvfCompletion,
  getSectionPlacements,
} from './lvfDataModel';

/**
 * LvfWorkflow — structured lesson preparation form (LVF Hoofdfase-2 N3).
 *
 * Maps each section of the HAN year-3 form to an editable module.
 * Sections with "Organisatie" include an Overzichtstekening (plattegrond + legenda + materialen).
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

// ---------------------------------------------------------------------------
// Collapsible section wrapper
// ---------------------------------------------------------------------------

const Section = ({ id, title, subtitle, isOpen, onToggle, isComplete, children }) => (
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
      {STROM_LETTERS.map(({ letter, label: letterLabel }, idx) => {
        const key = letter === 'O' ? `O${idx === 3 ? '1' : '2'}` : letter;
        return (
          <label key={key} className="grid gap-1">
            <span className="text-[10px] font-bold text-slate-500" title={letterLabel}>
              {letter} — {letterLabel.split(' / ')[0]}
            </span>
            <input
              value={value?.[key] || ''}
              onChange={(e) => onChange({ ...value, [key]: e.target.value })}
              className="rounded-md border-slate-200 text-xs"
              placeholder="..."
            />
          </label>
        );
      })}
    </div>
    <p className="mt-1.5 text-[10px] text-slate-400">Omschrijf alleen de gebruikte letters</p>
  </div>
);

// ---------------------------------------------------------------------------
// Didactiek editor (beweegaanwijzingen + STROM)
// ---------------------------------------------------------------------------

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

// ---------------------------------------------------------------------------
// Activiteit & Methodiek editor
// ---------------------------------------------------------------------------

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
// Organisatie editor (with Overzichtstekening)
// ---------------------------------------------------------------------------

const OrganisatieEditor = ({
  lesson,
  sectionKey,
  lvf,
  onUpdateLvf,
  venue,
  venueDimensions,
}) => {
  const placements = getSectionPlacements(lesson, sectionKey);
  const organisatie = lvf[sectionKey]?.organisatie || { placementIds: [], notities: '' };

  // Get all lesson placement IDs for the selector
  const allPlacements = lesson.layoutPlacements || [];

  const togglePlacement = (placementId) => {
    const current = organisatie.placementIds || [];
    const next = current.includes(placementId)
      ? current.filter((id) => id !== placementId)
      : [...current, placementId];
    onUpdateLvf((l) => {
      l[sectionKey].organisatie.placementIds = next;
    });
  };

  return (
    <div className="space-y-4">
      {/* Placement selector */}
      {allPlacements.length > 0 && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3">
          <p className="mb-2 text-xs font-bold text-slate-700">
            Materialen voor deze organisatie
          </p>
          <p className="mb-2 text-[10px] text-slate-400">
            Selecteer welke materialen uit de plattegrond in deze fase worden gebruikt.
            Lege selectie = alle materialen tonen.
          </p>
          <div className="flex flex-wrap gap-1.5">
            {allPlacements.map((p) => {
              const item = inventoryLookup[p.inventoryItemId];
              if (!item) return null;
              const isSelected = !organisatie.placementIds?.length || organisatie.placementIds.includes(p.id);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => togglePlacement(p.id)}
                  className={`rounded-full px-2.5 py-1 text-[10px] font-semibold transition ${
                    isSelected
                      ? 'bg-slate-800 text-white'
                      : 'bg-slate-200 text-slate-500 hover:bg-slate-300'
                  }`}
                >
                  {item.nameNl}
                  {p.quantity > 1 ? ` (${p.quantity}×)` : ''}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Overzichtstekening preview */}
      <Overzichtstekening
        venue={venue}
        venueDimensions={venueDimensions}
        placements={placements}
        inventoryLookup={inventoryLookup}
        title={`Organisatie — ${sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1)}`}
      />

      <Field label="Organisatienotities (optioneel)">
        <TextArea
          value={organisatie.notities}
          onChange={(v) => onUpdateLvf((l) => { l[sectionKey].organisatie.notities = v; })}
          placeholder="Bijvoorbeeld: opstelling, looproutes, qruppindeling..."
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

  const venue = venueLookup[lesson.venueTemplateId] || VENUE_TEMPLATES[0];
  const venueDimensions = lesson.venueDimensions || venue.defaultDimensions;
  const completion = getLvfCompletion(lvf);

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

  const updateKenmerk = (key, value) => {
    updateLvf((l) => { l.meta.kenmerken[key] = value; });
  };

  const sectionComplete = (id) => {
    return completion.sections.find((s) => s.id === id)?.complete || false;
  };

  return (
    <div className="space-y-4">
      {/* Format selector */}
      <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-slate-400">
          Kies je LVF-formaat
        </p>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {LVF_FORMATS.map((format) => {
            const isActive = lvf.format === format.id;
            const isAvailable = format.available;
            return (
              <button
                key={format.id}
                type="button"
                disabled={!isAvailable}
                onClick={() => {
                  if (isAvailable && !isActive) {
                    updateLvf((l) => {
                      l.format = format.id;
                      l.formatLabel = `${format.label} (jaar ${format.year})`;
                    });
                  }
                }}
                className={`rounded-xl border p-3 text-left transition ${
                  isActive
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : isAvailable
                      ? 'border-slate-200 bg-white text-slate-700 hover:border-slate-400'
                      : 'cursor-not-allowed border-slate-100 bg-slate-50 text-slate-300'
                }`}
                title={format.description}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold">{format.label}</span>
                  {isActive && <Check size={14} className="shrink-0" />}
                </div>
                <p className={`mt-1 text-[10px] ${isActive ? 'text-white/60' : isAvailable ? 'text-slate-400' : 'text-slate-300'}`}>
                  Jaar {format.year} {isAvailable ? '' : '· binnenkort'}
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
          {/* Progress bar */}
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
        id="meta"
        title="Algemene gegevens"
        subtitle="Student, klas, datum, verschijningsvorm en didactische rol"
        isOpen={openSections.meta}
        onToggle={() => toggleSection('meta')}
        isComplete={sectionComplete('meta')}
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Naam student">
            <TextInput
              value={lvf.meta.studentName}
              onChange={(v) => updateMeta('studentName', v)}
              placeholder="Je naam"
            />
          </Field>
          <Field label="LVF voor klas">
            <TextInput
              value={lvf.meta.classLabel}
              onChange={(v) => updateMeta('classLabel', v)}
              placeholder="Bijvoorbeeld: 2 vwo"
            />
          </Field>
          <Field label="Datum les">
            <TextInput
              type="date"
              value={lvf.meta.lessonDate}
              onChange={(v) => updateMeta('lessonDate', v)}
            />
          </Field>
          <Field label="Verschijningsvorm">
            <Select
              value={lvf.meta.verschijningsvorm}
              onChange={(v) => updateMeta('verschijningsvorm', v)}
              options={VERSCHIJNINGSVORMEN}
              placeholder="Kies een VV"
            />
          </Field>
          <Field label="Didactische rol">
            <Select
              value={lvf.meta.didactischeRol}
              onChange={(v) => updateMeta('didactischeRol', v)}
              options={DIDACTISCHE_ROLLEN}
              placeholder="Kies een rol"
            />
          </Field>
        </div>

        <div className="mt-4">
          <p className="mb-2 text-xs font-bold text-slate-700">Kenmerken verschijningsvormen</p>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {VERSCHIJNINGSVORMEN.map((vv) => (
              <Field key={vv} label={vv}>
                <Select
                  value={lvf.meta.kenmerken[vv] || ''}
                  onChange={(v) => updateKenmerk(vv, v)}
                  options={KENMERKEN}
                  placeholder="Kies een kenmerk"
                />
              </Field>
            ))}
          </div>
        </div>
      </Section>

      {/* Section: Leerlijn en beweegdoel */}
      <Section
        id="leerlijn"
        title="Leerlijn en beweegdoel"
        subtitle="Onderwijstype, leerlijn, gedifferentieerde beweegdoelen"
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

          <Field label="Doelstelling doeldomein">
            <Select
              value={lvf.leerlijnEnBeweegdoel.doelstellingDoeldomein}
              onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.doelstellingDoeldomein = v; })}
              options={DOELDOMEINEN}
            />
          </Field>

          <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <p className="mb-3 text-xs font-bold text-slate-700">Beweegdoel (gedifferentieerd)</p>
            <div className="space-y-3">
              <Field label="Onder gemiddelde beweger">
                <TextArea
                  value={lvf.leerlijnEnBeweegdoel.beweegdoel.onderGemiddelde}
                  onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.beweegdoel.onderGemiddelde = v; })}
                  rows={2}
                />
              </Field>
              <Field label="Gemiddelde beweger">
                <TextArea
                  value={lvf.leerlijnEnBeweegdoel.beweegdoel.gemiddelde}
                  onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.beweegdoel.gemiddelde = v; })}
                  rows={2}
                />
              </Field>
              <Field label="Boven gemiddelde beweger">
                <TextArea
                  value={lvf.leerlijnEnBeweegdoel.beweegdoel.bovenGemiddelde}
                  onChange={(v) => updateLvf((l) => { l.leerlijnEnBeweegdoel.beweegdoel.bovenGemiddelde = v; })}
                  rows={2}
                />
              </Field>
            </div>
          </div>
        </div>
      </Section>

      {/* Section: Inleiding */}
      <Section
        id="inleiding"
        title="Inleiding"
        subtitle="Organisatie, activiteit en methodiek, didactiek"
        isOpen={openSections.inleiding}
        onToggle={() => toggleSection('inleiding')}
        isComplete={sectionComplete('inleiding')}
      >
        <div className="space-y-6">
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Organisatie
            </h4>
            <OrganisatieEditor
              lesson={lesson}
              sectionKey="inleiding"
              lvf={lvf}
              onUpdateLvf={updateLvf}
              venue={venue}
              venueDimensions={venueDimensions}
            />
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Activiteit en methodiek — Wat doet de leerling?
            </h4>
            <ActiviteitEditor
              value={lvf.inleiding.activiteitMethodiek}
              onChange={(v) => updateLvf((l) => { l.inleiding.activiteitMethodiek = v; })}
            />
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Didactiek — Wat doet de docent?
            </h4>
            <DidactiekEditor
              value={lvf.inleiding.didactiek}
              onChange={(v) => updateLvf((l) => { l.inleiding.didactiek = v; })}
            />
          </div>
        </div>
      </Section>

      {/* Section: Kern */}
      <Section
        id="kern"
        title="Kern"
        subtitle="Organisatie, instructiekern (3 arrangementen), belevingskernen"
        isOpen={openSections.kern}
        onToggle={() => toggleSection('kern')}
        isComplete={sectionComplete('kern')}
      >
        <div className="space-y-6">
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Organisatie — alle kernen
            </h4>
            <OrganisatieEditor
              lesson={lesson}
              sectionKey="kern"
              lvf={lvf}
              onUpdateLvf={updateLvf}
              venue={venue}
              venueDimensions={venueDimensions}
            />
          </div>

          {/* Instructiekern */}
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Instructiekern
            </h4>
            <div className="space-y-4">
              {lvf.kern.instructiekern.arrangementen.map((arr, idx) => (
                <div key={arr.id} className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                  <p className="mb-3 text-xs font-bold text-slate-700">{arr.label}</p>
                  <ActiviteitEditor
                    value={arr}
                    onChange={(v) => updateLvf((l) => {
                      Object.assign(l.kern.instructiekern.arrangementen[idx], v);
                    })}
                  />
                </div>
              ))}
            </div>
            <div className="mt-4">
              <p className="mb-2 text-xs font-bold text-slate-700">Didactiek instructiekern</p>
              <DidactiekEditor
                value={lvf.kern.instructiekern.didactiek}
                onChange={(v) => updateLvf((l) => { l.kern.instructiekern.didactiek = v; })}
              />
            </div>
          </div>

          {/* Belevingskernen */}
          {lvf.kern.belevingskernen.map((bev, idx) => (
            <div key={bev.id}>
              <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
                {bev.label}
              </h4>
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
        id="afsluiting"
        title="Afsluiting"
        subtitle="Organisatie, activiteit en methodiek, didactiek"
        isOpen={openSections.afsluiting}
        onToggle={() => toggleSection('afsluiting')}
        isComplete={sectionComplete('afsluiting')}
      >
        <div className="space-y-6">
          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Organisatie
            </h4>
            <OrganisatieEditor
              lesson={lesson}
              sectionKey="afsluiting"
              lvf={lvf}
              onUpdateLvf={updateLvf}
              venue={venue}
              venueDimensions={venueDimensions}
            />
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Activiteit en methodiek — Wat doet de leerling?
            </h4>
            <ActiviteitEditor
              value={lvf.afsluiting.activiteitMethodiek}
              onChange={(v) => updateLvf((l) => { l.afsluiting.activiteitMethodiek = v; })}
            />
          </div>

          <div>
            <h4 className="mb-3 text-xs font-bold uppercase tracking-wider text-slate-500">
              Didactiek — Wat doet de docent?
            </h4>
            <DidactiekEditor
              value={lvf.afsluiting.didactiek}
              onChange={(v) => updateLvf((l) => { l.afsluiting.didactiek = v; })}
            />
          </div>
        </div>
      </Section>

      {/* Section: Persoonlijk doel */}
      <Section
        id="persoonlijk"
        title="Persoonlijk doel"
        subtitle="Vaardigheid uit SVS of lesobservatieformulier"
        isOpen={openSections.persoonlijk}
        onToggle={() => toggleSection('persoonlijk')}
        isComplete={sectionComplete('persoonlijk')}
      >
        <div className="space-y-4">
          <Field label="Vaardigheid (SVS / lesobservatieformulier)">
            <Select
              value={lvf.persoonlijkDoel.vaardigheid}
              onChange={(v) => updateLvf((l) => { l.persoonlijkDoel.vaardigheid = v; })}
              options={SVS_VAARDIGHEDEN}
            />
          </Field>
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
        id="reflectie"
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
              placeholder=" Welke feedback is gegeven op jouw persoonlijke doel?"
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
