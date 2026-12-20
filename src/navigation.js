export const DEFAULT_NAVIGATION = Object.freeze({
  view: 'landing',
  standalone: false,
  tab: 'planner',
});

export const normalizeNavigation = (value = {}) => {
  const view = value?.view === 'planner' ? 'planner' : 'landing';
  return {
    view,
    standalone: view === 'planner' && value?.standalone === true,
    tab: value?.tab === 'lvf' ? 'lvf' : 'planner',
  };
};

/** Lees de navigatie uit de URL, zodat een refresh op dezelfde pagina uitkomt. */
export const readNavigation = (hash) => {
  const currentHash = hash ?? (typeof window !== 'undefined' ? window.location.hash : '');
  switch (currentHash) {
    case '#/planner':
      return { view: 'planner', standalone: false, tab: 'planner' };
    case '#/planner/lvf':
      return { view: 'planner', standalone: false, tab: 'lvf' };
    case '#/tekenprogramma':
      return { view: 'planner', standalone: true, tab: 'planner' };
    default:
      return { ...DEFAULT_NAVIGATION };
  }
};

export const navigationToHash = (value) => {
  const navigation = normalizeNavigation(value);
  if (navigation.view === 'landing') return '';
  if (navigation.standalone) return '#/tekenprogramma';
  return navigation.tab === 'lvf' ? '#/planner/lvf' : '#/planner';
};

export const NAVIGATION_STORAGE_KEY = 'gymplanner-navigation';

const getSessionStorage = () => {
  if (typeof window === 'undefined') return null;
  try {
    return window.sessionStorage;
  } catch {
    return null;
  }
};

export const readStoredNavigation = (storage = getSessionStorage()) => {
  if (!storage) return null;
  try {
    const raw = storage.getItem(NAVIGATION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return null;
    if (parsed.view !== 'landing' && parsed.view !== 'planner') return null;
    return normalizeNavigation(parsed);
  } catch {
    return null;
  }
};

export const storeNavigation = (value, storage = getSessionStorage()) => {
  if (!storage) return;
  try {
    storage.setItem(NAVIGATION_STORAGE_KEY, JSON.stringify(normalizeNavigation(value)));
  } catch {
    // Private browsing and storage quotas must not break navigation.
  }
};

/** URL heeft voorrang; zonder hash herstellen we de laatste pagina in deze tab. */
export const readInitialNavigation = (hash, storage) => {
  const currentHash = hash ?? (typeof window !== 'undefined' ? window.location.hash : '');
  if (currentHash && currentHash !== '#') return readNavigation(currentHash);
  return readStoredNavigation(storage) || readNavigation('');
};

export const PLANNER_PHASES = Object.freeze(['inleiding', 'kern', 'afsluiting']);
export const DEFAULT_PLANNER_PHASE = 'inleiding';
export const PLANNER_PHASE_STORAGE_KEY = 'gymplanner-planner-phase';

export const normalizePlannerPhase = (value) => (
  PLANNER_PHASES.includes(value) ? value : DEFAULT_PLANNER_PHASE
);

export const readPlannerPhase = (storage = getSessionStorage()) => {
  if (!storage) return DEFAULT_PLANNER_PHASE;
  try {
    return normalizePlannerPhase(storage.getItem(PLANNER_PHASE_STORAGE_KEY));
  } catch {
    return DEFAULT_PLANNER_PHASE;
  }
};

export const storePlannerPhase = (value, storage = getSessionStorage()) => {
  if (!storage) return;
  try {
    storage.setItem(PLANNER_PHASE_STORAGE_KEY, normalizePlannerPhase(value));
  } catch {
    // Navigation must continue even when session storage is unavailable.
  }
};
