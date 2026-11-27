export type VentilationMode = 'closed' | 'intermittent' | 'open';

export type RoomId =
  | 'living-room'
  | 'bedroom'
  | 'kids-room'
  | 'kitchen'
  | 'study'
  | 'balcony';

export interface RoomDefinition {
  id: RoomId;
  name: string;
  areaSqM: number;
  occupants: number;
  /** Baseline indoor PM2.5 with all controls off (µg/m³). */
  baselinePm25: number;
  baselinePm10: number;
  baselineCo2Ppm: number;
  baselineHumidity: number;
  baselineTemperature: number;
  sources: string[];
  guidance: string[];
}

export interface RoomControls {
  ventilation: VentilationMode;
  purifierOn: boolean;
  cookingActive: boolean;
  windowFacingTraffic: boolean;
}

export interface SimulatedRoomReading {
  roomId: RoomId;
  pm25: number;
  pm10: number;
  co2: number;
  humidity: number;
  temperature: number;
  /** 0-100 indoor air quality score derived from the simulated readings. */
  score: number;
  status: 'excellent' | 'good' | 'moderate' | 'poor';
  recommendations: string[];
  /** Any active control that improves the reading, for UI affordance. */
  activeMitigations: string[];
}

export interface IndoorSummary {
  bestRoomId: RoomId;
  worstRoomId: RoomId;
  averageScore: number;
  overallStatus: SimulatedRoomReading['status'];
  hasActivePurifier: boolean;
}
