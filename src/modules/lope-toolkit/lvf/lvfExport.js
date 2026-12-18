import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

/**
 * LVF PDF export — renders the complete lesson preparation form as a PDF.
 *
 * Strategy: build a hidden HTML representation of the full LVF form,
 * capture it with html2canvas, and place it into a jsPDF document.
 * The overzichtstekening SVGs are rendered inline as images.
 */

const PAGE_WIDTH = 210; // A4 width in mm
const PAGE_HEIGHT = 297; // A4 height in mm
const MARGIN = 15;
const CONTENT_WIDTH = PAGE_WIDTH - MARGIN * 2;

const cleanText = (v) => (v === null || v === undefined ? '' : String(v).trim());

// ---------------------------------------------------------------------------
// HTML builders for each LVF section
// ---------------------------------------------------------------------------

const buildMetaHtml = (lvf) => `
  <div style="margin-bottom: 16px;">
    <h2 style="font-size: 14px; font-weight: 700; color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 8px;">
      Algemene gegevens
    </h2>
    <table style="width: 100%; font-size: 11px; border-collapse: collapse;">
      <tr>
        <td style="padding: 3px 8px 3px 0; color: #64748b; width: 30%;">Naam student:</td>
        <td style="padding: 3px 0; font-weight: 600;">${cleanText(lvf.meta.studentName) || '—'}</td>
        <td style="padding: 3px 8px 3px 16px; color: #64748b; width: 20%;">Klas:</td>
        <td style="padding: 3px 0; font-weight: 600;">${cleanText(lvf.meta.classLabel) || '—'}</td>
      </tr>
      <tr>
        <td style="padding: 3px 8px 3px 0; color: #64748b;">Datum les:</td>
        <td style="padding: 3px 0; font-weight: 600;">${cleanText(lvf.meta.lessonDate) || '—'}</td>
        <td style="padding: 3px 8px 3px 16px; color: #64748b;">Verschijningsvorm:</td>
        <td style="padding: 3px 0; font-weight: 600;">${cleanText(lvf.meta.verschijningsvorm) || '—'}</td>
      </tr>
      <tr>
        <td style="padding: 3px 8px 3px 0; color: #64748b;">Didactische rol:</td>
        <td style="padding: 3px 0; font-weight: 600;" colspan="3">${cleanText(lvf.meta.didactischeRol) || '—'}</td>
      </tr>
    </table>
    ${Object.entries(lvf.meta.kenmerken || {}).filter(([, v]) => v).map(([k, v]) => `
      <div style="font-size: 10px; color: #64748b; margin-top: 2px;">
        <strong>${k}:</strong> ${cleanText(v)}
      </div>
    `).join('')}
  </div>
`;

const buildLeerlijnHtml = (lvf) => {
  const l = lvf.leerlijnEnBeweegdoel;
  return `
    <div style="margin-bottom: 16px;">
      <h2 style="font-size: 14px; font-weight: 700; color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 8px;">
        Leerlijn en beweegdoel
      </h2>
      <div style="font-size: 11px; margin-bottom: 6px;">
        <strong>Onderwijstype:</strong> ${cleanText(l.onderwijsType)}<br/>
        <strong>Leerlijn:</strong> ${cleanText(l.leerlijnVO || l.leerlijnPO) || '—'}<br/>
        <strong>Doeldomein:</strong> ${cleanText(l.doelstellingDoeldomein) || '—'}
      </div>
      <div style="font-size: 11px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; padding: 8px;">
        <div style="margin-bottom: 6px;"><strong style="color: #64748b;">Onder gemiddelde beweger:</strong><br/>${cleanText(l.beweegdoel.onderGemiddelde) || '—'}</div>
        <div style="margin-bottom: 6px;"><strong style="color: #64748b;">Gemiddelde beweger:</strong><br/>${cleanText(l.beweegdoel.gemiddelde) || '—'}</div>
        <div><strong style="color: #64748b;">Boven gemiddelde beweger:</strong><br/>${cleanText(l.beweegdoel.bovenGemiddelde) || '—'}</div>
      </div>
    </div>
  `;
};

const buildStromHtml = (strom, label) => {
  const entries = Object.entries(strom || {}).filter(([, v]) => cleanText(v));
  if (entries.length === 0) return '';
  const letterMap = { S: 'S', T: 'T', R: 'R', O1: 'O', O2: 'O', M: 'M' };
  return `
    <div style="font-size: 10px; margin-top: 4px;">
      <strong>${label}:</strong>
      ${entries.map(([k, v]) => `<span style="margin-right: 8px;"><strong>${letterMap[k] || k}:</strong> ${cleanText(v)}</span>`).join('')}
    </div>
  `;
};

