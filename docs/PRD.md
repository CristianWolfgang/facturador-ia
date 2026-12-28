# PRD · Qué vamos a construir

> Léelo antes de tocar el código. Lo que no esté aquí no se construye sin preguntar.

## En una frase
[Nombre por definir] es una app que se instala en una computadora del restaurante y contesta WhatsApp por él: responde las dudas básicas, arma los pedidos y se los deja al operador para que los apruebe, sin que el operador tenga que escribir cada mensaje a mano.

## El problema
- Qué pasa hoy: el dueño o un empleado del restaurante contesta WhatsApp a mano entre tareas. Los pedidos y las dudas (dirección, horario, cómo pagar, si el pedido está listo) dependen de que alguien esté libre para responder.
- Qué le cuesta al usuario: mensajes sin respuesta o con mucha demora, sobre todo en horas de cocina y fuera de horario. El restaurante pierde pedidos y el cliente no sabe si lo están atendiendo.

## Para quién
| Usuario | Qué quiere conseguir | Qué le frena hoy |
|---|---|---|
| Operador del restaurante (uno por restaurante: el dueño o el encargado) | Atender los chats de WhatsApp de su restaurante sin escribir cada mensaje. Aprobar pedidos y validar pagos | Contestar a mano, uno por uno, mientras cocina o atiende el local |
| Cliente del restaurante (escribe por WhatsApp; no usa la app) | Ver el menú, la dirección y el horario, y hacer un pedido rápido | No sabe si el restaurante está abierto, cuánto cuesta el envío ni si su pago ya llegó |

## Qué hace (versión 1)

La app se vende a varios restaurantes. Cada restaurante tiene su instalación en Windows y sus propios datos en ajustes. El restaurante atiende en Venezuela: el menú se carga en $ y el total final se muestra en Bs según la tasa del día.

### Conexión a WhatsApp
- El operador asocia el número de WhatsApp del restaurante a openwa escaneando el código. Kiri es el programa que corre en local, parecido a Docker, y Kiri levanta openwa (la pasarela de WhatsApp). La app se conecta a openwa.
- La app recibe los mensajes de los clientes y envía las respuestas por ese número.
- Está bien hecha si:
  - [ ] El operador asocia su número una vez y la app recibe los mensajes.
  - [ ] La app envía respuestas a ese mismo chat.
  - [ ] Si openwa pierde la sesión o se cae, la app lo avisa al operador.
- Ojo con: sesión de WhatsApp caída a mitad de un chat.

### Mensajes que no son texto
- Si el cliente manda un audio, una imagen o un sticker, la app lo muestra en el panel del operador.
- Si no se puede mostrar, la app pone el mensaje de que el cliente mandó algo que solo se puede ver en la app de WhatsApp.
- Está bien hecha si:
  - [ ] El operador ve en el chat lo que el cliente mandó (audio, imagen o sticker), o el aviso de que debe verlo en WhatsApp.
  - [ ] La IA no intenta interpretar un audio, una imagen ni un sticker.
- Ojo con: el operador confunde un comprobante de pago con un mensaje cualquiera; el comprobante se ve en el panel como una imagen.

### Tiempo de espera antes de mandar a la IA
- La app espera un tiempo corto entre que recibe el mensaje del cliente y lo manda a la IA. Así junta varios mensajes seguidos del mismo cliente (por ejemplo, «hola» y luego «quiero una pizza») en una sola consulta. En programación ese tiempo de espera se llama debounce.
- Está bien hecha si:
  - [ ] Dos o tres mensajes seguidos del cliente se mandan juntos a la IA después del tiempo de espera.
  - [ ] La app no contesta dos veces al mismo mensaje.
- La app espera 6 segundos por defecto. Ese valor lo configura el dueño de la app en el archivo técnico `.env`; el operador no lo toca.

