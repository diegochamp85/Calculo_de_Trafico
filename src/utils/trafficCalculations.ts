import { CalculatedVehicleRow, CalculationResult, ProjectData, VehicleRow } from "../types";

export function normalizeFactor(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return value > 1 && value <= 100 ? value / 100 : value;
}

export function growthFactor(rate: number, years: number): number {
  if (years <= 0) return 0;
  if (rate === 0) return years;
  return (Math.pow(1 + rate, years) - 1) / rate;
}

export function effectiveFec(row: VehicleRow): number {
  return row.useAxleFecSum ? row.fecFront + row.fecMiddle + row.fecRear : row.fecTotal;
}

export function calculateTraffic(project: ProjectData, vehicles: VehicleRow[]): CalculationResult {
  const dd = normalizeFactor(project.directionalFactor);
  const dl = normalizeFactor(project.laneDistributionFactor);
  const warnings: string[] = [];

  if (dd > 1) warnings.push("DD es mayor que 1. Ingrese un valor decimal o porcentaje valido.");
  if (dl > 1) warnings.push("DL es mayor que 1. Ingrese 0.80 u 80 para 80%.");
  if (project.designPeriod <= 0) warnings.push("El periodo de diseno debe ser mayor que cero.");

  const rows: CalculatedVehicleRow[] = vehicles.map((row) => {
    const rowWarnings: string[] = [];
    const values = [
      row.axles,
      row.tpd,
      row.compositionPct,
      row.growthRate,
      row.frontAxleLoad,
      row.middleAxleLoad,
      row.rearAxleLoad,
      row.fecFront,
      row.fecMiddle,
      row.fecRear,
      row.fecTotal
    ];

    if (values.some((value) => value < 0)) rowWarnings.push("Contiene valores negativos.");
    if (row.tpd === 0 && effectiveFec(row) > 0) rowWarnings.push("Falta TPD inicial.");
    if (row.tpd > 0 && effectiveFec(row) === 0) rowWarnings.push("Falta FEC total.");

    const safeTpd = Math.max(0, row.tpd);
    const safeRate = Math.max(0, row.growthRate);
    const safeFec = Math.max(0, effectiveFec(row));
    const annualTpda = safeTpd * 365;
    const g = growthFactor(safeRate, project.designPeriod);
    const accumulatedTpda = annualTpda * g;
    const projectedDailyTraffic = safeTpd * Math.pow(1 + safeRate, Math.max(0, project.designPeriod));

    // AASHTO-93 traffic design load: accumulated traffic times equivalent axle factor
    // and directional/lane distribution factors. No pavement structural design is performed.
    const w18 = accumulatedTpda * safeFec * dd * dl;

    return {
      ...row,
      annualTpda,
      growthFactor: g,
      accumulatedTpda,
      projectedDailyTraffic,
      effectiveFec: safeFec,
      w18,
      warnings: rowWarnings
    };
  });

  const totalW18 = rows.reduce((sum, row) => sum + row.w18, 0);
  const totalTpd = rows.reduce((sum, row) => sum + Math.max(0, row.tpd), 0);
  const heavyTpd = rows
    .filter((row) => row.category === "truck" || row.category === "bus" || row.category === "forklift")
    .reduce((sum, row) => sum + Math.max(0, row.tpd), 0);
  const criticalVehicle = rows.reduce<CalculatedVehicleRow | null>((max, row) => (!max || row.w18 > max.w18 ? row : max), null);

  const yearlyGrowth = Array.from({ length: Math.max(0, project.designPeriod) + 1 }, (_, year) => {
    const totalYearTpd = vehicles.reduce((sum, row) => sum + Math.max(0, row.tpd) * Math.pow(1 + Math.max(0, row.growthRate), year), 0);
    const totalAccumulatedTpda = vehicles.reduce((sum, row) => {
      const yearFactor = growthFactor(Math.max(0, row.growthRate), year);
      return sum + Math.max(0, row.tpd) * 365 * yearFactor;
    }, 0);
    return {
      year,
      label: String(project.startYear + year),
      totalTpd: totalYearTpd,
      totalAccumulatedTpda
    };
  });

  return {
    rows,
    totalW18,
    heavySharePct: totalTpd > 0 ? (heavyTpd / totalTpd) * 100 : 0,
    criticalVehicle,
    warnings,
    yearlyGrowth
  };
}

export function formatNumber(value: number, decimals = 0): string {
  return new Intl.NumberFormat("es-EC", {
    maximumFractionDigits: decimals,
    minimumFractionDigits: decimals
  }).format(value);
}

export function percentDifference(value: number, reference: number): number {
  if (!reference) return 0;
  return ((value - reference) / reference) * 100;
}
