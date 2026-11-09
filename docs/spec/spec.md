# Especificación — Frontend (tablero del gerente)

Comportamiento esperado del cliente. Sin detalle de DynamoDB, SQS ni allocate. Fuente de verdad de producto para este repo. Resumen en [`docs/PLANNING.md`](../PLANNING.md).

## Actores

- **Gerente:** pide platos y observa el tablero.
- **API cocina:** HTTP (y opcionalmente WebSocket) ya disponible vía `VITE_KITCHEN_URL` / `VITE_WS_URL`.
- **API bodega:** HTTP ya disponible vía `VITE_PANTRY_URL`.

## Historias y criterios

### F1 — Pedir platos

**Historia:** Como gerente, pido N platos desde el tablero.

**Criterios:**

- Puedo indicar un `count` entero de 1 a 100.
- El cliente envía `POST /orders` con `{ "count": N }` a la URL de cocina.
- El botón de pedido se deshabilita solo mientras dura ese request.
- Cada clic genera una `Idempotency-Key` y la reenvía si la respuesta no llega.

### F2 — Ver preparación

**Historia:** Como gerente, veo lo que está en preparación.

**Criterios:**

- El tablero muestra las órdenes en preparación / estados relevantes.
- Tras la primera carga, las actualizaciones pueden llegar por WebSocket cuando hay `VITE_WS_URL`; el cliente ignora un evento cuyo `id` ya vio.

### F3 — Ver inventario y compras

**Historia:** Como gerente, veo el stock y lo comprado en la plaza.

**Criterios:**

- La primera pintura incluye un `GET /inventory` y un `GET /purchases` a bodega.
- El tablero muestra inventario e historial de compras.

### F4 — Ver historial y recetas

**Historia:** Como gerente, veo pedidos previos y la carta.

**Criterios:**

- La primera pintura incluye un `GET /orders` y un `GET /recipes` a cocina.
- El tablero muestra historial de pedidos y recetas con ingredientes.

### F5 — Una sola pantalla

**Historia:** Como gerente, hago todo desde un solo lugar.

**Criterios:**

- Existe una ruta `/` que concentra pedido, preparación, inventario, compras, historial y recetas.
- No hace falta navegar a otras rutas para la jornada básica de donación.

## Casos de borde (checklist)

| Caso | Resultado esperado |
|------|--------------------|
| `count` fuera de 1–100 | El formulario no envía / valida en cliente |
| APIs aún no disponibles | Error visible; no se asume backend embebido |
| Evento WS con `id` repetido | Se ignora |
| Sin `VITE_WS_URL` (local típico) | Primera pintura por GET; sin refetch periódico obligatorio |
