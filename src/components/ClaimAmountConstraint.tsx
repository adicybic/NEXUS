import { CLAIM_AMOUNT_LIMITS } from "@/lib/claimConstraints";

export default function ClaimAmountConstraint() {
  return (
    <div className="p-3 bg-blue-50 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800 rounded-lg">
      <p className="text-xs font-semibold text-blue-700 dark:text-blue-400">
        💡 Claim Amount Constraint
      </p>
      <p className="text-xs text-blue-600 dark:text-blue-300 mt-1">
        All claims must be between <strong>{CLAIM_AMOUNT_LIMITS.MIN_DISPLAY}</strong> (₹{CLAIM_AMOUNT_LIMITS.MIN.toLocaleString("en-IN")}) and <strong>{CLAIM_AMOUNT_LIMITS.MAX_DISPLAY}</strong> (₹{CLAIM_AMOUNT_LIMITS.MAX.toLocaleString("en-IN")}).
      </p>
    </div>
  );
}