### Respuestas de FAQ (la IA contesta al cliente)
- La IA solo puede contestar con lo que está en ajustes: nombre, dirección, horario, FAQ y menú de productos. No inventa datos.
- FAQ base, que vienen por defecto y no se pueden borrar: dirección, horario y cómo pagar.
- El operador puede añadir y quitar FAQ adicionales.
- Cada FAQ tiene un modo: «texto fijo» (la app envía el texto tal cual) o «la IA redacta» (la IA contesta con esa información, con sus palabras). Todas las FAQ vienen por defecto en modo «texto fijo».
- Al cliente nunca se le dice que habla con una IA.
- Si el cliente pregunta algo que no está en las FAQ, la IA manda el mensaje de espera y la conversación se marca con «Acciones necesarias» para que el operador actúe.
- Está bien hecha si:
  - [ ] La IA contesta las FAQ base sin ayuda del operador.
  - [ ] Respeta el modo de cada FAQ: texto fijo o redactado.
  - [ ] Las FAQ nuevas se crean en modo «texto fijo» salvo que el operador cambie el modo.
  - [ ] Nunca dice que es una IA.
  - [ ] No inventa datos que no están en ajustes.
  - [ ] Cuando no puede contestar, marca la conversación con «Acciones necesarias».
- Ojo con: preguntas repetidas y mensajes fuera de horario.

### Bienvenida, menú y sesión del cliente
- Cuando el cliente escribe por primera vez, la IA manda la bienvenida configurada y el menú. Ejemplo: «Hola, bienvenido a Pizzarica, aquí está nuestro menú:» y luego la imagen, el PDF o el texto del menú.
- El menú se carga de dos formas:
  - En la base de datos, plato por plato: categoría, plato, precio en $ y descripción. La IA usa estos datos para armar y calcular los pedidos.
    - Carga automática: el operador pega el menú como texto y la IA lo convierte en la lista de platos. El operador revisa y confirma antes de guardar.
  - Como imagen o PDF, para enviarlo en la bienvenida. Es aparte del menú de productos: la IA no lee esa imagen ni ese PDF; la app solo lo envía.
- La bienvenida no se repite en cada mensaje del mismo cliente dentro de la misma sesión.
- La sesión del cliente dura 1 hora contada desde la última respuesta del cliente, y también termina cuando la orden con ese cliente ya se finalizó (el cliente obtuvo su comida).
- Si el cliente escribe con la sesión caducada, la app le envía un mensaje configurable que dice que su sesión caducó y se repite el proceso de elegir del menú. Esto pasa aunque sea el mismo día.
- Las sesiones caducadas se borran de la interfaz. El operador puede borrar la conversación de un número de dos formas:
  - Con el botón X de la conversación. La app pide confirmación antes de borrar.
  - Pidiéndolo por el textarea (por ejemplo, «Borra la conversación del número X»).
  En ambos casos se borran la sesión, sus mensajes y sus archivos, y la conversación desaparece de la interfaz.
- Está bien hecha si:
  - [ ] La IA envía la bienvenida al primer mensaje de cada sesión.
  - [ ] Si el cliente escribe con la sesión caducada, recibe el mensaje de sesión caducada y se repite el proceso de elegir del menú.
  - [ ] Las sesiones caducadas no se quedan en la interfaz.
  - [ ] El operador puede borrar una conversación con el botón X (con confirmación) o pidiéndolo por el textarea, y esta desaparece de la interfaz.
  - [ ] El menú enviado usa el formato que el operador eligió en ajustes.
  - [ ] El operador puede pegar su menú como texto y la IA lo convierte en platos, que el operador revisa antes de guardar.
- Ojo con: el cliente vuelve a escribir el mismo día (la bienvenida no se repite en cada mensaje, pero sí se repite cuando la sesión venció).

### Tomar pedidos
- El cliente pide por WhatsApp. La IA entiende el pedido con el menú de la base de datos y calcula el total. La IA no tiene acceso al inventario.
- La app crea un borrador de pedido y se lo presenta al operador. La IA nunca cierra un pedido sola.
- El operador revisa el borrador y lo acepta o lo rechaza.
- El operador puede corregir en el pedido cualquier cosa que la IA haya entendido mal sobre lo que el cliente ordenó: productos, cantidades, dirección, etc.
- El costo de envío lo define el operador, nunca la IA. Hay dos formas:
  - El operador le dice a la IA por el textarea cuánto cuesta el envío a esa dirección: «El envío para allá es de $X».
  - O la IA usa el costo mínimo de envío que está en ajustes (puede ser $0).
