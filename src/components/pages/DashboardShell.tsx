import React, { useState, useEffect } from 'react';
import { 
  DollarSign, 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Bot, 
  Target, 
  Sparkles, 
  ChevronRight, 
  CheckCircle, 
  Loader2, 
  Home, 
  Utensils, 
  Car, 
  Film, 
  Receipt, 
  MoreHorizontal,
  Calendar,
  RotateCcw,
  Info,
  ShieldCheck,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { 
  calculateBreakdown, 
  formatCurrency, 
  calculateFinancialHealthScore,
  getSpendingCategories 
} from '../../utils/finance';
import { 
  getProminentDashboardInsight, 
  SingleInsightResult 
} from '../../services/geminiService';

export const DashboardShell: React.FC = () => {
  const { profile, setCurrentPage } = useFinance();
  const breakdown = calculateBreakdown(profile);
  const healthScore = calculateFinancialHealthScore(profile, breakdown);
  const spendingCategories = getSpendingCategories(profile, breakdown.totalExpenses);

  const [aiInsight, setAiInsight] = useState<SingleInsightResult | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Dynamic greeting based on current local hour
  const getGreeting = () => {
    const hour = new Date().getHours();
    if (hour < 12) return 'Good morning';
    if (hour < 18) return 'Good afternoon';
    return 'Good evening';
  };

  const userName = profile.name ? profile.name.split(' ')[0] : 'Navigator';

  // Fetch or refresh the single prominent Gemini AI insight
  const fetchAiInsight = async () => {
    setLoadingAi(true);
    try {
      const res = await getProminentDashboardInsight(profile, breakdown);
      setAiInsight(res);
    } catch (err) {
      console.warn('Error fetching prominent AI insight:', err);
    } finally {
      setLoadingAi(false);
    }
  };

  useEffect(() => {
    fetchAiInsight();
  }, [
    profile.monthlyIncome, 
    profile.rentOrHousing, 
    profile.diningAndTakeout, 
    profile.subscriptions,
    profile.currentSavings
  ]);

  // Main financial goal (primary goal or fallback to first)
  const mainGoal = profile.goals && profile.goals.length > 0
    ? profile.goals[0]
    : {
        id: 'default-emergency',
        title: '3-Month Emergency Fund',
        targetAmount: Math.max(3000, breakdown.fixedExpenses * 3),
        currentAmount: profile.currentSavings,
        targetDate: '2026-12-31',
        category: 'emergency' as const,
        monthlyContribution: Math.max(150, Math.round(breakdown.netCashFlow * 0.4)),
        priority: 'high' as const,
      };

  const goalProgressPct = mainGoal.targetAmount > 0 
    ? Math.min(100, Math.round((mainGoal.currentAmount / mainGoal.targetAmount) * 100))
    : 0;

  const remainingGoalAmount = Math.max(0, mainGoal.targetAmount - mainGoal.currentAmount);
  
  // Calculate realistic estimated completion date
  const getEstimatedCompletionText = () => {
    if (remainingGoalAmount <= 0) return 'Goal Completed! 🎉';
    const monthlyRate = mainGoal.monthlyContribution > 0 
      ? mainGoal.monthlyContribution 
      : Math.max(50, breakdown.netCashFlow * 0.4);
    
    if (monthlyRate <= 0) return 'Need monthly contributions to estimate';
    const monthsNeeded = Math.ceil(remainingGoalAmount / monthlyRate);
    
    const finishDate = new Date();
    finishDate.setMonth(finishDate.getMonth() + monthsNeeded);
    return `${finishDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' })} (~${monthsNeeded} mo)`;
  };

  // Icon mapper for categories
  const getCategoryIcon = (iconName: string) => {
    switch (iconName) {
      case 'Home': return Home;
      case 'Utensils': return Utensils;
      case 'Car': return Car;
      case 'Film': return Film;
      case 'Receipt': return Receipt;
      default: return MoreHorizontal;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      
      {/* ========================================================================= */}
      {/* TOP SECTION: Greeting, Subtitle, & Primary Cards                          */}
      {/* ========================================================================= */}
      <section id="dashboard-top-section" className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              {getGreeting()}, {userName}
            </h1>
            <p className="text-sm text-slate-400 mt-1">
              Here&apos;s your financial picture this month.
            </p>
          </div>

          <div className="flex items-center gap-2.5">
            <button
              id="dash-refresh-insight-btn"
              onClick={fetchAiInsight}
              disabled={loadingAi}
              className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold transition-all disabled:opacity-50"
              title="Refresh AI Insights"
            >
              <RotateCcw className={`w-3.5 h-3.5 ${loadingAi ? 'animate-spin text-emerald-400' : ''}`} />
              <span className="hidden sm:inline">Refresh Insight</span>
            </button>

            <button
              id="dash-top-ask-finpilot-btn"
              onClick={() => setCurrentPage('coach')}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-300 text-xs font-semibold transition-all shadow-sm"
            >
              <Bot className="w-4 h-4 text-emerald-400" />
              <span>Ask FinPilot</span>
            </button>
          </div>
        </div>

        {/* 4 Primary Cards: Income, Spending, Available Money, Savings Rate */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          
          {/* 1. Monthly Income */}
          <div id="card-monthly-income" className="p-5 rounded-2xl bg-[#0D1322] border border-slate-800 hover:border-slate-750 transition-all flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Monthly Income</span>
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <DollarSign className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-white tracking-tight">
                {formatCurrency(breakdown.totalIncome)}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Net monthly take-home pay
              </p>
            </div>
          </div>

          {/* 2. Monthly Spending */}
          <div id="card-monthly-spending" className="p-5 rounded-2xl bg-[#0D1322] border border-slate-800 hover:border-slate-750 transition-all flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Monthly Spending</span>
              <div className="w-8 h-8 rounded-xl bg-rose-500/10 text-rose-400 flex items-center justify-center">
                <ArrowDownRight className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-white tracking-tight">
                {formatCurrency(breakdown.totalExpenses)}
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Fixed needs + flexible lifestyle
              </p>
            </div>
          </div>

          {/* 3. Available Money */}
          <div id="card-available-money" className="p-5 rounded-2xl bg-[#0D1322] border border-slate-800 hover:border-slate-750 transition-all flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Available Money</span>
              <div className="w-8 h-8 rounded-xl bg-teal-500/10 text-teal-400 flex items-center justify-center">
                <ArrowUpRight className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-emerald-400 tracking-tight">
                {formatCurrency(breakdown.netCashFlow)}
              </div>
              <p className="text-[11px] text-emerald-400/80 mt-1">
                Unallocated cash for savings &amp; goals
              </p>
            </div>
          </div>

          {/* 4. Savings Rate */}
          <div id="card-savings-rate" className="p-5 rounded-2xl bg-[#0D1322] border border-slate-800 hover:border-slate-750 transition-all flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-slate-400">Savings Rate</span>
              <div className="w-8 h-8 rounded-xl bg-cyan-500/10 text-cyan-400 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
            </div>
            <div>
              <div className="text-2xl sm:text-3xl font-bold font-mono text-cyan-300 tracking-tight">
                {breakdown.savingsRate}%
              </div>
              <p className="text-[11px] text-slate-400 mt-1">
                Benchmark target is 20%+
              </p>
            </div>
          </div>

        </div>
      </section>

      {/* ========================================================================= */}
      {/* AI INSIGHT: One prominent Gemini-generated insight with "Ask FinPilot"      */}
      {/* ========================================================================= */}
      <section id="dashboard-ai-insight-section">
        <div className="relative overflow-hidden p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-[#0D182E] via-[#0B1426] to-[#070D1A] border border-emerald-500/30 shadow-xl">
          {/* Subtle glowing backdrop accent */}
          <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

          <div className="relative flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="flex items-start gap-4">
              <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0 shadow-inner">
                <Sparkles className="w-5 h-5" />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    {aiInsight?.headline || 'AI Smart Insight'}
                  </span>
                  {loadingAi && (
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                  )}
                  {aiInsight?.isFallback && (
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-slate-800 text-slate-400 font-medium">
                      Calculated
                    </span>
                  )}
                </div>

                <p className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed max-w-3xl">
                  {aiInsight?.insight || 
                    `You're spending more on dining than your target. Reducing it by $80/month could help you reach your ${mainGoal.title} goal faster.`}
                </p>

                {aiInsight?.actionableStep && (
                  <p className="text-xs text-emerald-300/90 font-medium flex items-center gap-1.5 pt-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>Next step: {aiInsight.actionableStep}</span>
                  </p>
                )}
              </div>
            </div>

            <div className="shrink-0 flex items-center">
              <button
                id="ask-finpilot-primary-btn"
                onClick={() => setCurrentPage('coach')}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs sm:text-sm transition-all shadow-md shadow-emerald-500/20 hover:scale-[1.02] active:scale-[0.98]"
              >
                <Bot className="w-4 h-4 text-slate-950" />
                <span>Ask FinPilot</span>
                <ArrowRight className="w-4 h-4 text-slate-950 ml-0.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ========================================================================= */}
      {/* 2-COLUMN SECTION: Financial Health (Left) & Spending Breakdown (Right)    */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* ----------------------------------------------------------------------- */}
        {/* FINANCIAL HEALTH: Simple score from 0-100 & educational estimate label  */}
        {/* ----------------------------------------------------------------------- */}
        <section id="dashboard-financial-health-section" className="lg:col-span-5 p-6 sm:p-7 rounded-2xl bg-[#0D1322] border border-slate-800 flex flex-col justify-between space-y-6">
          
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Financial Health</span>
              </h2>
              <span className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                healthScore.score >= 80 
                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                  : healthScore.score >= 65
                  ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/20'
                  : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
              }`}>
                {healthScore.label}
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Evaluated on 4 core stability factors.
            </p>
          </div>

          {/* Large Clean Score Gauge / Number */}
          <div className="py-2 flex items-center justify-center">
            <div className="relative w-36 h-36 flex items-center justify-center">
              {/* Circular SVG Ring */}
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className="stroke-slate-800"
                  strokeWidth="8"
                  fill="transparent"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="42"
                  className={`transition-all duration-700 ${
                    healthScore.score >= 80 ? 'stroke-emerald-400' : healthScore.score >= 65 ? 'stroke-cyan-400' : 'stroke-amber-400'
                  }`}
                  strokeWidth="8"
                  strokeDasharray={264}
                  strokeDashoffset={264 - (264 * healthScore.score) / 100}
                  strokeLinecap="round"
                  fill="transparent"
                />
              </svg>

              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-extrabold font-mono text-white tracking-tight">
                  {healthScore.score}
                </span>
                <span className="text-[11px] font-medium text-slate-400">
                  out of 100
                </span>
              </div>
            </div>
          </div>

          {/* Breakdown of 4 Drivers: savings rate, expense-to-income, debt, goals */}
          <div className="space-y-2.5 pt-2 border-t border-slate-800/80">
            {/* Savings Rate */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Savings Rate (20%+ target)</span>
              <span className="font-mono font-semibold text-slate-200">{healthScore.savingsScore} / 30 pts</span>
            </div>
            {/* Expense-to-Income */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Expense-to-Income Ratio</span>
              <span className="font-mono font-semibold text-slate-200">{healthScore.expenseRatioScore} / 30 pts</span>
            </div>
            {/* Debt Management */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Debt Exposure</span>
              <span className="font-mono font-semibold text-slate-200">{healthScore.debtScore} / 20 pts</span>
            </div>
            {/* Progress toward goals */}
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Goal Milestone Progress</span>
              <span className="font-mono font-semibold text-slate-200">{healthScore.goalsScore} / 20 pts</span>
            </div>
          </div>

          {/* Educational Disclaimer Notice */}
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-[11px] text-slate-400 flex items-start gap-2">
            <Info className="w-4 h-4 text-slate-500 shrink-0 mt-0.5" />
            <span>
              <strong>Educational Estimate:</strong> This score is a simulated metric for financial awareness and budgeting guidance, not an official credit score or professional financial rating.
            </span>
          </div>

        </section>

        {/* ----------------------------------------------------------------------- */}
        {/* SPENDING: Simple breakdown with Housing, Food, Transport, Ent, Bills, Other */}
        {/* ----------------------------------------------------------------------- */}
        <section id="dashboard-spending-section" className="lg:col-span-7 p-6 sm:p-7 rounded-2xl bg-[#0D1322] border border-slate-800 flex flex-col justify-between space-y-6">
          
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h2 className="text-base font-bold text-white">
                Monthly Spending Breakdown
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Total monthly outflow: <span className="font-mono text-white font-semibold">{formatCurrency(breakdown.totalExpenses)}</span>
              </p>
            </div>
            <button
              onClick={() => setCurrentPage('onboarding')}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
            >
              Edit Numbers
            </button>
          </div>

          {/* SINGLE CLEAN CHART: Continuous proportional stacked bar */}
          <div className="space-y-2">
            <div className="flex justify-between items-center text-[11px] text-slate-400">
              <span>Category Allocation</span>
              <span>100% of Expenses</span>
            </div>
            <div className="w-full h-3.5 bg-slate-900 rounded-full overflow-hidden flex p-0.5 gap-0.5">
              {spendingCategories.map((cat) => {
                if (cat.amount <= 0) return null;
                return (
                  <div
                    key={cat.id}
                    title={`${cat.name}: ${formatCurrency(cat.amount)} (${cat.percentage}%)`}
                    style={{ width: `${Math.max(2, cat.percentage)}%`, backgroundColor: cat.color }}
                    className="h-full rounded-sm transition-all duration-300 hover:opacity-90"
                  />
                );
              })}
            </div>
          </div>

          {/* Clean 6-Category Grid: Housing, Food, Transportation, Entertainment, Bills, Other */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {spendingCategories.map((cat) => {
              const Icon = getCategoryIcon(cat.iconName);
              return (
                <div 
                  key={cat.id} 
                  className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 flex items-center justify-between hover:border-slate-700 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div 
                      className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
                      style={{ backgroundColor: `${cat.color}15`, color: cat.color }}
                    >
                      <Icon className="w-4 h-4" />
                    </div>
                    <div>
                      <div className="text-xs font-semibold text-slate-200">
                        {cat.name}
                      </div>
                      <div className="text-[11px] text-slate-400">
                        {cat.percentage}% of spending
                      </div>
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-xs font-bold font-mono text-white">
                      {formatCurrency(cat.amount)}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      / month
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Quick 50/30/20 Contextual Note */}
          <div className="text-[11px] text-slate-400 pt-1 flex items-center justify-between">
            <span>Essential Needs: <strong className="text-slate-200">{breakdown.needsPercent}%</strong></span>
            <span>Flexible Wants: <strong className="text-slate-200">{breakdown.wantsPercent}%</strong></span>
            <span>Net Savings: <strong className="text-emerald-400">{breakdown.savingsRate}%</strong></span>
          </div>

        </section>

      </div>

      {/* ========================================================================= */}
      {/* GOAL PROGRESS: Main financial goal with current, target, %, completion date */}
      {/* ========================================================================= */}
      <section id="dashboard-goal-progress-section" className="p-6 sm:p-7 rounded-2xl bg-[#0D1322] border border-slate-800 space-y-6">
        
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">
                Main Financial Goal Progress
              </h2>
              <p className="text-xs text-slate-400">
                Pacing toward your top milestone.
              </p>
            </div>
          </div>

          <button
            id="view-all-goals-btn"
            onClick={() => setCurrentPage('goals')}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-purple-400 hover:text-purple-300 transition-colors"
          >
            <span>Manage All Goals</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <div className="bg-slate-900/60 p-5 sm:p-6 rounded-xl border border-slate-800/80 space-y-5">
          {/* Header with Title and Current / Target */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-purple-500/10 text-purple-300 border border-purple-500/20">
                Primary Milestone
              </span>
              <h3 className="text-lg font-bold text-white mt-1">
                {mainGoal.title}
              </h3>
            </div>

            <div className="flex items-baseline gap-2">
              <span className="text-2xl font-extrabold font-mono text-purple-300">
                {formatCurrency(mainGoal.currentAmount)}
              </span>
              <span className="text-xs text-slate-400 font-mono">
                / {formatCurrency(mainGoal.targetAmount)} target
              </span>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="w-full h-3 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-800">
              <div 
                className="h-full bg-gradient-to-r from-purple-500 to-emerald-400 rounded-full transition-all duration-500"
                style={{ width: `${goalProgressPct}%` }}
              />
            </div>
            <div className="flex justify-between items-center text-xs text-slate-400">
              <span>{goalProgressPct}% Completed</span>
              <span>{formatCurrency(remainingGoalAmount)} remaining</span>
            </div>
          </div>

          {/* Key Goal Metrics Grid: Current, Target, Completed %, Estimated Completion */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800">
            <div className="space-y-0.5">
              <span className="text-[11px] text-slate-400 block">Current Amount</span>
              <span className="text-sm font-bold font-mono text-white">
                {formatCurrency(mainGoal.currentAmount)}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[11px] text-slate-400 block">Target</span>
              <span className="text-sm font-bold font-mono text-white">
                {formatCurrency(mainGoal.targetAmount)}
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[11px] text-slate-400 block">Progress</span>
              <span className="text-sm font-bold font-mono text-emerald-400">
                {goalProgressPct}%
              </span>
            </div>

            <div className="space-y-0.5">
              <span className="text-[11px] text-slate-400 block flex items-center gap-1">
                <Calendar className="w-3 h-3 text-slate-500" />
                <span>Estimated Completion</span>
              </span>
              <span className="text-xs sm:text-sm font-bold text-purple-300">
                {getEstimatedCompletionText()}
              </span>
            </div>
          </div>
        </div>

      </section>

    </div>
  );
};
