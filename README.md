# Aplicativo W18 / ESALs AASHTO-93 Ecuador

Aplicativo web interactivo para el calculo de trafico de diseno W18 / ESALs, basado en metodologia AASHTO 1993 y adaptado al contexto Ecuador / MTOP / NEVI-12.

El alcance del aplicativo es exclusivamente el calculo de trafico de diseno: TPDA, crecimiento acumulado, factores de distribucion y W18 / ESALs. No calcula espesores, numero estructural SN ni estructuras de pavimento.

## Proyecto Base

Dataset incluido:

**Maersk Posorja - Informe de Pavimentos**

Proyecto de referencia:

**Deposito de Contenedores Vacios de Maersk en Posorja**

Parametros precargados:

| Vehiculo | TPD | r anual | FEC |
|---|---:|---:|---:|
| Livianos | 10 | 5.00 % | 0.0302 |
| Buses | 4 | 2.00 % | 2.4309 |
| Camion 6 ejes / C3-S3 | 336 | 1.50 % | 7.5996 |
| Montacargas | 20 | 1.50 % | 3.9722 |

Factores:

| Parametro | Valor |
|---|---:|
| DD | 0.50 |
| DL | 0.80 |
| Periodo flexible de referencia | 20 anios |
| Periodo rigido de referencia | 30 anios |

## Funcionalidades

- Dashboard inicial con datos generales del proyecto.
- Boton para nuevo calculo.
- Boton para cargar el ejemplo Maersk Posorja.
- Tabla editable de vehiculos.
- Ingreso de TPD, composicion, crecimiento, cargas por eje y FEC.
- Calculo manual o por suma de FEC por eje.
- Factores DD y DL editables.
- Normalizacion de factores ingresados como decimal o porcentaje.
- Validaciones para valores negativos y datos faltantes.
- KPIs de W18 total, vehiculo critico, porcentaje de pesados, periodo y factores usados.
- Graficos de W18 por vehiculo, composicion vehicular y crecimiento anual.
- Reporte tecnico en pantalla.
- Exportacion a PDF profesional.
- Exportacion de memoria de calculo a CSV.
- Exportacion a Excel con hojas separadas.
- Modo claro / oscuro.
- Interfaz responsive para escritorio y tablet.

## Formulas Implementadas

### TPDA inicial

```text
TPDA = TPD x 365
```

### Factor de crecimiento acumulado

Si `r > 0`:

```text
G = ((1 + r)^n - 1) / r
```

Si `r = 0`:

```text
G = n
```

### TPDA acumulado

```text
TPDA acumulado = TPDA x G
```

### W18 por vehiculo

```text
W18 = TPDA acumulado x FEC total x DD x DL
```

### W18 total

```text
W18 total = sumatoria de W18 por todos los vehiculos
```

## Stack Tecnico

- React
- TypeScript
- Vite
- Tailwind CSS
- Recharts
- Zustand
- jsPDF
- SheetJS / XLSX
- Vitest

## Estructura Principal

```text
src/
  App.tsx
  components/
    Charts.tsx
    Dashboard.tsx
    DistributionFactors.tsx
    Report.tsx
    SummaryTable.tsx
    VehicleTable.tsx
  data/
    exampleMaersk.ts
  store/
    useTrafficStore.ts
  utils/
    trafficCalculations.ts
    trafficCalculations.test.ts
  types.ts
```

## Instalacion

```bash
npm install
```

Tambien puede ejecutarse con pnpm:

```bash
pnpm install
```

## Ejecucion en Desarrollo

```bash
npm run dev
```

Con pnpm:

```bash
pnpm dev
```

Luego abrir:

```text
http://127.0.0.1:5173
```

## Compilacion

```bash
npm run build
```

Con pnpm:

```bash
pnpm build
```

## Pruebas

```bash
npm run test
```

Con pnpm:

```bash
pnpm test
```

Las pruebas verifican:

- Normalizacion de factores porcentuales.
- Factor de crecimiento con tasa cero.
- Calculo del caso Maersk Posorja para 20 y 30 anios.

## Reporte Profesional

El modulo de reporte genera una memoria tecnica orientada a revision institucional. Incluye:

- Encabezado formal del informe.
- Resumen ejecutivo.
- Alcance tecnico.
- Parametros principales.
- Base metodologica AASHTO-93.
- Formulacion aplicada.
- Control de calidad de datos.
- Tabla detallada de calculo.
- Resultado final.
- Notas para revision institucional.

El PDF profesional se genera desde el boton:

```text
PDF profesional
```

El archivo Excel incluye hojas para:

- Resumen ejecutivo.
- Memoria de calculo.
- Metodologia.
- Crecimiento anual.

## Consideraciones Tecnicas

- Las tasas de crecimiento se ingresan como decimal. Por ejemplo, 1.5 % se ingresa como `0.015`.
- DD y DL pueden ingresarse como decimal o porcentaje. Por ejemplo, `0.80` y `80` son interpretados como 80 %.
- El FEC total puede ingresarse manualmente o calcularse como suma de FEC delantero, intermedio y trasero.
- El calculo W18 depende directamente de los datos de conteo, tasas de crecimiento y FEC adoptados.
- Si se modifica el dataset de referencia, la diferencia frente al caso base Maersk se muestra en el dashboard.

## Limitacion Explicita

Este aplicativo no realiza diseno estructural de pavimentos. No calcula:

- Espesores de capas.
- Numero estructural SN.
- Modulos resilientes.
- Coeficientes estructurales.
- Transferencia de carga.
- Serviciabilidad.
- Estructuras flexibles o rigidas.

El resultado final del aplicativo es el trafico equivalente acumulado W18 / ESALs para uso posterior en estudios o disenos independientes.
