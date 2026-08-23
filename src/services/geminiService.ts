/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { FinancialProfile, FinancialBreakdown, FinancialGoal } from '../types';

export interface AIAnalysisResult {
  summary: string;
  insights: string[];
  recommendations: string[];
  warnings: string[];
  verdict?: string;
  isFallback?: boolean;
  error?: string;
}

export interface AICoachChatResult {
  reply: string;
  isFallback?: boolean;
  error?: string;
}

export interface ChatMessage {
  role: 'user' | 'assistant';
  text: string;
}

export interface SingleInsightResult {
  headline: string;
  insight: string;
  actionableStep?: string;
  isFallback?: boolean;
}

const FALLBACK_ERROR_MESSAGE =
  'FinPilot AI is temporarily unavailable. Your financial data is still safe. Showing calculated guideline advice.';

/**
 * Robust API helper with timeout & defensive JSON parsing
 */
async function callGeminiApi<T>(type: string, payload: any, fallbackGenerator: () => T): Promise<T> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 20000); // 20s max timeout

  try {
    const response = await fetch('/api/gemini/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ type, payload }),
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      console.warn(`[geminiService] Server returned status ${response.status}:`, errorData);
      return fallbackGenerator();
    }

    const json = await response.json();
    if (json && json.success && json.data) {
      return json.data as T;
    }

    console.warn('[geminiService] Malformed payload received:', json);
    return fallbackGenerator();
  } catch (error: any) {
    clearTimeout(timeoutId);
    console.warn('[geminiService] Network/API error, engaging fallback mode:', error.message || error);
    return fallbackGenerator();
  }
}

/**
 * 1. Comprehensive Financial Health Analysis
 */
export async function analyzeFinances(
  profile: FinancialProfile,
  breakdown: FinancialBreakdown
): Promise<AIAnalysisResult> {
  const payload = {
    income: breakdown.totalIncome,
    needs: breakdown.fixedExpenses,
    needsPercent: breakdown.needsPercent,
    wants: breakdown.variableExpenses,
    wantsPercent: breakdown.wantsPercent,
    savings: breakdown.netCashFlow,
    savingsPercent: breakdown.savingsRate,
    currentSavings: profile.currentSavings,
    totalDebt: profile.totalDebt,
    occupation: profile.occupation,
  };

  return callGeminiApi<AIAnalysisResult>('financial_analysis', payload, () => {
    // High-quality mathematical fallback
    const isNeedsHigh = breakdown.needsPercent > 50;
    const isHealthySavings = breakdown.savingsRate >= 20;

    return {
      summary: `Your cash flow runs with a ${breakdown.savingsRate}% monthly savings rate ($${breakdown.netCashFlow.toLocaleString()}/mo free cash flow). Your fixed living obligations account for ${breakdown.needsPercent}% of take-home pay.`,
      insights: [
        isNeedsHigh
          ? `Fixed essentials take up ${breakdown.needsPercent}% (target is under 50%). Consider auditing rent or utilities where feasible.`
          : `Fixed essentials are tightly controlled at ${breakdown.needsPercent}%, giving you strong financial agility.`,
        `Flexible lifestyle spending is ${breakdown.wantsPercent}% ($${breakdown.variableExpenses.toLocaleString()}/mo).`,
        profile.totalDebt > 0
          ? `You have $${profile.totalDebt.toLocaleString()} in outstanding debt. Prioritize high-interest accounts first.`
          : `You are currently debt-free, allowing full compounding on all monthly surplus.`,
      ],
      recommendations: [
        `Direct at least 50% of your $${breakdown.netCashFlow.toLocaleString()} surplus into an FDIC-insured High-Yield Savings Account (HYSA).`,
        `Automate transfers to savings or index funds immediately after your paycheck hits to eliminate manual friction.`,
        `Review your recurring monthly subscriptions once per quarter to prevent subscription creep.`,
      ],
      warnings: isNeedsHigh
        ? ['High fixed expenses limit flexibility during unexpected emergencies. Build a minimum 3-month cash buffer.']
        : [],
      isFallback: true,
    };
  });
}

/**
 * 2. Detailed Spending & Expense Leak Insights
 */
