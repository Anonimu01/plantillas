# Integración frontend y backend — Sabor & Brasa

La instalación Docker sirve el frontend y la API desde el mismo servidor Express y usa rutas relativas `/api`; por eso, en la instalación estándar, el sitio y el backend deben publicarse bajo el mismo dominio HTTPS.

## Catálogo público
`app.js` solicita `GET /api/products` y `GET /api/categories`. La API obtiene los productos activos, sus categorías, variantes y galerías desde PostgreSQL. El frontend conserva un catálogo local de demostración como respaldo si la API no responde; ese comportamiento debe desactivarse o limitarse al modo de desarrollo antes de producción para no presentar datos ficticios como inventario real.

## Panel administrativo
`admin-api.js` autentica con `POST /api/admin/login`, valida sesión con `GET /api/admin/me` y usa estas rutas protegidas:
- `GET|POST /api/admin/products`, `PATCH|DELETE /api/admin/products/:id`.
- `GET|POST /api/admin/categories`, `DELETE /api/admin/categories/:id`.
- `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status`.
- `GET /api/admin/reviews`, `PATCH|DELETE /api/admin/reviews/:id`.
- `GET /api/admin/dashboard`.

El token se conserva en `sessionStorage`. Las rutas de configuración `GET|PATCH /api/admin/settings` existen en el backend, pero todavía no están expuestas en la interfaz administrativa revisada.

## Pedidos y carrito
`checkout.js` envía el pedido a `POST /api/orders`. El servidor vuelve a consultar productos y precios, valida variantes e imágenes permitidas y guarda el pedido y sus líneas en PostgreSQL. El carrito permanece en el navegador; la copia de pedido en `localStorage` sirve al flujo local, no sustituye el registro del servidor.

El cliente confirma recepción con `POST /api/orders/:id/customer-confirmation`. Las reseñas se registran en `POST /api/reviews` y solo se admiten para líneas de pedidos entregados, con token de confirmación.

## Pagos Dodo
El frontend crea primero el pedido y luego solicita `POST /api/checkout`. El backend crea una sesión con Dodo si las variables están configuradas y el pedido sigue pendiente. El webhook `POST /api/webhooks/dodo` verifica firma y antigüedad antes de actualizar el estado.

Esta ruta está implementada en el código, pero debe validarse con la documentación y las credenciales vigentes de la cuenta Dodo: formato de firma, eventos reales, producto, moneda, importe, tasa de conversión y URL de retorno. No activar cobros reales antes de completar las pruebas.

## Fotografías
El backend valida que las imágenes sean URL HTTPS y guarda esas direcciones y galerías en PostgreSQL. Aún no existe carga de archivos ni almacenamiento de objetos integrado. Se necesita elegir un proveedor compatible con el modelo de distribución del producto y añadir sus credenciales de servidor; no guardar archivos en una carpeta efímera del hosting como solución de producción.

## Límites y trabajo pendiente
1. Desactivar el respaldo de productos ficticios al usar `NODE_ENV=production`.
2. Integrar un proveedor de almacenamiento permanente de imágenes y una interfaz de carga en el panel.
3. Exponer la configuración del restaurante que ya tiene rutas backend.
4. Verificar el flujo completo de pedidos y reseñas con PostgreSQL real.
5. Verificar Dodo en modo de prueba y luego en producción.
6. Ejecutar pruebas de escritorio, móvil, seguridad, restauración y despliegue limpio.

No almacenar claves privadas en el frontend ni incluirlas en el ZIP distribuible.
