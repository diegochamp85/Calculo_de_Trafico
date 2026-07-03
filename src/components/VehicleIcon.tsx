import { Bus, Car, Forklift, Truck, Waypoints } from "lucide-react";
import { VehicleCategory } from "../types";

type VehicleIconProps = {
  category: VehicleCategory;
};

export function VehicleIcon({ category }: VehicleIconProps) {
  const className = "h-5 w-5";
  if (category === "light") return <Car className={className} aria-hidden="true" />;
  if (category === "bus") return <Bus className={className} aria-hidden="true" />;
  if (category === "forklift") return <Forklift className={className} aria-hidden="true" />;
  if (category === "truck") return <Truck className={className} aria-hidden="true" />;
  return <Waypoints className={className} aria-hidden="true" />;
}
