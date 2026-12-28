# Puesta en marcha del backend — Sabor & Brasa

## Requisitos
- Node.js 20 o superior.
- Una base PostgreSQL accesible desde el servidor.
- HTTPS en producción.

## 1. Preparar la base de datos
Ejecuta en orden `database/schema.sql`, `database/backend-migration.sql`, `database/payments-migration.sql`, `database/business-registration-migration.sql` y `database/tenant-isolation-migration.sql` sobre la misma base. Las dos últimas crean el registro de negocios y separan los datos existentes bajo el negocio `principal`.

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
- `POST /api/auth/register`: registra un negocio y crea su usuario administrador.
- `POST /api/admin/login`: entrega token JWT asociado al negocio del usuario.
- `GET /api/admin/me`: valida sesión administrativa.
- `GET /api/products?business=slug` y `GET /api/categories?business=slug`: catálogo público de un negocio. El enlace público es `/tienda/slug`.
- `GET|POST /api/admin/products`, `PATCH|DELETE /api/admin/products/:id`.
- `GET|POST|PATCH|DELETE /api/admin/categories`.
- `POST /api/orders`: crea pedidos, verifica productos y recalcula precios desde PostgreSQL.
- `POST /api/orders/:id/customer-confirmation`: confirma recepción con token.
- `POST /api/reviews`: registra una reseña por línea comprada, solo con pedido entregado.
- `GET /api/admin/orders`, `PATCH /api/admin/orders/:id/status`.
- `GET /api/admin/reviews`, `PATCH|DELETE /api/admin/reviews/:id`.
- `GET /api/admin/dashboard` y `GET|PATCH /api/admin/settings`.

Las rutas `/api/admin/*` requieren `Authorization: Bearer <JWT>` obtenido al iniciar sesión. El token identifica el negocio y las operaciones administrativas filtran por ese identificador. No coloques credenciales de base de datos ni secretos en archivos JavaScript del navegador.

## Alcance y requisitos de despliegue
- El registro crea un negocio, un propietario y una sesión administrativa asociada.
- Productos, categorías, clientes, pedidos, reseñas y ajustes quedan asociados al negocio; el catálogo público usa el slug del negocio.
- Antes de desplegar, ejecuta las cinco migraciones SQL en el orden indicado. Sin ellas, el servidor nuevo no podrá registrar negocios ni aplicar los filtros de separación.
- La base de datos debe estar conectada mediante `DATABASE_URL`; la integración debe probarse con dos negocios distintos antes de considerarla lista para producción.
- El checkout de efectivo registra pedidos en PostgreSQL y verifica que los productos pertenezcan al negocio de la tienda solicitada.
- Dodo Payments permanece desactivado deliberadamente. `/api/checkout` no cobra ni simula pagos; falta integrar la creación real de pagos y validar el webhook con las credenciales de tu cuenta.
- Las pruebas de extremo a extremo requieren una base de datos configurada y un entorno desplegado. No se declara producción lista antes de esas pruebas.