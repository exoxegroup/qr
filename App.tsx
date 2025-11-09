import React, { useState, useCallback } from 'react';
import BottomNav from './components/BottomNav';
import Enroll from './components/Enroll';
import Verify from './components/Verify';
import Records from './components/Records';
import { AppView } from './types';

function App() {
  const [activeView, setActiveView] = useState<AppView>(AppView.ENROLL);

  const handleNavChange = useCallback((view: AppView) => {
    setActiveView(view);
  }, []);

  return (
    <div className="h-screen w-screen flex flex-col font-sans bg-gray-900">
      <header className="bg-gray-800 p-4 text-center shadow-md">
        <h1 className="text-xl font-bold text-cyan-400">Vehicle Registration System</h1>
        <p className="text-sm text-gray-400">Security Guard Portal</p>
      </header>

      <main className="flex-grow overflow-y-auto p-4 pb-20">
        {activeView === AppView.ENROLL && <Enroll />}
        {activeView === AppView.VERIFY && <Verify />}
        {activeView === AppView.RECORDS && <Records />}
      </main>

      <BottomNav activeView={activeView} onNavChange={handleNavChange} />
    </div>
  );
}

export default App;