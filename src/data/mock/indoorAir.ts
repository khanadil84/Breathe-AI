import type { RoomControls, RoomDefinition } from '../../types/indoor';

/** DEMO DATA — room catalogue with baseline indoor measurements. */
export const ROOM_DEFINITIONS: RoomDefinition[] = [
  {
    id: 'living-room',
    name: 'Living Room',
    areaSqM: 22,
    occupants: 4,
    baselinePm25: 38,
    baselinePm10: 72,
    baselineCo2Ppm: 620,
    baselineHumidity: 46,
    baselineTemperature: 21,
    sources: ['Outdoor infiltration through door gaps', 'Settled dust from foot traffic', 'Fabrics and upholstery'],
    guidance: [
      'Run the purifier on medium for 2 hours during the evening traffic peak.',
      'Place the unit away from curtains so it can draw a full circle of air.',
      'Vacuum with a HEPA-filtered head twice a week to stop re-suspension.',
    ],
  },
  {
    id: 'bedroom',
    name: 'Master Bedroom',
    areaSqM: 16,
    occupants: 2,
    baselinePm25: 32,
    baselinePm10: 58,
    baselineCo2Ppm: 580,
    baselineHumidity: 48,
    baselineTemperature: 20,
    sources: ['Outdoor infiltration', 'Bed linen fibre shedding', 'Corridor air when the door opens'],
    guidance: [
      'Start the purifier 30 minutes before bedtime to clear the overnight load.',
      'Keep the door closed while the corridor is being cleaned.',
      'Wash pillow covers weekly in warm water to remove absorbed particles.',
    ],
  },
  {
    id: 'kids-room',
    name: "Kids' Room",
    areaSqM: 14,
    occupants: 2,
    baselinePm25: 35,
    baselinePm10: 64,
    baselineCo2Ppm: 700,
    baselineHumidity: 47,
    baselineTemperature: 21,
    sources: ['Toy and book dust', 'Crawling and play resuspension', 'Outdoor infiltration'],
    guidance: [
      'Store soft toys in closed cabinets — they act as particle reservoirs.',
      'Wipe play mats with a damp cloth every evening.',
      'Run the purifier on low through the night; children sleep longer in cleaner air.',
    ],
  },
  {
    id: 'kitchen',
    name: 'Kitchen',
    areaSqM: 9,
    occupants: 1,
    baselinePm25: 54,
    baselinePm10: 96,
    baselineCo2Ppm: 640,
    baselineHumidity: 58,
    baselineTemperature: 26,
    sources: ['Cooking oil fumes and combustion', 'Gas stove NO₂', 'Spice and flour dust'],
    guidance: [
      'Switch the extractor on 60 seconds before lighting the burner.',
      'Cook on the back burner so the hood captures the plume directly.',
      'Finish frying before 19:00 when outdoor dispersion is already poor.',
    ],
  },
  {
    id: 'study',
    name: 'Study / Home Office',
    areaSqM: 11,
    occupants: 1,
    baselinePm25: 30,
    baselinePm10: 52,
    baselineCo2Ppm: 760,
    baselineHumidity: 44,
    baselineTemperature: 22,
    sources: ['Printer toner particles', 'Paper dust', 'Closed-room CO₂ build-up'],
    guidance: [
      'Ventilate for 5 minutes every 90 minutes of focused work.',
      'Keep the printer out of the breathing zone and in a ventilated corner.',
      'A small desk plant does not filter air, but humidity comfort improves perceived airiness.',
    ],
  },
  {
    id: 'balcony',
    name: 'Balcony',
    areaSqM: 6,
    occupants: 0,
    baselinePm25: 96,
    baselinePm10: 178,
    baselineCo2Ppm: 440,
    baselineHumidity: 52,
    baselineTemperature: 17,
    sources: ['Direct outdoor air', 'Traffic plume from the road below', 'Construction dust'],
    guidance: [
      'Treat the balcony as an outdoor zone — never dry laundry there during peaks.',
      'Do not use it as a smoking or incense area; that would feed the living room.',
      'Keep the balcony door shut while the extractor runs.',
    ],
  },
];

/**
 * Default control state per room.
 * Rooms with a purifier default to "on" during poor-AQI days.
 */
export const DEFAULT_ROOM_CONTROLS: Record<string, RoomControls> = {
  'living-room': { ventilation: 'intermittent', purifierOn: true, cookingActive: false, windowFacingTraffic: false },
  bedroom: { ventilation: 'closed', purifierOn: true, cookingActive: false, windowFacingTraffic: false },
  'kids-room': { ventilation: 'closed', purifierOn: true, cookingActive: false, windowFacingTraffic: false },
  kitchen: { ventilation: 'open', purifierOn: false, cookingActive: true, windowFacingTraffic: false },
  study: { ventilation: 'intermittent', purifierOn: false, cookingActive: false, windowFacingTraffic: false },
  balcony: { ventilation: 'open', purifierOn: false, cookingActive: false, windowFacingTraffic: true },
};

/** Indoor pollution sources catalogue shown on the guardian page. */
export const INDOOR_SOURCE_CATALOGUE = [
  {
    id: 'cooking',
    title: 'Cooking combustion',
    share: 34,
    detail: 'Open-flame LPG and biomass cooking can push kitchen PM2.5 above 180 µg/m³ for 30-40 minutes.',
  },
  {
    id: 'infiltration',
    title: 'Outdoor infiltration',
    share: 27,
    detail: 'Seepage through doors, gaps and open windows carries ambient PM2.5 straight into living spaces.',
  },
  {
    id: 'dust',
    title: 'Settled dust re-suspension',
    share: 18,
    detail: 'Dry sweeping and foot traffic lift coarse PM10 back into the breathing zone within minutes.',
  },
  {
    id: 'incense',
    title: 'Incense, candles and camphor',
    share: 12,
    detail: 'A single burning incense stick can add 40-80 µg/m³ of PM2.5 to a closed room.',
  },
  {
    id: 'appliances',
    title: 'Printers and electronics',
    share: 9,
    detail: 'Laser printers emit ultrafine particles during warm-up and job cycles.',
  },
];
