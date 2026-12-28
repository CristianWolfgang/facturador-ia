# Arquitectura · Cómo funciona por dentro

> Dónde va cada cosa y por qué. La IA no cambia de tecnología ni de estructura sin proponerlo antes.

## La foto
Todo corre en la computadora Windows del restaurante. Un servidor local de Next.js sirve las pantallas (React) y la API en `http://localhost:3000`; el operador las abre en su navegador. El servidor guarda todo en SQLite, recibe los mensajes de WhatsApp por webhook desde openwa (Kiri) y consulta a la IA (NVIDIA Nemotron) por internet.

```text
Operador (navegador) ⇄ http://localhost:3000
                           │  Next.js: pantallas (React) + API
                           ├── SQLite (data/app.db) + archivos (data/media/, data/clients/)
                           ├── openwa local (Kiri): webhook de entrada + API local de salida
                           └── NVIDIA Nemotron (internet, API de NVIDIA) → IA
```

## Tecnología elegida
| Pieza | Elegido | Por qué |
|---|---|---|
| Frontend | React + TypeScript dentro de Next.js (App Router), CSS Modules con las variables de `DESIGN_SYSTEM.md` | Interfaces con componentes reutilizables; los estilos salen de los tokens del sistema de diseño. Responsive por rejillas y puntos de corte. Letra Inter incluida en el proyecto (respaldo Segoe UI). Iconos `lucide-react`. |
| API | Route Handlers de Next.js (Node.js) | La misma app sirve pantallas y API; un solo proyecto y un solo proceso que arrancar. |
| Base de datos | SQLite + Prisma | Un archivo local (`data/app.db`), sin instalar nada más. Prisma ordena tablas, tipos y migraciones. |
| IA | NVIDIA Nemotron por la API de NVIDIA (la misma que usa build.nvidia.com) | Modelo gratuito, como pide el PRD. La clave la crea el dueño con su correo y la carga el instalador en la visita. El nombre del modelo, la dirección de la API y la clave se leen de `.env` (archivo del técnico, fuera de git). |
| WhatsApp | openwa (Kiri), en la misma computadora | Webhook de entrada y API local de salida. El id de sesión de openwa se lee de `.env`. La vinculación con el QR se hace en el panel de openwa. Toda la comunicación pasa por `services/openwa.ts`. |
| Login | No hay en v1 | App local, un solo operador en su computadora. Si en el futuro se controla desde el teléfono, ahí se añade. |
| Pagos | No hay pasarela; Pago Móvil manual | El cliente paga en su banco y el operador valida a mano (como dice el PRD). |
| Correo | No se usa | Ningún flujo lo necesita en v1. |
| PDF de factura | `pdfkit` | El botón «Descargar factura» genera el archivo directo, con formato fijo, sin depender del navegador. |
| Arranque | Node.js LTS instalado en la visita + script `scripts/arrancar` + acceso directo | El acceso directo arranca Kiri, arranca el servidor y abre el navegador en localhost. Se puede activar o no el arranque con Windows (en producción sí, en desarrollo no). |
| Actualizaciones | Manual: se copia la versión nueva en la carpeta del restaurante y se reinicia | Sin servidor de actualizaciones en v1. |
| Hosting | No aplica: todo es local en cada restaurante | Cada restaurante tiene su instalación. |

Requisitos de la computadora del restaurante: Windows 10/11, navegador (Edge o Chrome), internet (para la IA) y Kiri. Node.js lo instala el técnico en la visita.

## Carpetas
```text
src/
├── app/            pantallas y rutas; app/api/... endpoints de la API
├── components/     piezas de la interfaz (los del DESIGN_SYSTEM.md)
├── lib/            lógica de negocio: pedidos, sesiones, respuestas, ajustes, IA, cola
├── services/       llamadas a servicios externos: openwa.ts, nvidia.ts, pdf.ts
└── types/          tipos compartidos
prisma/
├── schema.prisma   tablas
└── migrations/     migraciones, con los datos base de la primera
prisma7.config.ts   configuración de Prisma: lee DATABASE_URL de .env (lo usa el CLI de Prisma 7)
scripts/
└── arrancar        arranca Kiri, el servidor y abre el navegador
data/               (no va en git) datos y archivos del restaurante
├── app.db
├── media/          menú de bienvenida (imagen o PDF)
└── clients/        imágenes, audios y stickers que llegan de WhatsApp y la foto del cliente
.env                configuración técnica del dueño de la app (no va en git): clave de NVIDIA, modelo, tiempo de espera, datos de openwa
```

