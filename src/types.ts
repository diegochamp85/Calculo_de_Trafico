export type VehicleCategory = "light" | "bus" | "truck" | "forklift" | "custom";

export type VehicleRow = {
  id: string;
  type: string;
  category: VehicleCategory;
  axles: number;
  tpd: number;
  compositionPct: number;
  growthRate: number;
  frontAxleLoad: number;
  middleAxleLoad: number;
  rearAxleLoad: number;
  fecFront: number;
  fecMiddle: number;
  fecRear: number;
  fecTotal: number;
  useAxleFecSum: boolean;
};

export type ProjectData = {
  name: string;
  location: string;
  startYear: number;
  designPeriod: number;
  directionalFactor: number;
  laneDistributionFactor: number;
  loadedExample: boolean;
};

export type CalculatedVehicleRow = VehicleRow & {
  annualTpda: number;
  growthFactor: number;
  accumulatedTpda: number;
  projectedDailyTraffic: number;
  effectiveFec: number;
  w18: number;
  warnings: string[];
};

export type CalculationResult = {
  rows: CalculatedVehicleRow[];
  totalW18: number;
  heavySharePct: number;
  criticalVehicle: CalculatedVehicleRow | null;
  warnings: string[];
  yearlyGrowth: Array<{ year: number; label: string; totalTpd: number; totalAccumulatedTpda: number }>;
};
