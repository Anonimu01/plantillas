# Integración backend — Sabor & Brasa

El panel incorpora un adaptador temporal de navegador y el objeto `window.SaborReviews`. Para producción, configura antes de cargar los scripts:

```html
<script>window.SABOR_CONFIG={apiBaseUrl:"https://TU-DOMINIO/api"};</script>
```

## Contrato REST esperado
- `GET /admin/dashboard`: totales, pedidos pendientes, promedio y reseñas.
- `GET|POST /admin/products`, `PATCH|DELETE /admin/products/:id`.
- `GET|POST /admin/categories`, `PATCH|DELETE /admin/categories/:id`.
- `GET /admin/orders?status=`, `PATCH /admin/orders/:id/status`.
- `POST /orders`: crear pedido con líneas, variedad, precio e imagen elegida.
- `POST /orders/:id/customer-confirmation`: confirmar recepción por el cliente.
- `GET /products/:id/reviews`, `POST /reviews`.
- `PATCH /admin/reviews/:id`: moderar/publicar; `DELETE /admin/reviews/:id`.
- `GET|PATCH /admin/settings`, `GET|POST|PATCH|DELETE /admin/promotions`.

## Reglas de negocio
1. El panel administrativo es el origen de gestión de catálogo, categorías, variantes, promociones y configuración.
2. Cada variante tiene su propia galería; no reutilizar imágenes de otros productos ni duplicar URL dentro de una galería.
3. La línea del carrito identifica producto + variante + URL elegida. Diferentes variantes o fotos son líneas separadas; misma combinación incrementa cantidad.
4. El pedido guarda una copia de nombre, variedad, precio e imagen seleccionada para conservar el histórico.
5. El cliente confirma recepción; solo entonces puede reseñar.
6. Una reseña por línea comprada (índice único en `order_item_id`), estrellas 1–5 y comentario.
7. Promedio calculado únicamente con reseñas publicadas y verificadas.
8. No publicar productos sin imagen principal válida.
9. No mostrar miniaturas rotas ni reemplazarlas con imágenes de otro producto.
10. Los estados permitidos son pendiente, confirmado, preparando, en_camino, entregado y cancelado.
11. Los importes se recalculan y validan en servidor; nunca confiar en el total enviado por el navegador.
12. Proteger rutas admin con autenticación y autorización; validar entradas, limitar solicitudes y registrar cambios.

## Estado y límites
El frontend estático no puede proporcionar autenticación segura, base de datos compartida ni verificar pedidos entre dispositivos. El modo local sirve para desarrollo visual. El SQL está en `database/schema.sql`; implementa el contrato REST y configura HTTPS antes de operar con clientes reales. No almacenes contraseñas ni secretos en JavaScript del navegador.
