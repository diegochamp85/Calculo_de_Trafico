import { CalculationResult } from "../types";
import { formatNumber } from "../utils/trafficCalculations";

type SummaryTableProps = {
  result: CalculationResult;
};

export function SummaryTable({ result }: SummaryTableProps) {
  return (
    <section className="panel">
      <div className="panel-title">
        <div>
          <h2>Resumen técnico</h2>
          <p>TPDA inicial, tráfico diario proyectado y W18 final por vehículo.</p>
        </div>
      </div>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Vehículo</th>
              <th>TPDA inicial</th>
              <th>G acumulado</th>
              <th>TPD proyectado</th>
              <th>TPDA acumulado</th>
              <th>FEC efectivo</th>
              <th>W18</th>
              <th>Advertencias</th>
            </tr>
          </thead>
          <tbody>
            {result.rows.map((row) => (
              <tr key={row.id}>
                <td className="font-medium">{row.type}</td>
                <td>{formatNumber(row.annualTpda)}</td>
                <td>{formatNumber(row.growthFactor, 3)}</td>
                <td>{formatNumber(row.projectedDailyTraffic, 2)}</td>
                <td>{formatNumber(row.accumulatedTpda)}</td>
                <td>{formatNumber(row.effectiveFec, 4)}</td>
                <td className="font-semibold text-ink dark:text-white">{formatNumber(row.w18)}</td>
                <td className="text-warning">{row.warnings.join(" ")}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td colSpan={6}>Total W18</td>
              <td>{formatNumber(result.totalW18)}</td>
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
}