const buildDidactiekHtml = (didactiek) => {
  const aanwijzingen = (didactiek.beweegaanwijzingen || []).filter((a) => cleanText(a));
  return `
    <div style="font-size: 11px; margin-top: 8px;">
      <strong style="color: #334155;">Beweegaanwijzingen:</strong>
      ${aanwijzingen.length > 0
        ? `<ul style="margin: 4px 0; padding-left: 16px;">${aanwijzingen.map((a) => `<li>${cleanText(a)}</li>`).join('')}</ul>`
        : '<span style="color: #94a3b8;"> —</span>'}
      ${buildStromHtml(didactiek.makkelijker, 'Makkelijker')}
      ${buildStromHtml(didactiek.moeilijker, 'Moeilijker')}
    </div>
  `;
};

const buildActiviteitHtml = (activiteit) => `
  <div style="font-size: 11px; margin-top: 8px;">
    <div style="margin-bottom: 4px;"><strong style="color: #334155;">Leertaak:</strong> ${cleanText(activiteit.leertaak) || '—'}</div>
    <div style="margin-bottom: 4px;"><strong style="color: #334155;">Aandachtspunten:</strong> ${cleanText(activiteit.aandachtspunten) || '—'}</div>
    <div><strong style="color: #334155;">(Spel)regels:</strong> ${cleanText(activiteit.spelregels) || '—'}</div>
  </div>
`;

const buildPhaseHtml = (title, phase, overzichtImageData) => `
  <div style="margin-bottom: 20px; page-break-inside: avoid;">
    <h2 style="font-size: 14px; font-weight: 700; color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 8px;">
      ${title}
    </h2>
    ${overzichtImageData ? `
      <div style="margin-bottom: 8px;">
        <strong style="font-size: 11px; color: #334155;">Organisatie:</strong>
        <img src="${overzichtImageData}" style="width: 100%; max-width: 500px; margin-top: 4px; border: 1px solid #e2e8f0; border-radius: 6px;" />
      </div>
    ` : ''}
    ${phase.organisatie?.notities ? `<div style="font-size: 10px; color: #64748b; margin-bottom: 6px;"><strong>Notities:</strong> ${cleanText(phase.organisatie.notities)}</div>` : ''}
    <div style="margin-top: 8px;">
      <strong style="font-size: 11px; color: #334155;">Activiteit en methodiek — Wat doet de leerling?</strong>
      ${buildActiviteitHtml(phase.activiteitMethodiek || {})}
    </div>
    <div style="margin-top: 8px;">
      <strong style="font-size: 11px; color: #334155;">Didactiek — Wat doet de docent?</strong>
      ${buildDidactiekHtml(phase.didactiek || {})}
    </div>
  </div>
`;

const buildKernHtml = (kern, overzichtImageData) => `
  <div style="margin-bottom: 20px;">
    <h2 style="font-size: 14px; font-weight: 700; color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 8px;">
      Kern
    </h2>
    ${overzichtImageData ? `
      <div style="margin-bottom: 8px;">
        <strong style="font-size: 11px; color: #334155;">Organisatie (alle kernen):</strong>
        <img src="${overzichtImageData}" style="width: 100%; max-width: 500px; margin-top: 4px; border: 1px solid #e2e8f0; border-radius: 6px;" />
      </div>
    ` : ''}

    <div style="margin-top: 12px;">
      <strong style="font-size: 12px; color: #334155;">Instructiekern</strong>
      ${(kern.instructiekern.arrangementen || []).map((arr) => `
        <div style="margin-top: 6px; padding: 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; page-break-inside: avoid;">
          <strong style="font-size: 11px;">${cleanText(arr.label)}</strong>
          ${buildActiviteitHtml(arr)}
        </div>
      `).join('')}
      ${buildDidactiekHtml(kern.instructiekern.didactiek || {})}
    </div>

    ${(kern.belevingskernen || []).map((bev) => `
      <div style="margin-top: 12px; page-break-inside: avoid;">
        <strong style="font-size: 12px; color: #334155;">${cleanText(bev.label)}</strong>
        <div style="padding: 8px; background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 6px; margin-top: 4px;">
          ${buildActiviteitHtml(bev.activiteitMethodiek || {})}
          ${buildDidactiekHtml(bev.didactiek || {})}
        </div>
      </div>
    `).join('')}
  </div>
`;

const buildPersoonlijkHtml = (lvf) => `
  <div style="margin-bottom: 16px; page-break-inside: avoid;">
    <h2 style="font-size: 14px; font-weight: 700; color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 8px;">
      Persoonlijk doel
    </h2>
    <div style="font-size: 11px;">
      <div style="margin-bottom: 4px;"><strong>Vaardigheid:</strong> ${cleanText(lvf.persoonlijkDoel.vaardigheid) || '—'}</div>
      <div><strong>Beschrijving:</strong><br/>${cleanText(lvf.persoonlijkDoel.beschrijving) || '—'}</div>
    </div>
  </div>
`;

