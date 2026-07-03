import jsPDF from "jspdf";
import { Download, FileSpreadsheet, Printer, ShieldCheck } from "lucide-react";
import * as XLSX from "xlsx";
import { maerskReference } from "../data/exampleMaersk";
import { useTrafficStore } from "../store/useTrafficStore";
import { CalculationResult } from "../types";
import { formatNumber, normalizeFactor, percentDifference } from "../utils/trafficCalculations";

type ReportProps = {
  result: CalculationResult;
};

const scopeNote =
  "El presente informe corresponde exclusivamente al calculo del trafico de diseno W18 / ESALs. No incluye diseno estructural de pavimentos, espesores, numero estructural SN ni seleccion de capas.";

const methodologyNotes = [
  "La metodologia aplicada corresponde al procedimiento de transito de diseno de AASHTO 1993, adaptado para el uso de TPDA, factores de distribucion direccional y por carril, y factores equivalentes de carga.",
  "El transito inicial se ingresa como TPD por tipo de vehiculo. Para efectos de acumulacion anual se emplea TPDA = TPD x 365.",
  "El crecimiento acumulado se calcula con G = ((1 + r)^n - 1) / r cuando r > 0. Para r = 0 se adopta G = n.",
  "La solicitacion equivalente de cada vehiculo se calcula como W18 = TPDA acumulado x FEC total x DD x DL.",
  "Los factores DD y DL pueden ingresarse como decimales o porcentajes; internamente se normalizan para el calculo."
];

