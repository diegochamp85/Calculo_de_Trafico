import { BarChart3, PieChart as PieChartIcon, TrendingUp } from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip as ChartTooltip,
  XAxis,
  YAxis
} from "recharts";
import { CalculationResult } from "../types";

type ChartsProps = {
  result: CalculationResult;
};

const colors = ["#2563eb", "#0f766e", "#b45309", "#7c3aed", "#dc2626", "#0891b2", "#4b5563", "#16a34a", "#9333ea"];

export function Charts({ result }: ChartsProps) {
  const w18Data = result.rows.filter((row) => row.w18 > 0).map((row) => ({ name: row.type, W18: Math.round(row.w18) }));
  const compositionData = result.rows.filter((row) => row.tpd > 0).map((row) => ({ name: row.type, value: row.tpd }));

  return (
    <div className="grid gap-4 xl:grid-cols-2">
      <section className="panel min-h-96">
        <div className="panel-title">
          <BarChart3 className="h-5 w-5 text-lane" />
          <div>
            <h2>W18 por tipo de vehículo</h2>
            <p>Identifica el aporte relativo de cada categoría al tránsito equivalente.</p>
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={w18Data}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" tick={{ fontSize: 11 }} />
              <YAxis tick={{ fontSize: 11 }} />
              <ChartTooltip formatter={(value) => Number(value).toLocaleString("es-EC")} />
              <Bar dataKey="W18" radius={[4, 4, 0, 0]}>
                {w18Data.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel min-h-96">
        <div className="panel-title">
          <PieChartIcon className="h-5 w-5 text-safety" />
          <div>
            <h2>Composición vehicular</h2>
            <p>Distribución del TPD inicial ingresado.</p>
          </div>
        </div>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={compositionData} dataKey="value" nameKey="name" outerRadius={100} label>
                {compositionData.map((_, index) => <Cell key={index} fill={colors[index % colors.length]} />)}
              </Pie>
              <ChartTooltip formatter={(value) => Number(value).toLocaleString("es-EC")} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </section>

      <section className="panel xl:col-span-2">
        <div className="panel-title">
          <TrendingUp className="h-5 w-5 text-warning" />
          <div>
            <h2>Crecimiento acumulado año a año</h2>
            <p>Tráfico diario proyectado y TPDA acumulado antes de aplicar FEC, DD y DL.</p>
          </div>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={result.yearlyGrowth}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="label" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="left" tick={{ fontSize: 11 }} />
              <YAxis yAxisId="right" orientation="right" tick={{ fontSize: 11 }} />
              <ChartTooltip formatter={(value) => Number(value).toLocaleString("es-EC")} />
              <Legend />
              <Line yAxisId="left" type="monotone" dataKey="totalTpd" name="TPD proyectado" stroke="#2563eb" strokeWidth={2} dot={false} />
              <Line yAxisId="right" type="monotone" dataKey="totalAccumulatedTpda" name="TPDA acumulado" stroke="#0f766e" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
