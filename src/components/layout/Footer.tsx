import React from 'react';
import { Sparkles, ShieldCheck, Zap } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';

export const Footer: React.FC = () => {
  const { setCurrentPage } = useFinance();

  return (
    <footer className="border-t border-slate-800/80 bg-[#070A11] text-slate-400 py-10 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Brand info */}
          <div className="flex flex-col items-center md:items-start text-center md:text-left gap-1.5">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                <Sparkles className="w-3.5 h-3.5" />
              </div>
              <span className="font-bold text-slate-100 text-sm">FinPilot AI</span>
              <span className="text-[10px] text-emerald-400 border border-emerald-500/25 px-1.5 py-0.5 rounded bg-emerald-500/10 font-semibold uppercase tracking-wider">
                MVP
              </span>
            </div>
            <p className="text-xs text-slate-400 max-w-sm">
              Smart, zero-BS personal finance and budgeting assistant for Gen Z and Millennials.
            </p>
          </div>

          {/* Quick links & Privacy status */}
          <div className="flex flex-wrap justify-center items-center gap-5 text-xs text-slate-400">
            <button
              onClick={() => setCurrentPage('landing')}
              className="hover:text-slate-200 transition-colors"
            >
              Overview
            </button>
            <button
              onClick={() => setCurrentPage('onboarding')}
              className="hover:text-slate-200 transition-colors"
            >
              Setup
            </button>
            <button
              onClick={() => setCurrentPage('dashboard')}
              className="hover:text-slate-200 transition-colors"
            >
              Dashboard
            </button>
            <button
              onClick={() => setCurrentPage('goals')}
              className="hover:text-slate-200 transition-colors"
            >
              Goals
            </button>
            <button
              onClick={() => setCurrentPage('coach')}
              className="hover:text-slate-200 transition-colors"
            >
              AI Coach
            </button>
            <button
              onClick={() => setCurrentPage('simulator')}
              className="hover:text-slate-200 transition-colors"
            >
              Simulator
            </button>
          </div>

          {/* Security / local storage pill */}
          <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-900/80 border border-slate-800 px-3 py-1.5 rounded-lg">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Local Browser Storage &bull; Private &amp; Secure</span>
          </div>
        </div>

        <div className="mt-8 pt-6 border-t border-slate-850 flex flex-col sm:flex-row items-center justify-between text-[11px] text-slate-400 gap-3">
          <p>&copy; {new Date().getFullYear()} FinPilot AI. Educational financial guidance.</p>
          <p className="flex items-center gap-1.5">
            <Zap className="w-3 h-3 text-emerald-400" />
            <span>Powered by Gemini 3.7 Flash</span>
          </p>
        </div>
      </div>
    </footer>
  );
};

