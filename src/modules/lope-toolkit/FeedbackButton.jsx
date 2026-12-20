import React, { useEffect, useRef, useState } from 'react';
import { useForm, ValidationError } from '@formspree/react';
import { Copy, MessageSquare, Send, X } from 'lucide-react';
import {
  FEEDBACK_EMAIL,
  FEEDBACK_SUBJECT,
  FEATURE_SUBJECT,
  FORMSPREE_ENDPOINT,
  FORMSPREE_FORM_ID,
} from './feedbackConfig';

/**
 * Feedbackdialoog voor de React-app.
 *
 * Formspree verwerkt de inzending via AJAX. Er is geen eigen backend nodig;
 * het form-endpoint is openbaar en bevat geen geheime API-sleutel.
 */
export const FeedbackButton = ({ feature = false }) => {
  const [open, setOpen] = useState(false);
  const [emailCopyStatus, setEmailCopyStatus] = useState('idle');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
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
  const [formState, submitForm, resetForm] = useForm(FORMSPREE_FORM_ID);
  const busy = isSubmitting || formState.submitting;

  const openDialog = () => {
    setEmailCopyStatus('idle');
    setSubmitError('');
    resetForm();
    setOpen(true);
  };
  const closeDialog = () => setOpen(false);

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

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (busy) return;
    const data = new FormData(event.currentTarget);
    setIsSubmitting(true);
    setSubmitError('');
    try {
      await submitForm(data);
    } catch {
      setSubmitError('Verzenden mislukt. Controleer je verbinding en probeer het opnieuw.');
      resetForm();
    } finally {
      setIsSubmitting(false);
    }
  };

  useEffect(() => {
    if (!open) return undefined;
    const previousActiveElement = document.activeElement;
    feedbackRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        closeDialog();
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
        onClick={openDialog}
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
            if (event.target === event.currentTarget) closeDialog();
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
                onClick={closeDialog}
                aria-label={isFeature ? 'Featureaanvraag sluiten' : 'Feedbackdialoog sluiten'}
                className="rounded-full p-1 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800"
              >
                <X size={18} />
              </button>
            </div>

            <form
              action={FORMSPREE_ENDPOINT}
              method="POST"
              onSubmit={handleSubmit}
              className="mt-5 space-y-4"
            >
              <input type="hidden" name="_subject" value={subject} />
              <input type="hidden" name="type" value={isFeature ? 'feature' : 'feedback'} />
              <input type="hidden" name="bron" value="Gymplanner webapp" />
              <input type="hidden" name="pagina" value={pageUrl} />
              <input
                type="text"
                name="_gotcha"
                tabIndex={-1}
                autoComplete="off"
                aria-hidden="true"
                className="hidden"
              />

              <label className="grid gap-1 text-sm font-medium text-slate-700">
                Naam <span className="text-xs font-normal text-slate-500">(optioneel)</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  className="rounded-lg border-slate-300 text-sm shadow-sm focus:border-blue-400 focus:ring-blue-400"
                />
                <ValidationError field="name" errors={formState.errors} className="text-xs text-rose-600" />
              </label>

              <label className="grid gap-1 text-sm font-medium text-slate-700">
                E-mailadres <span className="text-xs font-normal text-slate-500">(optioneel, voor een reactie)</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  className="rounded-lg border-slate-300 text-sm shadow-sm focus:border-blue-400 focus:ring-blue-400"
                />
                <ValidationError field="email" errors={formState.errors} className="text-xs text-rose-600" />
              </label>

              <label className="grid gap-1 text-sm font-medium text-slate-700">
                {fieldLabel}
                <textarea
                  ref={feedbackRef}
                  name="message"
                  required
                  maxLength={2000}
                  rows={5}
                  placeholder={placeholder}
                  className="rounded-lg border-slate-300 text-sm shadow-sm focus:border-blue-400 focus:ring-blue-400"
                />
                <ValidationError field="message" errors={formState.errors} className="text-xs text-rose-600" />
              </label>

              <ValidationError errors={formState.errors} className="text-sm text-rose-600" />
              {submitError && (
                <p role="alert" className="text-sm text-rose-600">{submitError}</p>
              )}
              {formState.succeeded && (
                <p role="status" className="rounded-lg bg-emerald-50 p-3 text-sm font-medium text-emerald-800">
                  Je bericht is verzonden. Bedankt!
                </p>
              )}

              <p className="text-xs leading-relaxed text-slate-500">
                {isFeature ? 'Je featureaanvraag' : 'Je feedback'} wordt via Formspree naar {FEEDBACK_EMAIL} gestuurd. Deel geen gevoelige persoonsgegevens.
              </p>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="submit"
                  disabled={busy || formState.succeeded}
                  className="flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <Send size={15} />
                  {busy ? 'Verzenden...' : formState.succeeded ? 'Verzonden' : submitLabel}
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
                Verzenden via Formspree; je blijft op deze pagina.
              </p>
            </form>
          </div>
        </div>
      )}
    </>
  );
};

export default FeedbackButton;