export function Report({ result }: ReportProps) {
  const { project } = useTrafficStore();
  const dd = normalizeFactor(project.directionalFactor);
  const dl = normalizeFactor(project.laneDistributionFactor);
  const reference = project.designPeriod === 30 ? maerskReference.w18ThirtyYears : maerskReference.w18TwentyYears;
  const referenceDiff = percentDifference(result.totalW18, reference);

  const reportRows = result.rows.map((row) => ({
    Vehiculo: row.type,
    Categoria: row.category,
    Ejes: row.axles,
    TPD: row.tpd,
    Composicion_pct: row.compositionPct,
    Crecimiento_anual_pct: row.growthRate * 100,
    Carga_delantera_t: row.frontAxleLoad,
    Carga_intermedia_t: row.middleAxleLoad,
    Carga_trasera_t: row.rearAxleLoad,
    FEC_delantero: row.fecFront,
    FEC_intermedio: row.fecMiddle,
    FEC_trasero: row.fecRear,
    FEC_total: row.effectiveFec,
    TPDA_inicial: row.annualTpda,
    Factor_G: row.growthFactor,
    TPDA_acumulado: row.accumulatedTpda,
    TPD_proyectado: row.projectedDailyTraffic,
    W18: row.w18
  }));

  const summaryRows = [
    { Indicador: "Proyecto", Valor: project.name },
    { Indicador: "Ubicacion", Valor: project.location },
    { Indicador: "Anio inicial", Valor: project.startYear },
    { Indicador: "Periodo de diseno", Valor: `${project.designPeriod} anios` },
    { Indicador: "Factor direccional DD", Valor: dd },
    { Indicador: "Factor de carril DL", Valor: dl },
    { Indicador: "Vehiculo critico", Valor: result.criticalVehicle?.type ?? "No determinado" },
    { Indicador: "Participacion de pesados", Valor: `${formatNumber(result.heavySharePct, 2)} %` },
    { Indicador: "W18 total", Valor: `${formatNumber(result.totalW18)} ESALs` }
  ];

  function exportCsv() {
    const worksheet = XLSX.utils.json_to_sheet(reportRows);
    const csv = XLSX.utils.sheet_to_csv(worksheet);
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "memoria-calculo-w18-esals.csv";
    link.click();
    URL.revokeObjectURL(url);
  }

  function exportXlsx() {
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(summaryRows), "Resumen ejecutivo");
    XLSX.utils.book_append_sheet(workbook, XLSX.utils.json_to_sheet(reportRows), "Memoria de calculo");
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(methodologyNotes.map((note, index) => ({ Item: index + 1, Nota: note }))),
      "Metodologia"
    );
    XLSX.utils.book_append_sheet(
      workbook,
      XLSX.utils.json_to_sheet(result.yearlyGrowth),
      "Crecimiento anual"
    );
    XLSX.writeFile(workbook, "informe-tecnico-w18-esals.xlsx");
  }

  function exportPdf() {
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const margin = 16;
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    let y = 0;

    const addFooter = () => {
      const page = doc.getNumberOfPages();
      doc.setDrawColor(220, 226, 235);
      doc.line(margin, pageHeight - 14, pageWidth - margin, pageHeight - 14);
      doc.setFontSize(8);
      doc.setTextColor(90, 99, 112);
      doc.text("Informe tecnico de trafico de diseno W18 / ESALs - AASHTO 1993", margin, pageHeight - 8);
      doc.text(`Pagina ${page}`, pageWidth - margin - 18, pageHeight - 8);
    };

    const header = (title: string) => {
      doc.setFillColor(18, 32, 46);
      doc.rect(0, 0, pageWidth, 18, "F");
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(10);
      doc.text(title, margin, 11);
      doc.setTextColor(20, 28, 38);
      y = 30;
    };

    const newPage = (title: string) => {
      addFooter();
      doc.addPage();
      header(title);
    };

    const ensureSpace = (height: number, title = "Informe tecnico W18 / ESALs") => {
      if (y + height > pageHeight - 22) newPage(title);
    };

    const sectionTitle = (title: string) => {
      ensureSpace(12);
      doc.setTextColor(20, 28, 38);
      doc.setFontSize(12);
      doc.setFont("helvetica", "bold");
      doc.text(title, margin, y);
      doc.setDrawColor(37, 99, 235);
      doc.line(margin, y + 2, margin + 44, y + 2);
      y += 9;
      doc.setFont("helvetica", "normal");
    };

    const paragraph = (text: string, size = 9) => {
      doc.setFontSize(size);
      doc.setTextColor(51, 65, 85);
      const lines = doc.splitTextToSize(text, pageWidth - margin * 2);
      ensureSpace(lines.length * 5 + 3);
      doc.text(lines, margin, y);
      y += lines.length * 5 + 3;
    };

    const keyValueTable = (rows: Array<[string, string]>) => {
      doc.setFontSize(9);
      rows.forEach(([key, value]) => {
        ensureSpace(8);
        doc.setFillColor(248, 250, 252);
        doc.rect(margin, y - 4.5, pageWidth - margin * 2, 7, "F");
        doc.setTextColor(71, 85, 105);
        doc.setFont("helvetica", "bold");
        doc.text(key, margin + 2, y);
        doc.setFont("helvetica", "normal");
        doc.setTextColor(15, 23, 42);
        doc.text(doc.splitTextToSize(value, 108), margin + 58, y);
        y += 8;
      });
      y += 2;
    };

    const calculationTable = () => {
      const widths = [38, 14, 16, 17, 18, 25, 34];
      const headers = ["Vehiculo", "TPD", "r %", "FEC", "G", "TPDA acum.", "W18"];
      const drawHeader = () => {
        ensureSpace(9, "Memoria de calculo");
        doc.setFillColor(37, 99, 235);
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(7.5);
        let x = margin;
        headers.forEach((head, index) => {
          doc.rect(x, y - 5, widths[index], 7, "F");
          doc.text(head, x + 1.5, y);
          x += widths[index];
        });
        doc.setDrawColor(203, 213, 225);
        y += 8;
      };

      drawHeader();
      result.rows.forEach((row, rowIndex) => {
        ensureSpace(8, "Memoria de calculo");
        if (rowIndex > 0 && y < 32) drawHeader();
        doc.setTextColor(15, 23, 42);
        doc.setFontSize(7.2);
        let x = margin;
        const values = [
          row.type,
          formatNumber(row.tpd, 0),
          formatNumber(row.growthRate * 100, 2),
          formatNumber(row.effectiveFec, 4),
          formatNumber(row.growthFactor, 3),
          formatNumber(row.accumulatedTpda, 0),
          formatNumber(row.w18, 0)
        ];
        doc.setDrawColor(226, 232, 240);
        doc.line(margin, y + 2, pageWidth - margin, y + 2);
        values.forEach((value, index) => {
          const text = doc.splitTextToSize(value, widths[index] - 2);
          doc.text(text, x + 1.5, y);
          x += widths[index];
        });
        y += 7;
      });
      y += 4;
    };

    header("Informe tecnico para evaluacion de trafico de diseno");

    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(15, 23, 42);
    doc.text("Calculo de Trafico de Diseno W18 / ESALs", margin, 38);
    doc.setFontSize(11);
    doc.setTextColor(71, 85, 105);
    doc.text("Metodologia AASHTO 1993 - Contexto Ecuador / MTOP / NEVI-12", margin, 47);
    y = 62;

    keyValueTable([
      ["Proyecto", project.name],
      ["Ubicacion", project.location],
      ["Anio inicial", String(project.startYear)],
      ["Periodo de analisis", `${project.designPeriod} anios`],
      ["Fecha de emision", new Date().toLocaleDateString("es-EC")],
      ["Alcance", "Determinacion de TPDA proyectado, factores de distribucion y W18 / ESALs acumulados."]
    ]);

    sectionTitle("Resumen ejecutivo");
    paragraph(
      `El transito equivalente acumulado para el periodo de ${project.designPeriod} anios es ${formatNumber(result.totalW18)} ESALs/W18. El vehiculo con mayor aporte al deterioro equivalente es ${result.criticalVehicle?.type ?? "no determinado"}, con ${formatNumber(result.criticalVehicle?.w18 ?? 0)} W18. La participacion de vehiculos pesados en el TPD inicial es ${formatNumber(result.heavySharePct, 2)} %.`
    );
    paragraph(scopeNote);

    sectionTitle("Parametros principales");
    keyValueTable([
      ["Factor direccional DD", `${formatNumber(dd, 3)} (${formatNumber(dd * 100, 1)} %) `],
      ["Factor de carril DL", `${formatNumber(dl, 3)} (${formatNumber(dl * 100, 1)} %) `],
      ["W18 total", `${formatNumber(result.totalW18)} ESALs`],
      ["Referencia informe base", `${formatNumber(reference)} ESALs para ${project.designPeriod} anios`],
      ["Diferencia vs referencia", `${formatNumber(referenceDiff, 2)} %`]
    ]);

    newPage("Base metodologica");
    sectionTitle("Metodologia de calculo");
    methodologyNotes.forEach((note, index) => paragraph(`${index + 1}. ${note}`));

    sectionTitle("Formulacion aplicada");
    keyValueTable([
      ["TPDA inicial", "TPDA = TPD x 365"],
      ["Factor de crecimiento", "G = ((1 + r)^n - 1) / r, si r > 0"],
      ["Crecimiento nulo", "G = n, si r = 0"],
      ["TPDA acumulado", "TPDA acumulado = TPDA inicial x G"],
      ["Transito equivalente", "W18 = TPDA acumulado x FEC total x DD x DL"]
    ]);

    sectionTitle("Control de calidad de datos");
    if (result.warnings.length === 0 && result.rows.every((row) => row.warnings.length === 0)) {
      paragraph("No se identificaron advertencias globales ni datos faltantes criticos en las filas activas del calculo.");
    } else {
      result.warnings.forEach((warning) => paragraph(`- ${warning}`));
      result.rows
        .filter((row) => row.warnings.length)
        .forEach((row) => paragraph(`- ${row.type}: ${row.warnings.join(" ")}`));
    }

    newPage("Memoria de calculo");
    sectionTitle("Tabla detallada de calculo");
    calculationTable();

    sectionTitle("Resultado final");
    keyValueTable([
      ["W18 total de diseno", `${formatNumber(result.totalW18)} ESALs`],
      ["Vehiculo critico", result.criticalVehicle?.type ?? "No determinado"],
      ["W18 del vehiculo critico", `${formatNumber(result.criticalVehicle?.w18 ?? 0)} ESALs`],
      ["Porcentaje de pesados", `${formatNumber(result.heavySharePct, 2)} %`]
    ]);

    sectionTitle("Notas para revision institucional");
    paragraph("Los valores presentados dependen de la veracidad de los conteos vehiculares, factores equivalentes de carga y tasas de crecimiento adoptadas. Cualquier actualizacion de informacion de campo debe incorporarse en la tabla de entrada y recalcularse antes de su emision final.");
    paragraph("Este documento puede adjuntarse como memoria de calculo de transito de diseno. La seleccion de estructura de pavimento debera desarrollarse en un documento independiente, con sus propios parametros mecanicos, geotecnicos y de desempeno.");

    addFooter();
    doc.save("informe-tecnico-w18-esals.pdf");
  }

  return (
    <section className="panel">
      <div className="panel-title">
        <ShieldCheck className="h-5 w-5 text-lane" />
        <div>
          <h2>Informe tecnico para emision</h2>
          <p>Memoria formal de trafico de diseno, preparada para revision institucional.</p>
        </div>
        <div className="ml-auto flex flex-wrap gap-2">
          <button className="btn-secondary" onClick={exportCsv}><Download className="h-4 w-4" /> CSV</button>
          <button className="btn-secondary" onClick={exportXlsx}><FileSpreadsheet className="h-4 w-4" /> Excel</button>
          <button className="btn-primary" onClick={exportPdf}><Printer className="h-4 w-4" /> PDF profesional</button>
        </div>
      </div>

      <div className="space-y-4">
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-950">
          <p className="text-xs font-semibold uppercase text-lane">Informe tecnico</p>
          <h3 className="mt-1 text-2xl font-semibold text-ink dark:text-white">Calculo de Trafico de Diseno W18 / ESALs</h3>
          <p className="mt-2 text-sm text-steel dark:text-slate-300">Metodologia AASHTO 1993 - Ecuador / MTOP / NEVI-12</p>
          <div className="mt-4 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div><span className="report-label">Proyecto</span><strong>{project.name}</strong></div>
            <div><span className="report-label">Ubicacion</span><strong>{project.location}</strong></div>
            <div><span className="report-label">Periodo</span><strong>{project.designPeriod} anios</strong></div>
            <div><span className="report-label">W18 total</span><strong>{formatNumber(result.totalW18)} ESALs</strong></div>
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <article className="report-box">
            <h3>Resumen ejecutivo</h3>
            <p>
              El transito equivalente acumulado para el periodo evaluado es <strong>{formatNumber(result.totalW18)} ESALs/W18</strong>.
              El vehiculo critico es <strong>{result.criticalVehicle?.type ?? "No determinado"}</strong>, con un aporte de <strong>{formatNumber(result.criticalVehicle?.w18 ?? 0)} W18</strong>.
            </p>
            <p>{scopeNote}</p>
          </article>
          <article className="report-box">
            <h3>Parametros de distribucion</h3>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div><dt>DD normalizado</dt><dd>{formatNumber(dd, 3)}</dd></div>
              <div><dt>DL normalizado</dt><dd>{formatNumber(dl, 3)}</dd></div>
              <div><dt>Pesados</dt><dd>{formatNumber(result.heavySharePct, 2)} %</dd></div>
              <div><dt>Diferencia base</dt><dd>{formatNumber(referenceDiff, 2)} %</dd></div>
            </dl>
          </article>
        </div>

        <article className="report-box">
          <h3>Metodologia y formulas</h3>
          <div className="grid gap-3 lg:grid-cols-2">
            {methodologyNotes.map((note, index) => (
              <p key={note}><strong>{index + 1}.</strong> {note}</p>
            ))}
          </div>
        </article>

        <article className="report-box">
          <h3>Memoria de calculo incluida en el informe</h3>
          <div className="overflow-x-auto">
            <table className="report-table">
              <thead>
                <tr>
                  <th>Vehiculo</th>
                  <th>TPD</th>
                  <th>r anual</th>
                  <th>FEC</th>
                  <th>G</th>
                  <th>TPDA acum.</th>
                  <th>W18</th>
                </tr>
              </thead>
              <tbody>
                {result.rows.map((row) => (
                  <tr key={row.id}>
                    <td>{row.type}</td>
                    <td>{formatNumber(row.tpd)}</td>
                    <td>{formatNumber(row.growthRate * 100, 2)} %</td>
                    <td>{formatNumber(row.effectiveFec, 4)}</td>
                    <td>{formatNumber(row.growthFactor, 3)}</td>
                    <td>{formatNumber(row.accumulatedTpda)}</td>
                    <td className="font-semibold text-ink dark:text-white">{formatNumber(row.w18)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </article>

        <article className="report-box">
          <h3>Notas de emision</h3>
          <p>
            El PDF profesional genera portada, resumen ejecutivo, base metodologica, formulacion,
            control de calidad, memoria de calculo y notas para revision institucional.
          </p>
          <p>
            El archivo Excel contiene hojas separadas para resumen ejecutivo, memoria de calculo,
            metodologia y crecimiento anual.
          </p>
        </article>
      </div>
    </section>
  );
}