export async function getSpendingInsights(
  profile: FinancialProfile,
  breakdown: FinancialBreakdown
): Promise<AIAnalysisResult> {
  const payload = {
    income: breakdown.totalIncome,
    rent: profile.rentOrHousing,
    utilities: profile.utilities,
    groceries: profile.groceries,
    dining: profile.diningAndTakeout,
    subscriptions: profile.subscriptions,
    shopping: profile.entertainmentAndShopping,
    transport: profile.transportation,
    debtPayments: profile.debtPayments,
    other: profile.otherExpenses,
  };

  return callGeminiApi<AIAnalysisResult>('spending_insights', payload, () => {
    const diningRatio = breakdown.totalIncome > 0
      ? Math.round((profile.diningAndTakeout / breakdown.totalIncome) * 100)
      : 0;

    return {
      summary: `Discretionary lifestyle spending (dining, shopping, subscriptions) totals $${breakdown.variableExpenses.toLocaleString()}/mo (${breakdown.wantsPercent}% of net income).`,
      insights: [
        `Dining out & takeout consumes $${profile.diningAndTakeout.toLocaleString()}/mo (${diningRatio}% of total pay).`,
        `Digital subscriptions total $${profile.subscriptions.toLocaleString()}/mo ($${(profile.subscriptions * 12).toLocaleString()}/year).`,
        `Fixed housing & utilities represent the single largest expense category at $${(profile.rentOrHousing + profile.utilities).toLocaleString()}/mo.`,
      ],
      recommendations: [
        `Cook 2 additional dinners at home weekly to free up an estimated $120–$200/mo without feeling restricted.`,
        `Audit active recurring subscriptions and pause any service unused in the last 30 days.`,
        `Set a dedicated discretionary spending card or weekly envelope to cap spontaneous takeout orders.`,
      ],
      warnings: [
        'Small micro-transactions (daily coffee, delivery fees) can quietly drain over $1,500 annually if unmonitored.',
      ],
      isFallback: true,
    };
  });
}

/**
 * 3. Savings Goal Optimization & Pacing Recommendations
 */
export async function getGoalRecommendations(
  profile: FinancialProfile,
  breakdown: FinancialBreakdown,
  goals: FinancialGoal[]
): Promise<AIAnalysisResult> {
  const payload = {
    monthlyCashFlow: breakdown.netCashFlow,
    currentSavings: profile.currentSavings,
    goals: goals.map((g) => ({
      title: g.title,
      target: g.targetAmount,
      saved: g.currentAmount,
      targetDate: g.targetDate,
      category: g.category,
      monthly: g.monthlyContribution,
    })),
  };

  return callGeminiApi<AIAnalysisResult>('goal_recommendations', payload, () => {
    const totalTarget = goals.reduce((acc, g) => acc + g.targetAmount, 0);
    const totalMonthlyRequired = goals.reduce((acc, g) => acc + g.monthlyContribution, 0);
    const isOverallocated = totalMonthlyRequired > breakdown.netCashFlow;

    return {
      summary: `You are tracking ${goals.length} active milestones requiring $${totalMonthlyRequired.toLocaleString()}/mo against your $${breakdown.netCashFlow.toLocaleString()}/mo surplus.`,
      insights: [
        isOverallocated
          ? `Current goal contributions exceed your net monthly surplus by $${(totalMonthlyRequired - breakdown.netCashFlow).toLocaleString()}. Priority pacing recommended.`
          : `Your monthly surplus fully covers your goal contributions with breathing room to spare.`,
        `Emergency cushions should be kept liquid in a 4.0%+ APY HYSA before locking funds in illiquid investments.`,
        `Milestone targets are spaced out constructively across short and mid-term horizons.`,
      ],
      recommendations: [
        `Fully fund your safety cushion goal first to prevent tapping credit cards for surprise car or medical bills.`,
        `Automate split direct-deposits so goal savings happen before money hits your checking account.`,
        `Celebrate 25%, 50%, and 75% milestones to maintain consistent long-term psychological momentum.`,
      ],
      warnings: isOverallocated
        ? ['Attempting to fund too many goals simultaneously dilutes focus. Focus on top 2 priorities first.']
        : [],
      isFallback: true,
    };
  });
}

