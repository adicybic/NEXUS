import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface ClaimHistoryAIInsightProps {
  claimId?: string;
  claimNumber?: string;
}

export function ClaimHistoryAIInsight({ claimNumber }: ClaimHistoryAIInsightProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Mock data - will be replaced with actual claim data
  const insightData = {
    severity_score: 7.4,
    ai_confidence: 0.98,
    key_factors: [
      { factor: "Front bumper damage detection", impact: "high", confidence: 98 },
      { factor: "Headlamp replacement pattern match", impact: "medium", confidence: 92 },
    ],
    summary: "AI analysis detected significant damage to front-end components",
  };

  return (
    <div className="w-full">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-3 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors text-left"
      >
        <div className="flex items-center gap-3">
          <span className="text-lg">🧠</span>
          <div className="min-w-0">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">AI Insight</p>
            <p className="text-xs text-slate-600 dark:text-slate-400 truncate">
              Severity: {insightData.severity_score}/10 · Confidence: {Math.round(insightData.ai_confidence * 100)}%
            </p>
          </div>
        </div>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform flex-shrink-0 ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {isExpanded && (
        <div className="mt-3 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800 space-y-3">
          <p className="text-sm text-slate-700 dark:text-slate-300">{insightData.summary}</p>
          
          <div className="space-y-2">
            <p className="text-xs font-semibold text-slate-600 dark:text-slate-400 uppercase tracking-wide">Key Factors</p>
            {insightData.key_factors.map((factor, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <span className="text-slate-700 dark:text-slate-300">{factor.factor}</span>
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                    factor.impact === "high" 
                      ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-300"
                      : "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-300"
                  }`}>
                    {factor.impact}
                  </span>
                  <span className="text-slate-500 dark:text-slate-400 w-8 text-right">{factor.confidence}%</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center gap-2 pt-2 border-t border-blue-200 dark:border-blue-800">
            <div className="flex-1">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">Severity Score</span>
                <span className="text-xs font-bold text-slate-900 dark:text-white">{insightData.severity_score}/10</span>
              </div>
              <div className="w-full bg-slate-200 dark:bg-slate-700 h-1.5 rounded-full overflow-hidden">
                <div
                  className="bg-amber-500 h-full rounded-full"
                  style={{ width: `${(insightData.severity_score / 10) * 100}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between px-3 py-2 bg-slate-100 dark:bg-slate-800 rounded text-xs">
            <span className="text-slate-600 dark:text-slate-400">AI Confidence</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">{Math.round(insightData.ai_confidence * 100)}%</span>
          </div>
        </div>
      )}
    </div>
  );
}

export function ClaimHistoryAIInsightBadge() {
  return (
    <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 text-[10px] font-bold uppercase tracking-wider hover:bg-blue-200 dark:hover:bg-blue-900/60 transition-colors cursor-help" title="AI analysis available">
      <span className="material-symbols-outlined text-xs">smart_toy</span>
      AI Insight
    </div>
  );
}
