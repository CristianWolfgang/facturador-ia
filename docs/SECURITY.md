# Seguridad · Qué se protege

> Va desde el primer día. Ante la duda, la IA elige la opción más segura y lo dice.

## Quién entra
- **No hay login en v1.** La app es local y la usa un solo operador en su computadora.
- La app solo acepta conexiones de la misma computadora (`127.0.0.1`). Desde otro equipo de la red del restaurante no abre. Si en el futuro se controla desde el teléfono, ahí se añade login.
- El panel se puede abrir en dos pestañas del navegador sin problema: las dos leen los mismos datos y se actualizan cada 2 segundos.
- El programa no se abre dos veces: si ya está corriendo, el acceso directo solo abre el panel en el navegador y muestra el aviso «La app ya está abierta». Tampoco arranca Kiri dos veces si ya está abierto.
- WhatsApp no permite dos WhatsApp Web con el mismo número; eso lo controla WhatsApp, no la app. La app solo usa la sesión de openwa que está en `.env`.

## Quién puede qué
| Rol | Ve | Cambia | Borra |
|---|---|---|---|
| Operador (único, en la computadora del restaurante) | conversaciones activas, pedidos, historial, ajustes, menú y FAQ | pedidos y sus estados, ajustes, platos, FAQ, textos de mensajes | platos, FAQ nuevas, transacciones del historial y la conversación de un número (con el botón X de la conversación, con confirmación, o por orden en el textarea) |
| Cliente (escribe por WhatsApp) | nada de la app | nada de la app; solo pide por WhatsApp | nada |
| La IA (NVIDIA) | solo lo que se le manda en cada consulta (ver «Datos personales») | nada: no cierra pedidos ni cambia estados por su cuenta | nada |

Los permisos se comprueban en el servidor: todo cambio de datos pasa por la API (`app/api/...`); la interfaz no toca la base de datos. Las transiciones de estado del pedido solo las permite `lib/pedidos.ts` y solo por acción del operador.

## Secretos
- Las claves van en `.env`, en la carpeta del restaurante. Nunca en el código.
- `.env` va en `.gitignore`. Al repositorio solo sube `.env.example`, sin valores.
- Lo que guarda `.env`: clave de NVIDIA, nombre del modelo, URL base de la API de NVIDIA, `DEBOUNCE_MS`, datos y clave del webhook de openwa, id de sesión de openwa.
- El operador no toca `.env`; lo edita el dueño de la app o el técnico en la visita.
- Nada privado llega al navegador: el panel solo recibe los datos que muestra en pantalla y nunca las claves de `.env`.
- Si una clave se filtra, se cambia ese mismo día: la de NVIDIA se regenera en el panel de NVIDIA (la crea el dueño), la del webhook se cambia en `.env` y en openwa, y se reinicia la app.

## Lo que entra
- Todo lo que llega a la API se valida en el servidor: campos obligatorios, tipos, estados válidos y archivos. Lo que no cumple se rechaza con un mensaje claro.
- El webhook de openwa (`POST /api/openwa/webhook`) solo se acepta si trae la clave compartida que está en `.env`. Sin la clave, se rechaza. Se responde 200 al instante y el trabajo sigue en la cola.
- Archivos que sube el operador: solo el menú de bienvenida, en JPG, PNG o PDF, hasta 10 MB. Se comprueba el tipo real y el tamaño en el servidor; cualquier otro archivo se rechaza.
- Los archivos que manda el cliente entran solo por openwa, no por el navegador. La app no acepta archivos subidos desde la interfaz.
- No hay tope de peticiones por minuto: la app es local y la pantalla consulta cada 2 segundos. La protección es que solo responde en `127.0.0.1` y la clave del webhook.
- La respuesta de la IA se valida en `lib/respuestas.ts`: la IA no puede inventar productos, precios ni envío, y no puede cerrar pedidos ni cambiar estados.