- Si el cliente pide envío a domicilio:
  - Hay un interruptor en ajustes para activar o desactivar el servicio a domicilio. Si está activado, la IA puede contestar «Sí, contamos con servicio a domicilio».
  - La IA no conoce direcciones: solo conoce la dirección del restaurante. El cliente da su dirección y el operador decide cuánto cuesta el envío a ese lugar. (Calcular la distancia con Google Maps queda para una versión futura.)
  - El operador configura en «Comportamiento de la IA» uno de estos modos:
    - La IA pregunta dónde está el cliente y luego le pregunta al operador cuánto cuesta el envío a esa dirección.
    - La IA envía un mensaje configurable con el costo mínimo de envío (por ejemplo, «Tenemos un costo mínimo de envío de {{valor}}»), usando el valor de ajustes, y luego pregunta la dirección. Si el costo mínimo es $0, este modo no se usa: la IA siempre pregunta al operador.
- Cuando el operador acepta el pedido, la app envía al cliente el resumen de lo que pidió con el total en $ y el total final en Bs.
- El resumen del pedido tiene esta forma:
  - Una lista de productos. Cada línea es: producto por cantidad = resultado (ejemplo: «Pizza margarita x2 = $16»).
  - Si hay envío a domicilio, también aparece su línea con el costo del envío.
  - Al final, el total.
- Está bien hecha si:
  - [ ] La IA arma la lista de productos y calcula los totales correctamente.
  - [ ] El resumen muestra producto x cantidad = resultado, el envío si lo hay y el total al final.
  - [ ] Ningún pedido avanza sin que el operador lo acepte o lo rechace.
  - [ ] El resumen lleva el total en $ y el total final en Bs.
  - [ ] La IA nunca inventa un costo de envío.
  - [ ] El operador puede cambiar el costo del envío y lo que la IA entendió mal del pedido antes de enviar el resumen.
- Ojo con: el cliente cambia el pedido a mitad de chat, pide un plato que no está en el menú, o pide envío a una dirección que la IA no conoce.

### Tasa del dólar y datos de pago
- La tasa del dólar tiene su propia sección en ajustes, separada de las FAQ. La tasa va junto con los datos de Pago Móvil en esa misma sección.
- Cuando pasa un día (24 horas) desde que el operador guardó la tasa, la app muestra una alerta de que hay que actualizarla. La alerta solo avisa: la app sigue tomando pedidos con la última tasa guardada.
- Está bien hecha si:
  - [ ] La conversión a Bs usa la última tasa guardada.
  - [ ] Pasadas 24 horas desde el último cambio, la alerta aparece y la app sigue funcionando.
- Ojo con: pedidos que ya estaban en curso cuando la tasa se vence.

### Pago (versión 1: solo Pago Móvil)
- Al aceptar el pedido, la app envía al cliente el total a pagar en Bs y los datos de Pago Móvil que el operador cargó en ajustes.
- El cliente paga desde su banco, fuera de la app.
- La app le pide al cliente que envíe su comprobante o un número de referencia del pago.
- El cliente avisa que pagó (con comprobante o referencia). El operador revisa el pago y valida a mano. Mientras tanto, la IA responde el mensaje configurable de «estamos revisando tu pago…».
- La validación automática del pago queda para una versión futura.
- En la siguiente versión, la app preguntará al cliente qué tipo de pago prefiere (Binance, PayPal, etc.).
- Está bien hecha si:
  - [ ] El cliente recibe los datos de Pago Móvil y el total en Bs.
  - [ ] La app pide comprobante o número de referencia.
  - [ ] Solo el operador cambia el estado a «Pago confirmado».
- Ojo con: el cliente dice que pagó pero no llega el pago; el operador valida dos veces. En esos casos el operador le dice a la IA por el textarea qué mensaje enviar al cliente (por ejemplo, pedir el comprobante o avisar que hay un problema con el pago).

