# Puesta en marcha del backend — Sabor & Brasa

## Requisitos
- Node.js 20 o superior.
- Una base PostgreSQL accesible desde el servidor.
- HTTPS en producción.

## 1. Preparar la base de datos
Ejecuta primero `database/schema.sql` en una base nueva. Después ejecuta `database/backend-migration.sql` sobre esa misma base. La segunda migración agrega el identificador público del pedido y el hash del token de confirmación.

## 2. Configurar variables
Copia `.env.example` a `.env` y completa `DATABASE_URL`, `JWT_SECRET`, `CORS_ORIGIN`, `ADMIN_EMAIL` y `ADMIN_PASSWORD`. Usa una contraseña administrativa larga y un secreto JWT aleatorio de al menos 32 caracteres. No subas `.env` a Git.

## 3. Instalar y crear el administrador
```bash
npm install
node server/create-admin.js
```

## 4. Arrancar
```bash
npm start
```
El servicio escucha en `PORT` (8080 por defecto). Comprueba `GET /api/health`; debe responder `status: ok` y `database: connected`.

## Rutas implementadas
- `POST /api/admin/login`: entrega token JWT.
- `GET /api/admin/me`: valida sesión administrativa.
- `GET /api/products` y `GET /api/categories`: catálogo público.
- `GET|POST /api/admin/products`, `PATCH|DELETE /api/admin/products/:id`.
- `GET|POST|PATCH|DELETE /api/admin/categories`.
- `POST /api/orders`: crea pedidos, verifica productos y recalcula precios desde PostgreSQL.
- `POST /api/orders/:id/customer-confirmation`: confirma recepción con token.
- `POST /api/reviews`: registra una reseña por línea comprada, solo con pedido entregado.
- `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status`.
- `GET /api/admin/reviews`, `PATCH|DELETE /api/admin/reviews/:id`.
- `GET /api/admin/dashboard` y `GET|PATCH /api/admin/settings`.

Las rutas `/api/admin/*` requieren `Authorization: Bearer <JWT>` obtenido al iniciar sesión. No coloques credenciales de base de datos ni secretos en archivos JavaScript del navegador.

## Importante: estado de integración
- El backend está creado, pero la base de datos no está conectada hasta que configures `DATABASE_URL` y ejecutes los dos SQL.
- El checkout de efectivo ya intenta registrar el pedido en `/api/orders`; para funcionar, los productos del carrito deben existir en PostgreSQL y tener sus imágenes HTTPS registradas.
- La interfaz administrativa actual todavía contiene partes del flujo local en `localStorage`; falta migrarla completamente a las rutas autenticadas para que administrar productos, categorías, pedidos y reseñas sea multi-dispositivo.
- El catálogo público todavía debe cargar desde `GET /api/products` en lugar de depender del catálogo local de demostración.
- Dodo Payments permanece desactivado deliberadamente. `/api/checkout` no cobra ni simula pagos; falta integrar la creación real de pagos y validar el webhook con las credenciales de tu cuenta.
- Las pruebas de extremo a extremo requieren una base de datos configurada y un entorno desplegado. No se declara producción lista antes de esas pruebas.