export type NavigationPage = 
  | 'landing' 
  | 'onboarding' 
  | 'dashboard' 
  | 'coach' 
  | 'goals' 
  | 'simulator';

export interface ExpenseItem {
  id: string;
  category: 'rent' | 'utilities' | 'groceries' | 'dining' | 'transport' | 'subscriptions' | 'debt' | 'shopping' | 'personal' | 'other';
  label: string;
  amount: number;
  isFixed: boolean;
}

export interface FinancialGoal {
  id: string;
  title: string;
  targetAmount: number;
  currentAmount: number;
  targetDate: string;
  category: 'emergency' | 'travel' | 'investment' | 'purchase' | 'debt_payoff';
  monthlyContribution: number;
  priority: 'high' | 'medium' | 'low';
}

export interface UserFinancialProfile {
  name: string;
  age: number;
  occupation: string;
  monthlyIncome: number; // Net take-home
  additionalIncome: number; // Side hustle / freelancing
  
  // Breakdown
  rentOrHousing: number;
  utilities: number;
  groceries: number;
  diningAndTakeout: number;
  transportation: number;
  subscriptions: number;
  debtPayments: number;
  entertainmentAndShopping: number;
  otherExpenses: number;

  // Assets & Debts
  currentSavings: number;
  totalDebt: number;

  // Preferences & Flags
  isOnboarded: boolean;
  goals: FinancialGoal[];
  currency: string;
}

export interface BudgetBreakdown {
  totalIncome: number;
  totalExpenses: number;
  fixedExpenses: number;
  variableExpenses: number;
  netCashFlow: number;
  savingsRate: number; // Percentage 0-100
  needsPercent: number; // For 50/30/20 comparison
  wantsPercent: number;
  savingsPercent: number;
}

export type FinancialProfile = UserFinancialProfile;
export type FinancialBreakdown = BudgetBreakdown;