export async function optimizeSingleGoal(
  profile: FinancialProfile,
  breakdown: FinancialBreakdown,
  goal: {
    title: string;
    targetAmount: number;
    currentAmount: number;
    targetDate: string;
    requiredMonthly: number;
  }
): Promise<AIAnalysisResult> {
  const remaining = Math.max(0, goal.targetAmount - goal.currentAmount);
  const payload = {
    goalTitle: goal.title,
    targetAmount: goal.targetAmount,
    currentAmount: goal.currentAmount,
    remainingAmount: remaining,
    targetDate: goal.targetDate,
    requiredMonthly: goal.requiredMonthly,
    userIncome: breakdown.totalIncome,
    userCashFlow: breakdown.netCashFlow,
    userDining: profile.diningAndTakeout,
    userSubscriptions: profile.subscriptions,
    userCurrentSavings: profile.currentSavings,
  };

  return callGeminiApi<AIAnalysisResult>('optimize_single_goal', payload, () => {
    const diningSavings = Math.min(100, Math.round(profile.diningAndTakeout * 0.25));
    const subSavings = Math.min(30, Math.round(profile.subscriptions * 0.35));
    const extraPace = diningSavings + subSavings;

    return {
      summary: `To reach your "${goal.title}" target of $${goal.targetAmount.toLocaleString()} by ${goal.targetDate}, you need $${goal.requiredMonthly.toLocaleString()}/month. Your current free cash flow is $${breakdown.netCashFlow.toLocaleString()}/month.`,
      insights: [
        `This goal requires ${Math.round((goal.requiredMonthly / Math.max(1, breakdown.netCashFlow)) * 100)}% of your monthly available cash flow.`,
        `You currently have $${remaining.toLocaleString()} remaining to fund.`,
      ],
      recommendations: [
        `Trimming $${diningSavings}/mo from dining out covers a significant portion of your required $${goal.requiredMonthly}/mo contribution.`,
        `Set up an automated direct transfer of $${goal.requiredMonthly} to a dedicated sub-savings account on every payday.`,
        `Audit recurring subscriptions to free up an extra ~$${subSavings}/mo to reach this goal even sooner.`,
      ],
      warnings: [],
      isFallback: true,
    };
  });
}

/**
 * 4. What-If Financial Simulator Natural Language Explanation
 * Note: Calculations are strictly done in JavaScript. Gemini only generates natural language explanations.
 */
export interface WhatIfScenarioInput {
  scenarioType: 'save_more' | 'spend_less' | 'increase_income' | 'major_purchase';
  variableName: string;
  adjustmentAmount: number;
  currentMonths: number;
  newMonths: number;
  differenceMonths: number;
  goalName: string;
  goalTarget: number;
  goalCurrent: number;
}

export async function explainWhatIfScenario(
  profile: FinancialProfile,
  breakdown: FinancialBreakdown,
  scenario: WhatIfScenarioInput
): Promise<AIAnalysisResult> {
  const payload = {
    scenarioType: scenario.scenarioType,
    parameterName: scenario.variableName,
    amount: scenario.adjustmentAmount,
    income: breakdown.totalIncome,
    cashFlow: breakdown.netCashFlow,
    currentSavings: profile.currentSavings,
    goalName: scenario.goalName,
    goalTarget: scenario.goalTarget,
    goalCurrent: scenario.goalCurrent,
    currentMonths: scenario.currentMonths,
    newMonths: scenario.newMonths,
    differenceMonths: scenario.differenceMonths,
  };

  return callGeminiApi<AIAnalysisResult>('what_if_explanation', payload, () => {
    let summary = '';
    const diff = Math.abs(scenario.differenceMonths);
    const amountStr = `$${scenario.adjustmentAmount.toLocaleString()}`;

    if (scenario.scenarioType === 'save_more') {
      summary = `Saving an additional ${amountStr} each month could help you reach your ${scenario.goalName} approximately ${diff} month(s) sooner.`;
    } else if (scenario.scenarioType === 'spend_less') {
      summary = `Trimming ${amountStr} in monthly discretionary spending accelerates your ${scenario.goalName} timeline by ${diff} month(s).`;
    } else if (scenario.scenarioType === 'increase_income') {
      summary = `Increasing your monthly income by ${amountStr} enables you to complete your ${scenario.goalName} ${diff} month(s) ahead of schedule.`;
    } else {
      // major purchase
      if (scenario.differenceMonths > 0) {
        summary = `Making this ${amountStr} purchase will extend your ${scenario.goalName} timeline by approximately ${diff} month(s).`;
      } else {
        summary = `A ${amountStr} purchase can be absorbed within your current savings buffer without significantly delaying your target date.`;
      }
    }

    return {
      summary,
      insights: [
        `Under your current plan, you reach your goal in ${scenario.currentMonths} months. Under the new scenario, you reach it in ${scenario.newMonths} months.`,
        `Your monthly free cash flow shifts from $${breakdown.netCashFlow.toLocaleString()} to $${Math.max(0, breakdown.netCashFlow + (scenario.scenarioType === 'spend_less' || scenario.scenarioType === 'increase_income' || scenario.scenarioType === 'save_more' ? scenario.adjustmentAmount : -scenario.adjustmentAmount)).toLocaleString()}/mo.`,
      ],
      recommendations: [
        `Automate this change with a scheduled transfer on payday so you never have to rely on willpower.`,
        `Store milestone savings in a High-Yield Savings Account to earn passive interest each month.`,
      ],
      warnings: [],
      isFallback: true,
    };
  });
}

