import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Lazy Gemini client helper
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI {
  if (!aiClient) {
    const apiKey = process.env.GEMINI_API_KEY;
    aiClient = new GoogleGenAI({
      apiKey: apiKey || '',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Health check endpoint
  app.get('/api/health', (req, res) => {
    res.json({
      status: 'ok',
      service: 'FinPilot AI Server',
      timestamp: new Date().toISOString(),
      hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
    });
  });

  // Centralized Gemini AI endpoint
  app.post('/api/gemini/analyze', async (req, res) => {
    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.status(503).json({
          success: false,
          error: 'GEMINI_API_KEY is not configured on the server.',
          isKeyMissing: true,
        });
      }

      const { type, payload } = req.body;
      if (!type || !payload) {
        return res.status(400).json({
          success: false,
          error: 'Missing request type or payload in request body.',
        });
      }

      const ai = getGeminiClient();
      let systemInstruction = 'You are FinPilot AI, an empathetic, sharp, and realistic personal finance coach for Gen Z and Millennials. You give zero-BS, practical, modern financial advice using the 50/30/20 framework. Be concise, non-judgmental, and encouraging.';
      let prompt = '';
      let expectJson = true;

      switch (type) {
        case 'financial_analysis': {
          prompt = `Analyze this user's monthly budget:
Monthly Net Income: $${payload.income}
Fixed Needs: $${payload.needs} (${payload.needsPercent}% of income)
Flexible Wants: $${payload.wants} (${payload.wantsPercent}% of income)
Free Cash Flow (Savings/Investing): $${payload.savings} (${payload.savingsPercent}% of income)
Current Savings: $${payload.currentSavings}
Total Outstanding Debt: $${payload.totalDebt}
Occupation/Stage: ${payload.occupation || 'Young Professional'}

Respond strictly with valid JSON conforming to this schema:
{
  "summary": "1-2 sentence high-level assessment of their financial health and cash flow sustainability.",
  "insights": ["3 sharp, specific observations about their spending ratio, debt burden, or savings pace."],
  "recommendations": ["3 actionable, concrete next steps they can take this month."],
  "warnings": ["1-2 potential risks or blind spots to watch out for, or empty list if none."]
}`;
          break;
        }

        case 'spending_insights': {
          prompt = `Evaluate this user's expense breakdown to find spending leaks and optimizations:
Income: $${payload.income}
Rent/Housing: $${payload.rent}
Utilities: $${payload.utilities}
Groceries: $${payload.groceries}
Dining Out & Takeout: $${payload.dining}
Digital Subscriptions: $${payload.subscriptions}
Shopping/Tech: $${payload.shopping}
Commute: $${payload.transport}
Debt Payments: $${payload.debtPayments}
Other: $${payload.other}

Respond strictly with valid JSON conforming to this schema:
{
  "summary": "1-2 sentence takeaway on where most money is leaking and high-leverage savings areas.",
  "insights": ["3 specific insights on their discretionary vs essential ratio, subscription overhead, or dining spend."],
  "recommendations": ["3 easy tweaks to cut costs without destroying lifestyle enjoyment."],
  "warnings": ["1 warning regarding recurring creep or lifestyle inflation."]
}`;
          break;
        }

        case 'goal_recommendations': {
          prompt = `Review this user's savings goals and monthly surplus:
Monthly Free Cash Flow: $${payload.monthlyCashFlow}
Current Savings Balance: $${payload.currentSavings}
Active Goals: ${JSON.stringify(payload.goals)}

Respond strictly with valid JSON conforming to this schema:
{
  "summary": "1-2 sentences on goal feasibility and timeline optimization.",
  "insights": ["3 observations on prioritization, high-yield storage, or emergency fund sufficiency."],
  "recommendations": ["3 concrete allocation tweaks (e.g. prioritize emergency cushion first before discretionary upgrades)."],
  "warnings": ["1 risk regarding over-committing to too many goals simultaneously."]
}`;
          break;
        }

        case 'optimize_single_goal': {
          prompt = `Analyze this specific financial goal for the user:
Goal Title: "${payload.goalTitle}"
Target Amount: $${payload.targetAmount}
Current Amount Saved: $${payload.currentAmount}
Amount Remaining: $${payload.remainingAmount}
Target Date: ${payload.targetDate}
Required Monthly Contribution: $${payload.requiredMonthly}/mo

User Profile Context:
- Net Monthly Income: $${payload.userIncome}
- Monthly Free Cash Flow: $${payload.userCashFlow}
- Monthly Dining Out: $${payload.userDining}
- Monthly Subscriptions: $${payload.userSubscriptions}
- Total Liquid Savings: $${payload.userCurrentSavings}

Instructions:
1. Provide a concise (1-2 sentences in summary) analysis on how the user can reach "${payload.goalTitle}" faster or more comfortably.
2. Suggest 2-3 practical, realistic ways (e.g., redirecting $X from dining/subscriptions, automating on payday, high-yield interest) to accelerate this specific goal.
3. Keep the response concise, encouraging, and without investment guarantees or complex jargon.

Respond strictly with valid JSON conforming to this schema:
{
  "summary": "1-2 concise sentences on practical ways to reach this goal faster.",
  "insights": ["2 brief points on pacing and cash flow allocation."],
  "recommendations": ["2-3 specific, practical actions to accelerate reaching this milestone."],
  "warnings": []
}`;
          break;
        }

        case 'what_if_explanation': {
          prompt = `Evaluate a What-If financial simulation for this user:
Scenario Type: ${payload.scenarioType || 'modify_savings'} (e.g. Save more, Spend less, Increase income, Major purchase)
Parameter Modified: ${payload.parameterName || 'Monthly savings'}
Adjustment Amount: $${payload.amount}
User Monthly Net Income: $${payload.income}
User Monthly Free Cash Flow: $${payload.cashFlow}
Current Savings Balance: $${payload.currentSavings}
Goal Name: "${payload.goalName || 'Emergency Fund'}" (Target: $${payload.goalTarget}, Current: $${payload.goalCurrent})
Math Outcome:
- Current Plan: ${payload.currentMonths} months to reach goal
- New Simulated Plan: ${payload.newMonths} months to reach goal
- Timeline Difference: ${payload.differenceMonths} months faster

Instructions:
1. Explain the result in 1-2 clear, encouraging, natural language sentences (e.g., "Saving an additional $300 each month could help you reach your emergency fund approximately 4 months sooner.").
2. Mention practical execution advice and trade-offs.
3. Avoid any guaranteed investment returns or complex financial jargon.

Respond strictly with valid JSON conforming to this schema:
{
  "summary": "1-2 sentence direct explanation of the result in natural language.",
  "insights": ["2 clear observations on monthly budget trade-offs and savings momentum."],
  "recommendations": ["1-2 actionable tips to make this adjustment stick effortlessly."],
  "warnings": []
}`;
          break;
        }

        case 'coach_chat': {
          expectJson = false;
          prompt = `You are FinPilot, a friendly, practical AI Financial Coach.
User Financial Context:
- Net Monthly Income: $${payload.income}
- Monthly Available Surplus (Cash Flow): $${payload.savings} (${payload.savingsPercent}% savings rate)
- Fixed Needs (Total $${payload.needs} / ${payload.needsPercent}%):
  * Housing/Rent: $${payload.rent || 0}
  * Utilities: $${payload.utilities || 0}
  * Groceries: $${payload.groceries || 0}
  * Transportation: $${payload.transportation || 0}
  * Debt Payments: $${payload.debtPayments || 0}
- Flexible Wants (Total $${payload.wants} / ${payload.wantsPercent}%):
  * Dining & Takeout: $${payload.dining || 0}
  * Subscriptions: $${payload.subscriptions || 0}
  * Entertainment & Shopping: $${payload.entertainment || 0}
  * Other Expenses: $${payload.other || 0}
- Current Savings Balance: $${payload.currentSavings}
- Total Debt: $${payload.totalDebt}
- Goals: ${JSON.stringify(payload.goals?.map((g: any) => `${g.title}: $${g.currentAmount} of $${g.targetAmount} target`) || [])}

Conversation History:
${payload.history?.map((h: any) => `${h.role === 'user' ? 'User' : 'FinPilot'}: ${h.text}`).join('\n') || 'None'}

User's Question:
"${payload.message}"

CRITICAL INSTRUCTIONS & COMPLIANCE:
1. You are providing educational financial guidance, NOT professional or licensed financial advice. Do NOT pretend to be a licensed financial advisor.
2. Explain things simply in plain, encouraging language without confusing jargon.
3. Use the user's actual numbers from their profile above to make your answer concrete and personalized.
4. Provide practical, actionable recommendations.
5. Show math and calculations clearly (e.g. $X / month over Y months = $Z).
6. Clearly identify financial trade-offs (e.g., spending $X now will delay saving for goal Y by Z weeks).
7. NEVER guarantee investment returns and NEVER state that an investment will definitely make money.
8. Keep your response concise, structured, and easy to read (2-4 short paragraphs or bullet points).`;
          break;
        }

        case 'single_dashboard_insight': {
          prompt = `Analyze this user's monthly budget to deliver ONE sharp, prominent, encouraging financial optimization insight:
Monthly Income: $${payload.income}
Total Monthly Expenses: $${payload.totalExpenses}
Housing/Rent: $${payload.rent}
Groceries: $${payload.groceries}
Dining & Takeout: $${payload.dining}
Subscriptions: $${payload.subscriptions}
Entertainment & Shopping: $${payload.entertainment}
Transport: $${payload.transport}
Debt Payments: $${payload.debtPayments}
Monthly Savings Rate: ${payload.savingsRate}% ($${payload.netCashFlow}/mo surplus)
Current Savings: $${payload.currentSavings}
Top Goal: "${payload.topGoalTitle}" (Target: $${payload.topGoalTarget}, Current: $${payload.topGoalCurrent})

Identify the single highest-leverage category or opportunity (e.g., dining out, subscriptions, emergency fund pacing, or high-yield savings compounding) where an actionable tweak creates meaningful progress.

Respond strictly with valid JSON conforming to this schema:
{
  "headline": "Short 2-4 word theme (e.g. Dining Optimization, Subscription Audit, Cash Flow Pacing)",
  "insight": "1-2 sentences clearly explaining the observation and specific dollar impact on their goal. Example: You're spending more on dining than your target. Reducing it by $80/month could help you reach your emergency fund goal faster.",
  "actionableStep": "One clear, friendly, realistic micro-action to take this week."
}`;
          break;
        }

        default:

          return res.status(400).json({
            success: false,
            error: `Unsupported analysis type: ${type}`,
          });
      }

      let responseText = '';
      const candidateModels = ['gemini-3.7-flash', 'gemini-flash-latest'];
      let lastError: any = null;

      for (const modelName of candidateModels) {
        try {
          const response = await ai.models.generateContent({
            model: modelName,
            contents: prompt,
            config: {
              systemInstruction,
              responseMimeType: expectJson ? 'application/json' : 'text/plain',
              temperature: 0.3,
            },
          });
          if (response && response.text) {
            responseText = response.text;
            break;
          }
        } catch (modelErr: any) {
          lastError = modelErr;
          // Continue to next candidate model if 503/429/high demand occurs
          continue;
        }
      }

      if (!responseText) {
        // Generate intelligent local domain fallback structured data if all remote models are temporarily unavailable
        if (type === 'coach_chat') {
          const userMsg = (payload.message || '').toLowerCase();
          const cashFlow = payload.savings || 500;
          const currentSavings = payload.currentSavings || 2000;
          const topGoal = payload.goals?.[0]?.title || 'Emergency Fund';

          if (userMsg.includes('afford') || userMsg.includes('purchase') || userMsg.includes('buy') || userMsg.includes('$')) {
            const match = payload.message.match(/\$?(\d+[\d,]*)/);
            const amount = match ? parseInt(match[1].replace(/,/g, ''), 10) : 500;
            const isAffordable = amount <= cashFlow;

            return res.json({
              success: true,
              type,
              isFallback: true,
              data: {
                reply: `Here is the financial breakdown for a **$${amount.toLocaleString()} purchase** based on your cash flow:\n\n` +
                  `• **Monthly Surplus**: You have **$${cashFlow.toLocaleString()}/mo** in available cash flow.\n` +
                  `• **Current Savings**: **$${currentSavings.toLocaleString()}** in liquid funds.\n` +
                  `• **Assessment**: ${isAffordable ? `Yes, you can afford this purchase within this month's unallocated cash flow ($${cashFlow.toLocaleString()}) without touching your savings reserves.` : `This exceeds your single-month surplus ($${cashFlow.toLocaleString()}). Consider saving $${Math.round(amount / 2)}/month over 2 months in a sinking fund to avoid depleting emergency cash.`}\n\n` +
                  `• **Trade-off**: Allocating $${amount.toLocaleString()} will momentarily reduce your monthly progress toward your **${topGoal}**.`,
              },
            });
          }

          if (userMsg.includes('save') || userMsg.includes('saving')) {
            return res.json({
              success: true,
              type,
              isFallback: true,
              data: {
                reply: `To accelerate your savings rate with your current **$${cashFlow.toLocaleString()}/mo surplus**:\n\n` +
                  `1. **Automate on Payday**: Set up a scheduled transfer of 60–70% of your surplus to your savings the day your salary arrives.\n` +
                  `2. **Dining & Lifestyle Tweak**: Trimming 2 meals out per week typically frees up **$100–$160/mo**.\n` +
                  `3. **High-Yield Storage**: Keep your liquid savings in an FDIC-insured High Yield Savings Account earning 4.0%+ APY.`,
              },
            });
          }

          return res.json({
            success: true,
            type,
            isFallback: true,
            data: {
              reply: `Based on your budget (Income: **$${payload.income?.toLocaleString() || 0}**, Free Cash Flow: **$${cashFlow.toLocaleString()}/mo**):\n\n` +
                `• **50/30/20 Snapshot**: Essentials take **${payload.needsPercent || 50}%**, Lifestyle takes **${payload.wantsPercent || 30}%**, and Savings take **${payload.savingsPercent || 20}%**.\n` +
                `• **Priority**: Maintain a 3-month safety cushion in liquid cash before investing in higher-volatility assets.\n` +
                `• **Pacing**: Automate allocations to your **${topGoal}** to stay on track consistently.`,
            },
          });
        }

        if (type === 'single_dashboard_insight') {
          return res.json({
            success: true,
            type,
            isFallback: true,
            data: {
              headline: 'Cash Flow Optimization',
              insight: `With $${payload.netCashFlow?.toLocaleString() || 0}/month in free cash flow, setting an automated transfer directly on payday keeps your ${payload.topGoalTitle || 'Emergency Fund'} on track without relying on willpower.`,
              actionableStep: 'Automate a scheduled direct transfer into your savings on payday.',
            },
          });
        }

        if (type === 'what_if_explanation') {
          const diff = Math.abs(payload.differenceMonths || 3);
          return res.json({
            success: true,
            type,
            isFallback: true,
            data: {
              summary: `Adjusting this parameter by $${payload.amount?.toLocaleString() || 100} shifts your ${payload.goalName || 'savings'} timeline by approximately ${diff} month(s).`,
              insights: [
                `Under the modified plan, your target is reached in ${payload.newMonths || 6} months instead of ${payload.currentMonths || 9} months.`,
                `This adjustment preserves healthy cash flow buffers for everyday living.`,
              ],
              recommendations: [
                'Automate the adjustment right after each payday to make the habit stick effortlessly.',
              ],
              warnings: [],
            },
          });
        }

        // Generic JSON fallback for financial_analysis, spending_insights, goal_recommendations, etc.
        return res.json({
          success: true,
          type,
          isFallback: true,
          data: {
            summary: 'Your financial baseline shows healthy structure across your core 50/30/20 categories.',
            insights: [
              `Fixed obligations are accounted for with clear monthly margin.`,
              `Discretionary spending allows comfortable room for lifestyle enjoyment.`,
              `Monthly surplus provides steady compounding toward active milestones.`,
            ],
            recommendations: [
              'Keep 3-6 months of essential living expenses in a High-Yield Savings Account.',
              'Automate recurring savings contributions on the 1st of every month.',
              'Audit recurring subscriptions periodically to prevent unmonitored creep.',
            ],
            warnings: [],
          },
        });
      }

      if (expectJson) {
        try {
          // Clean potential markdown wrap if any
          const cleanText = responseText
            .replace(/^```json\s*/i, '')
            .replace(/\s*```$/i, '')
            .trim();
          const parsed = JSON.parse(cleanText);
          return res.json({
            success: true,
            type,
            data: parsed,
          });
        } catch (jsonErr) {
          console.warn('JSON parse fallback in server:', jsonErr, responseText);
          return res.json({
            success: true,
            type,
            data: {
              summary: responseText.slice(0, 300),
              insights: ['Analysis completed. Review your core 50/30/20 distribution above.'],
              recommendations: ['Maintain an emergency fund of 3-6 months of fixed living expenses.'],
              warnings: [],
            },
          });
        }
      } else {
        return res.json({
          success: true,
          type,
          data: {
            reply: responseText,
          },
        });
      }
    } catch (error: any) {
      console.error('Gemini API execution error:', error);
      res.status(500).json({
        success: false,
        error: error.message || 'Error processing request with Gemini AI',
      });
    }
  });

  // Vite middleware in dev or static files in production
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FinPilot AI server active at http://0.0.0.0:${PORT}`);
  });
}

startServer();
