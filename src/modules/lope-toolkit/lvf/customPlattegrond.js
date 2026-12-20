export const CUSTOM_PLATTEGROND_MAX_INPUT_BYTES = 5 * 1024 * 1024;
export const CUSTOM_PLATTEGROND_MAX_DIMENSION = 1600;
export const CUSTOM_PLATTEGROND_ACCEPT = 'image/png,image/jpeg,image/webp';

const ALLOWED_TYPES = new Set(['image/png', 'image/jpeg', 'image/webp']);

export const validateCustomPlattegrondFile = (file) => {
  if (!file) return 'Kies een afbeelding om te uploaden.';
  if (!ALLOWED_TYPES.has(file.type)) return 'Kies een PNG-, JPG- of WebP-afbeelding.';
  if (!Number.isFinite(file.size) || file.size <= 0) return 'Het bestand is leeg.';
  if (file.size > CUSTOM_PLATTEGROND_MAX_INPUT_BYTES) {
    return 'De afbeelding is te groot. Kies een bestand van maximaal 5 MB.';
  }
  return '';
};

const readAsDataUrl = (file) => new Promise((resolve, reject) => {
  if (typeof FileReader === 'undefined') {
    reject(new Error('Uploaden wordt niet ondersteund in deze browser.'));
    return;
  }
  const reader = new FileReader();
  reader.onload = () => resolve(reader.result);
  reader.onerror = () => reject(new Error('De afbeelding kon niet worden gelezen.'));
  reader.readAsDataURL(file);
});

const loadImage = (src) => new Promise((resolve, reject) => {
  if (typeof Image === 'undefined') {
    reject(new Error('Afbeeldingen laden wordt niet ondersteund in deze browser.'));
    return;
  }
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => reject(new Error('De afbeelding kon niet worden geladen.'));
  image.src = src;
});

/**
 * Lees een upload en normaliseer hem naar een PNG-data URL. Zo kunnen PDF en
 * DOCX dezelfde bestaande afbeeldingsrouter gebruiken en blijft de opslag in
 * localStorage beperkt tot een hanteerbare afmeting.
 */
export const customPlattegrondFromFile = async (file) => {
  const validationError = validateCustomPlattegrondFile(file);
  if (validationError) throw new Error(validationError);

  const source = await readAsDataUrl(file);
  const image = await loadImage(source);
  const width = Number(image.naturalWidth || image.width);
  const height = Number(image.naturalHeight || image.height);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    throw new Error('De afbeelding heeft geen geldige afmeting.');
  }
  if (typeof document === 'undefined') {
    throw new Error('Afbeeldingen verkleinen wordt niet ondersteund in deze omgeving.');
  }

  const scale = Math.min(1, CUSTOM_PLATTEGROND_MAX_DIMENSION / Math.max(width, height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(width * scale));
  canvas.height = Math.max(1, Math.round(height * scale));
  const context = canvas.getContext('2d');
  if (!context) throw new Error('De afbeelding kon niet worden verwerkt.');
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL('image/png');

  return {
    dataUrl,
    fileName: file.name || 'eigen-plattegrond.png',
    width: canvas.width,
    height: canvas.height,
  };
};

/** Behoud alleen geldige, door de exporter ondersteunde uploads. */
export const normalizeCustomPlattegrond = (value) => {
  const input = typeof value === 'string' ? { dataUrl: value } : value;
  if (!input || typeof input !== 'object' || Array.isArray(input)) return null;
  const dataUrl = typeof input.dataUrl === 'string' ? input.dataUrl : '';
  if (!dataUrl.startsWith('data:image/png;base64,')) return null;
  const width = Number(input.width);
  const height = Number(input.height);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return null;
  }
  return {
    dataUrl,
    fileName: typeof input.fileName === 'string' && input.fileName.trim()
      ? input.fileName
      : 'eigen-plattegrond.png',
    width: Math.max(1, Math.round(width)),
    height: Math.max(1, Math.round(height)),
  };
};