export async function simulatePurchase(
  profile: FinancialProfile,
  breakdown: FinancialBreakdown,
  purchase: {
    item: string;
    costType: 'one_time' | 'recurring';
    amount: number;
  }
): Promise<AIAnalysisResult> {
  return explainWhatIfScenario(profile, breakdown, {
    scenarioType: 'major_purchase',
    variableName: purchase.item,
    adjustmentAmount: purchase.amount,
    currentMonths: 14,
    newMonths: 10,
    differenceMonths: 4,
    goalName: profile.goals?.[0]?.title || 'Emergency Fund',
    goalTarget: profile.goals?.[0]?.targetAmount || 5000,
    goalCurrent: profile.currentSavings,
  });
}

/**
 * 5. Interactive AI Financial Coach Mentorship Chat
 */
export async function askCoach(
  profile: FinancialProfile,
  breakdown: FinancialBreakdown,
  message: string,
  history: ChatMessage[] = []
): Promise<AICoachChatResult> {
  const payload = {
    income: breakdown.totalIncome,
    needs: breakdown.fixedExpenses,
    needsPercent: breakdown.needsPercent,
    wants: breakdown.variableExpenses,
    wantsPercent: breakdown.wantsPercent,
    savings: breakdown.netCashFlow,
    savingsPercent: breakdown.savingsRate,
    rent: profile.rentOrHousing,
    utilities: profile.utilities,
    groceries: profile.groceries,
    transportation: profile.transportation,
    debtPayments: profile.debtPayments,
    dining: profile.diningAndTakeout,
    subscriptions: profile.subscriptions,
    entertainment: profile.entertainmentAndShopping,
    other: profile.otherExpenses,
    currentSavings: profile.currentSavings,
    totalDebt: profile.totalDebt,
    goals: profile.goals,
    message,
    history,
  };

  return callGeminiApi<AICoachChatResult>('coach_chat', payload, () => {
    const lower = message.toLowerCase();
    const topGoal = profile.goals?.[0];
    const topGoalName = topGoal?.title || 'Emergency Fund';

    // 1. Purchase Affordability Question (e.g. "Can I afford a $500 purchase?", "Can I afford a $700 laptop?")
    if (lower.includes('afford') || lower.includes('purchase') || lower.includes('buy') || lower.includes('$')) {
      const match = message.match(/\$?(\d+[\d,]*)/);
      const amount = match ? parseInt(match[1].replace(/,/g, ''), 10) : 500;
      const isAffordable = amount <= breakdown.netCashFlow;
      const monthsOfSurplus = (amount / Math.max(1, breakdown.netCashFlow)).toFixed(1);

      return {
        reply: `Here is the financial breakdown for a **$${amount.toLocaleString()} purchase** based on your numbers:\n\n` +
          `• **Monthly Cash Flow**: You currently have **$${breakdown.netCashFlow.toLocaleString()}** in free available surplus each month.\n` +
          `• **Cost Impact**: A $${amount.toLocaleString()} expense represents **${monthsOfSurplus} month(s)** of your total monthly surplus.\n` +
          `• **Current Reserves**: Your current liquid savings balance is **$${profile.currentSavings.toLocaleString()}**.\n\n` +
          `**Recommendation & Trade-offs**:\n` +
          (isAffordable
            ? `Yes, you can afford this within this month's cash flow ($${breakdown.netCashFlow.toLocaleString()}) without tapping your emergency reserves. However, remember that doing so will reduce your savings contribution to your *${topGoalName}* by $${amount.toLocaleString()} this month.`
            : `Buying this upfront in one go would exceed your single-month cash flow ($${breakdown.netCashFlow.toLocaleString()}). To avoid dipping into your existing savings, allocate **$${Math.round(amount / 2)}/month** over the next 2 months in a dedicated sinking fund.`),
        isFallback: true,
      };
    }

    // 2. Spending Analysis Question (e.g. "Analyze my spending", "What should I cut from my spending?")
    if (lower.includes('analyze') || lower.includes('spending') || lower.includes('cut')) {
      const diningPct = Math.round((profile.diningAndTakeout / Math.max(1, breakdown.totalIncome)) * 100);
      const subPct = Math.round((profile.subscriptions / Math.max(1, breakdown.totalIncome)) * 100);

      return {
        reply: `Here is a clear analysis of your monthly spending ($${breakdown.totalExpenses.toLocaleString()} total):\n\n` +
          `1. **Essential Needs (50% guideline)**: You spend **$${breakdown.fixedExpenses.toLocaleString()}/mo (${breakdown.needsPercent}%)** on housing, utilities, groceries, and transportation. ${breakdown.needsPercent <= 50 ? 'Your essentials are well managed!' : 'Essentials are slightly above the 50% target.'}\n\n` +
          `2. **Flexible Lifestyle (30% guideline)**: You spend **$${breakdown.variableExpenses.toLocaleString()}/mo (${breakdown.wantsPercent}%)** on discretionary categories.\n` +
          `   • Dining & Takeout: **$${profile.diningAndTakeout.toLocaleString()}/mo** (${diningPct}% of income)\n` +
          `   • Subscriptions: **$${profile.subscriptions.toLocaleString()}/mo** (${subPct}% of income)\n` +
          `   • Shopping & Entertainment: **$${profile.entertainmentAndShopping.toLocaleString()}/mo**\n\n` +
          `**Practical Cuts**:\n` +
          `• Cooking 2 additional meals at home weekly saves ~**$80–$120/mo**.\n` +
          `• Auditing recurring digital subscriptions can free up ~**$25–$50/mo** to accelerate your savings.`,
        isFallback: true,
      };
    }

    // 3. How to Save More Question (e.g. "How can I save more?", "How can I save $500 this month?")
    if (lower.includes('save') || lower.includes('saving')) {
      const possibleDiningCut = Math.min(100, Math.round(profile.diningAndTakeout * 0.3));
      const possibleSubCut = Math.min(40, Math.round(profile.subscriptions * 0.4));
      const totalPotential = possibleDiningCut + possibleSubCut + 60;

      return {
        reply: `To boost your savings from your current rate of **${breakdown.savingsRate}% ($${breakdown.netCashFlow.toLocaleString()}/mo)**, here is a practical plan:\n\n` +
          `1. **Automate on Payday**: Set up an automatic transfer of **$${Math.round(breakdown.netCashFlow * 0.7)}** to your savings account immediately when your paycheck arrives.\n\n` +
          `2. **Target High-Leverage Categories**:\n` +
          `   • Trim dining out from $${profile.diningAndTakeout}/mo down by $${possibleDiningCut}/mo.\n` +
          `   • Cancel unused recurring subscriptions to save ~$${possibleSubCut}/mo.\n` +
          `   • Total extra savings: **+$${totalPotential}/month** ($${(totalPotential * 12).toLocaleString()}/year).\n\n` +
          `3. **High-Yield Storage**: Keep your cash in a High-Yield Savings Account (HYSA) so your $${profile.currentSavings.toLocaleString()} balance earns interest passively without market volatility.`,
        isFallback: true,
      };
    }

    // 4. Goal Progress Question (e.g. "Help me reach my goal", "How can I reach my goal faster?")
    if (lower.includes('goal') || lower.includes('emergency fund') || lower.includes('faster')) {
      const target = topGoal?.targetAmount || 5000;
      const current = topGoal?.currentAmount || profile.currentSavings;
      const remaining = Math.max(0, target - current);
      const currentContrib = topGoal?.monthlyContribution || Math.max(100, Math.round(breakdown.netCashFlow * 0.5));
      const currentMonths = Math.ceil(remaining / Math.max(1, currentContrib));
      const acceleratedContrib = currentContrib + 100;
      const acceleratedMonths = Math.ceil(remaining / acceleratedContrib);

      return {
        reply: `Here is a roadmap for your **${topGoalName}** ($${current.toLocaleString()} of $${target.toLocaleString()}):\n\n` +
          `• **Remaining Balance**: **$${remaining.toLocaleString()}**\n` +
          `• **Current Pace**: At $${currentContrib.toLocaleString()}/month, you will finish in approximately **${currentMonths} month(s)**.\n` +
          `• **Accelerated Pace**: If you bump contributions by just $100 to **$${acceleratedContrib.toLocaleString()}/month**, you will reach your goal in **${acceleratedMonths} month(s)** (${currentMonths - acceleratedMonths} month(s) faster!).\n\n` +
          `**Actionable Tip**: Redirect your subscription savings and dining trims directly into this goal on the 1st of every month.`,
        isFallback: true,
      };
    }

    // General Guidance
    return {
      reply: `Based on your monthly net income of **$${breakdown.totalIncome.toLocaleString()}** and free cash flow of **$${breakdown.netCashFlow.toLocaleString()}/mo**, here is my guidance:\n\n` +
        `1. **50/30/20 Alignment**: Your fixed essentials take **${breakdown.needsPercent}%** and flexible lifestyle takes **${breakdown.wantsPercent}%**, leaving a **${breakdown.savingsRate}% savings rate**.\n\n` +
        `2. **Cash Reserve Strategy**: Maintain 3–6 months of basic living expenses ($${(breakdown.fixedExpenses * 3).toLocaleString()}) in a liquid High-Yield Savings Account before taking on speculative investments.\n\n` +
        `3. **Goal Pacing**: Dedicate at least 50% of your $${breakdown.netCashFlow.toLocaleString()} monthly surplus to your top goal (*${topGoalName}*).\n\n` +
        `Feel free to ask me any specific question about upcoming purchases, trimming expenses, or managing trade-offs!`,
      isFallback: true,
    };
  });
}

