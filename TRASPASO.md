# Traspaso · Estado del proyecto

> Nota temporal para continuar el trabajo con otro agente. Antes de tocar código, lee `AGENTS.md` y los documentos de `/docs` que correspondan.

Fecha: 28/12/2026
Carpeta del proyecto: `C:\apps\facturador-ia-v2`
Rama: `main` (sin push de este checkpoint)

## Estado actual

- Base: Next.js 16.5.3, React 19, TypeScript estricto, ESLint, Prettier, Vitest y Playwright.
- Prisma 7.10.1 con SQLite en `data/app.db` y adaptador `better-sqlite3`.
- `prisma/schema.prisma` contiene las 9 tablas de `docs/DATABASE.md`.
- La migración inicial `prisma/migrations/20261228162829_init` crea tablas, índices y datos base:
  - `settings` con `id = 1`.
  - Las 3 FAQ base: `address`, `hours` y `how_to_pay`.
  - Los 14 mensajes configurables.
- `prisma7.config.ts` lee `DATABASE_URL` desde `.env`.
- `src/lib/prisma.ts` exporta la única conexión Prisma con `better-sqlite3`.
- Órdenes disponibles: `npm run dev`, `lint`, `typecheck`, `test` (aplica migraciones antes con `pretest`), `test:e2e`, `build`, `db:migrate` y `db:generate`.

## Lógica de dinero implementada

Archivo: `src/lib/money.ts`

- `parseExchangeRateToCents(input: string): number`
  - Convierte la tasa escrita por el operador a céntimos de Bs por 1 $, redondeando hacia arriba a 2 decimales.
  - `"949,22260000"` → `94923`.
  - Usa coma como separador decimal y aritmética entera para evitar errores de coma flotante.
  - Lanza errores claros en español si el formato es inválido, no es mayor que cero o es demasiado grande.
- `calculateTotalBsCents(totalUsdCents: number, exchangeRateBsPerUsdCents: number): number`
  - Calcula el total en Bs y lo redondea hacia arriba a 2 decimales.
  - `550` céntimos de $ × `94923` → `522077` céntimos de Bs (`Bs 5.220,77`).
  - Valida que los céntimos sean enteros no negativos y la tasa sea un entero positivo.
- `formatUsdCents(cents: number): string`
  - `550` → `"$5,50"`, `123456` → `"$1.234,56"`, `0` → `"$0,00"`.
- `formatBsCents(cents: number): string`
  - `522077` → `"Bs 5.220,77"`, `5208` → `"Bs 52,08"`, `0` → `"Bs 0,00"`.

Pruebas: `tests/unit/money.test.ts` (18 pruebas unitarias).

## Pruebas y comprobaciones

Última ejecución antes de este checkpoint:

- `npm run lint`: pasa.
- `npm run typecheck`: pasa.
- `npm test`: pasa (2 archivos, 23 pruebas: 18 unitarias de dinero y 5 de integración de base de datos).
- `npm run build`: pasa.
- `npm run test:e2e`: no ejecutada porque la lógica de dinero no toca el panel. Ejecutarla cuando se modifique la interfaz.

## Archivos añadidos o modificados en esta etapa

- Nuevos:
  - `prisma/schema.prisma`
  - `prisma/migrations/20261228162829_init/migration.sql`
  - `prisma/migrations/migration_lock.toml`
  - `prisma7.config.ts`
  - `src/lib/prisma.ts`
  - `src/lib/money.ts`
  - `tests/integration/database.test.ts`
  - `tests/unit/money.test.ts`
  - `TRASPASO.md` (temporal)
- Modificados:
  - `.env.example`: añade `DATABASE_URL="file:./data/app.db"`.
  - `.gitignore`: ignora `/src/generated/prisma`.
  - `package.json` y `package-lock.json`: dependencias y órdenes de Prisma.
  - `AGENTS.md`: documenta `db:migrate` y `db:generate`.
  - `docs/ARCHITECTURE.md`: documenta migraciones y `prisma7.config.ts`.

## Archivos locales que no van en git

- `.env`: configuración local; contiene `DATABASE_URL="file:./data/app.db"` y claves que no deben compartirse ni escribirse en el código.
- `data/app.db`: base SQLite local.
- `src/generated/prisma`: cliente generado; se regenera con `npm install` (`postinstall`) o `npm run db:generate`.

## Decisiones y reglas a respetar

- Dinero siempre en céntimos enteros.
- Tasa del dólar guardada en céntimos de Bs por 1 $, redondeada hacia arriba a 2 decimales.
- Totales en Bs redondeados hacia arriba a 2 decimales.
- Los cálculos de dinero viven en `src/lib/` y se reutilizan desde ahí; no duplicar lógica.
- Nombres de funciones, variables, tablas, columnas y valores fijos en inglés; archivos en kebab-case; textos para el operador/cliente, comentarios y documentación en español.
- Sin `any`, sin `console.log` y sin dependencias nuevas sin preguntar.
- Antes de codificar una tarea no trivial: presentar plan (archivos, cambios, pruebas) y esperar un «sí».
- No hacer commit ni push sin que el usuario lo pida.
- Los cambios que toquen el panel deben pasar también `npm run test:e2e`.

## Siguiente trabajo pendiente

1. Conectar la lógica de dinero con ajustes: guardar la tasa usando `parseExchangeRateToCents`, actualizar `exchange_rate_updated_at` y mostrar la alerta de 24 horas.
2. Conectar la lógica de dinero con pedidos: calcular `total_bs_cents` con `calculateTotalBsCents` y usar los formateadores en el resumen del pedido.
3. Seguir con las funcionalidades del PRD según el orden que indique el usuario.
4. Cuando se toque el panel, ejecutar también `npm run test:e2e`.

## Mensaje sugerido para el siguiente agente

> Lee `AGENTS.md`, `TRASPASO.md` y los documentos de `/docs` que necesites (`PRD.md`, `ARCHITECTURE.md`, `DATABASE.md`, `CODE_STYLE.md`, `TESTING.md`). Revisa `git status` y el último commit. Antes de codificar, dame un plan y espera mi sí. No hagas commit ni push sin que te lo pida.

Este archivo es temporal: se puede borrar cuando ya no haga falta el traspaso.
