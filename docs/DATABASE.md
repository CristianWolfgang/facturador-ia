# Base de datos · Qué datos hay

> La IA no crea tablas ni columnas que no estén aquí. Si hacen falta, propone el cambio y espera.

## Motor
- SQLite, en el archivo local `data/app.db` de cada restaurante (en `data/` del proyecto).
- ORM: Prisma (`prisma/schema.prisma`). Las tablas y las migraciones viven ahí.
- Cada restaurante tiene su propia base de datos. Por eso «Ajustes» es una sola fila: los ajustes de ese restaurante.

## Cómo se llaman las cosas
- **Idioma:** la interfaz, los documentos y los textos que ve el cliente van en español. Los nombres de tablas, columnas, valores fijos y tablas de código van en inglés (por ejemplo: `orders`, `unit_price_cents`, `pending_approval`). Así el código sigue las convenciones de Prisma y de TypeScript.
- Tablas: en plural y `snake_case`, en inglés (por ejemplo: `orders`, `order_items`).
- Columnas: `snake_case`, en inglés (por ejemplo: `unit_price_cents`).
- Clave de cada tabla: `id` numérico entero que sube solo (autoincremental).
- Relaciones: nombre de la tabla en singular + `_id` (por ejemplo: `order_id`, `session_id`).
- Fechas: `created_at` y `updated_at` en todas las tablas. Se guardan en UTC y se muestran en hora local.
- Dinero: siempre en céntimos, como número entero. $5,50 se guarda como `550`. Bs 52,08 se guarda como `5208`. Así no hay errores de redondeo al sumar.
- Tasa del dólar: se guarda en céntimos de Bs por 1 $, redondeada hacia arriba a 2 decimales. Si el operador escribe `949,22260000`, se guarda como `94923` (Bs 949,23).
- Totales en Bs: se redondean hacia arriba a 2 decimales.

## Tablas

### settings
Para qué: los ajustes del restaurante. Una sola fila (id = 1), que se crea con una migración.

| Columna | Tipo | Obligatoria | Notas |
|---|---|---|---|
| id | entero | sí | clave, siempre 1 |
| restaurant_name | texto | no | queda vacío hasta que el operador lo llena |
| address | texto | no | |
| schedule | texto | no | texto libre tal como lo escribe el operador |
| delivery_enabled | sí/no | sí | interruptor del servicio a domicilio, por defecto falso |
| min_delivery_cost_cents | entero | sí | puede ser 0; por defecto 0 |
| delivery_cost_mode | texto | sí | `ask_operator` o `send_minimum`; por defecto `ask_operator` |
| ai_tone | texto | sí | `formal` o `friendly`; por defecto `formal` |
| exchange_rate_bs_per_usd_cents | entero | no | céntimos de Bs por 1 $, redondeada hacia arriba a 2 decimales |
| exchange_rate_updated_at | fecha | no | cuándo se guardó la tasa; la alerta de 24 h se calcula con esta fecha |
| payment_bank | texto | no | banco de Pago Móvil |
| payment_phone | texto | no | teléfono de Pago Móvil |
| payment_id_number | texto | no | cédula o RIF de Pago Móvil |
| payment_holder | texto | no | titular de Pago Móvil |
| welcome_menu_type | texto | no | `image`, `pdf` o `text` |
| welcome_menu_file_path | texto | no | ruta dentro de `data/media/` (imagen o PDF); se borra el anterior cuando se sube uno nuevo. `data/media/` guarda solo el menú de bienvenida |
| welcome_menu_text | texto | no | se usa cuando el tipo es `text` |
| created_at | fecha | sí | |
| updated_at | fecha | sí | |

«Pendiente por configurar» no se guarda: se calcula mirando qué columnas están vacías.

### dishes
Para qué: el menú de productos que usa la IA para armar y calcular pedidos. Es distinto del menú de bienvenida (que vive en `settings`).

Se puede cargar plato por plato o de forma automática: el operador pega el menú como texto y la IA lo convierte en la lista de platos. La IA devuelve datos en JSON; la app los valida (precio en céntimos, campos completos) y el operador revisa y confirma antes de guardar. La carga automática usa la misma cola de la IA (`ai_queue`, tipo `menu_import`).

