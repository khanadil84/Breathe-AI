import type {
  IndoorSummary,
  RoomControls,
  RoomDefinition,
  SimulatedRoomReading,
  VentilationMode,
} from '../types/indoor';
import { CURRENT_CONDITIONS } from '../data/mock/aqi';
import { DEFAULT_ROOM_CONTROLS, ROOM_DEFINITIONS } from '../data/mock/indoorAir';
import { MockQueryError, simulateQuery } from './mockQuery';
import { clampNumber, roundTo } from '../utils/math';

/**
 * Indoor air simulation.
 *
 * A deliberately simple, deterministic box model:
 *
 *   PM2.5 = outdoor × infiltration(mode) × purifierFactor
 *         + internalFloor + sourceBoost(± cooking)
 *
 * infiltration: closed 0.22 · intermittent 0.42 · open 0.72
 * A traffic-facing open window multiplies infiltration by 1.35.
 * The purifier removes 75% of the outdoor ingress and 45% of internal sources.
 *
 * This is a heuristic DEMO model, not a calibrated indoor-air solver.
 */
const INFILTRATION: Record<VentilationMode, number> = {
  closed: 0.22,
  intermittent: 0.42,
  open: 0.72,
};

const PURIFIER_INGRESS_FACTOR = 0.25;
const PURIFIER_SOURCE_FACTOR = 0.55;
const TRAFFIC_WINDOW_MULTIPLIER = 1.35;

/** Extra PM2.5 generated while cooking, by room. */
const COOKING_BOOST: Record<string, number> = {
  kitchen: 96,
  'living-room': 14,
  'kids-room': 6,
  study: 4,
  bedroom: 3,
  balcony: 0,
};

export interface SimulateRoomInput {
  definition: RoomDefinition;
  controls: RoomControls;
  outdoorPm25: number;
  outdoorPm10: number;
}

function infiltrationFactor(controls: RoomControls): number {
  const base = INFILTRATION[controls.ventilation];
  if (controls.ventilation !== 'open') return base;
  return controls.windowFacingTraffic ? base * TRAFFIC_WINDOW_MULTIPLIER : base;
}

function statusForScore(score: number): SimulatedRoomReading['status'] {
  if (score >= 85) return 'excellent';
  if (score >= 70) return 'good';
  if (score >= 50) return 'moderate';
  return 'poor';
}

/** Piecewise PM2.5 score, 100 (clean) → 0 (hazardous). */
function pm25Score(pm25: number): number {
  if (pm25 <= 10) return 100;
  if (pm25 <= 25) return 100 - ((pm25 - 10) / 15) * 20;
  if (pm25 <= 50) return 80 - ((pm25 - 25) / 25) * 25;
  if (pm25 <= 100) return 55 - ((pm25 - 50) / 50) * 30;
  return clampNumber(25 - ((pm25 - 100) / 200) * 25, 0, 25);
}

/** CO₂ score — above 1000 ppm the room is effectively stuffy. */
function co2Score(co2: number): number {
  if (co2 <= 600) return 100;
  if (co2 <= 1000) return 100 - ((co2 - 600) / 400) * 35;
  return clampNumber(65 - (co2 - 1000) * 0.05, 0, 65);
}

function buildRecommendations(
  definition: RoomDefinition,
  reading: Omit<SimulatedRoomReading, 'recommendations' | 'activeMitigations'>,
  controls: RoomControls,
): string[] {
  const tips: string[] = [];

  if (reading.pm25 > 55) tips.push('Cut outdoor ingress: close windows and switch the purifier to high.');
  if (reading.co2 > 900) tips.push('CO₂ is building up — schedule a short cross-burst once AQI allows.');
  if (controls.cookingActive && definition.id === 'kitchen') {
    tips.push('Extractor should already be running; keep the balcony door shut while it works.');
  }
  if (reading.pm25 > 35 && !controls.purifierOn) {
    tips.push('No purifier running in this room — either start one or reduce the source.');
  }
  if (controls.ventilation === 'open' && controls.windowFacingTraffic) {
    tips.push('This window faces traffic; consider closing it and ventilating from the opposite side.');
  }
  if (reading.humidity < 40) tips.push('Humidity is low — dry airways are more sensitive to particles.');
  if (reading.humidity > 65) tips.push('Humidity above 65% encourages mould; run a dehumidifying cycle.');

  if (tips.length === 0) tips.push(...definition.guidance.slice(0, 2));
  return tips.slice(0, 4);
}

