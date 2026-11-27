export type ComparisonUnit = 'km' | 'kWh' | 'trip' | 'meal' | 'unit';

export interface ComparisonOption {
  id: string;
  label: string;
  description: string;
  /** Emissions per single unit of the comparison unit (kg CO2e). */
  kgCo2PerUnit: number;
  /** Money spent per single unit (₹), used for the savings estimate. */
  costPerUnit: number;
  advantages: string[];
  isBaseline?: boolean;
}

export interface ComparisonCase {
  id: string;
  title: string;
  subtitle: string;
  unit: ComparisonUnit;
  unitLabel: string;
  defaultQuantity: number;
  maxQuantity: number;
  step: number;
  /** Annualised multiplier applied when showing yearly figures. */
  annualMultiplier: number;
  assumptions: string[];
  options: ComparisonOption[];
}

export interface ComparisonResult {
  caseId: string;
  quantity: number;
  unit: ComparisonUnit;
  entries: Array<{
    option: ComparisonOption;
    totalKgCo2: number;
    totalCost: number;
    savingVsBaselineKg: number;
    savingVsBaselinePercent: number;
    savingVsBaselineCost: number;
  }>;
  bestOptionId: string;
  assumptions: string[];
}
