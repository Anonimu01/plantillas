# Instalar Sabor & Brasa

Este paquete está preparado para instalar la aplicación y PostgreSQL en un servidor propio mediante Docker Compose. No depende de una cuenta de Render ni de las credenciales del desarrollador.

## Requisitos del servidor

- Linux x86_64 o ARM64 compatible con Docker.
- Docker Engine y Docker Compose v2.
- Un dominio y HTTPS configurados mediante un proxy inverso (Caddy, Nginx o el servicio HTTPS del hosting) para producción.
- Puertos y recursos suficientes para ejecutar Node.js y PostgreSQL.

No expongas PostgreSQL a Internet. El servicio de base de datos solo está conectado a la red privada de Docker.

## Instalación rápida

1. Descarga/clona el repositorio en el servidor.
2. Entra en la carpeta del proyecto.
3. Ejecuta:

```bash
sh scripts/install.sh
```

El instalador crea `.env` una sola vez y genera un secreto JWT, una contraseña de base de datos y una contraseña inicial aleatorios. Guarda la contraseña administrativa que imprime: no se vuelve a mostrar. Si ya existe `.env`, no lo sobrescribe.

4. Edita `.env` y configura el dominio, correo y variables que correspondan.
5. Inicia la aplicación:

```bash
docker compose up -d --build
```

La aplicación espera a que PostgreSQL esté saludable, aplica las migraciones pendientes y luego inicia Express. La base de datos persiste en el volumen Docker `sabor_brasa_db`.

6. Crea el administrador inicial (usa el correo y contraseña generados/configurados en `.env`):

```bash
docker compose exec app npm run admin:create
```

Este comando es explícito y no se ejecuta en cada reinicio, para evitar restablecer accidentalmente la contraseña administrativa.

7. Comprueba el estado:

```bash
docker compose ps
docker compose logs -f app
curl http://127.0.0.1:8080/api/health
```

La respuesta de salud debe indicar `status: ok` y `database: connected`.

## Variables de configuración

- `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`: base de datos interna del paquete. No cambies estos valores después de inicializar el volumen sin planificar una migración de credenciales.
- `JWT_SECRET`: secreto privado de firma; mantenerlo fuera de Git.
- `ADMIN_EMAIL`, `ADMIN_PASSWORD`: administrador inicial. Para aplicar un cambio de contraseña, ejecuta `docker compose exec app npm run admin:create`.
- `APP_PORT`: puerto del host (8080 por defecto).
- `PUBLIC_BASE_URL`, `DODO_RETURN_URL`, `CORS_ORIGIN`: URLs del dominio final.
- Variables `DODO_*`: solo después de obtener claves propias y verificar el producto, moneda, conversión y webhook en la cuenta del comprador.

Nunca subas `.env` al repositorio ni incluyas credenciales en un ZIP de distribución.

## HTTPS y dominio

Docker publica la aplicación en el puerto configurado por `APP_PORT`. En producción, coloca un proxy inverso con certificado TLS delante de la aplicación y configura `PUBLIC_BASE_URL`, `DODO_RETURN_URL` y `CORS_ORIGIN` con el dominio HTTPS real. No presentes el puerto HTTP directo como instalación de producción.

## Comandos operativos

```bash
docker compose up -d --build       # instalar/actualizar y arrancar
docker compose ps                  # estado de servicios
docker compose logs -f app         # logs de la aplicación
docker compose exec app npm run check
docker compose exec app npm run db:migrate
docker compose exec app npm run admin:create
docker compose down                # detener sin borrar la base de datos
```

Para hacer una copia de seguridad de PostgreSQL:

```bash
docker compose exec -T db sh -c 'pg_dump -U "$POSTGRES_USER" "$POSTGRES_DB"' > sabor-brasa-backup.sql
```

No uses `docker compose down -v` en producción: elimina el volumen de la base de datos.

## Qué incluye y qué requiere credenciales externas

Incluye la aplicación web, API Express, PostgreSQL, migraciones automáticas, creación del administrador y comprobación de salud. El catálogo, panel y pedidos tienen rutas backend; la instalación no inventa datos ni crea una cuenta de pago.

Dodo Payments ya tiene código de checkout y webhook, pero no se considera activado hasta configurar las credenciales del comprador y superar pruebas reales en modo de prueba. El almacenamiento permanente de fotografías todavía requiere elegir e integrar un proveedor compatible; por ahora se almacenan URLs HTTPS. No se debe usar el disco efímero del contenedor para imágenes de producción.

Antes de vender o desplegar como producción, hay que probar instalación limpia, autenticación, CRUD del catálogo, pedido, persistencia tras reinicio, copias/restauración, HTTPS, Dodo y almacenamiento de imágenes.