## Datos personales
- Se guardan: teléfono, nombre de WhatsApp, foto de perfil, mensajes, dirección de entrega y comprobantes de pago del cliente. Viven solo en la computadora del restaurante (`data/app.db`, `data/clients/`). El menú de bienvenida va en `data/media/`.
- A la IA (NVIDIA) se le manda en cada consulta: el menú de productos, las FAQ, los ajustes (tono, envío, mensajes) y los mensajes del cliente (que pueden incluir la dirección que él escribió). **No se le mandan** el teléfono, el nombre de WhatsApp ni la foto. La IA no recibe el nombre para que nunca lo escriba en una respuesta.
- Se borran:
  - Al caducar o borrarse una sesión: la sesión, sus mensajes y sus archivos de `data/clients/` (fotos, audios, stickers, comprobantes).
  - Al borrar una transacción del historial: el pedido y sus ítems. La conversación no se toca.
  - El menú de bienvenida de `data/media/` se borra cuando el operador lo reemplaza.
- Los datos personales no se mandan a ningún otro servicio externo. Los datos de Pago Móvil del restaurante no son secretos: se comparten con los clientes.
- Registros: la app escribe errores y avisos en `data/logs/`, con archivos que se rotan y guardan los últimos 7 días. En los registros nunca van: claves, teléfonos, nombres, direcciones, textos de mensajes ni comprobantes.
- No hay contraseñas ni datos de tarjetas: el pago es Pago Móvil y se valida a mano.

## Copias de seguridad
- La app no hace copias de seguridad en v1.
- La copia la hace el dueño o el técnico: copia la carpeta `data/` con la app cerrada.
- La copia contiene datos personales de clientes: se guarda en un lugar seguro y no se comparte.
- `data/` y `.env` no van en git.

## Antes de publicar
- [ ] La app solo responde en `127.0.0.1`; desde otro equipo de la red no abre.
- [ ] El webhook rechaza los avisos que no traen la clave de `.env`.
- [ ] No hay claves en el código ni en el repositorio; solo en `.env`, y `.env.example` no tiene valores.
- [ ] El panel y los errores no enseñan claves ni detalles internos.
- [ ] Los archivos del menú se validan en el servidor (tipo real y tamaño); `data/` y `.env` no se sirven al navegador.
- [ ] Las dependencias están revisadas antes de instalar en un restaurante.
- [ ] A la IA no se le manda el teléfono, el nombre ni la foto del cliente.
- [ ] Los registros de `data/logs/` no tienen datos personales.

## Decisiones que no se tocan
- Sin login en v1 y servidor solo en `127.0.0.1`, 27/12/2026, porque la app es local y de un solo operador.
- Webhook de openwa protegido con clave compartida en `.env`, 27/12/2026, porque es la única puerta de entrada desde otro programa.
- Una sola instancia de la app y de Kiri; el panel se puede abrir en dos pestañas, 27/12/2026, porque evita dos servidores peleando y las pestañas no chocan.
- Menú de bienvenida: JPG, PNG o PDF hasta 10 MB, validado en el servidor, 27/12/2026, porque es el único archivo que sube el operador.
- Sin tope de peticiones por minuto, 27/12/2026, porque la app es local y la pantalla consulta cada 2 segundos.
- A la IA solo van el menú, las FAQ, los ajustes y los mensajes del cliente; nunca el teléfono, el nombre ni la foto, 27/12/2026, porque el nombre de WhatsApp lo elige el cliente y no debe aparecer en las respuestas.
- Registros en `data/logs/` sin datos personales, con rotación de 7 días, 27/12/2026, porque ayudan a revisar fallos sin guardar información del cliente.
- Copias de seguridad manuales por el dueño o el técnico en v1, 27/12/2026, porque no hay servidor que las haga y así no se duplican datos personales sin control.

## Dudas abiertas
- Formato final de la clave del webhook local (se define al construir `services/openwa.ts`; misma duda que en `ARCHITECTURE.md`).
- Cómo comprueba `scripts/arrancar` que la app y Kiri ya están abiertos (se define al escribir el script).
