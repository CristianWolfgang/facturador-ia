# Estilo de código · Cómo se escribe

> Que todo parezca escrito por la misma persona, aunque lo escriba la IA.

## Lenguaje y herramientas
- Lenguaje: TypeScript en modo estricto, dentro de Next.js (React + App Router). Sin `any`; los tipos se escriben una vez en `src/types/` y se reutilizan.
- Formato: Prettier (comillas simples, punto y coma, ancho 100, coma final, 2 espacios).
- Linter: ESLint con la configuración de Next.js y TypeScript.
- Antes de dar una tarea por hecha: `npm run lint`, `npm run typecheck` (revisar tipos con `tsc --noEmit`), `npm test` y `npm run build`. Si el cambio toca el panel, también `npm run test:e2e` (ver `TESTING.md`). Si algo falla, se arregla antes de terminar.
- Los nombres de funciones, variables, tipos, tablas, columnas y valores fijos van en inglés. Los textos que ve el operador o el cliente van en español. Los comentarios van en español.

## Nombres
| Qué | Así | Ejemplo |
|---|---|---|
| Componentes | PascalCase | `OrderCard`, `ChatPanel` |
| Funciones y variables | camelCase | `getFreeSlots`, `calculateTotals` |
| Constantes de módulo | MAYÚSCULAS | `DEBOUNCE_MS`, `MAX_FILE_MB` |
| Tipos e interfaces | PascalCase | `Order`, `OrderItem` |
| Archivos | kebab-case | `booking-card.tsx`, `chat-panel.tsx` |
| Base de datos | snake_case en inglés | `created_at`, `unit_price_cents` |
| Rutas de la API | kebab-case en inglés | `/api/openwa/webhook`, `/api/ai-queue` |

## Reglas
- Antes de crear algo, busca si ya existe.
- Funciones cortas que hacen una sola cosa.
- Nada de abstracciones por si acaso.
- La lógica de negocio vive en `lib/`; las llamadas a openwa y NVIDIA, solo en `services/`; la interfaz solo habla con la API (`app/api/...`).
- Dinero en céntimos enteros; fechas en UTC. El cálculo de totales y tasas vive en `lib/` y se usa siempre desde ahí.
- Validar en el servidor todo lo que llega a la API: campos obligatorios, tipos, estados válidos y archivos.
- Errores: la lógica de `lib/` y `services/` lanza un error con un mensaje claro en español que el operador entiende («No se pudo guardar el plato»). La API lo atrapa, responde con el código HTTP que toca y `{ "error": "mensaje claro" }`, y guarda el error técnico completo tal cual en `data/logs/` con `lib/logger.ts`. La interfaz muestra el mensaje claro, nunca una traza.
- Para escribir avisos y errores en el registro se usa `lib/logger.ts`, nunca `console.log`. El registro nunca guarda claves ni datos personales (ver `SECURITY.md`).
- Los comentarios explican el porqué, no el qué, y van en español.
- Estilos: CSS Modules con los tokens de `DESIGN_SYSTEM.md`; nada de colores, letras o espacios escritos a mano dentro de un componente.
- Los textos configurables y los mensajes al cliente salen de `configurable_messages` y `faqs`, no se escriben a mano en los componentes.

## Nunca
- Dependencias nuevas sin preguntar
- Copiar y pegar lógica: se saca a una función
- Cambiar archivos que no tienen que ver con la tarea
- Dejar código muerto o `console.log` olvidados
- Escribir secretos o claves en el código
- Usar `any` o forzar tipos para callar al compilador
- Mezclar idiomas: nombres en español en el código o mensajes al cliente en inglés
- Poner la lógica de negocio dentro de un componente de la interfaz

## Decisiones que no se tocan
- TypeScript estricto + ESLint (Next.js) + Prettier, 27/12/2026, porque atrapan errores comunes y dejan el formato igual lo escriba quien lo escriba.
- Nombres en inglés y comentarios, documentos y textos al cliente en español, 27/12/2026, porque el código sigue las convenciones de Prisma y TypeScript y el operador lee todo en su idioma.
- Errores con mensaje claro en español para el operador y error técnico completo en `data/logs/`, 27/12/2026, porque el operador entiende qué pasó y el dueño puede revisar el detalle técnico.

## Dudas abiertas
- (ninguna por ahora)
