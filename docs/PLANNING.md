# Planificación — Frontend (tablero del gerente)

Este documento muestra cómo se organizó el trabajo de **frontend** antes de programar. Es la entrada de lectura para un revisor de este repo: se lee solo. El detalle SDD está en [`docs/spec/`](spec/).

Este directorio es la raíz del repo de frontend tras un `git subtree split`. Las APIs de cocina y bodega viven en otro repo; aquí se tratan como cajas negras HTTP/WS configuradas con variables de build.

---

## 1. Problema

El gerente necesita un tablero único para pedir entre 1 y 100 platos y ver el estado de la jornada: lo que está en preparación, el inventario, el historial de compras, el historial de pedidos y las recetas.

No implementa la lógica de allocate, cola ni compra en la plaza. Consume APIs ya desplegadas: cocina para pedidos/órdenes/recetas y bodega para inventario/compras. Las URLs se fijan en build (`VITE_*`).

---

## 2. Especificación

Historias y criterios de aceptación (resumen). Detalle en [`docs/spec/spec.md`](spec/spec.md).

| Id | Historia | Criterio clave |
|----|----------|----------------|
| F1 | Pedir platos | Formulario `count` 1–100; `POST /orders` a cocina; botón deshabilitado solo durante su request |
| F2 | Ver preparación | Órdenes en preparación / estados visibles en el tablero |
| F3 | Ver bodega | Inventario y historial de compras desde bodega |
| F4 | Ver historial y carta | Historial de pedidos y lista de recetas desde cocina |
| F5 | Una sola pantalla | Ruta única `/` con todo lo anterior |

---

## 3. Decisiones

Cada decisión tiene un porqué. Detalle en [`docs/spec/plan.md`](spec/plan.md).

| Decisión | Por qué |
|----------|---------|
| Una ruta `/` (`DonationPage`) | El gerente necesita un tablero, no un flujo multipágina |
| URLs en `VITE_KITCHEN_URL`, `VITE_PANTRY_URL`, `VITE_WS_URL` | El frontend no conoce el despliegue interno; solo orígenes HTTP/WS |
| Primera pintura: un GET por recurso (órdenes, inventario, compras, recetas) | Evitar refetch periódico; el resto llega por WebSocket cuando hay `VITE_WS_URL` |
| `Idempotency-Key` por clic de pedido | Reenviar la misma clave si la respuesta no llega, sin duplicar el lote a ciegas |
| Cocina y bodega como cajas negras | Este repo se revisa y despliega solo; no depende de abrir el código de servicios |

```mermaid
sequenceDiagram
  participant Gerente
  participant UI as DonationPage
  participant Cocina as Cocina_HTTP
  participant Bodega as Bodega_HTTP

  Gerente->>UI: abrir /
  UI->>Cocina: GET /orders GET /recipes
  UI->>Bodega: GET /inventory GET /purchases
  Gerente->>UI: pedir N platos
  UI->>Cocina: POST /orders count
  Cocina-->>UI: created queued
  Note over UI: estados por WS o lectura posterior
  UI-->>Gerente: preparación inventario compras historial recetas
```

---

## 4. Orden de tareas

Lista verificable en [`docs/spec/tasks.md`](spec/tasks.md).

1. Ruta `/` y formulario de pedido hacia cocina (cierra F1, F5).
2. Panel de preparación / estados (cierra F2).
3. Inventario e historial de compras (cierra F3).
4. Historial de pedidos y recetas (cierra F4).

Cada tarea apunta al criterio `F*` que la cierra. No hay tareas del tipo “crear carpeta `src`”.
