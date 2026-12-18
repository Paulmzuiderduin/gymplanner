import React, { useEffect, useRef, useState } from 'react';
import {
  Calendar,
  FileText,
  FolderPlus,
  LayoutTemplate,
  Move3D,
  Sparkles,
} from 'lucide-react';
import PlannerTab from './plattegrond/PlannerTab';
import LvfWorkflow from './lvf/LvfWorkflow';
import { exportLvfAsPdf } from './lvf/lvfExport';
import { createEmptyData, createLesson, createSampleData } from './dataModel';
import { generateBeweegdoelen } from './goalGenerator';
import { storage } from './storage';
import { venueLookup } from './plattegrond/venueLines';
import { formatLessonDate } from './calculations';

const TABS = [
  { id: 'planner', label: 'Plattegrond', icon: Move3D },
  { id: 'lvf', label: 'Lesvoorbereiding (LVF)', icon: FileText },
  { id: 'goals', label: 'Beweegdoelen', icon: Sparkles },
];

const clone = (value) => {
  if (typeof structuredClone === 'function') return structuredClone(value);
  return JSON.parse(JSON.stringify(value));
};

const App = () => {
  const [data, setData] = useState(createEmptyData());
  const [loading, setLoading] = useState(true);
  const [activeLessonId, setActiveLessonId] = useState('');
  const [activeTab, setActiveTab] = useState('planner');
  const [toast, setToast] = useState('');
  const [exporting, setExporting] = useState(false);
  const toastTimerRef = useRef(null);
  const overzichtRefs = useRef({});

  // -------------------------------------------------------------------------
  // Data loading & persistence
  // -------------------------------------------------------------------------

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
    };
  }, []);

  useEffect(() => {
    if (loading) return;
    storage.save(data);
  }, [data, loading]);

  useEffect(() => {
    if (data.lessons.length > 0 && !data.lessons.find((l) => l.id === activeLessonId)) {
      setActiveLessonId(data.lessons[0].id);
    }
  }, [activeLessonId, data.lessons]);

  // -------------------------------------------------------------------------
  // Helpers
  // -------------------------------------------------------------------------

  const showToast = (message) => {
    setToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(''), 2400);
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
    const lesson = createLesson();
    setData((current) => ({
      ...clone(current),
      lessons: [lesson, ...current.lessons],
      lastUpdated: new Date().toISOString(),
    }));
    setActiveLessonId(lesson.id);
    setActiveTab('planner');
    showToast('Nieuwe les gestart');
  };

  const loadSample = () => {
    const sample = createSampleData();
    setData(sample);
    setActiveLessonId(sample.lessons[0].id);
    setActiveTab('planner');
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
    const duplicate = createLesson({
      ...clone(currentLesson),
      id: undefined, // let createLesson generate a new id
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

  // -------------------------------------------------------------------------
  // LVF PDF Export
  // -------------------------------------------------------------------------

  const handleExportPdf = async () => {
    if (!currentLesson?.lvf) return;
    setExporting(true);
    showToast('PDF genereren...');
    try {
      await exportLvfAsPdf({
        lesson: currentLesson,
        lvf: currentLesson.lvf,
        overzichtElements: overzichtRefs.current,
      });
      showToast('PDF gedownload');
    } catch (error) {
      console.error('Export failed:', error);
      showToast('Export mislukt — probeer opnieuw');
    } finally {
      setExporting(false);
    }
  };

  // -------------------------------------------------------------------------
  // Goals tab (simplified — reuses existing goalGenerator)
  // -------------------------------------------------------------------------

  const handleGenerateGoals = () => {
    if (!currentLesson) return;
    const output = generateBeweegdoelen({
      ...currentLesson.goalInput,
      schoolType: currentLesson.schoolType,
      classLabel: currentLesson.classLabel,
      activity: currentLesson.activity,
    });
    updateCurrentLesson((lesson) => {
      lesson.goalOutput = output;
      // Also copy to LVF beweegdoel
      if (lesson.lvf) {
        lesson.lvf.leerlijnEnBeweegdoel.beweegdoel = {
          onderGemiddelde: output.underAverage,
          gemiddelde: output.average,
          bovenGemiddelde: output.aboveAverage,
        };
      }
    });
    showToast('Beweegdoelen gegenereerd en gekoppeld aan LVF');
  };

  // -------------------------------------------------------------------------
  // Render
  // -------------------------------------------------------------------------

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 text-sm text-slate-500">
        Planner laden...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-[1600px] flex-wrap items-center justify-between gap-4 px-4 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.25em] text-slate-400">
              Lichamelijke Opvoeding · HAN
            </p>
            <h1 className="mt-0.5 text-xl font-extrabold tracking-tight text-slate-900">
              Lesvoorbereiding & Plattegrond
            </h1>
          </div>
          <div className="flex flex-wrap gap-2">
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
          </div>
        </div>
      </header>

      <main className="mx-auto grid max-w-[1600px] gap-6 px-4 py-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        {/* Sidebar: lesson list */}
        <aside className="space-y-4">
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
                      onClick={() => setActiveLessonId(lesson.id)}
                      className={`w-full rounded-xl border px-3 py-2.5 text-left transition ${
                        isActive
                          ? 'border-slate-900 bg-slate-900 text-white'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      <p className="truncate text-sm font-semibold">{lesson.title}</p>
                      <p className={`mt-0.5 text-xs ${isActive ? 'text-white/60' : 'text-slate-400'}`}>
                        {formatLessonDate(lesson.date)} · {venue?.nameNl}
                      </p>
                    </button>
                  );
                })
              ) : (
                <p className="py-4 text-center text-xs text-slate-400">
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
                    className="rounded-lg border-slate-200 text-sm"
                  />
                </label>
                <label className="grid gap-1 text-xs font-medium text-slate-600">
                  Datum
                  <input
                    type="date"
                    value={currentLesson.date}
                    onChange={(e) => updateCurrentLesson((l) => { l.date = e.target.value; })}
                    className="rounded-lg border-slate-200 text-sm"
                  />
                </label>
                <label className="grid gap-1 text-xs font-medium text-slate-600">
                  Klas
                  <input
                    value={currentLesson.classLabel}
                    onChange={(e) => updateCurrentLesson((l) => { l.classLabel = e.target.value; })}
                    className="rounded-lg border-slate-200 text-sm"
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

        {/* Main content */}
        <section className="min-w-0 space-y-5">
          {/* Tab bar */}
          <div className="flex flex-wrap gap-2">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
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

          {/* Tab content */}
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
                <PlannerTab
                  lesson={currentLesson}
                  onUpdateLesson={updateCurrentLesson}
                  showToast={showToast}
                />
              )}

              {activeTab === 'lvf' && (
                <LvfWorkflow
                  lesson={currentLesson}
                  onUpdateLesson={updateCurrentLesson}
                  onExportPdf={handleExportPdf}
                />
              )}

              {activeTab === 'goals' && (
                <div className="space-y-5">
                  <div className="rounded-2xl border border-slate-200 bg-white p-5">
                    <div className="flex items-center justify-between">
                      <div>
                        <h3 className="text-sm font-bold text-slate-900">Beweegdoelen generator</h3>
                        <p className="mt-0.5 text-xs text-slate-500">
                          Genereer gedifferentieerde doelen op basis van de activiteit
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={handleGenerateGoals}
                        className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-700"
                      >
                        <Sparkles size={15} />
                        Genereer
                      </button>
                    </div>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                      <label className="grid gap-1.5 text-xs font-medium text-slate-600">
                        Activiteit
                        <input
                          value={currentLesson.activity}
                          onChange={(e) => updateCurrentLesson((l) => { l.activity = e.target.value; })}
                          className="rounded-lg border-slate-200 text-sm"
                          placeholder="Bijvoorbeeld: basketbal"
                        />
                      </label>
                      <label className="grid gap-1.5 text-xs font-medium text-slate-600">
                        Klas
                        <input
                          value={currentLesson.classLabel}
                          onChange={(e) => updateCurrentLesson((l) => { l.classLabel = e.target.value; })}
                          className="rounded-lg border-slate-200 text-sm"
                        />
                      </label>
                    </div>
                    <label className="mt-4 grid gap-1.5 text-xs font-medium text-slate-600">
                      Prompt (optioneel)
                      <textarea
                        value={currentLesson.goalInput.prompt}
                        onChange={(e) => updateCurrentLesson((l) => { l.goalInput.prompt = e.target.value; })}
                        rows={3}
                        className="rounded-lg border-slate-200 text-sm"
                        placeholder="Bijvoorbeeld: Ik wil dat leerlingen de setshot kunnen uitvoeren..."
                      />
                    </label>
                  </div>

                  {currentLesson.goalOutput.baseGoal && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5">
                      <h3 className="text-sm font-bold text-slate-900">Gegenereerde doelen</h3>
                      <div className="mt-4 space-y-4">
                        <div className="rounded-xl bg-slate-50 p-4">
                          <p className="text-xs font-bold text-slate-500">Basisdoel</p>
                          <p className="mt-1 text-sm text-slate-700">{currentLesson.goalOutput.baseGoal}</p>
                        </div>
                        <div className="grid gap-3 sm:grid-cols-3">
                          <div className="rounded-xl bg-blue-50 p-3">
                            <p className="text-xs font-bold text-blue-600">Onder gemiddeld</p>
                            <p className="mt-1 text-xs text-slate-600">{currentLesson.goalOutput.underAverage}</p>
                          </div>
                          <div className="rounded-xl bg-green-50 p-3">
                            <p className="text-xs font-bold text-green-600">Gemiddeld</p>
                            <p className="mt-1 text-xs text-slate-600">{currentLesson.goalOutput.average}</p>
                          </div>
                          <div className="rounded-xl bg-amber-50 p-3">
                            <p className="text-xs font-bold text-amber-600">Boven gemiddeld</p>
                            <p className="mt-1 text-xs text-slate-600">{currentLesson.goalOutput.aboveAverage}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </>
          )}
        </section>
      </main>

      {/* Toast */}
      {toast && (
        <div className="fixed bottom-5 right-5 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white shadow-2xl">
          {toast}
        </div>
      )}

      {/* Exporting overlay */}
      {exporting && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50">
          <div className="rounded-2xl bg-white px-8 py-6 text-center shadow-2xl">
            <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-slate-900" />
            <p className="mt-3 text-sm font-semibold text-slate-700">PDF genereren...</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default App;