### Estados del pedido y avisos al cliente
- Estados del pedido:
  1. Esperando aprobación del operador
  2. Esperando pago
  3. Pago en revisión
  4. Pago confirmado / en preparación
  5. Listo para retirar o en camino
  6. Entregado
  7. Cancelado
- El operador cambia el estado con botones en el pedido o con una orden en el textarea. La app envía al cliente el mensaje configurado en ajustes para ese estado.
- Mensajes configurables en ajustes: bienvenida, espera (cuando el operador tarda en contestar), sesión caducada, revisando el pago, disculpe la demora, ya le atienden, pedido listo para retirar, pedido en camino, entre otros.
- Está bien hecha si:
  - [ ] Cada cambio de estado envía el mensaje que corresponde.
  - [ ] El cambio se puede hacer con botón o con el textarea.
- Ojo con: cambiar el estado dos veces por un doble clic; cambiar el estado hacia atrás.

### Bandeja de conversaciones
- La app muestra la lista de chats de los clientes.
- Al abrir un chat, el operador ve una pantalla cómoda y clara, con:
  - La conversación con el cliente, incluidos los audios, imágenes o stickers (o el aviso de que debe verlos en WhatsApp).
  - Los datos del cliente: teléfono, nombre de WhatsApp y, si se puede, su foto. No se muestran pedidos anteriores.
  - Una recomendación de la IA (qué conviene hacer ahora) con un botón «Ejecutar recomendación».
  - Un textarea para dar órdenes en lenguaje natural.
  - Un botón X para borrar la conversación, con confirmación.
- Las conversaciones que necesitan que el operador actúe se marcan con «Acciones necesarias».
- Con el textarea, el operador puede: rechazar la petición del cliente, dar el visto bueno a un pedido, indicarle a la IA qué mensaje enviar, cambiar el estado de un pedido, corregir a la IA cuando se equivoca y borrar una conversación.
- La IA solo contesta FAQ y envía el menú y los mensajes configurados. Para lo demás espera órdenes del operador.
- La IA solo puede atender una orden del operador a la vez. La interfaz lo avisa mientras hay una orden en curso, para que el operador no mande dos seguidas.
- Está bien hecha si:
  - [ ] El operador ve la conversación y el textarea en la misma pantalla.
  - [ ] La recomendación de la IA se puede ejecutar con un botón.
  - [ ] Las conversaciones pendientes se marcan con «Acciones necesarias».
  - [ ] Una orden del textarea se aplica solo al chat o al pedido indicado.
  - [ ] El botón X borra la conversación solo después de confirmar, y Cancelar no borra nada.
  - [ ] Si la IA no entiende la orden, lo dice y no cambia nada.
  - [ ] La interfaz avisa que la IA atiende una sola orden a la vez.
- Ojo con: dos órdenes seguidas del operador; una orden que apunta a un pedido que ya cambió de estado.

### Facturas e historial de transacciones
- Cada pedido que se finaliza (entregado o cancelado) queda guardado en un historial de transacciones.
- Del historial, el operador puede:
  - Ver la lista de transacciones con fecha, cliente, productos, total en $, total en Bs y estado.
  - Abrir una transacción y descargar su factura en PDF.
  - Borrar una transacción o borrar todo el historial, con confirmación.
- La factura en PDF no lleva numeración. Lleva los datos del restaurante, el tipo de pago, el número de teléfono del cliente, los productos, el total y la fecha.
- La factura es de control interno del restaurante, no es una factura fiscal.
- Al borrar una transacción o todo el historial, se borra el registro del historial. La factura que el operador ya descargó a su computadora no se borra, porque está fuera de la app.
- Está bien hecha si:
  - [ ] Cada pedido finalizado aparece en el historial.
  - [ ] La factura se descarga en PDF con los datos del restaurante, el tipo de pago, el teléfono del cliente, los productos, el total y la fecha.
  - [ ] El operador puede borrar una transacción o todo el historial, y la app pide confirmación antes de borrar.
  - [ ] Lo que se borra del historial no vuelve a aparecer.
