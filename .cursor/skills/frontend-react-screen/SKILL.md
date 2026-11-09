---
name: frontend-react-screen
description: Adds a React + TypeScript screen in a Vite SPA with React Router, typed props, and loading, empty, and error states. Use when the user asks for a page, screen, or route in a React frontend.
---

# Pantalla React

Lee `.cursor/rules/ui/components.mdc` y `.cursor/rules/ui/app.mdc` antes de editar.

## Pasos

1. Declara la ruta en el módulo de rutas existente.
2. Crea la página que compone componentes. Un componente por archivo.
3. Tipa las props con un tipo nombrado. Sin `any`.
4. Cubre carga, vacío y error antes del contenido.
5. Deja el fetch fuera del componente de presentación.
6. No añadas librería de datos, estilos o validación si el pedido no la pide.

## Verificación

La ruta renderiza la página y los tres estados tienen un lugar en la UI.
