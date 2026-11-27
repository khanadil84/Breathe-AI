import { describe, expect, it } from 'vitest';
import {
  clampAqi,
  describeAqiTrend,
  formatAqiSummary,
  getAqiCategory,
  isSevereSmog,
  warrantsProtectionAlert,
} from '../src/utils/aqi';
import type { AqiReading } from '../src/types/aqi';

function reading(aqi: number): AqiReading {
  return { timestamp: '2026-01-01T00:00:00.000Z', aqi, pm25: 50, pm10: 90 };
}

describe('clampAqi', () => {
  it('bounds values into the 0-500 reporting range', () => {
    expect(clampAqi(-10)).toBe(0);
    expect(clampAqi(720)).toBe(500);
    expect(clampAqi(285)).toBe(285);
  });

  it('rounds non-integers and maps non-finite input to 0', () => {
    expect(clampAqi(285.6)).toBe(286);
    expect(clampAqi(Number.NaN)).toBe(0);
    expect(clampAqi(Number.POSITIVE_INFINITY)).toBe(0);
  });
});

describe('getAqiCategory', () => {
  it('maps the demo reading of 285 to the CPCB Poor band', () => {
    const category = getAqiCategory(285);
    expect(category.key).toBe('poor');
    expect(category.label).toBe('Poor');
    expect(category.range).toEqual([201, 300]);
  });

  it('covers every CPCB band boundary', () => {
    expect(getAqiCategory(0).key).toBe('good');
    expect(getAqiCategory(50).key).toBe('good');
    expect(getAqiCategory(51).key).toBe('satisfactory');
    expect(getAqiCategory(100).key).toBe('satisfactory');
    expect(getAqiCategory(101).key).toBe('moderate');
    expect(getAqiCategory(200).key).toBe('moderate');
    expect(getAqiCategory(201).key).toBe('poor');
    expect(getAqiCategory(300).key).toBe('poor');
    expect(getAqiCategory(301).key).toBe('very-poor');
    expect(getAqiCategory(400).key).toBe('very-poor');
    expect(getAqiCategory(401).key).toBe('severe');
    expect(getAqiCategory(500).key).toBe('severe');
  });

  it('clamps out-of-range input before classifying', () => {
    expect(getAqiCategory(9999).key).toBe('severe');
    expect(getAqiCategory(-5).key).toBe('good');
  });
});

describe('threshold helpers', () => {
  it('flags severe smog only above 300', () => {
    expect(isSevereSmog(300)).toBe(false);
    expect(isSevereSmog(301)).toBe(true);
  });

  it('flags protection alerts at 200 and above', () => {
    expect(warrantsProtectionAlert(199)).toBe(false);
    expect(warrantsProtectionAlert(200)).toBe(true);
    expect(warrantsProtectionAlert(285)).toBe(true);
  });
});

describe('describeAqiTrend', () => {
  it('reports a stable placeholder when history is missing', () => {
    const trend = describeAqiTrend([reading(285)]);
    expect(trend.direction).toBe('stable');
    expect(trend.delta).toBe(0);
    expect(trend.label).toBe('Not enough history');
  });

  it('detects a rising series', () => {
    const trend = describeAqiTrend([reading(220), reading(240), reading(280)]);
    expect(trend.direction).toBe('rising');
    expect(trend.delta).toBe(60);
    expect(trend.label).toContain('Rising');
  });

  it('detects a falling series', () => {
    const trend = describeAqiTrend([reading(310), reading(280), reading(250)]);
    expect(trend.direction).toBe('falling');
    expect(trend.delta).toBe(-60);
    expect(trend.label).toContain('Falling');
  });

  it('treats small movements as stable', () => {
    const trend = describeAqiTrend([reading(280), reading(282)]);
    expect(trend.direction).toBe('stable');
    expect(trend.label).toBe('Holding steady');
  });
});

describe('formatAqiSummary', () => {
  it('renders value and category together', () => {
    expect(formatAqiSummary(285)).toBe('285 · Poor');
    expect(formatAqiSummary(45)).toBe('45 · Good');
  });
});
