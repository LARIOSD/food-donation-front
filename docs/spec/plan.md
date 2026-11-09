# Plan técnico — Frontend (tablero del gerente)

Límites del cliente, contratos consumidos y decisiones. Cumple [`spec.md`](spec.md). Resumen en [`docs/PLANNING.md`](../PLANNING.md).

## Paquete

| Paquete | Puerto local | Responsabilidad |
|---------|--------------|-----------------|
| este repo (Vite + React) | 8080 | Tablero del gerente en `/` |

Las APIs de cocina y bodega se asumen ya levantadas o desplegadas. Este repo no incluye su compose ni su código.

## Superficie de UI

- Ruta única `/` → `DonationPage`.
- Formulario de pedido (`count`).
- Órdenes en preparación.
- Inventario.
- Historial de compras.
- Historial de pedidos.
- Recetas con ingredientes.

```mermaid
flowchart LR
  UI[DonationPage :8080]
  Kitchen[Cocina_HTTP]
  Pantry[Bodega_HTTP]
  WS[WebSocket_opcional]
  UI -->|POST /orders GET /orders GET /recipes| Kitchen
  UI -->|GET /inventory GET /purchases| Pantry
  WS -.->|eventos de orden| UI
```

## Variables de build

Vite las incrusta al construir:

- `VITE_KITCHEN_URL` — HTTP de cocina (local por defecto `http://localhost:3002`).
- `VITE_PANTRY_URL` — HTTP de bodega (local por defecto `http://localhost:3001`).
- `VITE_WS_URL` — WebSocket; en local puede quedar vacío.
- `VITE_ASSISTANT_URL` — opcional para asistente; no es criterio F1–F5.

## Contratos consumidos (vista cliente)

| Llamada | Destino | Uso en UI |
|---------|---------|-----------|
| `POST /orders` `{ count }` + header `Idempotency-Key` | cocina | Pedido |
| `GET /orders` | cocina | Historial / estados |
| `GET /recipes` | cocina | Carta |
| `GET /inventory` | bodega | Stock |
| `GET /purchases` | bodega | Historial de compras |
| WebSocket (si hay URL) | cocina/realtime | Actualizaciones sin polling |

No se documenta allocate, DynamoDB ni SQS: el frontend no los invoca.

## Decisiones (con porqué)

| Decisión | Motivo |
|----------|--------|
| Una ruta `/` | Un tablero; cumple F5 |
| Primera pintura: un GET por recurso | Menos ruido; el resto por WS cuando existe |
| Sin refetch periódico obligatorio | Evitar carga artificial cuando hay eventos |
| `Idempotency-Key` por clic | Reintento seguro del mismo pedido |
| URLs solo por `VITE_*` | Despliegue independiente del repo de servicios |

## Qué queda fuera de este plan

- Implementación de cocina/bodega (otro repo).
- Analítica, previsión de lote y asistente: no son criterios F1–F5; no bloquean el tablero básico de donación.