/**
 * 6. Single Prominent Dashboard AI Insight
 * Generates one high-impact, actionable insight tailored to highest-leverage category
 */
export async function getProminentDashboardInsight(
  profile: FinancialProfile,
  breakdown: FinancialBreakdown
): Promise<SingleInsightResult> {
  const topGoal = profile.goals?.[0];
  const payload = {
    income: breakdown.totalIncome,
    totalExpenses: breakdown.totalExpenses,
    rent: profile.rentOrHousing,
    groceries: profile.groceries,
    dining: profile.diningAndTakeout,
    subscriptions: profile.subscriptions,
    entertainment: profile.entertainmentAndShopping,
    transport: profile.transportation,
    debtPayments: profile.debtPayments,
    savingsRate: breakdown.savingsRate,
    netCashFlow: breakdown.netCashFlow,
    currentSavings: profile.currentSavings,
    totalDebt: profile.totalDebt,
    topGoalTitle: topGoal?.title || 'Emergency Fund',
    topGoalTarget: topGoal?.targetAmount || 5000,
    topGoalCurrent: topGoal?.currentAmount || profile.currentSavings,
  };

  return callGeminiApi<SingleInsightResult>('single_dashboard_insight', payload, () => {
    // Dynamic, high-quality local mock/calculated fallback
    const topGoalName = topGoal?.title || 'your emergency fund';
    
    // Check dining vs income ratio
    if (profile.diningAndTakeout > 250) {
      const reduction = Math.min(100, Math.round(profile.diningAndTakeout * 0.25 / 10) * 10);
      return {
        headline: 'Dining & Food Optimization',
        insight: `You're currently spending $${profile.diningAndTakeout}/month on dining & takeout. Reducing it by $${reduction}/month could help you reach your ${topGoalName} goal faster while freeing up $${(reduction * 12).toLocaleString()} per year.`,
        actionableStep: `Prep two easy weekday dinners at home to automatically capture $${reduction}/mo.`,
        isFallback: true,
      };
    }

    // Check subscriptions
    if (profile.subscriptions > 75) {
      return {
        headline: 'Subscription Audit Opportunity',
        insight: `You have $${profile.subscriptions}/month in recurring digital subscriptions. Trimming 1–2 unused services ($30/mo) redirecting into your savings could accelerate your goal timeline by up to 2 months.`,
        actionableStep: 'Audit active streaming and app subscriptions this weekend.',
        isFallback: true,
      };
    }

    // High savings rate scenario
    if (breakdown.savingsRate >= 20) {
      return {
        headline: 'Compounding Surplus Opportunity',
        insight: `Great momentum! With a ${breakdown.savingsRate}% savings rate ($${breakdown.netCashFlow.toLocaleString()}/mo surplus), depositing your reserve in a 4.0%+ APY High-Yield Savings Account will generate passive interest each month without market risk.`,
        actionableStep: 'Keep 3 months of basic expenses in high-yield cash before investing.',
        isFallback: true,
      };
    }

    // Standard fallback
    return {
      headline: 'Cash Flow Pacing',
      insight: `You have $${breakdown.netCashFlow.toLocaleString()}/month in free cash flow. Automating a $100 transfer to your ${topGoalName} right on payday will keep your progress on track effortlessly.`,
      actionableStep: 'Schedule automated paycheck split transfers.',
      isFallback: true,
    };
  });
}

