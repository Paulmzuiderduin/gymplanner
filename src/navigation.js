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
