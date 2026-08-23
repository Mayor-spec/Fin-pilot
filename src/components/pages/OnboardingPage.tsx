import React, { useState } from 'react';
import { 
  ArrowRight, 
  ArrowLeft, 
  Check, 
  DollarSign, 
  Sparkles, 
  ShieldCheck, 
  Home, 
  Coffee, 
  Target, 
  HelpCircle,
  RotateCcw
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { calculateBreakdown, formatCurrency, DEFAULT_PROFILE } from '../../utils/finance';

export const OnboardingPage: React.FC = () => {
  const { profile, updateProfile, setCurrentPage, resetToDemo } = useFinance();
  const [step, setStep] = useState<number>(1);

  const breakdown = calculateBreakdown(profile);

  const handleInputChange = (field: keyof typeof profile, value: any) => {
    updateProfile({ [field]: value });
  };

  const handleNumberChange = (field: keyof typeof profile, strVal: string) => {
    const num = parseFloat(strVal) || 0;
    updateProfile({ [field]: num });
  };

  const autofillDemo = () => {
    updateProfile(DEFAULT_PROFILE);
  };

  const finishOnboarding = () => {
    updateProfile({ isOnboarded: true });
    setCurrentPage('dashboard');
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12">
      {/* Top Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-8 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>2-Minute Financial Setup</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Let&apos;s map your financial baseline
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            No banking credentials or account logins needed. Quick estimates work great.
          </p>
        </div>

        {/* Quick autofill helper */}
        <div className="flex items-center gap-2.5">
          <button
            id="onboarding-autofill-btn"
            onClick={autofillDemo}
            type="button"
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 text-slate-300 hover:text-white text-xs font-semibold transition-all shadow-sm"
            title="Populate with realistic Gen Z demo finances"
          >
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>Autofill Demo Profile</span>
          </button>
        </div>
      </div>

      {/* Stepper Progress Bar */}
      <div className="py-6">
        <div className="grid grid-cols-4 gap-2.5">
          {[
            { num: 1, title: 'Income' },
            { num: 2, title: 'Needs' },
            { num: 3, title: 'Wants' },
            { num: 4, title: 'Savings & Goals' },
          ].map((item) => (
            <button
              key={item.num}
              onClick={() => setStep(item.num)}
              className="flex flex-col items-start gap-1.5 text-left group"
            >
              <div 
                className={`h-1.5 w-full rounded-full transition-colors ${
                  step >= item.num ? 'bg-emerald-400' : 'bg-slate-800'
                }`}
              />
              <span className={`text-xs font-medium ${step === item.num ? 'text-emerald-400 font-semibold' : 'text-slate-400'}`}>
                {item.num}. {item.title}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Main Form & Live Sidebar Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 pt-2">
        {/* Left 2 Cols: Step Forms */}
        <div className="lg:col-span-2 space-y-6">
          {/* STEP 1: INCOME */}
          {step === 1 && (
            <div className="p-6 sm:p-8 rounded-2xl bg-[#0E1422] border border-slate-800/90 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <DollarSign className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Step 1: Your Income &amp; Flow</h2>
                  <p className="text-xs text-slate-400">What hits your bank account each month after taxes?</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Your Name or Alias
                  </label>
                  <input
                    id="input-user-name"
                    type="text"
                    value={profile.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    placeholder="e.g. Alex Rivera"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Occupation / Career Stage
                  </label>
                  <input
                    id="input-user-occupation"
                    type="text"
                    value={profile.occupation}
                    onChange={(e) => handleInputChange('occupation', e.target.value)}
                    placeholder="e.g. UX Designer / Student / Engineer"
                    className="w-full px-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Primary Monthly Take-Home Pay ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-monthly-income"
                      type="number"
                      min="0"
                      step="50"
                      value={profile.monthlyIncome || ''}
                      onChange={(e) => handleNumberChange('monthlyIncome', e.target.value)}
                      placeholder="4200"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">Total post-tax salary or regular earnings</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Side Hustles &amp; Extra Income ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-additional-income"
                      type="number"
                      min="0"
                      step="50"
                      value={profile.additionalIncome || ''}
                      onChange={(e) => handleNumberChange('additionalIncome', e.target.value)}
                      placeholder="350"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">Freelance, tutoring, gigs, investments</p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: FIXED ESSENTIALS (NEEDS) */}
          {step === 2 && (
            <div className="p-6 sm:p-8 rounded-2xl bg-[#0E1422] border border-slate-800/90 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Home className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Step 2: Fixed Essentials (&ldquo;Needs&rdquo;)</h2>
                  <p className="text-xs text-slate-400">Non-negotiable monthly expenses to live and work safely.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Rent / Housing &amp; Insurance ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-rent"
                      type="number"
                      min="0"
                      value={profile.rentOrHousing || ''}
                      onChange={(e) => handleNumberChange('rentOrHousing', e.target.value)}
                      placeholder="1400"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Utilities, Wifi &amp; Phone ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-utilities"
                      type="number"
                      min="0"
                      value={profile.utilities || ''}
                      onChange={(e) => handleNumberChange('utilities', e.target.value)}
                      placeholder="140"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Essential Groceries ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-groceries"
                      type="number"
                      min="0"
                      value={profile.groceries || ''}
                      onChange={(e) => handleNumberChange('groceries', e.target.value)}
                      placeholder="400"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Transit, Gas &amp; Commute ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-transport"
                      type="number"
                      min="0"
                      value={profile.transportation || ''}
                      onChange={(e) => handleNumberChange('transportation', e.target.value)}
                      placeholder="180"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Minimum Monthly Debt Payments ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-debt-min"
                      type="number"
                      min="0"
                      value={profile.debtPayments || ''}
                      onChange={(e) => handleNumberChange('debtPayments', e.target.value)}
                      placeholder="220"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">
                    Student loans, car loans, or minimum card payments.
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: LIFESTYLE & WANTS */}
          {step === 3 && (
            <div className="p-6 sm:p-8 rounded-2xl bg-[#0E1422] border border-slate-800/90 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Coffee className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Step 3: Lifestyle &amp; Fun (&ldquo;Wants&rdquo;)</h2>
                  <p className="text-xs text-slate-400">Dining out, entertainment, shopping, and subscriptions.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Dining Out &amp; Coffee ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-dining"
                      type="number"
                      min="0"
                      value={profile.diningAndTakeout || ''}
                      onChange={(e) => handleNumberChange('diningAndTakeout', e.target.value)}
                      placeholder="350"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Digital Subscriptions ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-subscriptions"
                      type="number"
                      min="0"
                      value={profile.subscriptions || ''}
                      onChange={(e) => handleNumberChange('subscriptions', e.target.value)}
                      placeholder="95"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">Spotify, Netflix, gym, cloud storage</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Shopping, Fashion &amp; Tech ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-shopping"
                      type="number"
                      min="0"
                      value={profile.entertainmentAndShopping || ''}
                      onChange={(e) => handleNumberChange('entertainmentAndShopping', e.target.value)}
                      placeholder="280"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Other / Miscellaneous ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-other"
                      type="number"
                      min="0"
                      value={profile.otherExpenses || ''}
                      onChange={(e) => handleNumberChange('otherExpenses', e.target.value)}
                      placeholder="120"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: ASSETS, DEBT & GOALS */}
          {step === 4 && (
            <div className="p-6 sm:p-8 rounded-2xl bg-[#0E1422] border border-slate-800/90 space-y-6">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-800">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-white">Step 4: Current Net Worth &amp; Target Goals</h2>
                  <p className="text-xs text-slate-400">Where you stand right now, and what you want to achieve.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Current Total Savings &amp; Cash ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-current-savings"
                      type="number"
                      min="0"
                      value={profile.currentSavings || ''}
                      onChange={(e) => handleNumberChange('currentSavings', e.target.value)}
                      placeholder="4000"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">High-yield savings, checking, cash</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1.5">
                    Total Outstanding Debt Balance ($)
                  </label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-500 text-sm font-mono">$</span>
                    <input
                      id="input-total-debt"
                      type="number"
                      min="0"
                      value={profile.totalDebt || ''}
                      onChange={(e) => handleNumberChange('totalDebt', e.target.value)}
                      placeholder="6500"
                      className="w-full pl-8 pr-4 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-white font-mono text-sm focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                  <p className="text-[11px] text-slate-400 mt-1">Student loans, car loan, credit card total</p>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/70 border border-slate-800 space-y-2">
                <span className="text-xs font-semibold text-slate-200">Pre-configured Financial Goals</span>
                <p className="text-xs text-slate-400">
                  We will initialize starter goals for you: Emergency Fund, Travel Vacation, and Tech Gadget purchase. You can customize or add more on the Goals page.
                </p>
              </div>
            </div>
          )}

          {/* Stepper Bottom Controls */}
          <div className="flex items-center justify-between pt-4">
            {step > 1 ? (
              <button
                id="onboarding-prev-btn"
                type="button"
                onClick={() => setStep(step - 1)}
                className="flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-850 text-slate-300 text-xs font-semibold transition-colors"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>
            ) : (
              <div />
            )}

            {step < 4 ? (
              <button
                id="onboarding-next-btn"
                type="button"
                onClick={() => setStep(step + 1)}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-sm shadow-emerald-950 transition-all active:scale-95"
              >
                <span>Continue to Step {step + 1}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                id="onboarding-finish-btn"
                type="button"
                onClick={finishOnboarding}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs shadow-sm shadow-emerald-950 transition-all hover:scale-[1.02] active:scale-95"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save &amp; Open Dashboard</span>
              </button>
            )}
          </div>
        </div>

        {/* Right 1 Col: Real-time calculation summary sidebar */}
        <div className="space-y-6">
          <div className="p-6 rounded-2xl bg-[#0E1422] border border-slate-800/90 space-y-5 sticky top-20 shadow-xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-xs font-bold text-white uppercase tracking-wider">
                Live Breakdown
              </h3>
              <span className="text-[11px] font-mono font-medium px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                50/30/20 Rule
              </span>
            </div>

            {/* Income */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Total Monthly Income</span>
              <span className="font-mono font-bold text-white text-sm">
                {formatCurrency(breakdown.totalIncome)}
              </span>
            </div>

            {/* Fixed */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Needs (50% target)</span>
                <span className="font-mono text-slate-200 font-medium">
                  {formatCurrency(breakdown.fixedExpenses)} ({breakdown.needsPercent}%)
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    breakdown.needsPercent > 55 ? 'bg-amber-400' : 'bg-emerald-500'
                  }`}
                  style={{ width: `${Math.min(100, breakdown.needsPercent)}%` }}
                />
              </div>
            </div>

            {/* Wants */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-slate-400">Wants (30% target)</span>
                <span className="font-mono text-slate-200 font-medium">
                  {formatCurrency(breakdown.variableExpenses)} ({breakdown.wantsPercent}%)
                </span>
              </div>
              <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                <div 
                  className={`h-full transition-all duration-300 ${
                    breakdown.wantsPercent > 35 ? 'bg-amber-400' : 'bg-emerald-400'
                  }`}
                  style={{ width: `${Math.min(100, breakdown.wantsPercent)}%` }}
                />
              </div>
            </div>

            {/* Free Cash Flow */}
            <div className="pt-3 border-t border-slate-800 space-y-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-emerald-400 font-semibold">Monthly Free Cash Flow</span>
                <span className="font-mono font-bold text-emerald-400 text-base">
                  {formatCurrency(breakdown.netCashFlow)}
                </span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span>Savings &amp; Investing Rate</span>
                <span className="font-mono font-bold text-teal-300">{breakdown.savingsRate}%</span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/80 border border-slate-850 text-[11px] text-slate-400 flex items-start gap-2.5">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                Your data stays strictly in local browser storage. You can update or reset these figures anytime.
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
