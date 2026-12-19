/**
 * Line preferences — onthoudt per-sport belijning-aanpassingen.
 *
 * Gebruikers kunnen per sportvariant de kleur, lijndikte en streepjespatroon
 * overschrijven (bijvoorbeeld omdat hun school eigen belijning heeft).
 * Deze voorkeuren worden bewaard in localStorage.
 */

const PREFS_KEY = 'lo-line-preferences';

const safeParse = (value) => {
  if (!value) return null;
  try {
    return JSON.parse(value);
  } catch {
    return null;
  }
};

/**
 * Standaardlijninstellingen per sport (NISAV).
 * Wordt gebruikt als fallback wanneer er geen override is.
 */
export const DEFAULT_LINE_STYLES = {
  basketball: { color: '#D40000', strokeWidth: 0.05, dash: null },
  volleyball: { color: '#F5C800', strokeWidth: 0.05, dash: null },
  badminton:  { color: '#0055AA', strokeWidth: 0.05, dash: null },
  combiveld:  { color: '#222222', strokeWidth: 0.05, dash: null },
  tennis:     { color: '#2E7D32', strokeWidth: 0.05, dash: null },
};

/**
 * Beschikbare streepjespatronen voor belijning.
 */
export const DASH_PATTERNS = [
  { id: 'solid', label: 'Doorgetrokken', value: null },
  // SVG coordinates are meters in this planner; keep dashes at a visible scale.
  { id: 'dashed', label: 'Gestippeld', value: '0.3 0.2' },
  { id: 'dotted', label: 'Fijn gestippeld', value: '0.08 0.12' },
  { id: 'dashdot', label: 'Streep-punt', value: '0.3 0.15 0.08 0.15' },
];

const LEGACY_DASH_PATTERNS = {
  '2 1': '0.3 0.2',
  '0.5 0.5': '0.08 0.12',
  '2 0.5 0.5 0.5': '0.3 0.15 0.08 0.15',
};

export const normalizeDashPattern = (value) => LEGACY_DASH_PATTERNS[value] || value;

/** Map a stored SVG dash value back to the corresponding select option. */
export const getDashPatternId = (value) => {
  const normalized = normalizeDashPattern(value);
  return DASH_PATTERNS.find((pattern) => (pattern.value ?? null) === normalized)?.id || 'solid';
};

export const linePreferences = {
  /**
   * Laad alle opgeslagen lijn-overrides.
   * Retourneert een object: { [variantId]: { color, strokeWidth, dash } }
   */
  load() {
    if (typeof window === 'undefined') return {};
    try {
      const parsed = safeParse(window.localStorage.getItem(PREFS_KEY));
      if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return {};
      return Object.fromEntries(Object.entries(parsed).map(([variantId, style]) => [
        variantId,
        { ...style, dash: normalizeDashPattern(style?.dash) },
      ]));
    } catch {
      return {};
    }
  },

  /**
   * Laad de override voor één specifieke variant.
   */
  loadForVariant(variantId) {
    const all = this.load();
    return all[variantId] || null;
  },

  /**
   * Sla een override op voor één variant.
   */
  saveForVariant(variantId, overrides) {
    if (typeof window === 'undefined') return false;
    try {
      const all = this.load();
      all[variantId] = {
        color: overrides.color,
        strokeWidth: overrides.strokeWidth,
        dash: normalizeDashPattern(overrides.dash),
        savedAt: new Date().toISOString(),
      };
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(all));
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Verwijder de override voor één variant (reset naar NISAV-standaard).
   */
  clearForVariant(variantId) {
    if (typeof window === 'undefined') return false;
    try {
      const all = this.load();
      delete all[variantId];
      window.localStorage.setItem(PREFS_KEY, JSON.stringify(all));
      return true;
    } catch {
      return false;
    }
  },

  /**
   * Wis alle overrides.
   */
  clearAll() {
    if (typeof window === 'undefined') return false;
    try {
      window.localStorage.removeItem(PREFS_KEY);
      return true;
    } catch {
      return false;
    }
  },
};

/**
 * Pas line-overrides toe op een lijst van geometrie-elementen.
 *
 * @param {Array} elements - Geometrie-elementen van buildVariantLines
 * @param {Object|null} overrides - { color, strokeWidth, dash } of null
 * @returns {Array} Elementen met toegepaste overrides
 */
export const applyLineOverrides = (elements, overrides) => {
  if (!overrides) return elements;

  return elements.map((el) => {
    const updated = { ...el };
    if (overrides.color) updated.stroke = overrides.color;
    if (overrides.strokeWidth != null) updated.strokeWidth = overrides.strokeWidth;
    if (overrides.dash !== undefined) updated.dash = overrides.dash;
    // Ook fill-kleur aanpassen als die gelijk was aan de stroke (bijv. stippen)
    if (overrides.color && el.fill === el.stroke) updated.fill = overrides.color;
    return updated;
  });
};