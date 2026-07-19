import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function calculateWeightedESG(e: number, s: number, g: number): number {
  return (e * 0.4) + (s * 0.3) + (g * 0.3);
}

export function getESGRating(score: number): string {
  if (score >= 90) return 'AAA';
  if (score >= 80) return 'AA';
  if (score >= 70) return 'A';
  if (score >= 60) return 'BBB';
  if (score >= 50) return 'BB';
  if (score >= 40) return 'B';
  return 'CCC';
}

export function getReputationMultipliers(reputation: number) {
  if (reputation >= 90) return { revenue: 1.10, financing: 0.80 };
  if (reputation >= 80) return { revenue: 1.05, financing: 0.90 };
  if (reputation >= 60) return { revenue: 1.00, financing: 1.00 };
  if (reputation >= 40) return { revenue: 0.95, financing: 1.10 };
  return { revenue: 0.85, financing: 1.30 };
}

export interface FinancialCalculationParams {
  reputation: number;
  efficiencyBonus: number; // e.g., 0.15 for 15%
  brandPremiumBonus: number; // e.g., 0.10 for 10%
  supplierDiscount: number; // e.g., 0.10 for 10%
  costPctBonus: number;
  fixedCostAdjustment: number;
  carbonPctBonus: number;
  debtBalance: number;
  oneTimeInvestments: number;
}

export function calculateAnnualProfit(params: FinancialCalculationParams) {
  const base = {
    REVENUE: 400,
    VARIABLE_COST: 240,
    FIXED_COST: 80,
    CARBON_EMISSIONS: 5000,
    CARBON_TAX_RATE: 0.002,
    INTEREST_RATE: 0.05
  };

  const repMultipliers = getReputationMultipliers(params.reputation);

  const revenue = base.REVENUE * (1 + params.efficiencyBonus) * (1 + params.brandPremiumBonus) * repMultipliers.revenue;
  const variableCosts = base.VARIABLE_COST * (1 - params.supplierDiscount) * (1 + params.costPctBonus);
  const fixedCosts = base.FIXED_COST + params.fixedCostAdjustment;
  const carbonTons = base.CARBON_EMISSIONS * (1 + params.carbonPctBonus);
  const carbonTax = carbonTons * base.CARBON_TAX_RATE;
  const financingCosts = params.debtBalance * base.INTEREST_RATE * repMultipliers.financing;

  const profit = revenue - variableCosts - fixedCosts - params.oneTimeInvestments - carbonTax - financingCosts;

  return {
    profit,
    revenue,
    variableCosts,
    fixedCosts,
    carbonTax,
    financingCosts,
    oneTimeInvestments: params.oneTimeInvestments
  };
}
