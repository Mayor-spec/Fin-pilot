import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  Sparkles, 
  Send, 
  User, 
  RotateCcw, 
  Loader2, 
  AlertCircle,
  ShieldAlert,
  Info,
  ChevronRight,
  DollarSign,
  PieChart,
  HelpCircle
} from 'lucide-react';
import { useFinance } from '../../context/FinanceContext';
import { calculateBreakdown, formatCurrency } from '../../utils/finance';
import { askCoach, ChatMessage } from '../../services/geminiService';

export const AICoachPlaceholder: React.FC = () => {
  const { profile } = useFinance();
  const breakdown = calculateBreakdown(profile);
  const [inputVal, setInputVal] = useState('');
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Exactly the 4 suggested questions specified in user request
  const suggestedQuestions = [
    'Can I afford a $500 purchase?',
    'How can I save more?',
    'Analyze my spending',
    'Help me reach my goal'
  ];

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, loading, errorMessage]);

  const handleSendMessage = async (userText: string) => {
    if (!userText.trim() || loading) return;

    setErrorMessage(null);
    const newHistory: ChatMessage[] = [...messages, { role: 'user', text: userText }];
    setMessages(newHistory);
    setInputVal('');
    setLoading(true);

    try {
      const response = await askCoach(profile, breakdown, userText, newHistory);
      setMessages([...newHistory, { role: 'assistant', text: response.reply }]);
    } catch (err: any) {
      console.warn('AI Coach request issue:', err);
      setErrorMessage('FinPilot is currently experiencing connection issues. Please try again or use the guideline advice.');
      setMessages([
        ...newHistory,
        {
          role: 'assistant',
          text: `I had trouble connecting to the live AI service, but here is your calculated rule-of-thumb guidance:\n\n` +
            `• **Monthly Surplus**: You have **${formatCurrency(breakdown.netCashFlow)}/mo** in unallocated cash flow.\n` +
            `• **50/30/20 Snapshot**: Needs ${breakdown.needsPercent}% &bull; Wants ${breakdown.wantsPercent}% &bull; Savings ${breakdown.savingsRate}%\n` +
            `• **Guideline**: Ensure any new commitment leaves at least $200/mo in cash buffer.`,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleClearChat = () => {
    setMessages([]);
    setErrorMessage(null);
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      
      {/* Header & Disclaimer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800">
        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold mb-2">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI Financial Coach</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
            FinPilot Money Coach
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            Personalized financial mentoring using your actual cash flow and budget numbers.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-2 text-xs font-mono px-3 py-1.5 rounded-xl bg-slate-900/90 border border-slate-800 text-slate-300">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Gemini AI Connected</span>
          </div>
          {messages.length > 0 && (
            <button
              id="coach-clear-chat-btn"
              onClick={handleClearChat}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-400 hover:text-slate-200 text-xs transition-colors"
              title="Reset conversation"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </div>

      {/* Required Disclaimer Banner */}
      <div className="p-3.5 rounded-xl bg-slate-900/70 border border-slate-800 text-xs text-slate-400 flex items-center gap-2.5">
        <Info className="w-4 h-4 text-emerald-400 shrink-0" />
        <span>
          <strong className="text-slate-300">Disclaimer:</strong> FinPilot provides educational financial guidance, not professional financial advice.
        </span>
      </div>

      {/* Suggested 4 Questions */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs text-slate-400 font-medium px-1">
          <span>Suggested Questions</span>
          <span>Click to ask</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {suggestedQuestions.map((q, idx) => (
            <button
              key={idx}
              id={`suggested-question-${idx}`}
              onClick={() => handleSendMessage(q)}
              disabled={loading}
              className="p-3 text-left rounded-xl bg-[#0E1422] hover:bg-slate-850 border border-slate-800 hover:border-emerald-500/40 text-slate-200 text-xs sm:text-sm font-medium transition-all flex items-center justify-between group disabled:opacity-50"
            >
              <span>{q}</span>
              <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-emerald-400 transition-colors" />
            </button>
          ))}
        </div>
      </div>

      {/* Chat History Box */}
      <div className="rounded-2xl bg-[#0E1422] border border-slate-800/90 shadow-xl flex flex-col min-h-[440px] max-h-[620px] overflow-hidden">
        
        {/* Status bar */}
        <div className="px-5 py-3 bg-slate-900/90 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-6 h-6 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Bot className="w-3.5 h-3.5" />
            </div>
            <span className="text-xs font-semibold text-white">
              Coach Session
            </span>
          </div>
          <span className="text-[11px] text-slate-400 font-mono">
            Surplus: <strong className="text-emerald-400 font-mono">{formatCurrency(breakdown.netCashFlow)}/mo</strong>
          </span>
        </div>

        {/* Message Thread Area */}
        <div className="p-5 sm:p-6 flex-1 space-y-4 overflow-y-auto">
          
          {/* Welcome context bubble when no messages */}
          {messages.length === 0 && (
            <div className="flex items-start gap-3 max-w-xl">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-900/90 border border-slate-800 text-slate-200 text-xs sm:text-sm space-y-2">
                <p>
                  Hello <strong>{profile.name || 'there'}</strong>! I am your AI financial coach.
                </p>
                <p className="text-slate-300">
                  I can review your <strong>{formatCurrency(breakdown.totalIncome)}/mo</strong> income, audit your spending categories, evaluate trade-offs for upcoming purchases, and help pace your goals.
                </p>
                <p className="text-[11px] text-slate-400">
                  Select one of the suggested prompts above or type your own question below!
                </p>
              </div>
            </div>
          )}

          {/* User & AI Messages */}
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user';
            return (
              <div
                key={idx}
                className={`flex items-start gap-3 ${isUser ? 'justify-end' : 'justify-start max-w-2xl'}`}
              >
                {!isUser && (
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                    <Bot className="w-4 h-4" />
                  </div>
                )}

                <div
                  className={`p-4 rounded-2xl text-xs sm:text-sm leading-relaxed whitespace-pre-line ${
                    isUser
                      ? 'bg-emerald-500 text-slate-950 font-semibold max-w-md ml-auto rounded-tr-sm shadow-sm'
                      : 'bg-slate-900/90 border border-slate-800 text-slate-100 rounded-tl-sm'
                  }`}
                >
                  {msg.text}
                </div>

                {isUser && (
                  <div className="w-8 h-8 rounded-xl bg-slate-850 border border-slate-800 text-slate-300 flex items-center justify-center shrink-0 mt-0.5">
                    <User className="w-4 h-4" />
                  </div>
                )}
              </div>
            );
          })}

          {/* Loading Indicator */}
          {loading && (
            <div className="flex items-start gap-3 max-w-md">
              <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <Bot className="w-4 h-4" />
              </div>
              <div className="p-4 rounded-2xl bg-slate-900 border border-slate-800 text-slate-300 text-xs sm:text-sm flex items-center gap-2.5">
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400 shrink-0" />
                <span>FinPilot is evaluating your budget numbers...</span>
              </div>
            </div>
          )}

          {/* Error State Banner */}
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{errorMessage}</span>
              </div>
              <button
                onClick={() => setErrorMessage(null)}
                className="text-xs underline hover:text-rose-200"
              >
                Dismiss
              </button>
            </div>
          )}

          <div ref={chatEndRef} />
        </div>

        {/* Message Input & Send Bar */}
        <div className="p-3.5 sm:p-4 bg-slate-900/90 border-t border-slate-800">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendMessage(inputVal);
            }}
            className="flex items-center gap-2"
          >
            <input
              id="coach-message-input"
              type="text"
              value={inputVal}
              disabled={loading}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Ask FinPilot a financial question (e.g. Can I afford a $700 laptop?)..."
              className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-white placeholder-slate-500 text-xs sm:text-sm focus:outline-none focus:border-emerald-500 transition-colors disabled:opacity-50"
            />

            <button
              id="coach-send-button"
              type="submit"
              disabled={loading || !inputVal.trim()}
              className="px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:bg-slate-800 disabled:text-slate-500 text-slate-950 font-bold text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-sm active:scale-95 shrink-0"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>

      </div>

    </div>
  );
};