| Columna | Tipo | Obligatoria | Notas |
|---|---|---|---|
| id | entero | sí | clave |
| category | texto | sí | por ejemplo: pizzas, bebidas |
| name | texto | sí | |
| description | texto | no | |
| price_cents | entero | sí | precio en $ en céntimos |
| created_at | fecha | sí | |
| updated_at | fecha | sí | |

### faqs
Para qué: las preguntas frecuentes con las que la IA puede contestar.

| Columna | Tipo | Obligatoria | Notas |
|---|---|---|---|
| id | entero | sí | clave |
| key | texto | no | única; solo en las FAQ base: `address`, `hours`, `how_to_pay` |
| is_base | sí/no | sí | las base no se pueden borrar |
| question | texto | sí | en las base ya viene puesta |
| answer | texto | no | en las base no se usa: la respuesta sale de `settings` (dirección, horario o datos de Pago Móvil), para no repetir texto |
| mode | texto | sí | `fixed_text` o `ai_writes`; por defecto `fixed_text`; en las base el operador también puede cambiarlo |
| created_at | fecha | sí | |
| updated_at | fecha | sí | |

Las 3 FAQ base (`address`, `hours`, `how_to_pay`) se crean con una migración. Las FAQ nuevas las crea el operador y nacen en `fixed_text`.

### configurable_messages
Para qué: los textos que la app envía tal cual, configurables por el operador en ajustes. Una fila por mensaje.

| Columna | Tipo | Obligatoria | Notas |
|---|---|---|---|
| id | entero | sí | clave |
| key | texto | sí | única; ver lista abajo |
| text | texto | sí | el operador lo edita; va en español |
| created_at | fecha | sí | |
| updated_at | fecha | sí | |

Claves base (se crean con una migración y esta es la lista final): `welcome`, `wait`, `session_expired`, `payment_review`, `sorry_for_delay`, `attending_you`, `min_delivery_cost` (lleva `{{valor}}`, que la app cambia por el costo mínimo de envío), `notice_awaiting_payment`, `notice_payment_review`, `notice_payment_confirmed`, `notice_ready_pickup`, `notice_on_the_way`, `notice_delivered`, `notice_cancelled`. No se pueden borrar; sí editar el texto.

### sessions
Para qué: la conversación activa de un cliente. Hay como máximo una sesión por número de teléfono. Cuando caduca, se borra de verdad (junto con sus mensajes y archivos).

| Columna | Tipo | Obligatoria | Notas |
|---|---|---|---|
| id | entero | sí | clave |
| phone | texto | sí | única; número de WhatsApp del cliente |
| whatsapp_name | texto | no | nombre de perfil que da WhatsApp |
| photo_path | texto | no | ruta de la copia de la foto en `data/clients/`; si no hay, se muestran las iniciales |
| needs_action | sí/no | sí | por defecto falso; marca la conversación con «Acciones necesarias» en la bandeja |
| ai_recommendation | texto | no | qué conviene hacer ahora, para el botón «Ejecutar recomendación» |
| open_order_id | entero | no | apunta a `orders`; el pedido abierto de este cliente (solo puede haber uno) |
| started_at | fecha | sí | cuándo empezó la sesión |
| last_customer_reply_at | fecha | sí | la sesión caduca 1 hora después de esta fecha |
| created_at | fecha | sí | |
| updated_at | fecha | sí | cuando el cliente responde se actualiza `last_customer_reply_at` |

### messages
Para qué: los mensajes de cada conversación (cliente, respuestas de la app/IA y órdenes escritas por el operador en el textarea).

| Columna | Tipo | Obligatoria | Notas |
|---|---|---|---|
| id | entero | sí | clave |
| session_id | entero | sí | apunta a `sessions`; se borra junto con la sesión |
| sender | texto | sí | `customer`, `app` u `operator` |
| type | texto | sí | `text`, `image`, `audio`, `sticker` o `notice` |
| text | texto | no | el texto del mensaje o la orden del operador |
| file_path | texto | no | ruta dentro de `data/clients/` para imagen, audio o sticker |
| created_at | fecha | sí | |
| updated_at | fecha | sí | |

### orders
Para qué: los pedidos de los clientes, desde que la IA los arma hasta que quedan entregados o cancelados. Los finalizados son el historial de transacciones.

