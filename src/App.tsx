import { useState, useEffect } from 'react';
import Generator from './components/Generator';
import Settings from './components/Settings';

function App() {
  const [currentView, setCurrentView] = useState<'generator' | 'settings'>('generator');

  useEffect(() => {
    const hash = window.location.hash.slice(1);
    if (hash === 'settings') {
      setCurrentView('settings');
    }
  }, []);

  return (
    <>
      {currentView === 'generator' ? (
        <Generator onOpenSettings={() => setCurrentView('settings')} />
      ) : (
        <Settings onBack={() => setCurrentView('generator')} />
      )}
    </>
  );
}

export default App;
