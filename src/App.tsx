/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { FinanceProvider, useFinance } from './context/FinanceContext';
import { Navbar } from './components/layout/Navbar';
import { Footer } from './components/layout/Footer';
import { LandingPage } from './components/pages/LandingPage';
import { OnboardingPage } from './components/pages/OnboardingPage';
import { DashboardShell } from './components/pages/DashboardShell';
import { AICoachPlaceholder } from './components/pages/AICoachPlaceholder';
import { GoalsPlaceholder } from './components/pages/GoalsPlaceholder';
import { SimulatorPlaceholder } from './components/pages/SimulatorPlaceholder';

const MainContent: React.FC = () => {
  const { currentPage } = useFinance();

  return (
    <main className="flex-1 flex flex-col">
      {currentPage === 'landing' && <LandingPage />}
      {currentPage === 'onboarding' && <OnboardingPage />}
      {currentPage === 'dashboard' && <DashboardShell />}
      {currentPage === 'coach' && <AICoachPlaceholder />}
      {currentPage === 'goals' && <GoalsPlaceholder />}
      {currentPage === 'simulator' && <SimulatorPlaceholder />}
    </main>
  );
};

export default function App() {
  return (
    <FinanceProvider>
      <div className="min-h-screen flex flex-col bg-[#090D16] text-slate-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-300">
        <Navbar />
        <MainContent />
        <Footer />
      </div>
    </FinanceProvider>
  );
}
