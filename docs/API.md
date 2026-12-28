# API · Cómo se hablan el frontend y el backend

> Cada ruta, qué recibe y qué devuelve. La IA no crea rutas que no estén aquí sin proponerlas antes.

## El formato de siempre
Bien:
```json
{ "data": { }, "error": null }
```
Con error:
```json
{ "data": null, "error": { "code": "NOT_FOUND", "message": "No existe" } }
```

## Rutas
### [GET /api/recurso]
- Login: [sí / no]
- Quién puede: [rol]
- Recibe: [parámetros]
- Devuelve: [ejemplo]
- Errores: [códigos]

### [POST /api/recurso]
- Login: [sí / no]
- Recibe: { "[campo]": "[ejemplo]" }
- Valida: [reglas]
- Devuelve: [ejemplo]
