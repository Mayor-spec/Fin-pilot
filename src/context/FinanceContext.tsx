import React, { createContext, useContext, useState, useEffect } from 'react';
import { UserFinancialProfile, FinancialGoal, NavigationPage } from '../types';
import { DEFAULT_PROFILE } from '../utils/finance';

interface FinanceContextType {
  profile: UserFinancialProfile;
  currentPage: NavigationPage;
  setCurrentPage: (page: NavigationPage) => void;
  updateProfile: (updates: Partial<UserFinancialProfile>) => void;
  resetToDemo: () => void;
  clearToEmpty: () => void;
  addGoal: (goal: Omit<FinancialGoal, 'id'>) => void;
  updateGoal: (id: string, updates: Partial<FinancialGoal>) => void;
  deleteGoal: (id: string) => void;
  updateGoalAmount: (id: string, delta: number) => void;
}

const FinanceContext = createContext<FinanceContextType | undefined>(undefined);

const STORAGE_KEY = 'finpilot_user_profile_v1';

export const FinanceProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [currentPage, setCurrentPage] = useState<NavigationPage>('landing');
  
  const [profile, setProfile] = useState<UserFinancialProfile>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          ...DEFAULT_PROFILE,
          ...parsed,
          goals: Array.isArray(parsed.goals) ? parsed.goals : DEFAULT_PROFILE.goals,
        };
      }
    } catch (e) {
      console.error('Error loading saved profile:', e);
    }
    return DEFAULT_PROFILE;
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch (e) {
      console.error('Error persisting profile:', e);
    }
  }, [profile]);

  const updateProfile = (updates: Partial<UserFinancialProfile>) => {
    setProfile((prev) => ({
      ...prev,
      ...updates,
      goals: updates.goals !== undefined ? updates.goals : (prev.goals || []),
    }));
  };

  const resetToDemo = () => {
    setProfile(DEFAULT_PROFILE);
    setCurrentPage('dashboard');
  };

  const clearToEmpty = () => {
    setProfile({
      name: '',
      age: 22,
      occupation: '',
      monthlyIncome: 0,
      additionalIncome: 0,
      rentOrHousing: 0,
      utilities: 0,
      groceries: 0,
      diningAndTakeout: 0,
      transportation: 0,
      subscriptions: 0,
      debtPayments: 0,
      entertainmentAndShopping: 0,
      otherExpenses: 0,
      currentSavings: 0,
      totalDebt: 0,
      isOnboarded: false,
      goals: [],
      currency: '$',
    });
    setCurrentPage('onboarding');
  };

  const addGoal = (newGoalData: Omit<FinancialGoal, 'id'>) => {
    const newGoal: FinancialGoal = {
      ...newGoalData,
      id: `g-${Date.now()}`,
    };
    setProfile((prev) => ({
      ...prev,
      goals: [...(prev.goals || []), newGoal],
    }));
  };

  const updateGoal = (id: string, updates: Partial<FinancialGoal>) => {
    setProfile((prev) => ({
      ...prev,
      goals: (prev.goals || []).map((g) => (g.id === id ? { ...g, ...updates } : g)),
    }));
  };

  const deleteGoal = (id: string) => {
    setProfile((prev) => ({
      ...prev,
      goals: (prev.goals || []).filter((g) => g.id !== id),
    }));
  };

  const updateGoalAmount = (id: string, delta: number) => {
    setProfile((prev) => ({
      ...prev,
      goals: (prev.goals || []).map((g) => {
        if (g.id === id) {
          const next = Math.max(0, Math.min(g.targetAmount, g.currentAmount + delta));
          return { ...g, currentAmount: next };
        }
        return g;
      }),
    }));
  };

  return (
    <FinanceContext.Provider
      value={{
        profile,
        currentPage,
        setCurrentPage,
        updateProfile,
        resetToDemo,
        clearToEmpty,
        addGoal,
        updateGoal,
        deleteGoal,
        updateGoalAmount,
      }}
    >
      {children}
    </FinanceContext.Provider>
  );
};

export function useFinance() {
  const context = useContext(FinanceContext);
  if (!context) {
    throw new Error('useFinance must be used within a FinanceProvider');
  }
  return context;
}