/** Runs the deterministic box model for a single room. */
export function simulateRoom(input: SimulateRoomInput): SimulatedRoomReading {
  const { definition, controls, outdoorPm25 } = input;

  const ingressFactor = infiltrationFactor(controls);
  const purifierIngress = controls.purifierOn ? PURIFIER_INGRESS_FACTOR : 1;
  const purifierSource = controls.purifierOn ? PURIFIER_SOURCE_FACTOR : 1;

  const outdoorContribution = outdoorPm25 * ingressFactor * purifierIngress;
  const internalFloor = definition.baselinePm25 * 0.45 * purifierSource;
  const cookingBoost = controls.cookingActive
    ? (COOKING_BOOST[definition.id] ?? 0) *
      (controls.ventilation === 'open' ? 0.45 : controls.ventilation === 'intermittent' ? 0.65 : 0.8) *
      purifierSource
    : 0;

  const pm25 = roundTo(Math.max(3, outdoorContribution + internalFloor + cookingBoost), 1);

  const pmRatio = definition.baselinePm25 > 0 ? definition.baselinePm10 / definition.baselinePm25 : 1.8;
  const pm10 = roundTo(Math.max(pm25 * 1.4, pm25 * pmRatio), 1);

  const ventilationOccupancyFactor =
    controls.ventilation === 'closed' ? 1.6 : controls.ventilation === 'intermittent' ? 1 : 0.55;
  const purifierCo2Factor = controls.purifierOn ? 0.97 : 1;
  const co2 = Math.round(
    (420 + definition.occupants * 38 * ventilationOccupancyFactor) * purifierCo2Factor,
  );

  const humidity = roundTo(
    clampNumber(
      definition.baselineHumidity + (controls.ventilation === 'open' ? 4 : 0) + (controls.cookingActive ? 6 : 0),
      20,
      80,
    ),
    0,
  );
  const temperature = roundTo(
    definition.baselineTemperature + (controls.ventilation === 'open' ? -2 : 0) + (controls.cookingActive ? 3 : 0),
    0,
  );

  const score = Math.round(pm25Score(pm25) * 0.65 + co2Score(co2) * 0.35);
  const status = statusForScore(score);

  const partial = { roomId: definition.id, pm25, pm10, co2, humidity, temperature, score, status };

  const activeMitigations: string[] = [];
  if (controls.purifierOn) activeMitigations.push('HEPA purifier running');
  if (controls.ventilation === 'intermittent') activeMitigations.push('Intermittent ventilation');
  if (controls.ventilation === 'closed') activeMitigations.push('Envelope sealed');
  if (controls.cookingActive) activeMitigations.push('Cooking source active');

  return {
    ...partial,
    recommendations: buildRecommendations(definition, partial, controls),
    activeMitigations,
  };
}

/** Runs the model for every room and derives household-level summary figures. */
export function simulateAllRooms(
  definitions: readonly RoomDefinition[],
  controlsById: Record<string, RoomControls>,
  outdoorPm25: number,
  outdoorPm10: number,
): { readings: SimulatedRoomReading[]; summary: IndoorSummary } {
  const readings = definitions.map((definition) =>
    simulateRoom({
      definition,
      controls: controlsById[definition.id],
      outdoorPm25,
      outdoorPm10,
    }),
  );

  const best = readings.reduce((a, b) => (b.score > a.score ? b : a), readings[0]);
  const worst = readings.reduce((a, b) => (b.score < a.score ? b : a), readings[0]);
  const averageScore = Math.round(
    readings.reduce((total, reading) => total + reading.score, 0) / Math.max(1, readings.length),
  );

  const summary: IndoorSummary = {
    bestRoomId: best.roomId,
    worstRoomId: worst.roomId,
    averageScore,
    overallStatus: statusForScore(averageScore),
    hasActivePurifier: Object.values(controlsById).some((controls) => controls.purifierOn),
  };

  return { readings, summary };
}

/** Catalogue-level guidance shown as the "indoor pollution sources" panel. */
export function cleanestRoomName(
  readings: readonly SimulatedRoomReading[],
  definitions: readonly RoomDefinition[],
): string {
  const best = readings.reduce((a, b) => (b.score > a.score ? b : a), readings[0]);
  return definitions.find((definition) => definition.id === best.roomId)?.name ?? '—';
}

/** Shape of the payload loaded by the Indoor Guardian module. */
export interface IndoorDataSnapshot {
  definitions: RoomDefinition[];
  controls: Record<string, RoomControls>;
  outdoorPm25: number;
  outdoorPm10: number;
}

/**
 * Loads the room catalogue and default control states with simulated latency,
 * so the module exercises real loading and error branches.
 */
export async function loadIndoorData(
  options: { simulateError?: boolean; delayMs?: number } = {},
): Promise<IndoorDataSnapshot> {
  return simulateQuery(
    () => {
      if (ROOM_DEFINITIONS.length === 0) {
        throw new MockQueryError('The indoor room catalogue in the demo dataset is empty.');
      }
      return {
        definitions: ROOM_DEFINITIONS,
        controls: DEFAULT_ROOM_CONTROLS,
        outdoorPm25: CURRENT_CONDITIONS.pm25,
        outdoorPm10: CURRENT_CONDITIONS.pm10,
      } satisfies IndoorDataSnapshot;
    },
    options,
  );
}
