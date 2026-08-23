import React, { useState, useEffect } from 'react';
import { 
  Sparkles, 
  TrendingUp, 
  TrendingDown, 
  DollarSign, 
  ArrowRight, 
  RotateCcw, 
  Bot, 
  Loader2, 
  CheckCircle, 
  HelpCircle,
  PiggyBank,
  Wallet,
  ShoppingBag,
  Zap,
  Target,
  Sliders
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { calculateBreakdown, formatCurrency } from '../../utils/finance';
import { explainWhatIfScenario, AIAnalysisResult } from '../../services/geminiService';

type VariableType = 'savings' | 'spending' | 'income' | 'purchase';

export const SimulatorPlaceholder: React.FC = () => {
  const { profile, setCurrentPage } = useFinance();
  const breakdown = calculateBreakdown(profile);

  // Active Variable being modified
  const [selectedVariable, setSelectedVariable] = useState<VariableType>('savings');
  
  // Adjustment amount ($)
  const [adjustmentAmount, setAdjustmentAmount] = useState<number>(300);

  // AI explanation state
  const [aiExplanation, setAiExplanation] = useState<AIAnalysisResult | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // Goal context
  const mainGoal = profile.goals && profile.goals.length > 0
    ? profile.goals[0]
    : {
        title: 'Emergency Fund',
        targetAmount: Math.max(5000, breakdown.fixedExpenses * 3),
        currentAmount: profile.currentSavings,
        monthlyContribution: Math.max(150, Math.round(breakdown.netCashFlow * 0.5)),
      };

  const remainingGoal = Math.max(0, mainGoal.targetAmount - mainGoal.currentAmount);

  // Base monthly contribution to goal
  const baseMonthlyContribution = mainGoal.monthlyContribution > 0
    ? mainGoal.monthlyContribution
    : Math.max(100, Math.round(breakdown.netCashFlow * 0.5));

  // =========================================================================
  // PURE JAVASCRIPT MATHEMATICAL CALCULATIONS (Zero LLM for basic math)
  // =========================================================================
  
  // 1. Current Plan Months
  const currentMonths = remainingGoal <= 0 
    ? 0 
    : Math.max(1, Math.ceil(remainingGoal / Math.max(1, baseMonthlyContribution)));

  // 2. Calculate New Monthly Contribution / Cash Flow based on selected variable
  let simulatedMonthlyContribution = baseMonthlyContribution;
  let simulatedRemainingGoal = remainingGoal;

  if (selectedVariable === 'savings') {
    // "What if I save $X more every month?"
    simulatedMonthlyContribution = baseMonthlyContribution + adjustmentAmount;
  } else if (selectedVariable === 'spending') {
    // "What if I spend $X less every month?" (Redirected to goal)
    simulatedMonthlyContribution = baseMonthlyContribution + adjustmentAmount;
  } else if (selectedVariable === 'income') {
    // "What if I earn $X more every month?" (Redirected to goal)
    simulatedMonthlyContribution = baseMonthlyContribution + adjustmentAmount;
  } else if (selectedVariable === 'purchase') {
    // "What if I make a major purchase of $X?" (Reduces current liquid savings or delays goal)
    // If one-time purchase is paid from savings, remaining goal increases or current savings drops
    const effectiveCurrentSavings = Math.max(0, mainGoal.currentAmount - adjustmentAmount);
    simulatedRemainingGoal = Math.max(0, mainGoal.targetAmount - effectiveCurrentSavings);
    simulatedMonthlyContribution = baseMonthlyContribution;
  }

  // 3. New Plan Months
  const newMonths = simulatedRemainingGoal <= 0
    ? 0
    : Math.max(1, Math.ceil(simulatedRemainingGoal / Math.max(1, simulatedMonthlyContribution)));

  // 4. Difference (Months faster or slower)
  const differenceMonths = currentMonths - newMonths;
  const isFaster = differenceMonths > 0;
  const isSlower = differenceMonths < 0;

  // Run Gemini only for natural language explanation of the computed result
  const fetchAiExplanation = async () => {
    setLoadingAi(true);
    try {
      let scenarioType: 'save_more' | 'spend_less' | 'increase_income' | 'major_purchase' = 'save_more';
      let variableName = 'Monthly savings';

      if (selectedVariable === 'savings') {
        scenarioType = 'save_more';
        variableName = 'Monthly savings';
      } else if (selectedVariable === 'spending') {
        scenarioType = 'spend_less';
        variableName = 'Discretionary spending reduction';
      } else if (selectedVariable === 'income') {
        scenarioType = 'increase_income';
        variableName = 'Monthly income increase';
      } else {
        scenarioType = 'major_purchase';
        variableName = 'Major purchase outlay';
      }

      const res = await explainWhatIfScenario(profile, breakdown, {
        scenarioType,
        variableName,
        adjustmentAmount,
        currentMonths,
        newMonths,
        differenceMonths,
        goalName: mainGoal.title,
        goalTarget: mainGoal.targetAmount,
        goalCurrent: mainGoal.currentAmount,
      });
      setAiExplanation(res);
    } catch (err) {
      console.warn('What-If explanation error:', err);
    } finally {
      setLoadingAi(false);
    }
  };

  useEffect(() => {
    fetchAiExplanation();
  }, [selectedVariable, adjustmentAmount]);

  // Preset Scenario Handlers
  const handlePreset = (type: VariableType, amount: number) => {
    setSelectedVariable(type);
    setAdjustmentAmount(amount);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>FinPilot Hackathon Feature</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            What-If Financial Simulator
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Modify one variable and instantly see the timeline impact on your goal in pure JavaScript math.
          </p>
        </div>

        <button
          id="simulator-refresh-btn"
          onClick={fetchAiExplanation}
          disabled={loadingAi}
          className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 hover:border-slate-700 text-slate-300 text-xs font-semibold self-start sm:self-auto transition-all disabled:opacity-50"
        >
          <RotateCcw className={`w-3.5 h-3.5 ${loadingAi ? 'animate-spin text-emerald-400' : ''}`} />
          <span>Refresh AI Summary</span>
        </button>
      </div>

      {/* 3 PRESET SCENARIOS */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-400 block px-1">
          Preset Scenarios
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {/* Preset 1: Save More */}
          <button
            id="preset-save-more"
            onClick={() => handlePreset('savings', 300)}
            className={`p-4 rounded-xl text-left border transition-all flex items-center justify-between group ${
              selectedVariable === 'savings' && adjustmentAmount === 300
                ? 'bg-emerald-500/10 border-emerald-500/50 text-white'
                : 'bg-[#0D1322] border-slate-800 hover:border-slate-700 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <PiggyBank className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold">Save More</div>
                <div className="text-[11px] text-slate-400">+$300 / month</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
          </button>

          {/* Preset 2: Spend Less */}
          <button
            id="preset-spend-less"
            onClick={() => handlePreset('spending', 200)}
            className={`p-4 rounded-xl text-left border transition-all flex items-center justify-between group ${
              selectedVariable === 'spending' && adjustmentAmount === 200
                ? 'bg-emerald-500/10 border-emerald-500/50 text-white'
                : 'bg-[#0D1322] border-slate-800 hover:border-slate-700 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-cyan-500/20 text-cyan-400 flex items-center justify-center">
                <Wallet className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold">Spend Less</div>
                <div className="text-[11px] text-slate-400">-$200 / month dining/wants</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
          </button>

          {/* Preset 3: Increase Income */}
          <button
            id="preset-increase-income"
            onClick={() => handlePreset('income', 500)}
            className={`p-4 rounded-xl text-left border transition-all flex items-center justify-between group ${
              selectedVariable === 'income' && adjustmentAmount === 500
                ? 'bg-emerald-500/10 border-emerald-500/50 text-white'
                : 'bg-[#0D1322] border-slate-800 hover:border-slate-700 text-slate-300'
            }`}
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-purple-500/20 text-purple-400 flex items-center justify-center">
                <TrendingUp className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-bold">Increase Income</div>
                <div className="text-[11px] text-slate-400">+$500 / month side gig</div>
              </div>
            </div>
            <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-purple-400 transition-colors" />
          </button>
        </div>
      </div>

      {/* VARIABLE CONTROLS CARD */}
      <div className="p-6 rounded-2xl bg-[#0D1322] border border-slate-800 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sliders className="w-4 h-4 text-emerald-400" />
            <h2 className="text-sm font-bold text-white uppercase tracking-wider">
              Select Variable to Modify
            </h2>
          </div>
          <span className="text-xs text-slate-400">
            Target Goal: <strong className="text-white">{mainGoal.title}</strong> ({formatCurrency(mainGoal.targetAmount)})
          </span>
        </div>

        {/* 4 Variable Tabs: Monthly savings, Monthly spending, Monthly income, Major purchase */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <button
            id="tab-monthly-savings"
            onClick={() => setSelectedVariable('savings')}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all text-center ${
              selectedVariable === 'savings'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-850'
            }`}
          >
            Monthly Savings
          </button>

          <button
            id="tab-monthly-spending"
            onClick={() => setSelectedVariable('spending')}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all text-center ${
              selectedVariable === 'spending'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-850'
            }`}
          >
            Monthly Spending
          </button>

          <button
            id="tab-monthly-income"
            onClick={() => setSelectedVariable('income')}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all text-center ${
              selectedVariable === 'income'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-850'
            }`}
          >
            Monthly Income
          </button>

          <button
            id="tab-major-purchase"
            onClick={() => setSelectedVariable('purchase')}
            className={`py-2.5 px-3 rounded-xl text-xs font-semibold transition-all text-center ${
              selectedVariable === 'purchase'
                ? 'bg-emerald-500 text-slate-950 shadow-md'
                : 'bg-slate-900 text-slate-300 hover:bg-slate-850'
            }`}
          >
            Major Purchase
          </button>
        </div>

        {/* Dynamic Interactive Input & Slider */}
        <div className="p-4 sm:p-5 rounded-xl bg-slate-900/80 border border-slate-800 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <label htmlFor="simulator-amount-input" className="text-xs font-medium text-slate-300 block">
                {selectedVariable === 'savings' && 'What if I save more every month?'}
                {selectedVariable === 'spending' && 'What if I spend less on flexible wants every month?'}
                {selectedVariable === 'income' && 'What if I increase my monthly income?'}
                {selectedVariable === 'purchase' && 'What if I make a one-time major purchase?'}
              </label>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Current savings balance: <strong className="text-slate-200">{formatCurrency(profile.currentSavings)}</strong> &bull; Current monthly surplus: <strong className="text-emerald-400">{formatCurrency(breakdown.netCashFlow)}/mo</strong>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-400 font-mono">$</span>
              <input
                id="simulator-amount-input"
                type="number"
                min={0}
                max={10000}
                step={50}
                value={adjustmentAmount}
                onChange={(e) => setAdjustmentAmount(Math.max(0, parseInt(e.target.value, 10) || 0))}
                className="w-32 px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-white font-mono font-bold text-base focus:outline-none focus:border-emerald-500 text-right"
              />
            </div>
          </div>

          <input
            id="simulator-amount-slider"
            type="range"
            min={0}
            max={selectedVariable === 'purchase' ? 5000 : 2000}
            step={50}
            value={adjustmentAmount}
            onChange={(e) => setAdjustmentAmount(parseInt(e.target.value, 10))}
            className="w-full h-2 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-emerald-400"
          />

          <div className="flex justify-between text-[11px] text-slate-500 font-mono">
            <span>$0</span>
            <span>$500</span>
            <span>$1,000</span>
            <span>{selectedVariable === 'purchase' ? '$5,000' : '$2,000'}</span>
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* COMPARISON RESULTS: CURRENT PLAN vs. NEW PLAN vs. DIFFERENCE               */}
      {/* ========================================================================= */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        
        {/* 1. CURRENT PLAN */}
        <div id="card-current-plan" className="p-6 rounded-2xl bg-[#0D1322] border border-slate-800 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
            Current Plan
          </span>
          <div className="text-3xl font-extrabold font-mono text-white">
            {currentMonths} <span className="text-sm font-sans font-normal text-slate-400">months</span>
          </div>
          <p className="text-xs text-slate-400">
            At base contribution rate of <strong className="text-slate-300">{formatCurrency(baseMonthlyContribution)}/mo</strong>
          </p>
        </div>

        {/* 2. NEW PLAN */}
        <div id="card-new-plan" className="p-6 rounded-2xl bg-[#0D1322] border border-emerald-500/30 bg-emerald-500/5 space-y-3">
          <span className="text-xs font-bold uppercase tracking-wider text-emerald-400 block">
            New Plan
          </span>
          <div className="text-3xl font-extrabold font-mono text-emerald-300">
            {newMonths} <span className="text-sm font-sans font-normal text-emerald-400/80">months</span>
          </div>
          <p className="text-xs text-slate-300">
            {selectedVariable === 'purchase'
              ? `After absorbing ${formatCurrency(adjustmentAmount)} expense`
              : `At adjusted contribution of ${formatCurrency(simulatedMonthlyContribution)}/mo`}
          </p>
        </div>

        {/* 3. DIFFERENCE */}
        <div id="card-plan-difference" className="p-6 rounded-2xl bg-[#0D1322] border border-slate-800 space-y-3 flex flex-col justify-between">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
            Difference
          </span>
          <div>
            <div className={`text-2xl sm:text-3xl font-extrabold font-mono flex items-center gap-1.5 ${
              isFaster ? 'text-emerald-400' : isSlower ? 'text-rose-400' : 'text-slate-300'
            }`}>
              {isFaster && <TrendingUp className="w-6 h-6 shrink-0" />}
              {isSlower && <TrendingDown className="w-6 h-6 shrink-0" />}
              <span>
                {Math.abs(differenceMonths)} {Math.abs(differenceMonths) === 1 ? 'month' : 'months'}
              </span>
            </div>
            <span className={`text-xs font-semibold mt-1 block ${
              isFaster ? 'text-emerald-400' : isSlower ? 'text-rose-400' : 'text-slate-400'
            }`}>
              {isFaster && `${differenceMonths} months faster`}
              {isSlower && `${Math.abs(differenceMonths)} months delay`}
              {differenceMonths === 0 && 'No timeline change'}
            </span>
          </div>
          <p className="text-[11px] text-slate-400">
            Calculated locally in JavaScript math.
          </p>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* GEMINI NATURAL LANGUAGE EXPLANATION                                       */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-7 rounded-2xl bg-gradient-to-br from-[#0D182E] to-[#070D1A] border border-emerald-500/30 space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Bot className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                FinPilot AI Explanation
              </h3>
              <span className="text-[11px] text-slate-400">Natural language interpretation</span>
            </div>
          </div>

          {loadingAi && (
            <div className="flex items-center gap-1.5 text-xs text-emerald-400">
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Analyzing...</span>
            </div>
          )}
        </div>

        <div className="text-sm sm:text-base font-medium text-slate-100 leading-relaxed">
          {aiExplanation?.summary || (
            selectedVariable === 'savings'
              ? `Saving an additional ${formatCurrency(adjustmentAmount)} each month could help you reach your ${mainGoal.title} approximately ${Math.abs(differenceMonths)} months sooner.`
              : selectedVariable === 'spending'
              ? `Cutting ${formatCurrency(adjustmentAmount)} in monthly spending frees up surplus to achieve your ${mainGoal.title} ${Math.abs(differenceMonths)} months earlier.`
              : selectedVariable === 'income'
              ? `Increasing monthly income by ${formatCurrency(adjustmentAmount)} accelerates your ${mainGoal.title} completion by ${Math.abs(differenceMonths)} months.`
              : `Making a ${formatCurrency(adjustmentAmount)} purchase shifts your milestone completion date by ${Math.abs(differenceMonths)} months.`
          )}
        </div>

        {aiExplanation?.recommendations && aiExplanation.recommendations.length > 0 && (
          <div className="pt-2 border-t border-slate-800/80 space-y-1.5">
            {aiExplanation.recommendations.map((rec, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-emerald-300/90 font-medium">
                <CheckCircle className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span>{rec}</span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};
