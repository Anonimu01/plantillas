# Instalación y configuración — Sabor & Brasa

Para una instalación autónoma en un servidor con Docker, sigue primero **[INSTALL.md](INSTALL.md)**. Ese método levanta la aplicación y PostgreSQL, conserva la base de datos en un volumen y ejecuta las migraciones al arrancar.

## Instalación manual (sin Docker)

### Requisitos
- Node.js 20 o superior.
- PostgreSQL 14 o superior, accesible desde el servidor.
- HTTPS en el dominio de producción.

### 1. Configurar el entorno
Copia `.env.example` a `.env` y completa:
- `DATABASE_URL`: conexión privada a PostgreSQL.
- `JWT_SECRET`: secreto aleatorio de al menos 32 caracteres.
- `CORS_ORIGIN`: dominio exacto del sitio, sin rutas.
- `ADMIN_EMAIL` y `ADMIN_PASSWORD`: cuenta inicial; contraseña de al menos 14 caracteres.
- Variables Dodo solo cuando la cuenta y el producto estén listos para pruebas.

No publiques `.env`, no coloques secretos en JavaScript del navegador y no reutilices credenciales de demostración en producción. El archivo `.gitignore` ya excluye `.env`.

### 2. Instalar dependencias y preparar PostgreSQL
```bash
npm install
npm run db:migrate
```

El comando aplica, en orden, `database/schema.sql`, `database/backend-migration.sql` y `database/payments-migration.sql`. Registra las migraciones completadas en `app_migrations`, evita repetirlas y revierte la migración actual si ocurre un error. Se puede volver a ejecutar para comprobar el estado.

### 3. Crear el administrador
```bash
npm run admin:create
```

El comando crea o actualiza el administrador indicado en `.env`. Protege esa contraseña y cambia cualquier clave inicial antes de publicar.

### 4. Iniciar y comprobar
```bash
npm run check
npm start
```

El servidor escucha en `PORT` (8080 por defecto). Comprueba `GET /api/health`; la respuesta esperada incluye `status: ok` y `database: connected`.

## Estado real de integración en el código
- El backend Express usa PostgreSQL y contiene rutas de autenticación, catálogo, administración, pedidos, confirmación de recepción, reseñas y configuración.
- El catálogo público de `app.js` solicita `GET /api/products` y `GET /api/categories`; revisa la sección de limitaciones de `BACKEND-INTEGRATION.md` para el comportamiento de respaldo.
- `admin-api.js` autentica contra `/api/admin/login` y utiliza la API para productos, categorías, pedidos, reseñas y resumen. El token administrativo se conserva en `sessionStorage`.
- `checkout.js` registra los pedidos en `POST /api/orders`. El carrito y una copia local del pedido todavía usan `localStorage`; la fuente persistente del pedido es PostgreSQL.
- Las fotografías se guardan actualmente como URL HTTPS en PostgreSQL. Todavía no hay un servicio de carga/almacenamiento permanente de archivos integrado; falta seleccionar e integrar el proveedor de almacenamiento.
- El código contiene `POST /api/checkout` y `POST /api/webhooks/dodo`. El checkout requiere `DODO_API_KEY`, `DODO_PRODUCT_ID`, `DODO_WEBHOOK_SECRET`, `DODO_DOP_TO_USD` y URLs correctas. La presencia del código no demuestra que la cuenta, producto, conversión, eventos y firma del webhook estén validados: falta probarlo con credenciales de prueba y después con autorización para producción.

## Variables Dodo
Consulta `.env.example`. Usa `DODO_ENVIRONMENT=test_mode` para pruebas. Define una tasa RD$ por US$ vigente en `DODO_DOP_TO_USD`; no uses una tasa inventada. Configura en el panel del proveedor el webhook HTTPS:
`https://TU-DOMINIO/api/webhooks/dodo`.

## Pruebas obligatorias antes de vender
1. `npm run check` y `npm run db:migrate`.
2. Inicio de sesión y operaciones CRUD del panel en otro dispositivo.
3. Alta y edición de productos, variantes y galerías; confirmar que Productos y Carta muestran el mismo catálogo.
4. Crear pedido en efectivo y comprobarlo en PostgreSQL y en el panel.
5. Confirmar recepción y publicar una reseña válida.
6. Pago de prueba Dodo: sesión, redirección, webhook válido, webhook inválido, pago aprobado y pago fallido.
7. Verificar imágenes después de reiniciar y desplegar en otro entorno.
8. Revisar móvil, escritorio, HTTPS, copias de seguridad y secretos.

No declarar el producto listo para producción hasta superar estas pruebas. Para distribuirlo, entrega un paquete sin `.env`, contraseñas, claves ni datos personales; el comprador configura sus propias cuentas y servicios.
