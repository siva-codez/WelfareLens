import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { AppLayout } from './components/layout/AppLayout';

import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { ApplicationsPage } from './pages/ApplicationsPage';
import { ApplicationDetailPage } from './pages/ApplicationDetailPage';
import { VillageAnalyticsPage } from './pages/VillageAnalyticsPage';
import { VillageDetailPage } from './pages/VillageDetailPage';
import { FairnessAuditPage } from './pages/FairnessAuditPage';
import { StatisticalAuditPage } from './pages/StatisticalAuditPage';
import { ModelPerformancePage } from './pages/ModelPerformancePage';
import { WhySimulatorPage } from './pages/WhySimulatorPage';
import { RtiGeneratorPage } from './pages/RtiGeneratorPage';
import { OfficerAuditPage } from './pages/OfficerAuditPage';
import { AuditLogPage } from './pages/AuditLogPage';
import { DataQualityPage } from './pages/DataQualityPage';
import { SettingsPage } from './pages/SettingsPage';

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Landing & Login */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />

          {/* Authenticated / Core Platform Layout */}
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/applications" element={<ApplicationsPage />} />
            <Route path="/applications/:id" element={<ApplicationDetailPage />} />
            <Route path="/villages" element={<VillageAnalyticsPage />} />
            <Route path="/villages/:villageName" element={<VillageDetailPage />} />
            <Route path="/fairness" element={<FairnessAuditPage />} />
            <Route path="/statistics" element={<StatisticalAuditPage />} />
            <Route path="/model-performance" element={<ModelPerformancePage />} />
            <Route path="/why-simulator" element={<WhySimulatorPage />} />
            <Route path="/rti-generator" element={<RtiGeneratorPage />} />
            <Route path="/officers" element={<OfficerAuditPage />} />
            <Route path="/audit-log" element={<AuditLogPage />} />
            <Route path="/data-quality" element={<DataQualityPage />} />
            <Route path="/settings" element={<SettingsPage />} />
          </Route>

          {/* Fallback */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
