import React from 'react';
import { 
  Sparkles, 
  ArrowRight, 
  TrendingUp, 
  ShieldCheck, 
  Bot, 
  SlidersHorizontal, 
  Target, 
  PieChart,
  CheckCircle2,
  Zap,
  DollarSign
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { calculateBreakdown, formatCurrency } from '../../utils/finance';

export const LandingPage: React.FC = () => {
  const { setCurrentPage, resetToDemo, profile } = useFinance();
  const breakdown = calculateBreakdown(profile);

  return (
    <div className="flex flex-col min-h-full">
      {/* Hero Section */}
      <section className="relative overflow-hidden pt-12 pb-20 md:pt-20 md:pb-28 border-b border-slate-850">
        {/* Subtle background glow */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[550px] h-[350px] bg-emerald-500/5 blur-[120px] rounded-full pointer-events-none -z-10" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-6">
            {/* Top Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold tracking-wide">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Next-Gen Personal Finance Engine</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15]">
              Master your money <br className="hidden sm:inline" />
              without the boring{' '}
              <span className="text-emerald-400">
                spreadsheets.
              </span>
            </h1>

            {/* Subtitle */}
            <p className="text-base sm:text-lg text-slate-400 max-w-2xl mx-auto leading-relaxed">
              FinPilot AI decodes your cash flow, balances your lifestyle with the 50/30/20 rule, tracks your goals, and simulates decisions before you spend.
            </p>

            {/* Call to actions */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-4">
              <button
                id="hero-onboarding-btn"
                onClick={() => setCurrentPage('onboarding')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-sm shadow-emerald-950 transition-all duration-150 active:scale-[0.98]"
              >
                <span>Start 2-Min Setup</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                id="hero-demo-btn"
                onClick={resetToDemo}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-200 border border-slate-800 font-semibold text-sm transition-all duration-150"
              >
                <Sparkles className="w-4 h-4 text-emerald-400" />
                <span>Explore Live Demo</span>
              </button>
            </div>

            {/* Trust points */}
            <div className="flex flex-wrap items-center justify-center gap-6 pt-4 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Zero banking logins required</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Private &amp; local-first</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                <span>Tailored for Gen Z &amp; Millennials</span>
              </div>
            </div>
          </div>

          {/* Interactive Preview Card Snapshot */}
          <div className="mt-14 max-w-4xl mx-auto">
            <div className="relative rounded-2xl bg-[#0E1422] border border-slate-800/90 p-6 md:p-8 shadow-xl shadow-black/40">
              {/* Card top bar */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-bold text-emerald-400 text-sm">
                    FP
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">Live Snapshot</h2>
                    <p className="text-xs text-slate-400">Monthly Cash Flow &amp; Budget Health</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs text-slate-400">Monthly Net Income:</span>
                  <span className="font-mono text-sm font-bold text-emerald-400">
                    {formatCurrency(breakdown.totalIncome)}
                  </span>
                </div>
              </div>

              {/* 4 KPI metrics */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 py-6">
                <div className="p-4 rounded-xl bg-[#111827]/70 border border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                    Fixed Needs (50%)
                  </span>
                  <span className="text-lg md:text-xl font-bold text-slate-100 font-mono mt-1 block">
                    {formatCurrency(breakdown.fixedExpenses)}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    {breakdown.needsPercent}% of income
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#111827]/70 border border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                    Flexible Wants (30%)
                  </span>
                  <span className="text-lg md:text-xl font-bold text-slate-100 font-mono mt-1 block">
                    {formatCurrency(breakdown.variableExpenses)}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    {breakdown.wantsPercent}% of income
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#111827]/70 border border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                    Free Cash Flow
                  </span>
                  <span className="text-lg md:text-xl font-bold text-emerald-400 font-mono mt-1 block">
                    {formatCurrency(breakdown.netCashFlow)}
                  </span>
                  <span className="text-[11px] text-emerald-400/80 mt-1 block">
                    Ready to save / invest
                  </span>
                </div>

                <div className="p-4 rounded-xl bg-[#111827]/70 border border-slate-800/80">
                  <span className="text-[11px] font-medium text-slate-400 uppercase tracking-wider block">
                    Savings Rate
                  </span>
                  <span className="text-lg md:text-xl font-bold text-teal-300 font-mono mt-1 block">
                    {breakdown.savingsRate}%
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Target: 20%+
                  </span>
                </div>
              </div>

              {/* Action row */}
              <div className="pt-2 flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-xs text-slate-400">
                  <Zap className="w-4 h-4 text-emerald-400" />
                  <span>AI Coach evaluates <strong>$250/mo</strong> surplus toward goals</span>
                </div>
                <button
                  id="preview-open-dashboard-btn"
                  onClick={() => setCurrentPage('dashboard')}
                  className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1.5 transition-colors"
                >
                  <span>Open Full Dashboard</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Core Pillars / Features Section */}
      <section className="py-16 md:py-24 bg-[#090D16]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-14 space-y-3">
            <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
              Built for real life, not finance textbooks
            </h2>
            <p className="text-sm sm:text-base text-slate-400">
              Everything you need to stop guessing and start building financial momentum.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Feature 1 */}
            <div 
              id="feature-card-budgeting"
              className="p-6 rounded-2xl bg-[#0E1422] border border-slate-800/80 hover:border-slate-700 transition-all group flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <PieChart className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">50/30/20 Smart Budgeting</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Understand exactly where your cash goes. Automatically splits your income into Needs, Guilt-Free Wants, and Savings.
                </p>
              </div>
              <div className="pt-6 border-t border-slate-800/60 mt-6 flex items-center text-xs font-semibold text-emerald-400">
                <span>View budget breakdown &rarr;</span>
              </div>
            </div>

            {/* Feature 2 */}
            <div 
              id="feature-card-coach"
              className="p-6 rounded-2xl bg-[#0E1422] border border-slate-800/80 hover:border-slate-700 transition-all group flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Bot className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">AI Financial Coach</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Ask real questions in plain English. Learn investment basics, audit subscriptions, and evaluate purchasing trade-offs.
                </p>
              </div>
              <div className="pt-6 border-t border-slate-800/60 mt-6 flex items-center text-xs font-semibold text-emerald-400">
                <span>Open AI Coach &rarr;</span>
              </div>
            </div>

            {/* Feature 3 */}
            <div 
              id="feature-card-simulator"
              className="p-6 rounded-2xl bg-[#0E1422] border border-slate-800/80 hover:border-slate-700 transition-all group flex flex-col justify-between"
            >
              <div className="space-y-4">
                <div className="w-11 h-11 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <SlidersHorizontal className="w-5 h-5" />
                </div>
                <h3 className="text-lg font-bold text-white">What-If Decision Simulator</h3>
                <p className="text-sm text-slate-400 leading-relaxed">
                  Testing a new vacation, apartment move, or gadget purchase? See the exact impact on your timeline before spending.
                </p>
              </div>
              <div className="pt-6 border-t border-slate-800/60 mt-6 flex items-center text-xs font-semibold text-emerald-400">
                <span>Run scenario simulation &rarr;</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Call to action section */}
      <section className="py-16 bg-[#0B0F19] border-t border-slate-850">
        <div className="max-w-4xl mx-auto px-4 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            Ready to take control of your financial flight path?
          </h2>
          <p className="text-slate-400 text-sm max-w-xl mx-auto">
            Take 2 minutes to enter your estimates or jump straight into the demo to test all features.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3.5 pt-2">
            <button
              onClick={() => setCurrentPage('onboarding')}
              className="px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-sm shadow-sm shadow-emerald-950 transition-all"
            >
              Start Free Setup
            </button>
            <button
              onClick={resetToDemo}
              className="px-6 py-3 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-200 font-semibold text-sm border border-slate-800 transition-all"
            >
              Open Live Dashboard
            </button>
          </div>
        </div>
      </section>
    </div>
  );
};
