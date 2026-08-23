import React, { useState } from 'react';
import { 
  Target, 
  Plus, 
  Sparkles, 
  Trash2, 
  Edit3, 
  Calendar, 
  Bot, 
  Loader2, 
  CheckCircle, 
  Info,
  DollarSign,
  TrendingUp,
  X,
  Zap,
  ArrowRight
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { formatCurrency, calculateBreakdown } from '../../utils/finance';
import { FinancialGoal } from '../../types';
import { optimizeSingleGoal, AIAnalysisResult } from '../../services/geminiService';

export const GoalsPlaceholder: React.FC = () => {
  const { profile, addGoal, updateGoal, deleteGoal, updateGoalAmount } = useFinance();
  const breakdown = calculateBreakdown(profile);

  // Modal states
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingGoal, setEditingGoal] = useState<FinancialGoal | null>(null);

  // Form states for creating or editing a goal (Strictly 4 fields: Name, Target, Current, Target Date)
  const [goalName, setGoalName] = useState('');
  const [targetAmount, setTargetAmount] = useState('2000');
  const [currentAmount, setCurrentAmount] = useState('500');
  const [targetDate, setTargetDate] = useState('2026-12-31');

  // AI Optimization per goal: mapping goalId -> AIAnalysisResult
  const [optimizingGoalId, setOptimizingGoalId] = useState<string | null>(null);
  const [optimizedResults, setOptimizedResults] = useState<Record<string, AIAnalysisResult>>({});

  // Preset example goal templates
  const exampleTemplates = [
    { title: 'Emergency Fund', target: 5000, current: profile.currentSavings || 1000, months: 6 },
    { title: 'New Laptop', target: 1200, current: 300, months: 4 },
    { title: 'Vacation', target: 2500, current: 600, months: 5 },
    { title: 'Debt Repayment', target: 3000, current: 800, months: 6 },
    { title: 'Investment Fund', target: 6000, current: 1500, months: 12 },
  ];

  // Helper to calculate target date X months from now (YYYY-MM-DD)
  const getDateMonthsFromNow = (months: number) => {
    const d = new Date();
    d.setMonth(d.getMonth() + months);
    return d.toISOString().split('T')[0];
  };

  const handleApplyTemplate = (tmpl: typeof exampleTemplates[0]) => {
    setGoalName(tmpl.title);
    setTargetAmount(tmpl.target.toString());
    setCurrentAmount(tmpl.current.toString());
    setTargetDate(getDateMonthsFromNow(tmpl.months));
  };

  // Pure JavaScript calculation for Required Monthly Contribution
  const calculateRequiredMonthly = (target: number, current: number, dateStr: string): number => {
    const remaining = Math.max(0, target - current);
    if (remaining <= 0) return 0;

    const today = new Date();
    const targetD = new Date(dateStr);
    if (isNaN(targetD.getTime()) || targetD <= today) {
      return remaining; // Due immediately
    }

    const yearDiff = targetD.getFullYear() - today.getFullYear();
    const monthDiff = targetD.getMonth() - today.getMonth();
    const months = Math.max(1, yearDiff * 12 + monthDiff);

    return Math.ceil(remaining / months);
  };

  // Open Create Modal
  const openCreateModal = () => {
    setEditingGoal(null);
    setGoalName('');
    setTargetAmount('2000');
    setCurrentAmount('500');
    setTargetDate(getDateMonthsFromNow(6));
    setShowAddModal(true);
  };

  // Open Edit Modal
  const openEditModal = (goal: FinancialGoal) => {
    setEditingGoal(goal);
    setGoalName(goal.title);
    setTargetAmount(goal.targetAmount.toString());
    setCurrentAmount(goal.currentAmount.toString());
    setTargetDate(goal.targetDate || getDateMonthsFromNow(6));
    setShowAddModal(true);
  };

  // Handle Form Submit (Add or Update)
  const handleSaveGoal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!goalName.trim()) return;

    const targetNum = Math.max(1, parseFloat(targetAmount) || 1000);
    const currentNum = Math.max(0, parseFloat(currentAmount) || 0);
    const calculatedMonthly = calculateRequiredMonthly(targetNum, currentNum, targetDate);

    if (editingGoal) {
      updateGoal(editingGoal.id, {
        title: goalName.trim(),
        targetAmount: targetNum,
        currentAmount: currentNum,
        targetDate,
        monthlyContribution: calculatedMonthly,
      });
    } else {
      addGoal({
        title: goalName.trim(),
        targetAmount: targetNum,
        currentAmount: currentNum,
        targetDate,
        category: 'purchase',
        monthlyContribution: calculatedMonthly,
        priority: 'medium',
      });
    }

    setShowAddModal(false);
    setEditingGoal(null);
  };

  // Optimize specific goal with Gemini
  const handleOptimizeGoal = async (goal: FinancialGoal) => {
    const requiredMonthly = calculateRequiredMonthly(goal.targetAmount, goal.currentAmount, goal.targetDate);
    setOptimizingGoalId(goal.id);
    try {
      const res = await optimizeSingleGoal(profile, breakdown, {
        title: goal.title,
        targetAmount: goal.targetAmount,
        currentAmount: goal.currentAmount,
        targetDate: goal.targetDate,
        requiredMonthly,
      });
      setOptimizedResults((prev) => ({
        ...prev,
        [goal.id]: res,
      }));
    } catch (err) {
      console.warn('Error optimizing goal:', err);
    } finally {
      setOptimizingGoalId(null);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Savings Goals</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            Financial Goals
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Track your milestones with real-time progress, calculated required monthly savings, and Gemini optimization.
          </p>
        </div>

        <button
          id="create-goal-btn"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs sm:text-sm shadow-md transition-all active:scale-95 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>New Goal</span>
        </button>
      </div>

      {/* Overview Snapshot */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#0D1322] border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Total Goals Target</span>
          <div className="text-2xl font-extrabold font-mono text-white">
            {formatCurrency(profile.goals.reduce((acc, g) => acc + g.targetAmount, 0))}
          </div>
          <p className="text-[11px] text-slate-400">{profile.goals.length} active goals</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0D1322] border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Current Amount Saved</span>
          <div className="text-2xl font-extrabold font-mono text-purple-400">
            {formatCurrency(profile.goals.reduce((acc, g) => acc + g.currentAmount, 0))}
          </div>
          <p className="text-[11px] text-slate-400">Persisted locally in storage</p>
        </div>

        <div className="p-5 rounded-2xl bg-[#0D1322] border border-slate-800 space-y-1">
          <span className="text-xs text-slate-400 font-medium">Monthly Free Surplus</span>
          <div className="text-2xl font-extrabold font-mono text-emerald-400">
            {formatCurrency(breakdown.netCashFlow)}
          </div>
          <p className="text-[11px] text-slate-400">Available cash flow to allocate</p>
        </div>
      </div>

      {/* Goals List / Empty State */}
      {profile.goals.length === 0 ? (
        <div className="p-12 text-center rounded-2xl bg-[#0D1322] border border-slate-800 space-y-4">
          <div className="w-12 h-12 rounded-2xl bg-purple-500/10 text-purple-400 flex items-center justify-center mx-auto">
            <Target className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-white">No goals created yet</h3>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Add an Emergency Fund, New Laptop, Vacation, or Debt Repayment goal with a target amount and date.
          </p>
          <button
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-purple-600 text-white text-xs font-bold shadow hover:bg-purple-500"
          >
            <Plus className="w-4 h-4" />
            <span>Create First Goal</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {profile.goals.map((goal) => {
            const progressPct = goal.targetAmount > 0 
              ? Math.min(100, Math.round((goal.currentAmount / goal.targetAmount) * 100))
              : 0;
            const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
            const requiredMonthly = calculateRequiredMonthly(goal.targetAmount, goal.currentAmount, goal.targetDate);
            const isOptimizing = optimizingGoalId === goal.id;
            const aiAdvice = optimizedResults[goal.id];

            return (
              <div
                key={goal.id}
                id={`goal-card-${goal.id}`}
                className="p-6 rounded-2xl bg-[#0D1322] border border-slate-800 hover:border-slate-750 transition-all flex flex-col justify-between space-y-5 shadow-lg"
              >
                <div className="space-y-4">
                  {/* Top Bar: Title, Actions */}
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h3 className="text-base font-bold text-white tracking-tight">
                        {goal.title}
                      </h3>
                      <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                        <Calendar className="w-3.5 h-3.5 text-purple-400" />
                        <span>Target date: <strong className="text-slate-300">{goal.targetDate || 'Unset'}</strong></span>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        id={`edit-goal-${goal.id}`}
                        onClick={() => openEditModal(goal)}
                        className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 text-xs transition-colors"
                        title="Edit goal"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        id={`delete-goal-${goal.id}`}
                        onClick={() => deleteGoal(goal.id)}
                        className="p-1.5 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 text-xs transition-colors"
                        title="Delete goal"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Progress Bar & Amounts */}
                  <div className="space-y-2">
                    <div className="flex justify-between items-baseline text-xs">
                      <span className="font-mono text-purple-300 font-bold text-sm">
                        {formatCurrency(goal.currentAmount)}
                      </span>
                      <span className="font-mono text-slate-400 text-xs">
                        of {formatCurrency(goal.targetAmount)} ({progressPct}%)
                      </span>
                    </div>

                    <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden p-0.5 border border-slate-850">
                      <div
                        className="h-full bg-gradient-to-r from-purple-500 via-teal-400 to-emerald-400 rounded-full transition-all duration-500"
                        style={{ width: `${progressPct}%` }}
                      />
                    </div>

                    <div className="flex items-center justify-between text-xs text-slate-400 pt-0.5">
                      <span>Amount remaining: <strong className="text-slate-200 font-mono">{formatCurrency(remaining)}</strong></span>
                      <span>{progressPct >= 100 ? '🎉 Goal Achieved!' : `${100 - progressPct}% left`}</span>
                    </div>
                  </div>

                  {/* Required Monthly Contribution (Calculated locally) */}
                  <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between">
                    <div className="space-y-0.5">
                      <span className="text-[11px] text-slate-400 block font-medium">
                        Required monthly contribution:
                      </span>
                      <span className="text-xs text-slate-400">
                        To hit target by {goal.targetDate}
                      </span>
                    </div>
                    <div className="text-right">
                      <div className="text-sm font-bold font-mono text-emerald-400">
                        {formatCurrency(requiredMonthly)}
                        <span className="text-[11px] font-normal text-slate-400">/mo</span>
                      </div>
                    </div>
                  </div>

                  {/* Quick Logging (+/- $50) */}
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      onClick={() => updateGoalAmount(goal.id, -50)}
                      disabled={goal.currentAmount <= 0}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-slate-400 hover:text-white text-xs font-mono disabled:opacity-40"
                    >
                      -$50
                    </button>
                    <span className="text-[10px] text-slate-400">Quick Log</span>
                    <button
                      onClick={() => updateGoalAmount(goal.id, 50)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 border border-slate-800 text-emerald-400 hover:bg-slate-800 text-xs font-mono font-bold"
                    >
                      +$50
                    </button>
                  </div>
                </div>

                {/* Gemini "Optimize this goal" Button & Advice */}
                <div className="pt-2 border-t border-slate-800/80 space-y-3">
                  <button
                    id={`optimize-goal-btn-${goal.id}`}
                    onClick={() => handleOptimizeGoal(goal)}
                    disabled={isOptimizing}
                    className="w-full flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl bg-purple-500/10 hover:bg-purple-500/20 border border-purple-500/30 text-purple-300 text-xs font-semibold transition-all disabled:opacity-50"
                  >
                    {isOptimizing ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400" />
                        <span>Analyzing goal pacing...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-3.5 h-3.5 text-purple-400" />
                        <span>Optimize this goal</span>
                      </>
                    )}
                  </button>

                  {/* Concise Gemini Result */}
                  {aiAdvice && (
                    <div className="p-3.5 rounded-xl bg-purple-950/20 border border-purple-500/20 space-y-2 text-xs">
                      <div className="flex items-center gap-1.5 text-purple-300 font-bold text-[11px] uppercase tracking-wider">
                        <Bot className="w-3.5 h-3.5 text-purple-400" />
                        <span>FinPilot Recommendation</span>
                      </div>
                      <p className="text-slate-200 font-medium leading-relaxed text-xs">
                        {aiAdvice.summary}
                      </p>
                      {aiAdvice.recommendations && aiAdvice.recommendations.length > 0 && (
                        <div className="space-y-1 pt-1 border-t border-purple-500/10">
                          {aiAdvice.recommendations.slice(0, 2).map((rec, i) => (
                            <div key={i} className="flex items-start gap-1.5 text-[11px] text-slate-300">
                              <CheckCircle className="w-3 h-3 text-emerald-400 shrink-0 mt-0.5" />
                              <span>{rec}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT MODAL (Strictly 4 fields: Name, Target, Current, Target Date) */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#0D1322] border border-slate-800 rounded-2xl p-6 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
              <h3 className="text-base font-bold text-white">
                {editingGoal ? 'Edit Financial Goal' : 'Create Financial Goal'}
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white text-sm"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Example Chips for New Goal */}
            {!editingGoal && (
              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 font-medium block">
                  Quick Examples:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {exampleTemplates.map((tmpl, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => handleApplyTemplate(tmpl)}
                      className="px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-purple-900/30 border border-slate-800 hover:border-purple-500/40 text-slate-300 text-xs font-medium transition-colors"
                    >
                      {tmpl.title} (${tmpl.target})
                    </button>
                  ))}
                </div>
              </div>
            )}

            <form onSubmit={handleSaveGoal} className="space-y-4">
              {/* 1. Goal Name */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Goal Name
                </label>
                <input
                  id="modal-goal-name"
                  type="text"
                  required
                  value={goalName}
                  onChange={(e) => setGoalName(e.target.value)}
                  placeholder="e.g. Emergency Fund, New Laptop, Vacation"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* 2. Target Amount & 3. Current Amount */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Target Amount ($)
                  </label>
                  <input
                    id="modal-target-amount"
                    type="number"
                    required
                    min={1}
                    value={targetAmount}
                    onChange={(e) => setTargetAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-300 mb-1">
                    Current Amount ($)
                  </label>
                  <input
                    id="modal-current-amount"
                    type="number"
                    min={0}
                    value={currentAmount}
                    onChange={(e) => setCurrentAmount(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white font-mono text-sm focus:outline-none focus:border-purple-500"
                  />
                </div>
              </div>

              {/* 4. Target Date */}
              <div>
                <label className="block text-xs font-semibold text-slate-300 mb-1">
                  Target Date
                </label>
                <input
                  id="modal-target-date"
                  type="date"
                  required
                  value={targetDate}
                  onChange={(e) => setTargetDate(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-700 text-white text-sm focus:outline-none focus:border-purple-500"
                />
              </div>

              {/* Live calculation preview */}
              <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 text-xs text-slate-300 flex items-center justify-between">
                <span>Calculated Required Monthly:</span>
                <span className="font-mono font-bold text-emerald-400">
                  {formatCurrency(
                    calculateRequiredMonthly(
                      parseFloat(targetAmount) || 0,
                      parseFloat(currentAmount) || 0,
                      targetDate
                    )
                  )}/mo
                </span>
              </div>

              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-850 text-slate-300 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>
                <button
                  id="modal-submit-goal-btn"
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold shadow-md transition-all"
                >
                  {editingGoal ? 'Save Changes' : 'Create Goal'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
