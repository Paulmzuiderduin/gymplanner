import React from 'react';
import NewApp from './modules/lope-toolkit/NewApp.jsx';
import { ErrorBoundary } from './modules/lope-toolkit/ErrorBoundary.jsx';

const App = () => {
  return (
    <ErrorBoundary>
      <NewApp />
    </ErrorBoundary>
  );
};

export default App;
