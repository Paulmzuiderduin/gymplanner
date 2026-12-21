import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  FileText,
  FolderPlus,
  Move3D,
  PenTool,
} from 'lucide-react';
import PlannerTab from './plattegrond/PlannerTab';
import StandalonePlanner from './plattegrond/StandalonePlanner';
import FeedbackButton from './FeedbackButton';
import LvfWorkflow, { DEFAULT_LVF_OPEN_SECTIONS } from './lvf/LvfWorkflow';
import { createEmptyData, createLesson, createSampleData } from './dataModel';
import { storage } from './storage';
import { venuePreferences } from './venuePreferences';
import { venueLookup } from './plattegrond/venueLines';
import { formatLessonDate } from './calculations';
import {
  normalizePlannerPhase,
  readPlannerPhase,
  storePlannerPhase,
} from '../../navigation.js';

const TABS = [
  { id: 'planner', label: 'Plattegrond', icon: Move3D },
  { id: 'lvf', label: 'Lesvoorbereiding (LVF)', icon: FileText },
];

const clone = (value) => {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
};

const App = ({
  initialStandalone = false,
  initialTab = 'planner',
  activeTab: controlledActiveTab,
  showStandalone: controlledShowStandalone,
  onActiveTabChange,
  onShowStandaloneChange,
  onHome,
}) => {
  const [data, setData] = useState(createEmptyData());
  const [loading, setLoading] = useState(true);
  const [activeLessonId, setActiveLessonId] = useState('');
  const [internalActiveTab, setInternalActiveTab] = useState(initialTab);
  const [internalShowStandalone, setInternalShowStandalone] = useState(initialStandalone);
  const activeTab = controlledActiveTab ?? internalActiveTab;
  const showStandalone = controlledShowStandalone ?? internalShowStandalone;
  const [toast, setToast] = useState('');
  const [actionError, setActionError] = useState('');
  const [saveError, setSaveError] = useState('');
  const [exporting, setExporting] = useState(null); // null | 'pdf' | 'docx'
  const [plannerPhase, setInternalPlannerPhase] = useState(() => readPlannerPhase());
  const [lvfOpenSections, setLvfOpenSections] = useState(() => ({
    ...DEFAULT_LVF_OPEN_SECTIONS,
  }));
  const toastTimerRef = useRef(null);
  const saveTimerRef = useRef(null);
  const exportDialogRef = useRef(null);

  const setPlannerPhase = (next) => {
    const value = normalizePlannerPhase(
      typeof next === 'function' ? next(plannerPhase) : next,
    );
    setInternalPlannerPhase(value);
    storePlannerPhase(value);
  };

  const setActiveTab = (next) => {
    const value = typeof next === 'function' ? next(activeTab) : next;
    if (controlledActiveTab === undefined) setInternalActiveTab(value);
    onActiveTabChange?.(value);
  };

  const setShowStandalone = (next) => {
    const value = typeof next === 'function' ? next(showStandalone) : next;
    if (controlledShowStandalone === undefined) setInternalShowStandalone(value);
    onShowStandaloneChange?.(value);
  };

  const saveData = async (value) => {
    try {
      await storage.save(value);
      setSaveError('');
    } catch (error) {
      console.error('Autosave failed:', error);
      setSaveError('Wijzigingen konden niet worden opgeslagen. Controleer de opslagruimte en probeer opnieuw.');
    }
  };

  useEffect(() => {
    let mounted = true;
    storage.load().then((loaded) => {
      if (!mounted) return;
      setData(loaded);
      setActiveLessonId(loaded.lessons[0]?.id || '');
      setLoading(false);
    });
    return () => {
      mounted = false;
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    // Debounce autosave (500ms) om excessieve localStorage writes te voorkomen
    if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    saveTimerRef.current = window.setTimeout(() => {
      saveData(data);
    }, 500);
    return () => {
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
    };
  }, [data, loading]);

  useEffect(() => {
    if (data.lessons.length > 0 && !data.lessons.find((l) => l.id === activeLessonId)) {
      setActiveLessonId(data.lessons[0].id);
    }
  }, [activeLessonId, data.lessons]);

  const showToast = (message) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2400);
  };

  const showError = (message) => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setToast('');
    setActionError(message);
  };

  const updateData = (updater) => {
    setData((current) => {
      const next = clone(current);
      updater(next);
      next.lastUpdated = new Date().toISOString();
      return next;
    });
  };

  const currentLesson = data.lessons.find((l) => l.id === activeLessonId) || null;
  const venuePreferencesKey = currentLesson
    ? JSON.stringify({
        venueTemplateId: currentLesson.venueTemplateId,
        venueDimensions: currentLesson.venueDimensions,
        activeLineModes: currentLesson.activeLineModes,
      })
    : '';

  useEffect(() => {
    if (!currentLesson || !venuePreferencesKey) return;
    // Save only when the actual venue settings change, never inside a state
    // updater and not on every title/date/class keystroke.
    venuePreferences.save({
      venueTemplateId: currentLesson.venueTemplateId,
      venueDimensions: currentLesson.venueDimensions,
      activeLineModes: currentLesson.activeLineModes,
    });
  }, [venuePreferencesKey]);

  useEffect(() => {
    if (!exporting) return undefined;
    const previousActiveElement = document.activeElement;
    const dialog = exportDialogRef.current;
    const focusableSelector = [
      'button:not([disabled])',
      'a[href]',
      'input:not([disabled])',
      'select:not([disabled])',
      'textarea:not([disabled])',
      '[tabindex]:not([tabindex="-1"])',
    ].join(',');
    const getFocusable = () => Array.from(dialog?.querySelectorAll(focusableSelector) || []);
    const focusDialog = () => dialog?.focus();

    focusDialog();
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        // A busy export cannot be cancelled safely; keep focus in the dialog.
        event.preventDefault();
        focusDialog();
        return;
      }
      if (event.key !== 'Tab') return;
      const focusable = getFocusable();
      if (focusable.length === 0) {
        event.preventDefault();
        focusDialog();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog)) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (previousActiveElement && typeof previousActiveElement.focus === 'function') {
        previousActiveElement.focus();
      }
    };
  }, [exporting]);

  const updateCurrentLesson = (updater) => {
    if (!currentLesson) return;
    updateData((draft) => {
      const lesson = draft.lessons.find((l) => l.id === currentLesson.id);
      if (!lesson) return;
      updater(lesson);
      lesson.updatedAt = new Date().toISOString();
    });
  };

  const createNewLesson = () => {
    try {
      // Laad opgeslagen zaalvoorkeuren als default voor nieuwe lessen
      const prefs = venuePreferences.load();
      const overrides = {};
      if (prefs?.venueTemplateId && venueLookup[prefs.venueTemplateId]) {
        overrides.venueTemplateId = prefs.venueTemplateId;
        if (prefs.venueDimensions) overrides.venueDimensions = prefs.venueDimensions;
        if (prefs.activeLineModes) overrides.activeLineModes = prefs.activeLineModes;
      }
      const lesson = createLesson(overrides);
      setData((current) => ({
        ...clone(current),
        lessons: [lesson, ...current.lessons],
        lastUpdated: new Date().toISOString(),
      }));
      setActiveLessonId(lesson.id);
      setActiveTab('planner');
      setShowStandalone(false);
      showToast(prefs ? 'Nieuwe les gestart (met jouw zaalvoorkeuren)' : 'Nieuwe les gestart');
    } catch (error) {
      console.error('createNewLesson failed:', error);
      showError(`Fout bij nieuwe les: ${error.message}`);
    }
  };

  const loadSample = () => {
    if (data.lessons.length > 0 && !window.confirm('Dit vervangt alle bestaande lessen. Doorgaan?')) return;
    const sample = createSampleData();
    setData(sample);
    setActiveLessonId(sample.lessons[0].id);
    setActiveTab('planner');
    setShowStandalone(false);
    showToast('Voorbeeldles geladen');
  };

  const deleteCurrentLesson = () => {
    if (!currentLesson) return;
    if (!window.confirm('Deze les verwijderen?')) return;
    updateData((draft) => {
      draft.lessons = draft.lessons.filter((l) => l.id !== currentLesson.id);
    });
    showToast('Les verwijderd');
  };

  const duplicateCurrentLesson = () => {
    if (!currentLesson) return;
    const duplicateSource = clone(currentLesson);
    delete duplicateSource.id;
    const duplicate = createLesson({
      ...duplicateSource,
      title: `${currentLesson.title} kopie`,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    setData((current) => ({
      ...clone(current),
      lessons: [duplicate, ...current.lessons],
      lastUpdated: new Date().toISOString(),
    }));
    setActiveLessonId(duplicate.id);
    showToast('Les gedupliceerd');
  };

  const handleExportPdf = async () => {
    if (!currentLesson?.lvf) return;
    setExporting('pdf');
    showToast('PDF genereren...');
    try {
      const { exportLvfAsPdf } = await import('./lvf/lvfExport');
      const result = await exportLvfAsPdf({
        lesson: currentLesson,
        lvf: currentLesson.lvf,
      });
      const warningCount = result?.warnings?.length || 0;
      showToast(warningCount > 0
        ? `PDF gedownload met ${warningCount} plattegrond-waarschuwing${warningCount === 1 ? '' : 'en'}`
        : 'PDF gedownload');
    } catch (error) {
      console.error('Export failed:', error);
      showError('Export mislukt — probeer opnieuw');
    } finally {
      setExporting(null);
    }
  };

  const handleExportDocx = async () => {
    if (!currentLesson?.lvf) return;
    setExporting('docx');
    showToast('DOCX genereren...');
    try {
      const { exportLvfAsDocx } = await import('./lvf/lvfExportDocx');
      const result = await exportLvfAsDocx({
        lesson: currentLesson,
        lvf: currentLesson.lvf,
      });
      const warningCount = result?.warnings?.length || 0;
      showToast(warningCount > 0
        ? `DOCX gedownload met ${warningCount} plattegrond-waarschuwing${warningCount === 1 ? '' : 'en'}`
        : 'DOCX gedownload');
    } catch (error) {
      console.error('DOCX export failed:', error);
      showError('Export mislukt — probeer opnieuw');
    } finally {
      setExporting(null);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Planner laden...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-4">
          <a
            href="/"
            onClick={(event) => {
              if (onHome) {
                event.preventDefault();
                onHome();
              }
            }}
            className="flex items-center gap-3 rounded-xl text-left transition hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            aria-label="GymPlanner — terug naar startpagina"
            title="Terug naar startpagina"
          >
            <img src="/logo-mark.svg" alt="" className="h-11 w-11 shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-600">
                GymPlanner · Lichamelijke Opvoeding
              </p>
              <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900">
                Lesvoorbereiding & Plattegrond
              </h1>
            </div>
          </a>
          <div className="flex flex-wrap gap-2">
            {onHome && (
              <button
                type="button"
                onClick={onHome}
                className="flex items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-100"
              >
                <ArrowLeft size={15} />
                Landingspagina
              </button>
            )}
            <button
              type="button"
              onClick={() => setShowStandalone((v) => !v)}
              aria-pressed={showStandalone}
              className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                showStandalone
                  ? 'bg-slate-900 text-white hover:bg-slate-700'
                  : 'border border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
              title="Zelfstandig tekenprogramma — zonder les of LVF"
            >
              <PenTool size={15} />
              {showStandalone ? '← Terug naar lessen' : 'Tekenprogramma'}
            </button>
            <button
              type="button"
              onClick={createNewLesson}
              className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
            >
              <FolderPlus size={15} />
              Nieuwe les
            </button>
            <button
              type="button"
              onClick={loadSample}
              className="rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              Voorbeeld
            </button>
            <FeedbackButton />
            <FeedbackButton feature />
          </div>
        </div>
      </header>

      {showStandalone ? (
        /* Standalone tekenprogramma — full width, geen sidebar */
        <main className="mx-auto max-w-[1600px] px-4 py-6">
          <StandalonePlanner showToast={showToast} />
        </main>
      ) : (
        <main className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
          <aside className="order-2 space-y-4 lg:order-1">
            <div className="rounded-2xl border border-slate-200 bg-white p-4">
              <h2 className="text-sm font-bold text-slate-900">Lessen</h2>
              <div className="mt-3 space-y-2">
                {data.lessons.length > 0 ? (
                  data.lessons.map((lesson) => {
                    const venue = venueLookup[lesson.venueTemplateId];
                    const isActive = lesson.id === activeLessonId;
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        aria-current={isActive ? 'true' : undefined}
                        onClick={() => setActiveLessonId(lesson.id)}
                        className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
                          isActive
                            ? 'border-slate-900 bg-slate-900 text-white'
                            : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                        }`}
                      >
                        <p className="truncate text-sm font-semibold">{lesson.title}</p>
                        <p className={`mt-0.5 text-xs ${isActive ? 'text-white/60' : 'text-slate-600'}`}>
                          {formatLessonDate(lesson.date)} · {venue?.nameNl}
                        </p>
                      </button>
                    );
                  })
                ) : (
                  <p className="py-4 text-center text-xs text-slate-600">
                    Nog geen lessen.
                    <br />
                    Start een nieuwe les of laad het voorbeeld.
                  </p>
                )}
              </div>
            </div>

            {currentLesson && (
              <div className="rounded-2xl border border-slate-200 bg-white p-4">
                <h2 className="text-sm font-bold text-slate-900">Actieve les</h2>
                <div className="mt-3 space-y-2">
                  <label className="grid gap-1 text-xs font-medium text-slate-600">
                    Titel
                    <input
                      value={currentLesson.title}
                      onChange={(e) => updateCurrentLesson((l) => { l.title = e.target.value; })}
                      className="rounded-lg border-slate-300 text-sm"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-medium text-slate-600">
                    Datum
                    <input
                      type="date"
                      value={currentLesson.date}
                      onChange={(e) => updateCurrentLesson((l) => { l.date = e.target.value; })}
                      className="rounded-lg border-slate-300 text-sm"
                    />
                  </label>
                  <label className="grid gap-1 text-xs font-medium text-slate-600">
                    Klas
                    <input
                      value={currentLesson.classLabel}
                      onChange={(e) => updateCurrentLesson((l) => { l.classLabel = e.target.value; })}
                      className="rounded-lg border-slate-300 text-sm"
                    />
                  </label>
                  <div className="flex gap-2 pt-2">
                    <button
                      type="button"
                      onClick={duplicateCurrentLesson}
                      className="flex-1 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-600 hover:bg-slate-200"
                    >
                      Dupliceer
                    </button>
                    <button
                      type="button"
                      onClick={deleteCurrentLesson}
                      className="rounded-full bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-600 hover:bg-rose-100"
                    >
                      Verwijder
                    </button>
                  </div>
                </div>
              </div>
            )}
          </aside>

          <section className="order-1 min-w-0 space-y-5 lg:order-2">
            {data.lessons.length > 0 && (
              <label className="grid gap-1 text-xs font-semibold text-slate-600 lg:hidden">
                <span>Selecteer les</span>
                <select
                  aria-label="Selecteer les"
                  value={activeLessonId}
                  onChange={(event) => setActiveLessonId(event.target.value)}
                  className="w-full rounded-lg border-slate-300 bg-white text-sm"
                >
                  {data.lessons.map((lesson) => (
                    <option key={lesson.id} value={lesson.id}>
                      {lesson.title} — {formatLessonDate(lesson.date)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <div className="flex flex-wrap gap-2" role="tablist" aria-label="Hoofdsecties">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-controls={`panel-${tab.id}`}
                    tabIndex={active ? 0 : -1}
                    id={`tab-${tab.id}`}
                    onClick={() => setActiveTab(tab.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
                        e.preventDefault();
                        const idx = TABS.findIndex((t) => t.id === tab.id);
                        const next = e.key === 'ArrowRight'
                          ? TABS[(idx + 1) % TABS.length]
                          : TABS[(idx - 1 + TABS.length) % TABS.length];
                        setActiveTab(next.id);
                        document.getElementById(`tab-${next.id}`)?.focus();
                      }
                    }}
                    className={`flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition ${
                      active
                        ? 'bg-slate-900 text-white'
                        : 'bg-white text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Icon size={15} />
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {!currentLesson ? (
              <div className="rounded-2xl border border-slate-200 bg-white p-12 text-center">
                <Calendar size={36} className="mx-auto text-slate-300" />
                <p className="mt-3 text-sm text-slate-500">Geen les geselecteerd</p>
                <button
                  type="button"
                  onClick={createNewLesson}
                  className="mt-4 rounded-full bg-slate-900 px-5 py-2 text-sm font-semibold text-white"
                >
                  Nieuwe les starten
                </button>
              </div>
            ) : (
              <>
                {activeTab === 'planner' && (
                  <div role="tabpanel" id="panel-planner" aria-labelledby="tab-planner">
                    <PlannerTab
                      lesson={currentLesson}
                      onUpdateLesson={updateCurrentLesson}
                      showToast={showToast}
                      initialPhase={plannerPhase}
                      activePhase={plannerPhase}
                      onPhaseChange={setPlannerPhase}
                    />
                  </div>
                )}

                {activeTab === 'lvf' && (
                  <div role="tabpanel" id="panel-lvf" aria-labelledby="tab-lvf">
                    <LvfWorkflow
                      lesson={currentLesson}
                      onUpdateLesson={updateCurrentLesson}
                      onExportPdf={handleExportPdf}
                      onExportDocx={handleExportDocx}
                      exporting={exporting}
                      openSections={lvfOpenSections}
                      onOpenSectionsChange={setLvfOpenSections}
                      onGoToPlanner={(phase) => {
                        setPlannerPhase(phase || 'inleiding');
                        setActiveTab('planner');
                      }}
                    />
                  </div>
                )}
              </>
            )}
          </section>
        </main>
      )}

      {actionError && (
        <div
          role="alert"
          aria-live="assertive"
          className="fixed bottom-36 right-5 z-40 flex max-w-md items-center gap-3 rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm text-rose-700 shadow-lg"
        >
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError('')}
            aria-label="Foutmelding sluiten"
            className="shrink-0 rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white hover:bg-rose-700"
          >
            Sluiten
          </button>
        </div>
      )}

      {saveError && (
        <div
          role="alert"
          className="fixed bottom-20 right-5 z-40 flex max-w-md items-center gap-3 rounded-xl border border-rose-200 bg-white px-4 py-3 text-sm text-rose-700 shadow-lg"
        >
          <span>{saveError}</span>
          <button
            type="button"
            onClick={() => saveData(data)}
            className="shrink-0 rounded-full bg-rose-600 px-3 py-1 text-xs font-semibold text-white"
          >
            Opnieuw proberen
          </button>
        </div>
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-2xl"
        >
          {toast}
        </div>
      )}

      {exporting && (
        <div
          ref={exportDialogRef}
          role="dialog"
          aria-modal="true"
          aria-busy="true"
          aria-label={`${exporting === 'pdf' ? 'PDF' : 'DOCX'} genereren`}
          aria-describedby="export-dialog-description"
          tabIndex={-1}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 outline-none"
        >
          <div className="rounded-2xl bg-white px-8 py-6 text-center shadow-2xl">
            <p id="export-dialog-description" className="sr-only">
              Wacht tot de export is voltooid. Deze dialoog kan niet worden gesloten terwijl de export loopt.
            </p>
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
            <p className="mt-3 text-sm font-semibold text-slate-700">
              {exporting === 'pdf' ? 'PDF' : 'DOCX'} genereren...
            </p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