- Ojo con: borrar el historial por error.

### Ajustes
- Se configuran a mano, con formularios (no con el textarea):
  - Nombre del restaurante, dirección y horario.
  - Menú: platos con precio en $ y descripción; imagen o PDF del menú para la bienvenida.
  - FAQ: las base (dirección, horario y cómo pagar, no se pueden borrar) más las adicionales que el operador añada o quite, cada una con su modo («texto fijo» o «la IA redacta»).
  - Tasa del dólar y datos de Pago Móvil, en la misma sección.
  - Interruptor del servicio a domicilio, costo mínimo de envío (puede ser $0) y mensaje del costo mínimo de envío con su valor.
  - Mensajes: bienvenida, espera, sesión caducada, revisando el pago y los avisos de cada estado del pedido.
  - Comportamiento de la IA:
    - Tono: formal (de etiqueta) o cercano (informal), sin sonar demasiado acartonado ni demasiado informal. Se usa cuando la IA redacta en lugar de mandar el texto tal cual.
    - Modo del costo de envío (los dos modos de «Tomar pedidos»).
    - Cada opción lleva un ejemplo visible para que el operador entienda.
- La app muestra una sección «Pendiente por configurar» con lo que falta completar. Hasta que los ajustes no estén configurados, la app no funciona.
- Está bien hecha si:
  - [ ] El operador no necesita tocar la base de datos ni archivos para configurar el restaurante.
  - [ ] Las FAQ base aparecen siempre y no se pueden borrar.
  - [ ] En «Comportamiento de la IA» cada opción tiene su ejemplo.
  - [ ] La app lista lo que falta por configurar y no funciona hasta que se complete.
- Ojo con: cambiar ajustes mientras hay chats abiertos.

## Qué NO hace (todavía)
- Validar pagos automáticamente: lo hace el operador a mano.
- Binance, PayPal u otros métodos de pago: en la versión 1 solo se envían los datos de Pago Móvil y el total. En la siguiente versión la app preguntará qué tipo de pago prefiere el cliente.
- Inventario o disponibilidad de platos: la IA no sabe si falta un plato y espera órdenes del operador. El operador corrige el pedido a mano.
- Calcular la distancia hasta la dirección del cliente con Google Maps: queda para una versión futura. En la versión 1 el operador pone el costo del envío.
- Gestión de repartidores.
- Varios operadores o roles.
- Facturación fiscal: la factura en PDF es solo un comprobante interno.
- Varios idiomas.
- Contestar llamadas o mensajes de voz.
- Ser un SaaS con IA de pago: queda como pendiente para versiones futuras. En la versión 1 se usa el modelo gratuito de NVIDIA (Nemotron).
- Controlar la app desde el teléfono: queda para una versión futura. En la versión 1 la app es solo para computadora Windows.

## Cómo sabremos que funciona
- Una cifra concreta queda pendiente (ver Dudas abiertas).
- En cada chat debe pasar esto:
  - La IA contesta las FAQ y envía el menú sin ayuda.
  - La IA arma el pedido y calcula el total.
  - El operador acepta o rechaza el pedido, envía el resumen con el total, valida el pago y avisa al cliente.
  - El operador usa el textarea para corregir a la IA cuando se equivoca.
- Cada pedido finalizado queda en el historial y su factura se puede descargar en PDF.

## Límites
- Plazo: por definir (ver Dudas abiertas).
- Presupuesto: se usa el modelo gratuito de NVIDIA (Nemotron). Sin cifra mensual definida.
- Plataforma: app para computadora Windows. Corre en localhost y se abre en el navegador. Se conecta al servicio openwa que corre en local con Kiri.
- Mercado: Venezuela. Menú en $; total final en Bs según la tasa del día.

## Supuestos
- Cada restaurante tiene su propia instalación en Windows.
- La bienvenida no se repite dentro de la misma sesión, pero sí se repite cuando la sesión caducó.

## Dudas abiertas
- Nombre de la app (todavía no hay).
- Métrica de éxito con cifra.
- Plazo de la versión 1 y presupuesto mensual.
