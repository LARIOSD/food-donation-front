# Tareas — Frontend (tablero del gerente)

Orden de construcción. Cada tarea cierra uno o más criterios de [`spec.md`](spec.md). No incluye trabajo de andamiaje vacío (“crear carpeta `src`”).

## Fase UI

| Id | Tarea | Cierra |
|----|-------|--------|
| FT1 | Ruta única `/` con `DonationPage` y formulario de pedido (`count` 1–100) hacia `POST /orders` con `Idempotency-Key` | F1, F5 |
| FT2 | Panel de órdenes en preparación / estados (GET inicial + WS si hay URL; ignorar `id` repetido) | F2 |
| FT3 | Inventario e historial de compras desde `GET /inventory` y `GET /purchases` | F3 |
| FT4 | Historial de pedidos y lista de recetas desde `GET /orders` y `GET /recipes` | F4 |

**Verificación de fase:** desde el tablero se pide, se ve preparación, inventario, compras, historial y recetas con las APIs configuradas en `VITE_*`.

## Orden resumido

```
FT1 → FT2 → FT3 → FT4
```

Primero el pedido y la cáscara de la pantalla; después preparación; luego lecturas de bodega; al final historial y carta (o en paralelo tras FT1 si las APIs ya responden).
