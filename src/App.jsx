import React, { useEffect, useRef, useState } from 'react';
import LandingPage from './LandingPage.jsx';
import NewApp from './modules/lope-toolkit/NewApp.jsx';
import { ErrorBoundary } from './modules/lope-toolkit/ErrorBoundary.jsx';
import {
  DEFAULT_NAVIGATION,
  normalizeNavigation,
  navigationToHash,
  readInitialNavigation,
  readNavigation,
  storeNavigation,
} from './navigation.js';

const App = () => {
  const [navigation, setNavigation] = useState(() => readInitialNavigation());
  const navigationRef = useRef(navigation);

  useEffect(() => {
    const initial = navigationRef.current;
    storeNavigation(initial);
    if ((!window.location.hash || window.location.hash === '#') && initial.view === 'planner') {
      window.history.replaceState(null, '', navigationToHash(initial));
    }

    const syncNavigation = () => {
      const next = readNavigation();
      navigationRef.current = next;
      storeNavigation(next);
      setNavigation(next);
    };
    window.addEventListener('popstate', syncNavigation);
    window.addEventListener('hashchange', syncNavigation);
    return () => {
      window.removeEventListener('popstate', syncNavigation);
      window.removeEventListener('hashchange', syncNavigation);
    };
  }, []);

  const navigate = (update) => {
    const current = navigationRef.current;
    const next = normalizeNavigation(
      typeof update === 'function' ? update(current) : { ...current, ...update },
    );
    navigationRef.current = next;
    storeNavigation(next);
    setNavigation(next);

    const hash = navigationToHash(next);
    const target = hash || `${window.location.pathname}${window.location.search}`;
    const currentUrl = `${window.location.pathname}${window.location.search}${window.location.hash}`;
    if (currentUrl !== target) {
      window.history.pushState(null, '', target);
    }
  };

  const openPlanner = (isStandalone = false) => {
    navigate({ view: 'planner', standalone: isStandalone, tab: 'planner' });
  };

  const changeTab = (tab) => navigate((current) => ({ ...current, tab }));
  const changeStandalone = (standalone) => navigate((current) => ({
    ...current,
    standalone,
    tab: standalone ? 'planner' : current.tab,
  }));

  return (
    <ErrorBoundary>
      {navigation.view === 'planner' ? (
        <NewApp
          activeTab={navigation.tab}
          showStandalone={navigation.standalone}
          onActiveTabChange={changeTab}
          onShowStandaloneChange={changeStandalone}
          onHome={() => navigate(DEFAULT_NAVIGATION)}
        />
      ) : (
        <LandingPage
          onOpenPlanner={() => openPlanner(false)}
          onOpenStandalone={() => openPlanner(true)}
        />
      )}
    </ErrorBoundary>
  );
};

export default App;