const buildReflectieHtml = (lvf) => `
  <div style="margin-bottom: 16px; page-break-inside: avoid;">
    <h2 style="font-size: 14px; font-weight: 700; color: #1e293b; border-bottom: 2px solid #e2e8f0; padding-bottom: 4px; margin-bottom: 8px;">
      Feedback en reflectie
    </h2>
    <div style="font-size: 11px;">
      <div style="margin-bottom: 6px;"><strong>Feedback werkplekbegeleider:</strong><br/>${cleanText(lvf.feedback.feedbackText) || '—'}</div>
      <div style="margin-bottom: 6px;"><strong>Reflectiemodel:</strong> ${cleanText(lvf.weekreflectie.reflectiemodel) || '—'}</div>
      <div style="margin-bottom: 6px;"><strong>Weekreflectie:</strong><br/>${cleanText(lvf.weekreflectie.reflectieText) || '—'}</div>
      <div><strong>Bronnen:</strong><br/>${(lvf.bronnenlijst.bronnen || []).filter((b) => cleanText(b)).map((b) => cleanText(b)).join('<br/>') || '—'}</div>
    </div>
  </div>
`;

// ---------------------------------------------------------------------------
// Capture an element as PNG data URL
// ---------------------------------------------------------------------------

const captureElement = async (element) => {
  if (!element) return null;
  try {
    const canvas = await html2canvas(element, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
    });
    return canvas.toDataURL('image/png');
  } catch (error) {
    console.error('Failed to capture element:', error);
    return null;
  }
};

// ---------------------------------------------------------------------------
// Main export function
// ---------------------------------------------------------------------------

export const exportLvfAsPdf = async ({ lesson, lvf, overzichtElements }) => {
  const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Capture overzichtstekening images
  const inleidingImg = overzichtElements?.inleiding
    ? await captureElement(overzichtElements.inleiding)
    : null;
  const kernImg = overzichtElements?.kern
    ? await captureElement(overzichtElements.kern)
    : null;
  const afsluitingImg = overzichtElements?.afsluiting
    ? await captureElement(overzichtElements.afsluiting)
    : null;

  // Build the complete HTML document
  const html = `
    <div style="font-family: 'Helvetica Neue', Arial, sans-serif; color: #1e293b; max-width: ${CONTENT_WIDTH}mm; margin: 0 auto; padding: 0;">
      <!-- Header -->
      <div style="text-align: center; margin-bottom: 20px; border-bottom: 3px solid #1e293b; padding-bottom: 12px;">
        <h1 style="font-size: 20px; font-weight: 800; margin: 0;">Lesvoorbereidingsformulier</h1>
        <p style="font-size: 12px; color: #64748b; margin: 4px 0 0;">${cleanText(lvf.formatLabel)}</p>
        <p style="font-size: 14px; font-weight: 600; margin: 8px 0 0;">${cleanText(lesson.title)}</p>
      </div>

      ${buildMetaHtml(lvf)}
      ${buildLeerlijnHtml(lvf)}
      ${buildPhaseHtml('Inleiding', lvf.inleiding, inleidingImg)}
      ${buildKernHtml(lvf.kern, kernImg)}
      ${buildPhaseHtml('Afsluiting', lvf.afsluiting, afsluitingImg)}
      ${buildPersoonlijkHtml(lvf)}
      ${buildReflectieHtml(lvf)}
    </div>
  `;

  // Create a temporary container for rendering
  const container = document.createElement('div');
  container.innerHTML = html;
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = `${CONTENT_WIDTH * 3.78}px`; // mm to px approximation
  container.style.backgroundColor = '#ffffff';
  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      backgroundColor: '#ffffff',
      logging: false,
      windowWidth: container.scrollWidth,
    });

    const imgData = canvas.toDataURL('image/png');
    const imgWidth = CONTENT_WIDTH;
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = MARGIN;
    let page = 0;

    pdf.addImage(imgData, 'PNG', MARGIN, position, imgWidth, imgHeight);
    heightLeft -= (PAGE_HEIGHT - MARGIN * 2);

    while (heightLeft > 0) {
      page += 1;
      position = heightLeft - imgHeight + MARGIN;
      pdf.addPage();
      pdf.addImage(imgData, 'PNG', MARGIN, position, imgWidth, imgHeight);
      heightLeft -= (PAGE_HEIGHT - MARGIN * 2);
    }

    const filename = `LVF-${cleanText(lesson.title).replace(/[^a-z0-9]/gi, '-').toLowerCase()}-${lvf.meta.lessonDate || 'concept'}.pdf`;
    pdf.save(filename);
  } finally {
    document.body.removeChild(container);
  }
};

// ---------------------------------------------------------------------------
// Simple overzichtstekening-only export (PNG)
// ---------------------------------------------------------------------------

export const exportOverzichtstekeningAsPng = async (element, filename = 'overzichtstekening') => {
  if (!element) return;
  const canvas = await html2canvas(element, {
    scale: 3,
    backgroundColor: '#ffffff',
    logging: false,
  });
  const link = document.createElement('a');
  link.download = `${filename}.png`;
  link.href = canvas.toDataURL('image/png');
  link.click();
};
