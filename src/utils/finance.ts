import { UserFinancialProfile, BudgetBreakdown } from '../types';

export const DEFAULT_PROFILE: UserFinancialProfile = {
  name: 'Alex Rivera',
  age: 24,
  occupation: 'Associate Product Designer',
  monthlyIncome: 4300,
  additionalIncome: 350,
  
  // Fixed / Needs
  rentOrHousing: 1450,
  utilities: 140,
  groceries: 420,
  transportation: 180,
  debtPayments: 220, // Student loan min
  
  // Variable / Wants
  diningAndTakeout: 340,
  subscriptions: 95, // Spotify, Netflix, Gym, iCloud
  entertainmentAndShopping: 280,
  otherExpenses: 125,

  // Balance
  currentSavings: 4200,
  totalDebt: 6800,
  
  isOnboarded: true,
  currency: '$',
  goals: [
    {
      id: 'g-1',
      title: '3-Month Emergency Safety Net',
      targetAmount: 7500,
      currentAmount: 4200,
      targetDate: '2026-12-31',
      category: 'emergency',
      monthlyContribution: 400,
      priority: 'high',
    },
    {
      id: 'g-2',
      title: 'Trip to Tokyo with Friends',
      targetAmount: 2400,
      currentAmount: 900,
      targetDate: '2026-11-15',
      category: 'travel',
      monthlyContribution: 250,
      priority: 'medium',
    },
    {
      id: 'g-3',
      title: 'M3 MacBook Pro Upgrade',
      targetAmount: 1800,
      currentAmount: 600,
      targetDate: '2027-02-28',
      category: 'purchase',
      monthlyContribution: 150,
      priority: 'low',
    },
  ],
};

export function calculateBreakdown(profile: UserFinancialProfile): BudgetBreakdown {
  const monthlyIncome = Math.max(0, Number(profile?.monthlyIncome) || 0);
  const additionalIncome = Math.max(0, Number(profile?.additionalIncome) || 0);
  const totalIncome = monthlyIncome + additionalIncome;
  
  // Needs: Housing, utilities, groceries, transport, min debt
  const fixedExpenses = 
    Math.max(0, Number(profile?.rentOrHousing) || 0) + 
    Math.max(0, Number(profile?.utilities) || 0) + 
    Math.max(0, Number(profile?.groceries) || 0) + 
    Math.max(0, Number(profile?.transportation) || 0) + 
    Math.max(0, Number(profile?.debtPayments) || 0);

  // Wants: Dining, subscriptions, shopping, other
  const variableExpenses = 
    Math.max(0, Number(profile?.diningAndTakeout) || 0) + 
    Math.max(0, Number(profile?.subscriptions) || 0) + 
    Math.max(0, Number(profile?.entertainmentAndShopping) || 0) + 
    Math.max(0, Number(profile?.otherExpenses) || 0);

  const totalExpenses = fixedExpenses + variableExpenses;
  const netCashFlow = Math.max(0, totalIncome - totalExpenses);
  
  const savingsRate = totalIncome > 0 ? Math.round((netCashFlow / totalIncome) * 100) : 0;
  const needsPercent = totalIncome > 0 ? Math.round((fixedExpenses / totalIncome) * 100) : 0;
  const wantsPercent = totalIncome > 0 ? Math.round((variableExpenses / totalIncome) * 100) : 0;
  const savingsPercent = totalIncome > 0 ? Math.round((netCashFlow / totalIncome) * 100) : 0;

  return {
    totalIncome,
    totalExpenses,
    fixedExpenses,
    variableExpenses,
    netCashFlow,
    savingsRate,
    needsPercent,
    wantsPercent,
    savingsPercent,
  };
}

export function formatCurrency(amount: number, currency = '$'): string {
  const safeVal = isNaN(amount) || amount === null || amount === undefined ? 0 : Math.round(amount);
  return `${currency}${safeVal.toLocaleString('en-US', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  })}`;
}

export interface FinancialHealthScoreDetails {
  score: number;
  label: 'Exceptional' | 'Strong' | 'Fair' | 'Needs Attention';
  savingsScore: number;
  expenseRatioScore: number;
  debtScore: number;
  goalsScore: number;
  explanation: string;
}

