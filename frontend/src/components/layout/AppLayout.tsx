import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { GuidedDemoBar } from '../demo/GuidedDemoBar';

export const AppLayout: React.FC = () => {
  const [showDemoBar, setShowDemoBar] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar onStartDemo={() => setShowDemoBar(true)} />
      
      {/* Floating Demo Tour Bar for Jury */}
      {showDemoBar && (
        <GuidedDemoBar onClose={() => setShowDemoBar(false)} />
      )}

      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
