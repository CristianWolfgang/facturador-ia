# Pruebas · Cómo sabemos que funciona

> Que compile y que la página cargue no significa que funcione. Una tarea está hecha cuando cumple este documento.

## Lo que no puede fallar nunca
1. **Pedido completo por WhatsApp:** el cliente escribe, la IA lo atiende, el operador aprueba el pedido, el cliente paga y manda comprobante, el operador valida el pago, el pedido se entrega y pasa al historial con su factura PDF.
2. **Carga automática del menú:** el operador pega su menú como texto, la IA lo convierte en lista de platos, el operador revisa y confirma, y los platos quedan guardados.
3. **Caducidad y borrado de sesión:** a la hora sin que el cliente escriba, la sesión caduca y se borran sesión, mensajes y archivos. El operador también puede borrar una conversación con el botón X o por el textarea.
4. **Pago Móvil y tasa:** el operador guarda los datos de Pago Móvil y la tasa del dólar; la tasa se guarda con 2 decimales redondeando hacia arriba y los totales en Bs se calculan con ella.

## Qué se prueba y con qué
| Tipo | Qué | Herramienta |
|---|---|---|
| Unitarias | lógica de negocio y utilidades | Vitest |
| Integración | API y base de datos | Vitest |
| De punta a punta | el panel del operador | Playwright |

### Unitarias (Vitest)
- Redondeo de la tasa hacia arriba y cálculo del total en Bs.
- Formato del resumen: viñetas «producto x cantidad = resultado», línea de envío si lo hay, total en $ y total en Bs.
- Mensajes configurables con parámetros: hoy solo `min_delivery_cost` con `{{valor}}`. La prueba sustituye el parámetro por el costo mínimo de envío y falla si queda algún `{{...}}` sin sustituir o si el valor no es correcto.
- Sesión: dura 1 hora desde la última respuesta del cliente, termina al finalizar la orden, marca caducada y no deja un segundo pedido abierto para el mismo cliente.
- Qué mensaje de bienvenida toca (no se repite en la misma sesión).
- Lista cerrada de claves de mensajes configurables.

### Integración (Vitest)
- Cola de IA: FIFO, una sola orden a la vez en toda la app, 2 reintentos cuando falla, orden de tipo `menu_import`.
- Webhook de openwa: rechaza sin la clave compartida, acepta con ella.
- Flujo de estados del pedido: Esperando aprobación del operador → Esperando pago → Pago en revisión → Pago confirmado / en preparación → Listo para retirar o en camino → Entregado; Cancelado desde donde se pueda.
- Carga automática del menú: JSON bueno se muestra para revisar y no se guarda hasta confirmar; JSON roto da error claro y no guarda nada.
- Guardar ajustes y bloque «Pendiente por configurar»: la app no funciona hasta que lo obligatorio está configurado.
- Borrar sesión: borra sesión, mensajes y archivos de `data/clients/`. La ruta sirve igual para el botón X y para la orden del textarea.
- Historial: lista, factura PDF sin numeración, borrar una transacción (borra pedido e ítems, no la conversación) y borrar todo el historial.
- Menú de bienvenida: valida tipo (JPG, PNG, PDF) y tamaño (hasta 10 MB), y borra el anterior al subir uno nuevo.
- Alerta de 24 h de la tasa: aparece pasadas 24 horas y la app sigue funcionando.

### De punta a punta (Playwright, el panel)
- Ver pedidos y «Acciones necesarias».
- Aprobar un pedido y ver el resumen y el total en Bs.
- Configurar ajustes (Pago Móvil, tasa, mensajes).
- Confirmar un menú importado.
- Borrar una conversación con el botón X: Cancelar no borra; Borrar pide confirmación y la quita de la lista.
- Historial: ver la lista, descargar la factura PDF, borrar una transacción con confirmación.
- Vistas a 1024, 1200 y 1366 px, en modo claro y oscuro.

### Reglas de las pruebas
- Las pruebas automáticas usan `data/app.db` y datos de prueba. Por eso solo se ejecutan en el equipo de desarrollo, nunca en el restaurante con clientes reales.
- En las pruebas automáticas, openwa y la IA (NVIDIA) se simulan: devuelven respuestas falsas que la prueba controla. Así no se manda ningún WhatsApp real, no se gasta la clave de NVIDIA y el resultado es siempre el mismo. También se simulan los fallos: la IA no responde, openwa no responde, la IA devuelve un JSON roto.
- Los recorridos a mano usan openwa, la IA y un número de teléfono real.
- Archivos de prueba en `tests/unit/`, `tests/integration/` y `tests/e2e/`.

## Órdenes
- Pruebas: `npm test` (Vitest)
- Pruebas del panel: `npm run test:e2e` (Playwright; se pasa antes de dar por terminada una tarea que cambia el panel y antes de cada entrega)
- Linter: `npm run lint`
- Tipos: `npm run typecheck`
- Compilar: `npm run build`

