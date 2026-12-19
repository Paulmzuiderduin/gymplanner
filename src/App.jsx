import React, { useState } from 'react';
import LandingPage from './LandingPage.jsx';
import NewApp from './modules/lope-toolkit/NewApp.jsx';
import { ErrorBoundary } from './modules/lope-toolkit/ErrorBoundary.jsx';

const App = () => {
  const [view, setView] = useState('landing');
  const [standalone, setStandalone] = useState(false);

  const openPlanner = (isStandalone = false) => {
    setStandalone(isStandalone);
    setView('planner');
  };

  return (
    <ErrorBoundary>
      {view === 'planner' ? (
        <NewApp
          initialStandalone={standalone}
          onHome={() => setView('landing')}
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