| Columna | Tipo | Obligatoria | Notas |
|---|---|---|---|
| id | entero | sí | clave |
| session_id | entero | no | apunta a `sessions`; queda vacío si la sesión se borró. El pedido no se borra con la sesión |
| customer_phone | texto | sí | copia del teléfono al crear el pedido |
| customer_name | texto | no | copia del nombre de WhatsApp al crear el pedido |
| delivery_type | texto | sí | `pickup` o `delivery` |
| delivery_address | texto | no | la dirección que dio el cliente (solo si es domicilio) |
| notes | texto | no | notas que entendió la IA |
| delivery_cost_cents | entero | sí | en $; lo pone el operador o sale del costo mínimo de ajustes; 0 si es retiro o sin envío |
| exchange_rate_bs_per_usd_cents | entero | sí | copia de la tasa usada al armar el pedido; no cambia si después se actualiza la tasa |
| total_usd_cents | entero | sí | suma de los productos más el envío |
| total_bs_cents | entero | sí | total en Bs, redondeado hacia arriba a 2 decimales |
| payment_type | texto | sí | `mobile_payment` (Pago Móvil, único en v1) |
| payment_reference | texto | no | número de referencia o nota del comprobante que mandó el cliente |
| status | texto | sí | uno de los 7 estados del PRD: `pending_approval`, `awaiting_payment`, `payment_review`, `payment_confirmed`, `ready`, `delivered`, `cancelled` |
| finalized_at | fecha | no | cuándo pasó a `delivered` o `cancelled` |
| created_at | fecha | sí | |
| updated_at | fecha | sí | |

### order_items
Para qué: los productos de cada pedido. Guarda una copia del nombre y del precio del momento, para que la factura no cambie si después se edita o se borra el plato.

| Columna | Tipo | Obligatoria | Notas |
|---|---|---|---|
| id | entero | sí | clave |
| order_id | entero | sí | apunta a `orders`; se borra junto con el pedido |
| dish_id | entero | no | apunta a `dishes`; queda vacío si el plato se borró después |
| name | texto | sí | copia del nombre del plato |
| unit_price_cents | entero | sí | copia del precio en $ al momento del pedido |
| quantity | entero | sí | mayor que 0 |
| created_at | fecha | sí | |
| updated_at | fecha | sí | |

### ai_queue
Para qué: la cola de la IA, una sola orden a la vez en toda la app (por orden de llegada). Vive en la base de datos para no perder trabajo si la PC se reinicia.

| Columna | Tipo | Obligatoria | Notas |
|---|---|---|---|
| id | entero | sí | clave; el orden de la cola es por id |
| type | texto | sí | `customer_message`, `operator_order` o `menu_import` |
| session_id | entero | no | apunta a `sessions`; si la sesión se borra, la orden se borra con ella |
| order_id | entero | no | apunta a `orders`; si el pedido se borra, queda vacío |
| content | texto | sí | el bloque de mensajes del cliente, la orden del operador o el texto del menú pegado |
| status | texto | sí | `pending`, `running`, `done` o `error` |
| attempts | entero | sí | por defecto 0; la IA se reintenta hasta 2 veces |
| error_text | texto | no | el aviso si la orden falló |
| created_at | fecha | sí | |
| updated_at | fecha | sí | |

## Relaciones
- Una `session` tiene muchos `messages`.
- Una `session` puede tener un solo `order` abierto (uno que no está entregado ni cancelado). Los pedidos finalizados pueden quedar sin sesión.
- Un `order` tiene muchos `order_items`.
- Un `dish` puede estar en muchos `order_items` (por su `dish_id`), pero cada ítem guarda su propia copia del nombre y del precio.
- Una `session` puede tener varias órdenes en `ai_queue`; una orden puede apuntar a una `session` y, si aplica, a un `order`.
- `settings` no se relaciona con ninguna tabla.

## Índices
- `sessions.phone`: único, porque se busca siempre por el número del cliente.
- `messages.session_id` + `messages.created_at`: para mostrar el chat en orden.
- `orders.status`: para listar pedidos abiertos y el historial.
- `orders.finalized_at`: para ordenar el historial por fecha.
- `orders.session_id`: para saber si la sesión tiene pedido abierto.
- `order_items.order_id`: para armar el resumen y la factura.
- `ai_queue.status` + `ai_queue.id`: para tomar la siguiente orden pendiente en orden de llegada.
- `faqs.key` y `configurable_messages.key`: únicos, para encontrar el texto por su clave.

