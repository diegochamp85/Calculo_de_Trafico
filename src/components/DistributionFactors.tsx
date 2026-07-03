import { GitBranch, SplitSquareHorizontal } from "lucide-react";
import { useTrafficStore } from "../store/useTrafficStore";
import { Tooltip } from "./Tooltip";

export function DistributionFactors() {
  const { project, setProject } = useTrafficStore();

  return (
    <section className="panel">
      <div className="panel-title">
        <SplitSquareHorizontal className="h-5 w-5 text-lane" />
        <div>
          <h2>Factores de distribución</h2>
          <p>Ingrese los factores como decimal o porcentaje. Por ejemplo, DL puede ser 0.80 u 80.</p>
        </div>
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        <label className="field">
          <span className="inline-flex items-center gap-1">
            Factor direccional DD <Tooltip text="Proporción del tránsito que circula en el sentido de análisis. AASHTO suele usar 0.50 para vías bidireccionales equilibradas." />
          </span>
          <input type="number" min={0} step={0.01} value={project.directionalFactor} onChange={(event) => setProject({ directionalFactor: Number(event.target.value) })} />
        </label>
        <label className="field">
          <span className="inline-flex items-center gap-1">
            Factor de carril DL <Tooltip text="Porción del tráfico pesado que usa el carril de diseño. Se normaliza si se ingresa como porcentaje." />
          </span>
          <input type="number" min={0} step={0.01} value={project.laneDistributionFactor} onChange={(event) => setProject({ laneDistributionFactor: Number(event.target.value) })} />
        </label>
        <div className="rounded-lg border border-slate-200 p-4 dark:border-slate-800">
          <div className="mb-2 flex items-center gap-2 text-sm font-semibold text-ink dark:text-white">
            <GitBranch className="h-4 w-4 text-safety" />
            Carril de diseño
          </div>
          <div className="h-14 rounded-md bg-slate-200 p-2 dark:bg-slate-800">
            <div className="h-full rounded border-l-4 border-yellow-400 bg-slate-500/80" />
          </div>
        </div>
      </div>
    </section>
  );
}
