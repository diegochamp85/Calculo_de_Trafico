import { Plus, Trash2 } from "lucide-react";
import { useTrafficStore } from "../store/useTrafficStore";
import { CalculatedVehicleRow, VehicleCategory, VehicleRow } from "../types";
import { formatNumber } from "../utils/trafficCalculations";
import { Tooltip } from "./Tooltip";
import { VehicleIcon } from "./VehicleIcon";

type VehicleTableProps = {
  rows: CalculatedVehicleRow[];
};

const categories: Array<{ value: VehicleCategory; label: string }> = [
  { value: "light", label: "Liviano" },
  { value: "bus", label: "Bus" },
  { value: "truck", label: "Camión" },
  { value: "forklift", label: "Montacargas" },
  { value: "custom", label: "Personalizado" }
];

function NumberCell({ row, field, step = 0.01 }: { row: VehicleRow; field: keyof VehicleRow; step?: number }) {
  const updateVehicle = useTrafficStore((state) => state.updateVehicle);
  return (
    <input
      className="table-input"
      type="number"
      min={0}
      step={step}
      value={Number(row[field])}
      onChange={(event) => updateVehicle(row.id, { [field]: Math.max(0, Number(event.target.value)) } as Partial<VehicleRow>)}
    />
  );
}

export function VehicleTable({ rows }: VehicleTableProps) {
  const { updateVehicle, addVehicle, removeVehicle } = useTrafficStore();

  return (
    <section className="panel">
      <div className="panel-title">
        <VehicleIcon category="truck" />
        <div>
          <h2>Tráfico inicial, cargas y FEC</h2>
          <p>TPDA = TPD x 365. W18 = TPDA acumulado x FEC total x DD x DL.</p>
        </div>
        <button className="btn-secondary ml-auto" onClick={addVehicle}>
          <Plus className="h-4 w-4" />
          Agregar
        </button>
      </div>

      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Tipo</th>
              <th>Categoría</th>
              <th>Ejes</th>
              <th>TPD</th>
              <th>% comp.</th>
              <th>r anual</th>
              <th>Carga del.</th>
              <th>Carga int.</th>
              <th>Carga tras.</th>
              <th>FEC del.</th>
              <th>FEC int.</th>
              <th>FEC tras.</th>
              <th className="min-w-32">
                <span className="inline-flex items-center gap-1">
                  FEC total <Tooltip text="Puede ingresarse manualmente o calcularse como suma de los FEC por eje." />
                </span>
              </th>
              <th>W18 calculado</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.id}>
                <td>
                  <div className="flex min-w-56 items-center gap-2">
                    <span className="text-lane"><VehicleIcon category={row.category} /></span>
                    <input className="table-input" value={row.type} onChange={(event) => updateVehicle(row.id, { type: event.target.value })} />
                  </div>
                </td>
                <td>
                  <select className="table-input" value={row.category} onChange={(event) => updateVehicle(row.id, { category: event.target.value as VehicleCategory })}>
                    {categories.map((category) => (
                      <option key={category.value} value={category.value}>{category.label}</option>
                    ))}
                  </select>
                </td>
                <td><NumberCell row={row} field="axles" step={1} /></td>
                <td><NumberCell row={row} field="tpd" step={1} /></td>
                <td><NumberCell row={row} field="compositionPct" /></td>
                <td><NumberCell row={row} field="growthRate" step={0.001} /></td>
                <td><NumberCell row={row} field="frontAxleLoad" /></td>
                <td><NumberCell row={row} field="middleAxleLoad" /></td>
                <td><NumberCell row={row} field="rearAxleLoad" /></td>
                <td><NumberCell row={row} field="fecFront" step={0.0001} /></td>
                <td><NumberCell row={row} field="fecMiddle" step={0.0001} /></td>
                <td><NumberCell row={row} field="fecRear" step={0.0001} /></td>
                <td>
                  <div className="flex min-w-32 items-center gap-2">
                    <input type="checkbox" checked={row.useAxleFecSum} onChange={(event) => updateVehicle(row.id, { useAxleFecSum: event.target.checked })} title="Sumar FEC por eje" />
                    <input className="table-input" type="number" min={0} step={0.0001} disabled={row.useAxleFecSum} value={row.useAxleFecSum ? row.effectiveFec : row.fecTotal} onChange={(event) => updateVehicle(row.id, { fecTotal: Math.max(0, Number(event.target.value)) })} />
                  </div>
                </td>
                <td className="font-semibold text-ink dark:text-white">{formatNumber(row.w18)}</td>
                <td>
                  <button className="icon-btn" onClick={() => removeVehicle(row.id)} title="Eliminar vehículo">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
