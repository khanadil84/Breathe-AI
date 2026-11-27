import type { Recommendation } from './recommendationsTypes';

export type { Recommendation };

/**
 * DEMO DATA — daily clean-air recommendations shown on the Command Center.
 * `audience` lets the recommendation service personalise by household profile.
 */
export const DAILY_RECOMMENDATIONS: Recommendation[] = [
  {
    id: 'rec-ventilation-window',
    title: 'Ventilate between 13:00 and 16:00 only',
    detail:
      'Afternoon mixing height lifts ground-level pollutants, so a 20-minute cross-burst then flushes indoor air at roughly half the outdoor PM2.5 load of an early-morning window.',
    category: 'indoor',
    priority: 'high',
    audience: ['everyone'],
  },
  {
    id: 'rec-morning-exercise',
    title: 'Move your morning walk to 15:00',
    detail:
      'AQI bottoms out near 216 around midday. Exercising at dawn (AQI 318) multiplies inhaled particle dose by roughly 1.5x versus the afternoon window.',
    category: 'outdoor',
    priority: 'high',
    audience: ['everyone', 'elderly', 'respiratory'],
  },
  {
    id: 'rec-purifier-run',
    title: 'Run the bedroom purifier 30 minutes before sleep',
    detail:
      'Overnight inversion traps particles close to the surface. Pre-clearing the sleeping room holds PM2.5 below 25 µg/m³ for most of the night.',
    category: 'indoor',
    priority: 'high',
    audience: ['everyone', 'children', 'elderly', 'respiratory'],
    requiresAirPurifier: true,
  },
  {
    id: 'rec-school-mask',
    title: 'Pack N95-grade masks for the school run',
    detail:
      'Cloth masks capture a small fraction of sub-micron particles. A well-fitted N95 blocks roughly 95% of PM2.5 during the 08:00 commute window.',
    category: 'family',
    priority: 'high',
    audience: ['children', 'respiratory'],
  },
  {
    id: 'rec-traffic-route',
    title: 'Take the ring road, not the arterial road',
    detail:
      'Stop-and-go traffic on arterial corridors raises in-cabin PM2.5 by 30-45%. The ring route adds 6 minutes but cuts your particle exposure meaningfully.',
    category: 'commuting',
    priority: 'medium',
    audience: ['everyone'],
  },
  {
    id: 'rec-cook-extract',
    title: 'Switch on the kitchen extractor before the flame',
    detail:
      'Oil smoke is a dominant indoor source. Starting extraction 60 seconds early captures the ignition puff that otherwise spreads through the flat.',
    category: 'indoor',
    priority: 'medium',
    audience: ['everyone'],
  },
  {
    id: 'rec-dust-damp',
    title: 'Damp-wipe surfaces instead of dry dusting',
    detail:
      'Dry dusting re-suspends settled particles into the breathing zone. A damp cloth keeps resuspended PM10 close to zero for several hours.',
    category: 'indoor',
    priority: 'low',
    audience: ['everyone', 'respiratory'],
  },
  {
    id: 'rec-energy-peak',
    title: 'Shift the geyser and washing machine off 19:00-23:00',
    detail:
      'Peak-hour grid demand is the dirtiest of the day. Shifting 4 kWh of load out of that window avoids roughly 2.6 kg of CO₂ on demo grid factors.',
    category: 'energy',
    priority: 'medium',
    audience: ['everyone'],
  },
  {
    id: 'rec-elderly-check',
    title: 'Check in with elderly members at midday',
    detail:
      'Cardiac and respiratory symptoms from poor air often surface 6-10 hours after exposure. A midday check catches drift before it becomes an emergency.',
    category: 'family',
    priority: 'high',
    audience: ['elderly'],
  },
  {
    id: 'rec-no-outdoor-play',
    title: 'Bring outdoor play indoors until AQI drops below 200',
    detail:
      'Children breathe faster per kilogram of body weight, so their dose scales up sharply. Indoor play removes that exposure entirely for the afternoon.',
    category: 'family',
    priority: 'high',
    audience: ['children'],
  },
];