## Prueba a mano de cada recorrido crítico
Estos recorridos los hago yo (con mi número de teléfono de prueba) antes de entregar la app.

### Recorrido 2: Carga automática del menú
- Pasos:
  1. El operador pega su menú como texto y pide cargarlo.
  2. Ver que la orden entra en la cola de IA con tipo `menu_import`.
  3. Ver la lista de platos que devolvió la IA para revisar. Nada está guardado todavía.
  4. Corregir un plato, confirmar y ver que los platos quedan guardados.
  5. Repetir con un texto que no es un menú.
- Tiene que pasar: no se guarda nada hasta que el operador confirma; el JSON roto o un texto que no es menú dan un error claro y no guardan nada; los platos confirmados aparecen en el menú de productos.

### Recorrido 3: Caducidad y borrado de sesión
- Pasos:
  1. Cliente escribe y la app lo atiende. Ver la conversación en el panel.
  2. Dejar pasar 1 hora sin que el cliente escriba.
  3. Ver que la sesión desaparece del panel y que en `data/clients/` ya no están sus archivos.
  4. El mismo cliente vuelve a escribir el mismo día: recibe el mensaje configurable de sesión caducada y se repite la elección del menú.
  5. Con otra conversación activa, pulsar el botón X del chat: primero Cancelar (no borra nada) y luego Borrar (confirmado). Ver que la conversación desaparece y que en `data/clients/` ya no están sus archivos.
  6. Con otra conversación activa, el operador escribe por el textarea que borre la conversación del número X. Ver que desaparece.
  7. Finalizar un pedido (Entregado o Cancelado) y ver que su sesión termina.
- Tiene que pasar: al caducar o borrar se borran sesión, mensajes y archivos; la bienvenida no se repite dentro de la misma sesión; una orden del textarea solo afecta al número indicado; Cancelar no borra nada.

### Recorrido 4: Pago Móvil y tasa
- Pasos:
  1. En ajustes, guardar la tasa `949,22260000`. Ver que queda en `949,23`.
  2. Guardar los datos de Pago Móvil.
  3. Hacer un pedido de `$5,50`. Ver el total en Bs (`5220,77`).
  4. Borrar un dato obligatorio de ajustes y ver el bloque «Pendiente por configurar»: la app no atiende.
  5. Dejar pasar 24 horas sin cambiar la tasa.
- Tiene que pasar: la tasa se guarda redondeada hacia arriba a 2 decimales; el total en Bs usa esa tasa; la app no funciona hasta configurar lo obligatorio; a las 24 horas aparece la alerta y la app sigue funcionando con la última tasa.

## Una tarea está hecha cuando
- [ ] Las cinco órdenes pasan sin errores: `npm test`, `npm run test:e2e` (si el cambio toca el panel), `npm run lint`, `npm run typecheck` y `npm run build`
- [ ] Lo nuevo tiene su prueba
- [ ] Los recorridos críticos siguen funcionando
- [ ] La IA ha enseñado qué ha cambiado

## Prueba final del dueño (Recorrido 1: pedido completo por WhatsApp)
Esta prueba se hace al final, cuando yo ya comprobé que la app funciona. La hace el dueño con un teléfono de verdad.

- Pasos:
  1. En ajustes, guardar Pago Móvil, tasa, mensajes y menú de bienvenida. Tener platos y FAQ cargados.
  2. Abrir el panel y encender openwa (Kiri) con el WhatsApp del restaurante vinculado.
  3. Desde un teléfono de prueba, escribir al WhatsApp del restaurante.
  4. Ver que llega la bienvenida con el menú elegido, una sola vez, y que la IA contesta con FAQ, ajustes y platos: no dice que es una IA, no inventa precios ni costo de envío.
  5. Pedir platos. Si es domicilio, ver que la IA pregunta la dirección y luego al operador el costo (o usa el modo con costo mínimo si está configurado).
  6. En el panel, ver el pedido en «Acciones necesarias» y aprobarlo.
  7. Ver que el cliente recibe el resumen: viñetas producto x cantidad = resultado, envío si lo hay, total en $ y total en Bs.
  8. Ver que el cliente recibe los datos de Pago Móvil y el total en Bs con el estado «Esperando pago».
  9. El cliente paga fuera de la app y manda comprobante o referencia por WhatsApp.
  10. El operador pasa el pedido a «Pago en revisión», ve el comprobante en el panel y el cliente recibe el mensaje configurable de «revisando pago».
  11. El operador confirma el pago: el pedido pasa a «Pago confirmado / en preparación» y el cliente recibe el aviso configurado.
  12. El operador ordena los avisos «pedido listo» o «pedido en camino» y luego marca «Entregado».
  13. En el historial, ver el pedido y descargar la factura PDF.
- Tiene que pasar: todos los pasos salen; la IA nunca cierra el pedido sola; hay un solo pedido abierto por cliente; el total en Bs coincide con la tasa guardada; la factura no lleva numeración y es comprobante interno.

## Dudas abiertas
- (ninguna)