## Datos delicados
- `sessions.phone`, `sessions.whatsapp_name`, `sessions.photo_path`, `messages`, `orders.customer_phone`, `orders.customer_name`, `orders.delivery_address` y las imágenes de `data/clients/` (incluidos comprobantes): son datos personales del cliente. Se guardan solo en la computadora del restaurante. A la IA (NVIDIA) solo se le mandan los mensajes del cliente (pueden incluir la dirección); nunca el teléfono, el nombre de WhatsApp ni la foto. Se borran con la sesión; en el historial quedan hasta que el operador borre la transacción.
- `settings.payment_*`: datos que el restaurante comparte con sus clientes. No son secretos, pero solo los usa el personal del restaurante.
- Claves de NVIDIA y de openwa: no van en la base de datos, van en `.env` (ver `SECURITY.md`).
- No hay contraseñas ni datos de tarjetas: el pago es Pago Móvil y se valida a mano.

## Borrar
- Se borra de verdad (no se marca como borrado) en:
  - Sesiones caducadas o borradas por el operador: se borran la sesión, sus mensajes y sus archivos de `data/clients/`. Los pedidos del historial no se tocan; su `session_id` queda vacío.
  - Transacciones del historial (una o todas): se borran el pedido y sus `order_items`. La conversación y la sesión no se tocan. La factura PDF ya descargada está fuera de la app y no se borra.
  - Platos, FAQ adicionales, y las órdenes de `ai_queue` que ya terminaron: se borran de verdad cuando el operador los quita o la app limpia la cola. Las FAQ base y las claves base de `configurable_messages` no se pueden borrar.
- Los archivos de `data/clients/` se borran cuando se borra el mensaje o la sesión que los usa, o cuando se cambia la foto del cliente. El archivo del menú de bienvenida en `data/media/` se borra cuando el operador lo reemplaza.
- Los pedidos abiertos no se borran nunca; solo pasan a `delivered` o `cancelled`.

## Cambios
1. Primero se apuntan aquí.
2. Cada cambio lleva su migración de Prisma en `prisma/migrations`.
3. Nunca se pierden datos de producción: los cambios agregan tablas o columnas (o copian el dato antes de quitarlo). Al arrancar la app, el script de arranque aplica las migraciones pendientes antes de abrir el servidor.
4. Al crear la base por primera vez, la migración inicial deja la fila de `settings`, las 3 FAQ base y las claves base de `configurable_messages`.

## Decisiones que no se tocan
- Nombres de tablas, columnas y valores fijos en inglés; interfaz, documentos y mensajes al cliente en español, 27/12/2026, porque el código sigue las convenciones de Prisma y TypeScript sin mezclar idiomas.
- Claves numéricas enteras que suben solas, 27/12/2026, porque es simple y ordena por fecha de creación.
- Dinero en céntimos (enteros) y tasa redondeada hacia arriba a 2 decimales, 27/12/2026, porque el operador escribe tasas con muchos decimales (por ejemplo 949,22260000) y así no hay errores de redondeo.
- Un solo pedido abierto por cliente, 27/12/2026, porque evita dos pedidos de la misma persona al mismo tiempo.
- **Carpetas de archivos:** `data/media/` guarda solo el menú de bienvenida; `data/clients/` guarda lo que manda el cliente y su foto de perfil, 27/12/2026, porque los archivos del cliente se borran con la sesión y así no se toca el menú.
- Copia de la foto del cliente en `data/clients/`, 27/12/2026, porque el enlace de WhatsApp caduca y solo funciona con la sesión de WhatsApp abierta.
- Al caducar o borrar una sesión se borran sesión, mensajes y archivos, 27/12/2026, porque la base no debe crecer sin control.
- Borrar una transacción del historial borra solo el pedido y sus ítems; la conversación no se toca, 27/12/2026.
- Cada ítem del pedido guarda copia del nombre y del precio, y el pedido guarda la tasa usada, 27/12/2026, porque los precios y la tasa cambian con el tiempo y la factura debe quedar como era.
- La carga automática del menú pasa por la misma cola de la IA y el operador confirma antes de guardar, 27/12/2026, porque la IA puede equivocarse al leer el menú pegado.

## Dudas abiertas
- (ninguna por ahora)
