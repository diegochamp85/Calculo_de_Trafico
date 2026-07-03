import { Axis3d, BarChart3, ClipboardList, Gauge, LayoutDashboard, Route, Table2 } from "lucide-react";
import { useMemo } from "react";
import { Charts } from "./components/Charts";
import { Dashboard } from "./components/Dashboard";
import { DistributionFactors } from "./components/DistributionFactors";
import { Report } from "./components/Report";
import { SummaryTable } from "./components/SummaryTable";
import { VehicleTable } from "./components/VehicleTable";
import { useTrafficStore } from "./store/useTrafficStore";
import { calculateTraffic } from "./utils/trafficCalculations";

const steps = [
  { label: "Datos generales", icon: LayoutDashboard },
  { label: "Tráfico inicial", icon: Table2 },
  { label: "Cargas y FEC", icon: Axis3d },
  { label: "Factores", icon: Route },
  { label: "Resultados", icon: BarChart3 },
  { label: "Reporte", icon: ClipboardList }
];

export default function App() {
  const { project, vehicles, darkMode } = useTrafficStore();
  const result = useMemo(() => calculateTraffic(project, vehicles), [project, vehicles]);

  return (
    <div className={darkMode ? "dark" : ""}>
      <div className="min-h-screen bg-slate-100 text-slate-700 dark:bg-slate-950 dark:text-slate-200">
        <aside className="fixed inset-y-0 left-0 z-20 hidden w-72 border-r border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 lg:block">
          <div className="mb-8 flex items-center gap-3">
            <div className="grid h-11 w-11 place-items-center rounded-lg bg-lane text-white">
              <Gauge className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-semibold uppercase text-lane">Ingeniería vial</p>
              <h2 className="font-semibold text-ink dark:text-white">W18 / ESALs</h2>
            </div>
          </div>
          <nav className="space-y-1">
            {steps.map((step, index) => (
              <a key={step.label} href={`#step-${index + 1}`} className="flex items-center gap-3 rounded-md px-3 py-3 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-lane dark:text-slate-300 dark:hover:bg-slate-800">
                <step.icon className="h-4 w-4" />
                <span>{index + 1}. {step.label}</span>
              </a>
            ))}
          </nav>
          <div className="mt-8 rounded-lg border border-slate-200 p-4 text-sm dark:border-slate-800">
            <p className="font-semibold text-ink dark:text-white">Alcance bloqueado</p>
            <p className="mt-1">Solo tráfico de diseño: TPDA, distribución, FEC y W18. Sin espesores, SN ni estructura de pavimento.</p>
          </div>
        </aside>

        <main className="space-y-6 p-4 lg:ml-72 lg:p-8">
          <section id="step-1"><Dashboard result={result} /></section>
          <section id="step-2"><VehicleTable rows={result.rows} /></section>
          <section id="step-3" className="grid gap-4 lg:grid-cols-2">
            <div className="panel">
              <div className="panel-title">
                <Axis3d className="h-5 w-5 text-lane" />
                <div>
                  <h2>Ejes equivalentes</h2>
                  <p>Active la suma por eje en la tabla para calcular FEC total = FEC delantero + intermedio + trasero.</p>
                </div>
              </div>
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="axle-card">Eje delantero<span>FEC del.</span></div>
                <div className="axle-card">Eje intermedio<span>FEC int.</span></div>
                <div className="axle-card">Eje trasero<span>FEC tras.</span></div>
              </div>
            </div>
            <DistributionFactors />
          </section>
          <section id="step-4">
            {result.warnings.length ? (
              <div className="mb-4 rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
                {result.warnings.join(" ")}
              </div>
            ) : null}
          </section>
          <section id="step-5" className="space-y-6">
            <Charts result={result} />
            <SummaryTable result={result} />
          </section>
          <section id="step-6"><Report result={result} /></section>
        </main>
      </div>
    </div>
  );
}