export function calculateFinancialHealthScore(
  profile: UserFinancialProfile,
  breakdown: BudgetBreakdown
): FinancialHealthScoreDetails {
  if (breakdown.totalIncome <= 0) {
    return {
      score: 50,
      label: 'Fair',
      savingsScore: 10,
      expenseRatioScore: 15,
      debtScore: 15,
      goalsScore: 10,
      explanation: 'Add your income and expenses to generate your personalized health rating.',
    };
  }

  // 1. Savings Rate Component (max 30 pts)
  // Benchmark: >= 20% savings rate = 30 pts; 10% = 18 pts; 0% = 0 pts
  const savingsScore = Math.min(30, Math.max(0, Math.round((breakdown.savingsRate / 20) * 30)));

  // 2. Expense-to-Income Ratio Component (max 30 pts)
  // Benchmark: totalExpenses / totalIncome. <= 70% is ideal (30 pts), 80% is 22 pts, > 100% is 0 pts
  const expenseRatio = breakdown.totalExpenses / breakdown.totalIncome;
  let expenseRatioScore = 0;
  if (expenseRatio <= 0.70) {
    expenseRatioScore = 30;
  } else if (expenseRatio <= 0.85) {
    expenseRatioScore = Math.round(30 - ((expenseRatio - 0.70) / 0.15) * 12); // 18 to 30
  } else if (expenseRatio <= 1.0) {
    expenseRatioScore = Math.round(18 - ((expenseRatio - 0.85) / 0.15) * 14); // 4 to 18
  } else {
    expenseRatioScore = 0;
  }

  // 3. Debt Burden Component (max 20 pts)
  // Compare totalDebt to annual income or debt payments to income
  const annualIncome = breakdown.totalIncome * 12;
  let debtScore = 20;
  if (profile.totalDebt <= 0) {
    debtScore = 20;
  } else if (annualIncome > 0) {
    const debtToIncome = profile.totalDebt / annualIncome;
    if (debtToIncome < 0.2) debtScore = 18;
    else if (debtToIncome < 0.5) debtScore = 14;
    else if (debtToIncome < 1.0) debtScore = 10;
    else debtScore = 5;
  }

  // 4. Progress toward Goals Component (max 20 pts)
  let goalsScore = 10;
  if (profile.goals && profile.goals.length > 0) {
    const totalCurrent = profile.goals.reduce((acc, g) => acc + g.currentAmount, 0);
    const totalTarget = profile.goals.reduce((acc, g) => acc + g.targetAmount, 0);
    if (totalTarget > 0) {
      const avgProgress = Math.min(1, totalCurrent / totalTarget);
      goalsScore = Math.round(avgProgress * 20);
    }
  }

  const totalScore = Math.min(100, Math.max(5, savingsScore + expenseRatioScore + debtScore + goalsScore));

  let label: 'Exceptional' | 'Strong' | 'Fair' | 'Needs Attention' = 'Fair';
  if (totalScore >= 85) label = 'Exceptional';
  else if (totalScore >= 70) label = 'Strong';
  else if (totalScore >= 50) label = 'Fair';
  else label = 'Needs Attention';

  let explanation = '';
  if (totalScore >= 80) {
    explanation = 'Excellent surplus control and low debt exposure keep your monthly cash flow resilient.';
  } else if (totalScore >= 65) {
    explanation = 'Solid financial foundation. Boosting your monthly savings rate can quickly elevate your score.';
  } else {
    explanation = 'Tight margins. Trimming discretionary lifestyle expenses will increase monthly financial safety.';
  }

  return {
    score: totalScore,
    label,
    savingsScore,
    expenseRatioScore,
    debtScore,
    goalsScore,
    explanation,
  };
}

export interface SpendingCategoryItem {
  id: string;
  name: string;
  amount: number;
  percentage: number;
  color: string;
  barClass: string;
  badgeBg: string;
  textColor: string;
  iconName: string;
}

export function getSpendingCategories(profile: UserFinancialProfile, totalExpenses: number): SpendingCategoryItem[] {
  const categories = [
    {
      id: 'housing',
      name: 'Housing',
      amount: profile.rentOrHousing,
      color: '#3B82F6', // Blue
      barClass: 'bg-blue-500',
      badgeBg: 'bg-blue-500/10 border-blue-500/30',
      textColor: 'text-blue-400',
      iconName: 'Home',
    },
    {
      id: 'food',
      name: 'Food',
      amount: profile.groceries + profile.diningAndTakeout,
      color: '#10B981', // Emerald
      barClass: 'bg-emerald-500',
      badgeBg: 'bg-emerald-500/10 border-emerald-500/30',
      textColor: 'text-emerald-400',
      iconName: 'Utensils',
    },
    {
      id: 'transportation',
      name: 'Transportation',
      amount: profile.transportation,
      color: '#F59E0B', // Amber
      barClass: 'bg-amber-500',
      badgeBg: 'bg-amber-500/10 border-amber-500/30',
      textColor: 'text-amber-400',
      iconName: 'Car',
    },
    {
      id: 'entertainment',
      name: 'Entertainment',
      amount: profile.entertainmentAndShopping,
      color: '#8B5CF6', // Purple
      barClass: 'bg-purple-500',
      badgeBg: 'bg-purple-500/10 border-purple-500/30',
      textColor: 'text-purple-400',
      iconName: 'Film',
    },
    {
      id: 'bills',
      name: 'Bills',
      amount: profile.utilities + profile.subscriptions + profile.debtPayments,
      color: '#EC4899', // Pink
      barClass: 'bg-pink-500',
      badgeBg: 'bg-pink-500/10 border-pink-500/30',
      textColor: 'text-pink-400',
      iconName: 'Receipt',
    },
    {
      id: 'other',
      name: 'Other',
      amount: profile.otherExpenses,
      color: '#64748B', // Slate
      barClass: 'bg-slate-500',
      badgeBg: 'bg-slate-500/10 border-slate-500/30',
      textColor: 'text-slate-400',
      iconName: 'MoreHorizontal',
    },
  ];

  const total = totalExpenses > 0 ? totalExpenses : 1;

  return categories.map((cat) => ({
    ...cat,
    percentage: totalExpenses > 0 ? Math.round((cat.amount / total) * 100) : 0,
  }));
}

