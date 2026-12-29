import { useState } from "react";
import { ChevronDown } from "lucide-react";

interface AIExplainabilityProps {
  severityScore?: number;
  aiConfidence?: number;
}

// Key factors that influenced the estimate
const KEY_FACTORS = [
  { factor: "Front bumper damage detection", impact: "high", confidence: 98 },
  { factor: "Headlamp replacement pattern match", impact: "medium", confidence: 92 },
  { factor: "Labour time estimation", impact: "medium", confidence: 85 },
  { factor: "Policy coverage validation", impact: "high", confidence: 96 },
];

// Evidence inputs used by AI
const EVIDENCE_INPUTS = [
  "Vehicle Image Analysis",
  "Damage Area Segmentation",
  "Policy Coverage Rules",
  "Repair Cost Database",
];

// Impact badge styling
const getImpactColor = (impact: string) => {
  switch (impact) {
    case "high":
      return "bg-emerald-100 text-emerald-700";
    case "medium":
      return "bg-blue-100 text-blue-700";
    case "low":
      return "bg-slate-100 text-slate-600";
    default:
      return "bg-slate-100 text-slate-600";
  }
};

const getConfidenceColor = (confidence: number) => {
  if (confidence >= 95) return "text-emerald-600";
  if (confidence >= 85) return "text-blue-600";
  return "text-slate-500";
};

export function AIDecisionInsight() {
  return (
    <div className="bg-gradient-to-br from-blue-50 to-slate-50 p-6 rounded-xl border border-blue-100 shadow-sm">
      <div className="flex gap-3 mb-3">
        <div className="w-8 h-8 rounded-lg bg-blue-200 flex items-center justify-center flex-shrink-0">
          <span className="text-sm">🧠</span>
        </div>
        <h3 className="font-semibold text-slate-900">AI Decision Insight</h3>
      </div>
      <p className="text-sm text-slate-600 leading-relaxed">
        This estimate was generated based on detected vehicle damage patterns, historical repair cost benchmarks, and policy coverage validation rules. All components have been verified against industry standards.
      </p>
    </div>
  );
}

export function KeyFactorsInfluencing() {
  return (
    <div className="space-y-3">
      <h3 className="font-semibold text-slate-900 text-sm">Key Factors Influencing Estimate</h3>
      <div className="grid gap-3">
        {KEY_FACTORS.map((item, idx) => (
          <div
            key={idx}
            className="bg-white border border-slate-100 p-4 rounded-lg hover:border-slate-200 hover:shadow-sm transition-all"
          >
            <div className="flex items-start gap-3">
              <div className="w-6 h-6 rounded bg-slate-100 flex items-center justify-center flex-shrink-0 text-xs font-bold text-slate-400 mt-0.5">
                •
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-900">{item.factor}</p>
              </div>
              <div className="flex items-center gap-2 flex-shrink-0">
                <span
                  className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${getImpactColor(
                    item.impact
                  )}`}
                >
                  {item.impact} Impact
                </span>
                <span className={`text-[10px] font-bold ${getConfidenceColor(item.confidence)}`}>
                  {item.confidence}%
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function EvidenceUsedByAI() {
  const [showTooltip, setShowTooltip] = useState(false);

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <h3 className="font-semibold text-slate-900 text-sm">Evidence Used by AI</h3>
        <div className="relative">
          <button
            onMouseEnter={() => setShowTooltip(true)}
            onMouseLeave={() => setShowTooltip(false)}
            className="w-4 h-4 rounded-full bg-slate-200 text-slate-500 flex items-center justify-center text-[10px] font-bold hover:bg-slate-300 transition-colors"
          >
            ?
          </button>
          {showTooltip && (
            <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-2 bg-slate-900 text-white text-[10px] rounded-lg whitespace-nowrap shadow-lg">
              AI used these inputs to calculate the estimate
              <div className="absolute top-full left-1/2 -translate-x-1/2 w-0 h-0 border-4 border-transparent border-t-slate-900" />
            </div>
          )}
        </div>
      </div>
      <div className="flex flex-wrap gap-2">
        {EVIDENCE_INPUTS.map((evidence, idx) => (
          <span
            key={idx}
            className="px-3 py-1.5 bg-slate-100 text-slate-700 rounded-full text-xs font-medium border border-slate-200 hover:bg-slate-50 transition-colors"
          >
            {evidence}
          </span>
        ))}
      </div>
    </div>
  );
}

export function SeverityExplanation() {
  const [isExpanded, setIsExpanded] = useState(false);

  const severityBreakdown = [
    { label: "Damage Area Coverage", value: "42%", strength: "high" },
    { label: "Number of Damaged Components", value: "3 parts", strength: "medium" },
    { label: "Estimated Repair Complexity", value: "Medium", strength: "medium" },
    { label: "Pattern Confidence Score", value: "98%", strength: "high" },
  ];

  return (
    <div className="border border-slate-100 rounded-lg overflow-hidden">
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full flex items-center justify-between p-4 bg-slate-50 hover:bg-slate-100 transition-colors"
      >
        <p className="text-xs font-semibold text-slate-600 uppercase tracking-wide">
          How severity score was calculated
        </p>
        <ChevronDown
          className={`w-4 h-4 text-slate-400 transition-transform ${
            isExpanded ? "rotate-180" : ""
          }`}
        />
      </button>

      {isExpanded && (
        <div className="p-4 bg-white border-t border-slate-100 space-y-3">
          {severityBreakdown.map((item, idx) => (
            <div key={idx} className="flex items-center justify-between py-2">
              <div>
                <p className="text-sm font-medium text-slate-900">{item.label}</p>
              </div>
              <div className="flex items-center gap-2">
                <div className="h-1.5 w-12 bg-slate-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full ${
                      item.strength === "high"
                        ? "bg-emerald-400 w-full"
                        : "bg-blue-400 w-[65%]"
                    }`}
                  />
                </div>
                <span className="text-sm font-bold text-slate-900 w-16 text-right">
                  {item.value}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function TransparentCostLogicTag() {
  const [showDetail, setShowDetail] = useState(false);

  return (
    <div className="relative">
      <button
        onClick={() => setShowDetail(!showDetail)}
        className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-slate-600 transition-colors"
      >
        AI-assisted estimate
      </button>

      {showDetail && (
        <div className="absolute top-full right-0 mt-2 bg-white border border-slate-200 rounded-lg shadow-lg p-3 w-56 z-10 text-left">
          <p className="text-xs font-semibold text-slate-900 mb-2">Estimate Derived From:</p>
          <ul className="space-y-1.5 text-xs text-slate-600">
            <li className="flex gap-2">
              <span className="text-blue-500 font-bold">→</span>
              <span>Damage detection output from vehicle imagery</span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-500 font-bold">→</span>
              <span>Repair cost benchmarks from industry database</span>
            </li>
            <li className="flex gap-2">
              <span className="text-blue-500 font-bold">→</span>
              <span>Policy coverage eligibility validation</span>
            </li>
          </ul>
          <button
            onClick={() => setShowDetail(false)}
            className="mt-3 w-full text-xs py-1.5 text-blue-600 font-medium hover:text-blue-700 transition-colors"
          >
            Close
          </button>
        </div>
      )}
    </div>
  );
}

export function VisualDamageExplanationTag() {
  return (
    <div className="text-[10px] font-medium text-slate-400 opacity-70 hover:opacity-100 transition-opacity cursor-help" title="Damage area detected using computer vision analysis">
      💻 Damage area detected using computer vision
    </div>
  );
}
