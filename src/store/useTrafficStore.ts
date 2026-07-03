import { create } from "zustand";
import { defaultVehicles, maerskProject, maerskVehicles } from "../data/exampleMaersk";
import { ProjectData, VehicleRow } from "../types";

const blankProject: ProjectData = {
  name: "Nuevo calculo W18 / ESALs",
  location: "Ecuador",
  startYear: new Date().getFullYear(),
  designPeriod: 20,
  directionalFactor: 0.5,
  laneDistributionFactor: 0.8,
  loadedExample: false
};

type TrafficState = {
  project: ProjectData;
  vehicles: VehicleRow[];
  darkMode: boolean;
  setProject: (patch: Partial<ProjectData>) => void;
  updateVehicle: (id: string, patch: Partial<VehicleRow>) => void;
  addVehicle: () => void;
  removeVehicle: (id: string) => void;
  loadExample: () => void;
  newCalculation: () => void;
  toggleTheme: () => void;
};

export const useTrafficStore = create<TrafficState>((set) => ({
  project: blankProject,
  vehicles: defaultVehicles,
  darkMode: false,
  setProject: (patch) => set((state) => ({ project: { ...state.project, ...patch } })),
  updateVehicle: (id, patch) =>
    set((state) => ({
      vehicles: state.vehicles.map((vehicle) => (vehicle.id === id ? { ...vehicle, ...patch } : vehicle))
    })),
  addVehicle: () =>
    set((state) => ({
      vehicles: [
        ...state.vehicles,
        {
          id: `veh-${Date.now()}`,
          type: "Vehículo personalizado",
          category: "custom",
          axles: 2,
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
        }
      ]
    })),
  removeVehicle: (id) => set((state) => ({ vehicles: state.vehicles.filter((vehicle) => vehicle.id !== id) })),
  loadExample: () =>
    set({
      project: { ...maerskProject },
      vehicles: maerskVehicles.map((vehicle) => ({ ...vehicle }))
    }),
  newCalculation: () =>
    set({
      project: { ...blankProject },
      vehicles: defaultVehicles.map((vehicle) => ({ ...vehicle }))
    }),
  toggleTheme: () => set((state) => ({ darkMode: !state.darkMode }))
}));
