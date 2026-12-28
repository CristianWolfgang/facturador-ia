# Sistema de diseño · Cómo se ve

> Cada pantalla nueva sale de aquí. Si hace falta algo que no está, primero se añade aquí.

## Personalidad
- En tres palabras: clara, rápida, confiable.
- Se parece a: una mezcla de Notion/Linear (pantallas limpias y ordenadas para chats y ajustes) con un punto de venta (botones grandes y total bien visible para aprobar pedidos y validar pagos).
- No se parece a: un chatbot o app de IA, un sistema contable viejo o Excel, una app infantil de colores fuertes. Es una app intuitiva, seria y profesional.
- La usa el operador desde una computadora Windows, muchas veces mientras cocina o atiende el local. Se diseña primero para escritorio. En una versión futura se podrá controlar desde el teléfono.

## Colores

La app tiene modo claro y modo oscuro. El operador elige el modo en ajustes.

### Modo claro
| Nombre | Hex | Para qué |
|---|---|---|
| Principal | #047857 | botones principales y enlaces |
| Principal (hover) | #065F46 | botón principal al pasar el mouse |
| Fondo | #F6F7F9 | fondo de la página |
| Superficie | #FFFFFF | tarjetas, ventanas y campos |
| Texto | #0F172A | texto principal |
| Texto suave | #5E6875 | notas y etiquetas |
| Acento | #B45309 | una sola cosa destacada por pantalla (por ejemplo, «Acciones necesarias») |
| Acento (fondo de etiqueta) | #FEF3C7 | fondo de etiquetas de acento; el texto va en #92400E |
| Éxito | #15803D | pago confirmado, guardado, entregado |
| Aviso | #B45309 | tasa vencida, pendiente por configurar, espera |
| Error | #B91C1C | errores y cancelado |
| Borde | #E3E7EC | bordes de tarjetas y separadores |

### Modo oscuro
| Nombre | Hex | Para qué |
|---|---|---|
| Principal | #34D399 | botones principales y enlaces (texto del botón en #052E1F) |
| Principal (hover) | #6EE7B7 | botón principal al pasar el mouse |
| Fondo | #0F1216 | fondo de la página |
| Superficie | #171B21 | tarjetas, ventanas y campos |
| Texto | #E8EAED | texto principal |
| Texto suave | #9AA3AE | notas y etiquetas |
| Acento | #FBBF24 | una sola cosa destacada por pantalla (texto oscuro #3B2503 encima) |
| Éxito | #4ADE80 | pago confirmado, guardado, entregado |
| Aviso | #FBBF24 | tasa vencida, pendiente por configurar, espera |
| Error | #F87171 | errores y cancelado |
| Borde | #232A33 | bordes de tarjetas y separadores |

Regla: el color de estado (éxito, aviso, error) siempre va con texto o icono. Nunca va solo.

## Letras
- Titulares: Inter, con respaldo Segoe UI.
- Texto: Inter, con respaldo Segoe UI.
- Tamaños: H1 24px · H2 20px · H3 16px · texto 14px · pequeño 12px.
- Pesos: H1 600 · H2 600 · H3 600 · texto 400 · énfasis 500 o 600.
- Los totales y las cifras de dinero usan 500/600 para que se lean de un vistazo.

## Espacios y formas
- Espacios: múltiplos de 8px (4px solo permitido entre icono y texto). Escala de uso: 8 · 16 · 24 · 32.
- Bordes redondeados: pequeño 6px (botones, campos) · tarjeta 10px · píldora 999px (etiquetas de estado).
- Sombras: muy suaves. En modo claro: 0 1px 2px rgba(15, 23, 42, 0.06). En modo oscuro: casi ninguna, se usan bordes.

