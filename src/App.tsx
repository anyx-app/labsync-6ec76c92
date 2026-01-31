import React from 'react';
import { Routes, Route } from 'react-router-dom';
import AppShell from './components/layout/AppShell';
import Dashboard from './pages/Dashboard';

// Placeholder components for routes that will be implemented later
const Placeholder = ({ title }: { title: string }) => (
  <div className="flex flex-col items-center justify-center h-[60vh] text-center space-y-4">
    <div className="p-4 rounded-full bg-slate-100 text-slate-400">
      <span className="text-4xl">🚧</span>
    </div>
    <h2 className="text-2xl font-bold text-slate-700">Coming Soon: {title}</h2>
    <p className="text-slate-500 max-w-md">
      This module is currently under development. Check back later for updates.
    </p>
  </div>
);

function App() {
  return (
    <Routes>
      <Route path="/" element={<AppShell />}>
        <Route index element={<Dashboard />} />
        <Route path="experiments" element={<Placeholder title="Experiments" />} />
        <Route path="equipment" element={<Placeholder title="Equipment" />} />
        <Route path="schedule" element={<Placeholder title="Schedule" />} />
        <Route path="settings" element={<Placeholder title="Settings" />} />
        <Route path="*" element={<Placeholder title="404 Not Found" />} />
      </Route>
    </Routes>
  );
}

export default App;
