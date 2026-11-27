/**
 * DEMO DATA — household appliance and cooking emission factors.
 * Figures are illustrative Indian-grid values, not audited measurements.
 */

export interface ApplianceOption {
  id: string;
  label: string;
  /** Annual energy draw in kWh. */
  annualKwh: number;
  /** Cost of running it for a year (₹). */
  annualCostInr: number;
  advantages: string[];
}

export interface ApplianceComparison {
  id: string;
  title: string;
  subtitle: string;
  unitLabel: string;
  defaultQuantity: number;
  maxQuantity: number;
  step: number;
  options: ApplianceOption[];
  assumptions: string[];
}

/** Grid emission factor used across the household comparisons (kg CO2e / kWh). */
export const GRID_EMISSION_FACTOR = 0.71;

export const APPLIANCE_COMPARISONS: ApplianceComparison[] = [
  {
    id: 'refrigerator',
    title: 'Refrigerator upgrade',
    subtitle: '185 L single-door unit, compared over a full year of operation.',
    unitLabel: 'units operated per year',
    defaultQuantity: 1,
    maxQuantity: 4,
    step: 1,
    options: [
      {
        id: 'conventional-3-star',
        label: 'Conventional 3-star (2010s design)',
        annualKwh: 365,
        annualCostInr: 2760,
        advantages: ['Lower purchase price', 'Widely serviceable'],
      },
      {
        id: 'inverter-5-star',
        label: 'Inverter 5-star compressor',
        annualKwh: 198,
        annualCostInr: 1500,
        advantages: [
          'Uses roughly 46% less electricity',
          'Quieter and more stable cooling',
          'Lower lifetime ownership cost',
        ],
      },
      {
        id: 'inverter-5-star-solar-ready',
        label: 'Inverter 5-star + solar assisted',
        annualKwh: 96,
        annualCostInr: 726,
        advantages: [
          'Cuts grid draw by around 74%',
          'Pairs with a 1 kW rooftop array',
          'Best long-term economics',
        ],
      },
    ],
    assumptions: [
      'Electricity tariff held at ₹7.55/kWh for the whole year.',
      'Grid emission factor of 0.71 kg CO₂e per kWh (DEMO).',
      'Ambient temperature and door-opening frequency assumed constant.',
    ],
  },
  {
    id: 'air-conditioner',
    title: 'Air-conditioner sizing',
    subtitle: '1.5-ton split unit running through a 120-day cooling season.',
    unitLabel: 'units operated per season',
    defaultQuantity: 1,
    maxQuantity: 3,
    step: 1,
    options: [
      {
        id: 'conventional-3-star',
        label: 'Conventional 3-star fixed speed',
        annualKwh: 1440,
        annualCostInr: 10872,
        advantages: ['Lower upfront cost', 'Simple compressor'],
      },
      {
        id: 'inverter-5-star',
        label: 'Inverter 5-star',
        annualKwh: 864,
        annualCostInr: 6523,
        advantages: [
          'About 40% less electricity per season',
          'Avoids compressor start-up spikes',
          'More stable room temperature',
        ],
      },
      {
        id: 'inverter-5-star-ceiling-fan',
        label: 'Inverter 5-star + ceiling fan assist',
        annualKwh: 700,
        annualCostInr: 5285,
        advantages: [
          'Fan assist lets the set point sit 1-2°C higher',
          'Lowest seasonal draw of the three',
          'Improves perceived comfort at the same load',
        ],
      },
    ],
    assumptions: [
      'Cooling season of 120 days at an average of 6 hours per day.',
      'Tariff held at ₹7.55/kWh for the whole season.',
      'Room load and insulation assumed identical across options.',
    ],
  },
];

export interface CookingOption {
  id: string;
  label: string;
  kgCo2PerYear: number;
  costPerYearInr: number;
  indoorPmFactor: number;
  advantages: string[];
}

export interface CookingComparison {
  id: string;
  title: string;
  subtitle: string;
  options: CookingOption[];
  assumptions: string[];
}

export const COOKING_COMPARISON: CookingComparison = {
  id: 'cooking-fuel',
  title: 'Cooking method for a family of four',
  subtitle: 'Two meals a day, 365 days, including fuel supply-chain emissions.',
  options: [
    {
      id: 'firewood',
      label: 'Conventional firewood chulha',
      kgCo2PerYear: 412,
      costPerYearInr: 3600,
      indoorPmFactor: 4.8,
      advantages: ['No fuel purchase in rural settings', 'Uses locally gathered fuel'],
    },
    {
      id: 'conventional-lpg',
      label: 'Conventional LPG stove (open flame)',
      kgCo2PerYear: 348,
      costPerYearInr: 11400,
      indoorPmFactor: 2.1,
      advantages: ['Cheap to install', 'Fast, controllable heat'],
    },
    {
      id: 'improved-stove',
      label: 'Improved biomass stove with chimney',
      kgCo2PerYear: 268,
      costPerYearInr: 6200,
      indoorPmFactor: 1.4,
      advantages: [
        'Cuts indoor PM2.5 by roughly a third vs open chulha',
        'Uses less fuel for the same heat',
        'Chimney removes most of the smoke plume',
      ],
    },
    {
      id: 'piped-gas',
      label: 'Piped natural gas (PNG) cooktop',
      kgCo2PerYear: 236,
      costPerYearInr: 9800,
      indoorPmFactor: 0.6,
      advantages: [
        'Lowest particulate output of the combustible options',
        'No cylinder handling or delivery gaps',
        'Steady pressure for even cooking',
      ],
    },
    {
      id: 'induction',
      label: 'Induction cooktop',
      kgCo2PerYear: 168,
      costPerYearInr: 7300,
      indoorPmFactor: 0.15,
      advantages: [
        'Near-zero in-room combustion pollutants',
        'Roughly halves CO₂e versus open-flame LPG',
        'Fastest boil times of any option here',
      ],
    },
  ],
  assumptions: [
    'Supply-chain leakage of 0.5% applied to gaseous fuels.',
    'Induction emissions derived from the same 0.71 kg CO₂e/kWh grid factor.',
    'Indoor PM factor is a relative multiplier (open chulha = 4.8x baseline).',
  ],
};
