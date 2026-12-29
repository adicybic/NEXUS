/**
 * Claim Amount Constraints
 * Validates that all claim amounts fall within the specified range
 */

// Amount limits
export const CLAIM_AMOUNT_LIMITS = {
  MIN: 200000, // 2 lakhs
  MAX: 1000000, // 10 lakhs
  MIN_DISPLAY: "2 Lakhs",
  MAX_DISPLAY: "10 Lakhs",
};

/**
 * Validate if amount is within allowed range
 */
export const isValidClaimAmount = (amount: number | string): boolean => {
  const numAmount = typeof amount === "string" ? parseFloat(amount) : amount;
  return numAmount >= CLAIM_AMOUNT_LIMITS.MIN && numAmount <= CLAIM_AMOUNT_LIMITS.MAX;
};

/**
 * Clamp amount to valid range
 */
export const clampClaimAmount = (amount: number): number => {
  return Math.max(CLAIM_AMOUNT_LIMITS.MIN, Math.min(CLAIM_AMOUNT_LIMITS.MAX, amount));
};

/**
 * Format amount as rupees display
 */
export const formatAmount = (amount: number): string => {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }
  return `₹${amount.toLocaleString("en-IN")}`;
};

/**
 * Get validation error message for amount
 */
export const getAmountValidationError = (amount: number): string | null => {
  if (amount < CLAIM_AMOUNT_LIMITS.MIN) {
    return `Claim amount must be at least ${CLAIM_AMOUNT_LIMITS.MIN_DISPLAY} (₹${CLAIM_AMOUNT_LIMITS.MIN.toLocaleString("en-IN")})`;
  }
  if (amount > CLAIM_AMOUNT_LIMITS.MAX) {
    return `Claim amount cannot exceed ${CLAIM_AMOUNT_LIMITS.MAX_DISPLAY} (₹${CLAIM_AMOUNT_LIMITS.MAX.toLocaleString("en-IN")})`;
  }
  return null;
};

/**
 * Generate random amount within valid range
 */
export const generateRandomClaimAmount = (): number => {
  return Math.floor(Math.random() * (CLAIM_AMOUNT_LIMITS.MAX - CLAIM_AMOUNT_LIMITS.MIN + 1)) + CLAIM_AMOUNT_LIMITS.MIN;
};

/**
 * Get estimated repair cost with constraints (min-max range)
 * Ensures estimate is reasonable and within limits
 */
export const calculateEstimatedRepairCost = (
  baseCost: number,
  damageLevel: "minor" | "moderate" | "severe" = "moderate"
): number => {
  let multiplier = 1;
  
  switch (damageLevel) {
    case "minor":
      multiplier = 1.2;
      break;
    case "moderate":
      multiplier = 1.5;
      break;
    case "severe":
      multiplier = 2;
      break;
  }

  const estimate = Math.floor(baseCost * multiplier);
  return clampClaimAmount(estimate);
};

/**
 * Validate and sanitize claim data
 */
export const validateClaimAmount = (
  amount: number
): {
  valid: boolean;
  amount: number;
  error: string | null;
} => {
  const error = getAmountValidationError(amount);
  if (error) {
    return {
      valid: false,
      amount: clampClaimAmount(amount),
      error,
    };
  }

  return {
    valid: true,
    amount,
    error: null,
  };
};