## Piezas
- Botón principal: relleno Principal, texto blanco en modo claro (en modo oscuro, texto #052E1F), alto 36px, radio 6px, texto 14px en peso 600. Uno por pantalla.
  - En las acciones de pedido (Aceptar pedido, Rechazar pedido, Validar pago, Ejecutar recomendación) el alto es 44px y el texto 15px, para pulsar sin fallar.
  - Mientras la app trabaja, el botón muestra una ruedita y no se puede pulsar otra vez.
- Botón secundario: fondo Superficie, borde de 1px, texto Texto, alto 36px (44px en pedidos), radio 6px. Acciones destructivas (borrar historial, cancelar pedido): texto y borde Error; al confirmar en la ventana de confirmación, botón relleno Error.
- Campo de texto: alto 36px (el textarea del chat empieza en 72px y crece), radio 6px, borde de 1px, fondo Superficie. Etiqueta arriba en texto suave.
  - Con foco: borde Principal y un halo de 2px alrededor.
  - Con error: borde Error, icono de aviso y un texto corto debajo que explica cómo corregirlo.
- Tarjeta: fondo Superficie, borde de 1px, radio 10px, relleno de 16px, sombra muy suave.
- Iconos: Lucide, de línea, 18px en botones y listas (16px en etiquetas), 20px en el menú lateral. Trazo de 1.75.
- Botón X de la conversación: icono X (Lucide) de 18px en la cabecera del chat o en la fila del chat. Es una acción destructiva: texto y borde Error, y un texto que dice qué hace («Borrar conversación»). Al pulsarlo abre la ventana de confirmación: «¿Borrar la conversación de este número? Se borran los mensajes y los archivos. No se puede deshacer», con botón secundario «Cancelar» y botón relleno Error «Borrar».
- Etiquetas de estado: píldora (999px) con fondo suave y el color del estado en el texto. Ejemplo: «Acciones necesarias» en ámbar, «Pendiente por configurar» en aviso.

## Estados (en todas las pantallas)
- Cargando: esqueleto (barras grises suaves) en las listas y tarjetas mientras cargan; ruedita pequeña dentro del botón que está enviando o guardando.
- Vacío: una frase corta que dice qué falta y, si aplica, un botón para resolverlo. Ejemplos:
  - Bandeja sin chats: «No hay conversaciones abiertas».
  - Historial vacío: «Todavía no hay transacciones».
  - Menú vacío: «Añade tu primer plato» con botón «Añadir plato».
- Error: título corto, una frase que dice qué pasó y cómo se arregla, y botón «Reintentar». Ejemplo: «No se pudo conectar con WhatsApp. Revisa que Kiri esté abierto» y botón «Reintentar».
- Hecho: aviso que desaparece solo a los 4 segundos, abajo a la derecha. Ejemplo: «Ajustes guardados». No tapa botones.

## Responsive (tamaños de ventana)
La app es responsive: se adapta al ancho de la ventana. Se diseña primero para escritorio (Windows), pero ninguna pantalla se rompe ni esconde información al achicar la ventana. Cuando exista la versión de teléfono, la app ocupa el ancho disponible sin rehacer las piezas.

### Puntos de corte
| Ancho de ventana | Cómo se ve |
|---|---|
| 1366px o más (escritorio) | Bandeja de conversaciones en 3 columnas: lista de chats (280–320 px), conversación (flexible, mínimo 480px), panel de datos del cliente y recomendación (320–360 px). |
| 1200–1365px | Igual que escritorio, con la lista de chats en su mínimo y el panel derecho en su mínimo. |
| 1024–1199px | El panel derecho (datos del cliente y recomendación) pasa a pestañas arriba de la conversación; la lista de chats se puede plegar con un botón. No se oculta información. |
| Menos de 1024px | Fuera del tamaño mínimo de la ventana en Windows v1 (1024 × 640 px). El diseño igual usa rejillas que se estiran, para que la versión de teléfono se apoye en ellas. |

### Reglas
- Todo ancho se escribe en porcentaje, flex o rejilla, nunca en píxeles fijos para la página completa. Las únicas medidas fijas son las columnas laterales y el ancho mínimo de la ventana.
- Tablas y listas: si no caben, se hace scroll horizontal dentro de su tarjeta, nunca en la página entera.
- Ventanas emergentes: centradas, ancho máximo 480px, con botón de cerrar y tecla Escape. Si la ventana es más angosta que 520px, la ventana emergente ocupa todo el ancho con margen de 16px y su contenido hace scroll.
- Textos largos (mensajes del chat, nombres, direcciones): cortan de línea; nunca empujan el ancho de la columna.
- Los totales y las acciones de pedido siempre quedan visibles: si el alto de la ventana no alcanza, la barra de acciones del pedido queda fija abajo de la conversación.
- Área de contenido máxima: 1440px centrados en pantallas muy anchas; el fondo del sobrante es Fondo.
- Se prueba cada pantalla nueva a 1024px, 1200px y 1366px de ancho como mínimo, en modo claro y oscuro, antes de darla por terminada.
- En una versión futura habrá versión de teléfono; cuando exista, esta sección se amplía antes de construirla.

## Accesibilidad
- Contraste mínimo de 4,5:1 en el texto.
- Todo funciona con el teclado y el foco se ve.
- El color nunca va solo: siempre con un texto o un icono.
- Los botones principales y de pedido se pueden pulsar sin apuntar con precisión (alto 44px en pedidos).
- Los textos de los mensajes que se envían al cliente se muestran en tamaño 14px como mínimo.

## Nunca
- Degradados, sombras marcadas ni animaciones llamativas.
- Más de una familia de letras.
- Texto gris claro sobre blanco.
- Pinta de chatbot o de app de IA: robots, burbujas moradas, emojis en la interfaz.
- Colores fuertes o infantilizados.
- Funciones importantes escondidas en menús de tres clics.
- Información importante solo por color (por ejemplo, un pedido cancelado solo en rojo sin la palabra «Cancelado»).
- Campos que borran datos sin pedir confirmación.
