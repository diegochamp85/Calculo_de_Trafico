import { Calculator, Calendar, FilePlus2, MapPin, Moon, Sun, Upload } from "lucide-react";
import { maerskReference } from "../data/exampleMaersk";
import { useTrafficStore } from "../store/useTrafficStore";
import { CalculationResult } from "../types";
import { formatNumber, percentDifference } from "../utils/trafficCalculations";
import { KpiCard } from "./KpiCard";
import { Tooltip } from "./Tooltip";

type DashboardProps = {
  result: CalculationResult;
};

export function Dashboard({ result }: DashboardProps) {
  const { project, darkMode, setProject, loadExample, newCalculation, toggleTheme } = useTrafficStore();
  const reference = project.designPeriod === 30 ? maerskReference.w18ThirtyYears : maerskReference.w18TwentyYears;
  const diff = percentDifference(result.totalW18, reference);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase text-lane">AASHTO-93 / MTOP / NEVI-12</p>
          <h1 className="mt-1 text-3xl font-semibold text-ink dark:text-white">Cálculo de tráfico de diseño W18 / ESALs</h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <button className="btn-secondary" onClick={toggleTheme} title="Cambiar modo claro u oscuro">
            {darkMode ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            Tema
          </button>
          <button className="btn-secondary" onClick={newCalculation}>
            <FilePlus2 className="h-4 w-4" />
            Nuevo cálculo
          </button>
          <button className="btn-primary" onClick={loadExample}>
            <Upload className="h-4 w-4" />
            Cargar ejemplo Maersk Posorja
          </button>
        </div>
      </div>

      <section className="grid gap-3 rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 md:grid-cols-2 lg:grid-cols-4">
        <label className="field">
          <span>Nombre del proyecto</span>
          <input value={project.name} onChange={(event) => setProject({ name: event.target.value })} />
        </label>
        <label className="field">
          <span className="inline-flex items-center gap-1">
            Ubicación <MapPin className="h-4 w-4 text-lane" />
          </span>
          <input value={project.location} onChange={(event) => setProject({ location: event.target.value })} />
        </label>
        <label className="field">
          <span>Año inicial</span>
          <input type="number" min={1900} value={project.startYear} onChange={(event) => setProject({ startYear: Number(event.target.value) })} />
        </label>
        <label className="field">
          <span className="inline-flex items-center gap-1">
            Periodo de diseño <Tooltip text="Número de años para acumular el tráfico proyectado. El informe base separa 20 años para flexible y 30 años para rígido." />
          </span>
          <input type="number" min={1} value={project.designPeriod} onChange={(event) => setProject({ designPeriod: Number(event.target.value) })} />
        </label>
      </section>

      <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
        <KpiCard icon={Calculator} label="W18 total" value={`${formatNumber(result.totalW18)} ESALs`} detail="Carga acumulada equivalente de diseño" />
        <KpiCard icon={Upload} label="Vehículo crítico" value={result.criticalVehicle?.type ?? "Sin datos"} detail={`${formatNumber(result.criticalVehicle?.w18 ?? 0)} W18`} />
        <KpiCard icon={Calendar} label="Pesados" value={`${formatNumber(result.heavySharePct, 1)} %`} detail="Buses, camiones y montacargas" />
        <KpiCard icon={Calendar} label="Periodo" value={`${project.designPeriod} años`} detail={`${project.startYear} - ${project.startYear + project.designPeriod}`} />
        <KpiCard icon={MapPin} label="DD / DL" value={`${project.directionalFactor} / ${project.laneDistributionFactor}`} detail="Direccional y carril de diseño" />
      </div>

      {project.loadedExample ? (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-700 dark:bg-amber-950 dark:text-amber-100">
          Referencia {project.designPeriod === 30 ? "30 años" : "20 años"}: {formatNumber(reference)} W18. Diferencia actual: {formatNumber(diff, 2)} %.
        </div>
      ) : null}
    </div>
  );
}