## Reglas de convivencia
- La interfaz no habla con la base de datos ni con servicios externos: pasa siempre por la API (`app/api/...`).
- La lógica de negocio vive en `lib/`, no en los componentes. La IA solo decide respuestas; quién puede pasar un pedido de un estado a otro se decide en `lib/pedidos.ts`.
- Los servicios externos (`services/openwa.ts`, `services/nvidia.ts`) son la única puerta a openwa y a NVIDIA. Si cambia la forma de conectarse, se cambia ahí.
- La cola de la IA vive en `lib/cola-ia.ts`: una sola orden a la vez en toda la app (mensajes de clientes y órdenes del operador entran a la misma cola, por orden de llegada). Las órdenes pendientes se guardan en la base de datos para que no se pierdan si la PC se reinicia.
- La IA nunca cierra un pedido ni cambia un estado por su cuenta: solo el operador lo hace (lo dice el PRD).
- La IA solo lee ajustes, menú y FAQ de la base de datos. No tiene acceso a internet ni a nada que no esté en ajustes.
- La configuración técnica vive en `.env`, en la carpeta del restaurante: clave de NVIDIA, nombre del modelo, tiempo de espera (debounce), dirección y clave del webhook de openwa, id de sesión de openwa. No se escribe en el código ni en git. El operador no toca este archivo; lo edita el dueño de la app.
- El tiempo de espera (debounce) no está en ajustes: se configura solo en `.env` (`DEBOUNCE_MS`, 6 segundos por defecto). El operador no lo ve.
- La interfaz se actualiza cada 2 segundos pidiendo los datos del chat abierto a la API local (no hace falta websocket en localhost).
- Todo lo que se muestra en pantalla usa los tokens de `DESIGN_SYSTEM.md` (colores, letras, espacios). Nada de colores escritos a mano dentro de un componente.
- Los archivos que llegan de WhatsApp (imagen, audio, sticker) y la foto de perfil del cliente se guardan en `data/clients/`. El menú de bienvenida (imagen o PDF) se guarda en `data/media/`. La base de datos solo guarda la ruta y el tipo de cada archivo.

## Así viaja un dato (ejemplo: el cliente pide una pizza por WhatsApp)
1. El cliente escribe en WhatsApp. openwa (Kiri) llama al webhook de la app: `POST /api/openwa/webhook` y se responde 200 al instante para no frenar a openwa.
2. `services/openwa.ts` valida que el aviso viene de openwa local (clave compartida), guarda el mensaje en la base de datos y lo asocia a la conversación del número.
3. Si es imagen, audio o sticker, se descarga por la API local de openwa a `data/clients/`; la IA no lo interpreta. La interfaz lo muestra o avisa que solo se ve en WhatsApp.
4. Se abre o se reanuda la sesión del cliente: si caducó (pasó más de 1 hora desde la última respuesta del cliente) o si no existía, se marca como sesión nueva, se envía el mensaje de sesión caducada si corresponde y la bienvenida con el menú de bienvenida (imagen o PDF que eligió el operador). Si ya estaba activa, la bienvenida no se repite.
5. El mensaje espera un tiempo corto (debounce: por defecto 6 segundos, definido en `.env` con `DEBOUNCE_MS`) para juntar mensajes seguidos del mismo cliente.
6. Con el bloque de mensajes junto se arma una orden en la cola de la IA. Si hay otra orden en curso, espera su turno (una sola a la vez en toda la app).
7. `lib/ia.ts` le pide la respuesta a NVIDIA Nemotron. En una sola consulta le manda: el menú de productos, las FAQ, los ajustes (tono, envío, mensajes), lo que escribió el cliente y, si lo hay, lo que el operador puso en el textarea. A la IA se le pide contestar en un formato fijo de datos (JSON) con tres partes: el texto para el cliente, el pedido que entendió (productos, cantidades, dirección, notas) y si hace falta que el operador actúe. La llamada se hace con el modelo `NVIDIA_MODEL=nvidia_nim/nvidia/nemotron-3-nano-omni-30b-a3b-reasoning`, que se lee de `.env` para poder cambiarlo sin tocar código. Si la llamada falla, se reintenta hasta 2 veces.
8. La respuesta se valida en `lib/respuestas.ts`: la IA no puede inventar productos, precios ni envío; los precios y totales se calculan con el menú de productos de la base de datos, nunca con lo que diga el modelo. Si la IA no puede contestar, se envía el mensaje de espera y la conversación queda marcada con «Acciones necesarias».
9. La app envía el texto al cliente por la API local de openwa y guarda la respuesta. El chat del operador lo ve en la siguiente consulta (2 segundos) y el pedido aparece en la bandeja.
10. Cuando el operador acepta, corrige o rechaza, ese cambio se guarda en `lib/pedidos.ts` y se vuelve a consultar la IA con el pedido corregido y la orden del operador.

