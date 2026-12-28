# AGENTS.md · Cómo trabaja la IA en este proyecto

> Va en la raíz del proyecto, que es donde lo leen OpenCode, Codex, Cursor y la mayoría de agentes. Ejecuta OpenCode desde esta carpeta y lo lee solo. CLAUDE.md queda para Claude Code.

## El proyecto
[Nombre por definir] es una app que se instala en una computadora Windows de un restaurante en Venezuela y contesta su WhatsApp: responde las dudas básicas, arma los pedidos y se los deja al operador para que los apruebe y valide el pago. La usa el operador de cada restaurante (el dueño o el encargado); los clientes solo escriben por WhatsApp.

Es local: corre en `localhost`, se abre en el navegador, usa SQLite (`data/app.db`) y se conecta a openwa (Kiri) para WhatsApp y a NVIDIA Nemotron para la IA.

## Antes de tocar nada
Lee lo que toque de /docs: PRD.md, DESIGN_SYSTEM.md, ARCHITECTURE.md, DATABASE.md, SECURITY.md, CODE_STYLE.md y TESTING.md. Si lo que te pido choca con ellos, dímelo antes de seguir.

## Cómo trabajas
1. Si la tarea no es trivial, primero un plan: qué archivos tocas, qué cambia en la base de datos o en la API y qué pruebas añades. Espera a que te diga que sí.
2. Cambios pequeños, de uno en uno.
3. Antes de crear algo nuevo, reutiliza lo que ya existe.
4. Al terminar: pruebas, linter, tipos y compilar. Si el cambio toca el panel, también las pruebas del panel. Si algo falla, lo arreglas antes de darlo por hecho.
5. Me cuentas qué has cambiado, qué has comprobado y qué queda pendiente.
6. Si el cambio contradice algo de /docs, actualizas el documento.
7. Los recorridos críticos a mano de `TESTING.md` (menú, caducidad y borrado de sesión, Pago Móvil y tasa) los haces tú antes de entregar. La prueba final del dueño (recorrido 1) la hace el dueño al final.
8. Escribes en español lo que ve el operador o el cliente, los comentarios y la documentación. Escribes en inglés nombres de tablas, columnas, valores fijos, funciones, variables y rutas de la API. Los archivos van en kebab-case.

## Nunca
- Inventarte requisitos: si falta algo, pregunta
- Meter dependencias sin preguntar
- Tocar archivos que no tienen que ver con la tarea
- Escribir secretos en el código: claves y configuración técnica van en `.env`
- Borrar datos o migraciones sin permiso
- Hacer que la IA cierre un pedido o cambie un estado por su cuenta: solo el operador
- Mandar a la IA el teléfono, el nombre de WhatsApp ni la foto del cliente
- Usar `console.log`, `any` o escribir la lógica de negocio en los componentes
- Dejar errores sin mensaje claro en español para el operador; el detalle técnico completo va a `data/logs/` con `lib/logger.ts`
- Ejecutar las pruebas automáticas en la instalación de un restaurante con clientes reales: solo en el equipo de desarrollo

## Órdenes del proyecto
- Arrancar: `npm run dev`
- Pruebas: `npm test`
- Pruebas del panel: `npm run test:e2e` (cuando el cambio toca el panel y antes de cada entrega)
- Linter: `npm run lint`
- Tipos: `npm run typecheck`
- Compilar: `npm run build`
- Base de datos (crear o aplicar migraciones): `npm run db:migrate`
- Cliente de Prisma: `npm run db:generate`

Antes de dar una tarea por hecha tienen que pasar `npm run lint`, `npm run typecheck`, `npm test` y `npm run build`; y `npm run test:e2e` si el cambio toca el panel.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
