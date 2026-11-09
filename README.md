# Frontend

Planificación y especificación (SDD): [docs/PLANNING.md](docs/PLANNING.md).

Una sola ruta, `/`, con la página Comedor (`DonationPage`).

Este directorio es la raíz del repo de frontend tras un `git subtree split --prefix=frontend`. Las APIs viven en el repo de servicios.

En esa página están:

- El botón de pedido. Se deshabilita solo mientras dura su propio request.
- **Prever N** en la misma tarjeta: usa la cantidad del formulario, muestra cobertura sin plaza (100 sorteos), riesgo de plaza con fallos reales, plaza desconocida cuando no hay evidencia, compras parciales y un lote usable. No promete el menú que va a salir ni inventa una probabilidad de la plaza.
- Órdenes en preparación.
- Inventario.
- Historial de compras.
- Historial de pedidos.
- Recetas con ingredientes.
- **Redactar informe** en la pestaña Cierre: Nova Lite explica fallos y compras a partir de los hechos del día.
- El asistente de la jornada. `proposeOrders` no crea el pedido: el gerente confirma en el panel.

La primera pintura hace un solo `GET /orders`, un solo `GET /inventory`, un solo `GET /purchases` y un solo `GET /recipes`. Lo demás llega por el WebSocket. No hay refetch periódico. El cliente ignora un evento cuyo `id` ya vio. Cada clic genera una `Idempotency-Key` y la reenvía si la respuesta no llega.

## Variables de build

Vite las incrusta al construir. Cambiarlas en el navegador, después del build, no tiene efecto.

- `VITE_KITCHEN_URL` — HTTP API de cocina (local por defecto: `http://localhost:3002`).
- `VITE_PANTRY_URL` — HTTP API de bodega (local por defecto: `http://localhost:3001`).
- `VITE_WS_URL` — WebSocket (`wss://...`). En local queda vacío: no hay API Gateway WebSocket local.
- `VITE_ASSISTANT_URL` — Function URL de `POST /assistant`. En local, por defecto igual que cocina: el proceso `node:http` expone el mismo handler en `/assistant`.

El pipeline las toma de los exports de CloudFormation (`KitchenHttpUrl`, `PantryHttpUrl`, `WebSocketUrl`, `AssistantFunctionUrl`). No se hornean vacías.

El origen que la API admite en local es `http://localhost:8080`.

## Arranque local

Con el backend ya levantado desde `services/` (`docker compose up --build`):

```bash
pnpm run dev
```

o

```bash
docker compose up --build
```

Ambas formas escuchan en `http://localhost:8080` y apuntan por defecto a cocina en el 3002 y bodega en el 3001. El compose del frontend no se une a la red de los servicios: las llamadas salen del navegador a `localhost`.

```bash
pnpm test
pnpm run build
```

## Despliegue AWS

Orden: primero los servicios (bodega, cocina y realtime), luego este frontend (stack `kitchen-frontend`).

Variables de GitHub (vars, no secrets): `AWS_DEPLOY_ROLE_ARN`, `AWS_REGION`. El workflow asume el rol por OIDC, despliega `infra/frontend.yaml`, lee las URLs de CloudFormation, construye con las cuatro `VITE_*`, hace `s3 sync` e invalida CloudFront. Un cambio que solo toca un README no despliega.

Tras el primer deploy, copia el export `FrontendUrl` a `CORS_ORIGINS` del repo de servicios y redespliega bodega y cocina.

El trust del rol debe permitir los dos repos: `repo:ORG/backend:ref:refs/heads/main` y `repo:ORG/frontend:ref:refs/heads/main`.