## Dos menús que no son lo mismo
- **Menú de productos** (base de datos): platos con categoría, precio en $ y descripción. Lo usa la IA para entender y calcular los pedidos y es la única fuente de precios. El operador lo edita en ajustes, plato por plato o pegando su menú como texto para que la IA lo convierta en platos (el operador confirma antes de guardar; la conversión pasa por la cola de la IA, tipo `menu_import`).
- **Menú de bienvenida** (ajustes): la imagen o el PDF que el restaurante elige para enviar como primer mensaje junto con la bienvenida. La IA no lo lee; la app solo lo envía. Cambiar uno no cambia el otro.

## Sesiones y pedidos
- **Sesión del cliente:** tabla de sesiones; dura 1 hora desde la última respuesta del cliente y también termina cuando el pedido queda finalizado (entregado o cancelado). Un chequeo cada minuto borra de la interfaz las sesiones caducadas. Si el operador borra la conversación de un número (con el botón X de la conversación o por orden en el textarea), se borran la sesión, sus mensajes y sus archivos, y desaparece de la interfaz. Las dos formas usan la misma ruta de la API.
- **Estados del pedido:** los siete estados del PRD viven en `lib/pedidos.ts`, que es el único que permite pasar de uno a otro y solo por acción del operador.
- **Bandeja:** lista de conversaciones con sesión activa; las que tienen «Acciones necesarias» se destacan con el acento del sistema de diseño.
- **Historial:** todo pedido entregado o cancelado pasa al historial; la factura PDF se genera al momento de descargarla con los datos guardados del pedido (no se guarda el PDF).

## Si algo se cae
- **La base de datos:** la app muestra la pantalla de error del sistema de diseño («No se pudieron cargar los datos») con botón «Reintentar». Los mensajes que openwa ya entregó no se pierden del lado de WhatsApp; openwa reintenta el aviso.
- **openwa (Kiri) cerrado o desconectado:** banner fijo «No se pudo conectar con WhatsApp. Revisa que Kiri esté abierto» y botón «Reintentar». La app no pierde datos locales; los mensajes nuevos no entran hasta que vuelva. Las respuestas listas para enviar se reintentan hasta 3 veces y, si no se puede, quedan marcadas en el chat para reenviar.
- **NVIDIA Nemotron caído o sin internet:** el cliente no recibe respuesta; se reintenta 2 veces con espera y, si falla, la conversación se marca con «Acciones necesarias» y se muestra un aviso al operador. La IA no inventa una respuesta de emergencia.
- **La PC se reinicia:** si el arranque automático está activo, la app y Kiri vuelven a abrir solos. Si la PC se apagó en medio de una respuesta, la orden que estaba esperando está guardada en la base de datos y la app la termina al volver, para que no se pierda.
- **La clave de NVIDIA es inválida o se agotó:** se muestra en «Pendiente por configurar» / ajustes con el aviso del error y cómo arreglarlo; los chats quedan en «Acciones necesarias». La clave y el modelo se corrigen en `.env`.

## Decisiones que no se tocan
- Next.js (React + TypeScript) + SQLite + Prisma, 27/12/2026, porque es un solo proyecto local, corre en Windows con Node.js y evita servidores.
- App en `localhost` abierta en el navegador, con acceso directo que arranca todo, 27/12/2026, porque el dueño no debe tocar Node.js ni consolas.
- openwa por webhook de entrada + API local de salida, 27/12/2026, porque los mensajes llegan al instante y no se depende de preguntar en bucle.
- Una sola orden de IA a la vez, guardada en la base de datos, 27/12/2026, porque lo pide el PRD y evita respuestas cruzadas.
- Sin login en v1, 27/12/2026, porque la app es local y de un solo operador.
- Factura PDF con pdfkit, 27/12/2026, porque el archivo sale igual en cualquier PC.
- Actualizaciones manuales en v1, 27/12/2026, porque no hay servidor de actualizaciones y el técnico visita las instalaciones.
- Tiempo de espera (debounce) de 6 segundos por defecto, configurado solo en `.env`, 27/12/2026, porque junta los mensajes seguidos del cliente sin hacerlo esperar de más.
- Modelo, clave, tiempo de espera y datos de openwa en `.env`, 27/12/2026, porque se cambian sin tocar código y el operador no debe verlos.

## Dudas abiertas
- Forma exacta del webhook y de la API local de openwa (nombres de campos, cómo se pide un archivo y cómo se indica el id de sesión que genera el panel de openwa). Se aísla en `services/openwa.ts`.
- La dirección exacta de la API de NVIDIA (la URL base) que va en `.env`.
- Formato final de la clave del webhook local (se define al construir `services/openwa.ts`).
