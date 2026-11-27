import { describe, expect, it } from 'vitest';
import { DEFAULT_ROOM_CONTROLS, ROOM_DEFINITIONS } from '../src/data/mock/indoorAir';
import {
  cleanestRoomName,
  simulateAllRooms,
  simulateRoom,
} from '../src/services/indoorAirService';

const KITCHEN = ROOM_DEFINITIONS.find((definition) => definition.id === 'kitchen')!;
const BEDROOM = ROOM_DEFINITIONS.find((definition) => definition.id === 'bedroom')!;

function controls(patch: Partial<(typeof DEFAULT_ROOM_CONTROLS)[string]> = {}) {
  return { ...DEFAULT_ROOM_CONTROLS[BEDROOM.id], ...patch };
}

describe('simulateRoom', () => {
  it('produces a complete reading with recommendations', () => {
    const reading = simulateRoom({
      definition: BEDROOM,
      controls: controls(),
      outdoorPm25: 114,
      outdoorPm10: 196,
    });

    expect(reading.roomId).toBe(BEDROOM.id);
    expect(reading.pm25).toBeGreaterThan(0);
    expect(reading.pm10).toBeGreaterThanOrEqual(reading.pm25);
    expect(reading.co2).toBeGreaterThan(0);
    expect(reading.score).toBeGreaterThanOrEqual(0);
    expect(reading.score).toBeLessThanOrEqual(100);
    expect(reading.recommendations.length).toBeGreaterThan(0);
    expect(reading.recommendations.length).toBeLessThanOrEqual(4);
  });

  it('lowers PM2.5 when the purifier is switched on', () => {
    const off = simulateRoom({
      definition: BEDROOM,
      controls: controls({ purifierOn: false }),
      outdoorPm25: 114,
      outdoorPm10: 196,
    });
    const on = simulateRoom({
      definition: BEDROOM,
      controls: controls({ purifierOn: true }),
      outdoorPm25: 114,
      outdoorPm10: 196,
    });

    expect(on.pm25).toBeLessThan(off.pm25);
    expect(on.activeMitigations).toContain('HEPA purifier running');
  });

  it('keeps more pollution out with closed ventilation than open', () => {
    const closed = simulateRoom({
      definition: BEDROOM,
      controls: controls({ ventilation: 'closed', purifierOn: false }),
      outdoorPm25: 114,
      outdoorPm10: 196,
    });
    const open = simulateRoom({
      definition: BEDROOM,
      controls: controls({ ventilation: 'open', purifierOn: false }),
      outdoorPm25: 114,
      outdoorPm10: 196,
    });

    expect(closed.pm25).toBeLessThan(open.pm25);
  });

  it('raises CO2 when ventilation is closed with occupants inside', () => {
    const closed = simulateRoom({
      definition: BEDROOM,
      controls: controls({ ventilation: 'closed' }),
      outdoorPm25: 60,
      outdoorPm10: 100,
    });
    const open = simulateRoom({
      definition: BEDROOM,
      controls: controls({ ventilation: 'open' }),
      outdoorPm25: 60,
      outdoorPm10: 100,
    });

    expect(closed.co2).toBeGreaterThan(open.co2);
  });

  it('adds a cooking boost in the kitchen when sealed', () => {
    const cooking = simulateRoom({
      definition: KITCHEN,
      controls: {
        ...DEFAULT_ROOM_CONTROLS[KITCHEN.id],
        cookingActive: true,
        ventilation: 'closed',
        purifierOn: false,
      },
      outdoorPm25: 60,
      outdoorPm10: 100,
    });
    const idle = simulateRoom({
      definition: KITCHEN,
      controls: {
        ...DEFAULT_ROOM_CONTROLS[KITCHEN.id],
        cookingActive: false,
        ventilation: 'closed',
        purifierOn: false,
      },
      outdoorPm25: 60,
      outdoorPm10: 100,
    });

    expect(cooking.pm25).toBeGreaterThan(idle.pm25);
    expect(cooking.activeMitigations).toContain('Cooking source active');
  });
});

describe('simulateAllRooms', () => {
  it('simulates every room and derives household summary figures', () => {
    const { readings, summary } = simulateAllRooms(
      ROOM_DEFINITIONS,
      Object.fromEntries(
        ROOM_DEFINITIONS.map((definition) => [definition.id, DEFAULT_ROOM_CONTROLS[definition.id]]),
      ),
      114,
      196,
    );

    expect(readings).toHaveLength(ROOM_DEFINITIONS.length);
    expect(summary.averageScore).toBeGreaterThanOrEqual(0);
    expect(summary.averageScore).toBeLessThanOrEqual(100);
    expect(summary.worstRoomId).toBeTruthy();
    expect(summary.bestRoomId).toBeTruthy();
    expect(['excellent', 'good', 'moderate', 'poor']).toContain(summary.overallStatus);
  });
});

describe('cleanestRoomName', () => {
  it('returns a friendly name for the best room', () => {
    const { readings } = simulateAllRooms(
      ROOM_DEFINITIONS,
      Object.fromEntries(
        ROOM_DEFINITIONS.map((definition) => [definition.id, DEFAULT_ROOM_CONTROLS[definition.id]]),
      ),
      114,
      196,
    );
    const name = cleanestRoomName(readings, ROOM_DEFINITIONS);
    expect(typeof name).toBe('string');
    expect(name.length).toBeGreaterThan(0);
    expect(name).not.toBe('—');
  });
});
