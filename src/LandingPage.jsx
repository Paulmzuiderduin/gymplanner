import React from 'react';
import { ArrowRight, FileText, Map, PenTool } from 'lucide-react';
import FeedbackButton from './modules/lope-toolkit/FeedbackButton';

const steps = [
  {
    number: '1',
    title: 'Start een les',
    text: 'Kies een zaal of sportveld en vul de gegevens van je les in.',
  },
  {
    number: '2',
    title: 'Werk de LVF uit',
    text: 'Vul inleiding, kern en afsluiting in en maak een plattegrond per fase.',
  },
  {
    number: '3',
    title: 'Exporteer je les',
    text: 'Download de lesvoorbereiding als PDF of DOCX.',
  },
];

const LandingPage = ({ onOpenPlanner, onOpenStandalone }) => {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-5">
          <a
            href="/"
            className="flex items-center rounded-xl transition hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            aria-label="GymPlanner — startpagina"
          >
            <img src="/logo.svg" alt="GymPlanner — Lichamelijke Opvoeding" className="h-14 w-auto" />
          </a>
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
              Lokaal in je browser
            </span>
            <FeedbackButton />
            <FeedbackButton feature />
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 py-12 sm:py-16">
        <section className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <p className="text-sm font-semibold text-emerald-800">
              Lesvoorbereiding & plattegrond
            </p>
            <h1 className="mt-4 max-w-xl text-4xl font-extrabold leading-tight tracking-tight sm:text-5xl">
              Lesvoorbereidingen voor de HAN, overzichtelijk gemaakt.
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-slate-600 sm:text-lg">
              GymPlanner helpt docenten Lichamelijke Opvoeding om een lesvoorbereidingsformulier
              (LVF) in te vullen en een duidelijke plattegrond te maken voor de gymzaal of het
              sportveld.
            </p>

            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={onOpenPlanner}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
              >
                Open lesvoorbereiding
                <ArrowRight size={17} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={onOpenStandalone}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
              >
                <PenTool size={17} aria-hidden="true" />
                Alleen tekenprogramma
              </button>
            </div>
            <p className="mt-4 text-xs leading-5 text-slate-500">
              Geen account nodig. Je werkt en slaat je lessen lokaal op dit apparaat op.
            </p>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">
                <FileText size={20} aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-lg font-bold">Zo gebruik je het</h2>
                <p className="text-sm text-slate-500">Van idee naar klaar document</p>
              </div>
            </div>
            <ol className="mt-6 space-y-5">
              {steps.map((step) => (
                <li key={step.number} className="flex gap-4">
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="text-sm font-bold text-slate-900">{step.title}</h3>
                    <p className="mt-1 text-sm leading-6 text-slate-600">{step.text}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section className="mt-12 grid gap-4 border-t border-slate-200 pt-8 sm:grid-cols-3" aria-label="Mogelijkheden">
          <div className="flex items-start gap-3">
            <Map className="mt-0.5 shrink-0 text-emerald-800" size={20} aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold">Plattegronden</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">Met materiaal, belijning en materiaallijst.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <FileText className="mt-0.5 shrink-0 text-emerald-800" size={20} aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold">HAN LVF-formaten</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">Gestructureerd invullen per lesfase.</p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <PenTool className="mt-0.5 shrink-0 text-emerald-800" size={20} aria-hidden="true" />
            <div>
              <h2 className="text-sm font-bold">Ook zelfstandig tekenen</h2>
              <p className="mt-1 text-sm leading-6 text-slate-600">Zonder les of LVF aan de slag.</p>
            </div>
          </div>
        </section>
      </main>

      <footer className="mx-auto max-w-6xl px-5 pb-8 text-xs text-slate-500">
        GymPlanner · gemaakt voor lesvoorbereidingen van de HAN
      </footer>
    </div>
  );
};

export default LandingPage;
