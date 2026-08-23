import React, { useState } from 'react';
import { 
  Sparkles, 
  LayoutDashboard, 
  Bot, 
  Target, 
  SlidersHorizontal, 
  UserCircle2, 
  Menu, 
  X, 
  ChevronRight,
  TrendingUp
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { calculateBreakdown } from '../../utils/finance';
import { NavigationPage } from '../../types';

export const Navbar: React.FC = () => {
  const { currentPage, setCurrentPage, profile, resetToDemo } = useFinance();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const breakdown = calculateBreakdown(profile);

  const navItems: { id: NavigationPage; label: string; icon: React.FC<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'coach', label: 'AI Coach', icon: Bot },
    { id: 'goals', label: 'Goals', icon: Target },
    { id: 'simulator', label: 'What-If Simulator', icon: SlidersHorizontal },
  ];

  const handleNavClick = (page: NavigationPage) => {
    setCurrentPage(page);
    setMobileMenuOpen(false);
  };

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-800/70 bg-[#090D16]/80 backdrop-blur-xl transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center gap-7">
            <button
              id="brand-logo-btn"
              onClick={() => handleNavClick('landing')}
              className="flex items-center gap-2.5 group text-left focus:outline-none"
            >
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 group-hover:bg-emerald-500/20 group-hover:border-emerald-500/50 transition-all duration-200">
                <Sparkles className="w-4 h-4 text-emerald-400 group-hover:rotate-6 transition-transform duration-200" />
              </div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-base tracking-tight text-white group-hover:text-emerald-400 transition-colors">
                  FinPilot
                </span>
                <span className="text-[10px] font-semibold tracking-wider uppercase px-1.5 py-0.5 rounded-md bg-slate-850 text-emerald-400 border border-emerald-500/20">
                  AI
                </span>
              </div>
            </button>

            {/* Desktop Navigation Links */}
            <nav className="hidden md:flex items-center space-x-1 pl-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = currentPage === item.id;
                return (
                  <button
                    key={item.id}
                    id={`nav-link-${item.id}`}
                    onClick={() => handleNavClick(item.id)}
                    className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold tracking-normal transition-all duration-150 ${
                      isActive
                        ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/25 shadow-sm shadow-emerald-950/40'
                        : 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/50 border border-transparent'
                    }`}
                  >
                    <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-emerald-400' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>

          {/* Right Action Bar */}
          <div className="hidden md:flex items-center gap-2.5">
            {/* Live Financial Metric Pill */}
            {profile.monthlyIncome > 0 && (
              <div 
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900/80 border border-slate-800 text-xs text-slate-300 cursor-pointer hover:border-slate-700 transition-colors"
                onClick={() => handleNavClick('dashboard')}
                title="Monthly Savings Rate"
              >
                <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                <span className="text-slate-400 font-normal">Savings:</span>
                <span className="font-semibold text-emerald-400 font-mono">{breakdown.savingsRate}%</span>
              </div>
            )}

            {/* Onboarding / Profile action */}
            <button
              id="nav-onboarding-btn"
              onClick={() => handleNavClick('onboarding')}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition-colors"
            >
              <UserCircle2 className="w-3.5 h-3.5 text-slate-400" />
              <span>{profile.name ? 'Profile' : 'Setup'}</span>
            </button>

            {/* Try Demo Shortcut */}
            <button
              id="nav-demo-btn"
              onClick={resetToDemo}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-sm shadow-emerald-950 transition-all duration-150 active:scale-95"
            >
              <span>Demo</span>
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="flex md:hidden items-center gap-2">
            <button
              id="mobile-menu-toggle-btn"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-850 focus:outline-none transition-colors"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="md:hidden border-b border-slate-800 bg-[#0B0F1A] px-4 pt-3 pb-6 space-y-1.5 shadow-2xl">
          <button
            onClick={() => handleNavClick('landing')}
            className="w-full text-left px-3 py-2 rounded-lg text-xs font-medium text-slate-300 hover:bg-slate-850"
          >
            Overview
          </button>
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentPage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleNavClick(item.id)}
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold ${
                  isActive ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/20' : 'text-slate-300 hover:bg-slate-850'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{item.label}</span>
              </button>
            );
          })}
          <div className="pt-3 border-t border-slate-850 flex flex-col gap-2">
            <button
              onClick={() => handleNavClick('onboarding')}
              className="w-full py-2 px-3 rounded-lg text-xs font-medium text-slate-300 bg-slate-900 border border-slate-800 text-center"
            >
              {profile.name ? 'Edit Profile & Budget' : 'Start Setup'}
            </button>
            <button
              onClick={resetToDemo}
              className="w-full py-2 px-3 rounded-lg text-xs font-bold text-slate-950 bg-emerald-500 text-center shadow-sm"
            >
              Load Demo Financial Profile
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
