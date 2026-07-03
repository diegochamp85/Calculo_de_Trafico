import { ProjectData, VehicleRow } from "../types";

export const maerskReference = {
  name: "Maersk Posorja - Informe de Pavimentos",
  w18TwentyYears: 8991660,
  w18ThirtyYears: 14599140
};

export const maerskProject: ProjectData = {
  name: "Depósito de Contenedores Vacíos de Maersk en Posorja",
  location: "Posorja, Guayas, Ecuador",
  startYear: 2025,
  designPeriod: 20,
  directionalFactor: 0.5,
  laneDistributionFactor: 0.8,
  loadedExample: true
};

export const maerskVehicles: VehicleRow[] = [
  {
    id: "veh-light",
    type: "Livianos",
    category: "light",
    axles: 2,
    tpd: 10,
    compositionPct: 2.7,
    growthRate: 0.05,
    frontAxleLoad: 1.2,
    middleAxleLoad: 0,
    rearAxleLoad: 1.2,
    fecFront: 0.012,
    fecMiddle: 0,
    fecRear: 0.0182,
    fecTotal: 0.0302,
    useAxleFecSum: false
  },
  {
    id: "veh-bus",
    type: "Buses",
    category: "bus",
    axles: 2,
    tpd: 4,
    compositionPct: 1.08,
    growthRate: 0.02,
    frontAxleLoad: 4,
    middleAxleLoad: 0,
    rearAxleLoad: 8,
    fecFront: 0.3309,
    fecMiddle: 0,
    fecRear: 2.1,
    fecTotal: 2.4309,
    useAxleFecSum: false
  },
  {
    id: "veh-c3s3",
    type: "Camión 6 ejes / C3-S3",
    category: "truck",
    axles: 6,
    tpd: 336,
    compositionPct: 90.81,
    growthRate: 0.015,
    frontAxleLoad: 6,
    middleAxleLoad: 18,
    rearAxleLoad: 22,
    fecFront: 0.5996,
    fecMiddle: 2.7,
    fecRear: 4.3,
    fecTotal: 7.5996,
    useAxleFecSum: false
  },
  {
    id: "veh-forklift",
    type: "Montacargas",
    category: "forklift",
    axles: 2,
    tpd: 20,
    compositionPct: 5.41,
    growthRate: 0.015,
    frontAxleLoad: 8,
    middleAxleLoad: 0,
    rearAxleLoad: 12,
    fecFront: 1.0722,
    fecMiddle: 0,
    fecRear: 2.9,
    fecTotal: 3.9722,
    useAxleFecSum: false
  }
];

export const defaultVehicles: VehicleRow[] = [
  "Livianos",
  "Buses",
  "Camión 2 ejes",
  "Camión 3 ejes",
  "Camión 4 ejes",
  "Camión 5 ejes",
  "Camión 6 ejes / C3-S3",
  "Montacargas",
  "Vehículo personalizado"
].map((type, index) => ({
  id: `veh-${index + 1}`,
  type,
  category: type.includes("Livianos")
    ? "light"
    : type.includes("Buses")
      ? "bus"
      : type.includes("Montacargas")
        ? "forklift"
        : type.includes("personalizado")
          ? "custom"
          : "truck",
  axles: type.includes("6") ? 6 : type.includes("5") ? 5 : type.includes("4") ? 4 : type.includes("3") ? 3 : 2,
  tpd: 0,
  compositionPct: 0,
  growthRate: 0.015,
  frontAxleLoad: 0,
  middleAxleLoad: 0,
  rearAxleLoad: 0,
  fecFront: 0,
  fecMiddle: 0,
  fecRear: 0,
  fecTotal: 0,
  useAxleFecSum: true
}));
