import React, { useEffect, useRef, useState } from 'react';
import { Copy, MessageSquare, Send, X } from 'lucide-react';
import {
  FEEDBACK_EMAIL,
  FEEDBACK_FORM_ACTION,
  FEEDBACK_SUBJECT,
  FEATURE_SUBJECT,
} from './feedbackConfig';

/**
 * Simpele feedbackdialoog voor de statische app.
 *
 * FormSubmit verwerkt het formulier en mailt de inzending naar het geconfigureerde
 * adres. Er is geen backend, API-key of frontend-geheim nodig. De eerste echte
 * inzending start de eenmalige verificatie van FormSubmit.
 */
export const FeedbackButton = ({ feature = false }) => {
  const [open, setOpen] = useState(false);
  const [emailCopyStatus, setEmailCopyStatus] = useState('idle');
  const dialogRef = useRef(null);
  const feedbackRef = useRef(null);
  const isFeature = feature;
  const title = isFeature ? 'Feature aanvragen' : 'Feedback versturen';
  const description = isFeature
    ? 'Welke functie wil je toevoegen of verbeteren?'
    : 'Wat kan er beter aan deze gymplanner?';
  const subject = isFeature ? FEATURE_SUBJECT : FEEDBACK_SUBJECT;
  const submitLabel = isFeature ? 'Feature aanvragen' : 'Feedback versturen';
  const fieldLabel = isFeature ? 'Gewenste feature' : 'Feedback';
  const placeholder = isFeature
    ? 'Bijvoorbeeld: een filter om lessons te zoeken ...'
    : 'Bijvoorbeeld: de plattegrond is goed, maar ...';
  const pageUrl = typeof window === 'undefined'
    ? ''
    : `${window.location.origin}${window.location.pathname}`;

  const copyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(FEEDBACK_EMAIL);
      } else {
        const field = document.createElement('textarea');
        field.value = FEEDBACK_EMAIL;
        field.setAttribute('readonly', '');
        field.style.position = 'fixed';
        field.style.opacity = '0';
        document.body.appendChild(field);
        field.select();
        let copied = false;
        try {
          copied = document.execCommand('copy');
        } finally {
          field.remove();
        }
        if (!copied) throw new Error('Clipboard copy failed');
      }
      setEmailCopyStatus('copied');
    } catch {
      setEmailCopyStatus('error');
    }
  };

  useEffect(() => {
    if (!open) return undefined;
    const previousActiveElement = document.activeElement;
    feedbackRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setOpen(false);
        return;
      }
      if (event.key !== 'Tab') return;

      const focusable = Array.from(dialogRef.current?.querySelectorAll(
        'button:not([disabled]), a[href], input:not([disabled]):not([tabindex="-1"]), textarea:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])',
      ) || []);
      if (focusable.length === 0) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialogRef.current)) {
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
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setEmailCopyStatus('idle');
          setOpen(true);
        }}
        aria-haspopup="dialog"
        className="flex items-center gap-2 rounded-full border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
      >
        <MessageSquare size={15} />
        {isFeature ? 'Feature aanvragen' : 'Feedback versturen'}
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setOpen(false);
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="feedback-title"
            aria-describedby="feedback-description"
            tabIndex={-1}
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl outline-none"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 id="feedback-title" className="text-lg font-bold text-slate-900">{title}</h2>
                <p id="feedback-description" className="mt-1 text-sm text-slate-600">
                  {description}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label={isFeature ? 'Featureaanvraag sluiten' : 'Feedbackdialoog sluiten'}
                className="rounded-full p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form
              action={FEEDBACK_FORM_ACTION}
              method="POST"
              target="_blank"
              rel="noopener"
              className="mt-5 space-y-4"
            >
              <input type="hidden" name="_subject" value={subject} />
              <input type="hidden" name="_template" value="table" />
              <input type="hidden" name="_url" value={pageUrl} />
              <input type="hidden" name="type" value={isFeature ? 'feature' : 'feedback'} />
              <input type="hidden" name="bron" value="Gymplanner webapp" />
              <input
                type="text"
                name="_honey"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Naam <span className="text-xs font-normal text-slate-500">(optioneel)</span>
                <input
                  type="text"
                  name="naam"
                  autoComplete="name"
                  className="rounded-lg border-slate-300 text-sm shadow-sm focus:border-blue-400 focus:ring-blue-400"
                />
              </label>

              <label className="grid gap-1 text-sm font-medium text-slate-700">
                E-mailadres <span className="text-xs font-normal text-slate-500">(optioneel, voor een reactie)</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  className="rounded-lg border-slate-300 text-sm shadow-sm focus:border-blue-400 focus:ring-blue-400"
                />
              </label>

              <label className="grid gap-1 text-sm font-medium text-slate-700">
                {fieldLabel}
                <textarea
                  ref={feedbackRef}
                  name="feedback"
                  required
                  maxLength={2000}
                  rows={5}
                  placeholder={placeholder}
                  className="rounded-lg border-slate-300 text-sm shadow-sm focus:border-blue-400 focus:ring-blue-400"
                />
              </label>

              <p className="text-xs leading-relaxed text-slate-500">
                {isFeature ? 'Je featureaanvraag' : 'Je feedback'} wordt via FormSubmit naar {FEEDBACK_EMAIL} gestuurd. Deel geen gevoelige persoonsgegevens.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700"
                >
                  <Send size={15} />
                  {submitLabel}
                </button>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 underline-offset-4 hover:underline"
                >
                  <Copy size={14} />
                  {emailCopyStatus === 'copied' ? 'E-mailadres gekopieerd' : 'Kopieer e-mailadres'}
                </button>
              </div>
              <p className="text-xs text-slate-500" aria-live="polite">
                Direct mailen naar <span className="font-medium text-slate-700">{FEEDBACK_EMAIL}</span>.
                {emailCopyStatus === 'copied' && ' E-mailadres gekopieerd.'}
                {emailCopyStatus === 'error' && ' Kopiëren niet gelukt; selecteer het adres handmatig.'}
              </p>
              <p className="text-xs text-slate-500">
                Na verzenden opent FormSubmit in een nieuw tabblad; de app blijft open. Bij de eerste inzending kan FormSubmit een activeringsmail naar {FEEDBACK_EMAIL} sturen.
              </p>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default FeedbackButton;
