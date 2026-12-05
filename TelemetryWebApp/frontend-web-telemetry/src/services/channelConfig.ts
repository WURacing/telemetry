export interface ChannelConfig {
  yMin: number;
  yMax: number;
  yUnit: string;
  windowSamples: number;  // increased window size for a longer X-axis view
}

export const channelConfig: Record<string, ChannelConfig> = {
  FrBrakePressure:  { yMin: 0,    yMax: 900,   yUnit: 'psi', windowSamples: 300 },
  RrBrakePressure:  { yMin: 0,    yMax: 900,   yUnit: 'psi', windowSamples: 300 },
  EngineRPM:        { yMin: 0,    yMax: 15000, yUnit: 'rpm', windowSamples: 600 },
  ThrottlePosition: { yMin: 0,    yMax: 100,   yUnit: '%',   windowSamples: 300 },
  SteeringAngle:    { yMin: -110, yMax: 110,   yUnit: 'deg', windowSamples: 300 },
  MAP:              { yMin: 0,    yMax: 300,   yUnit: 'kPa', windowSamples: 600 },
  CoolantTemp:      { yMin: 0,    yMax: 130,   yUnit: '°C',  windowSamples: 600 },
  OilPressure:      { yMin: 0,    yMax: 150,   yUnit: 'psi', windowSamples: 600 },
  OilTemp:          { yMin: 0,    yMax: 150,   yUnit: '°C',  windowSamples: 600 },
  FuelPressure:     { yMin: 0,    yMax: 100,   yUnit: 'psi', windowSamples: 600 },
  Lambda:           { yMin: 0.6,  yMax: 1.4,   yUnit: 'λ',   windowSamples: 600 },
  MAT:              { yMin: -10,  yMax: 80,    yUnit: '°C',  windowSamples: 600 },
  ShockPotFL:       { yMin: -30,  yMax: 30,    yUnit: 'mm',  windowSamples: 400 },
  ShockPotFR:       { yMin: -30,  yMax: 30,    yUnit: 'mm',  windowSamples: 400 },
  ShockPotRL:       { yMin: -30,  yMax: 30,    yUnit: 'mm',  windowSamples: 400 },
  ShockPotRR:       { yMin: -30,  yMax: 30,    yUnit: 'mm',  windowSamples: 400 },
};