import { describe, expect, it } from "vitest";
import { maerskProject, maerskVehicles } from "../data/exampleMaersk";
import { calculateTraffic, growthFactor, normalizeFactor } from "./trafficCalculations";

describe("traffic calculations", () => {
  it("normalizes percentage-style distribution factors", () => {
    expect(normalizeFactor(80)).toBe(0.8);
    expect(normalizeFactor(0.8)).toBe(0.8);
  });

  it("uses n when growth rate is zero", () => {
    expect(growthFactor(0, 20)).toBe(20);
  });

  it("calculates Maersk Posorja W18 for 20 and 30 years with the report dataset", () => {
    const result20 = calculateTraffic(maerskProject, maerskVehicles);
    const result30 = calculateTraffic({ ...maerskProject, designPeriod: 30 }, maerskVehicles);

    expect(Math.round(result20.totalW18)).toBe(8924800);
    expect(Math.round(result30.totalW18)).toBe(14490571);
  });
});
