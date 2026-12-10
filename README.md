# Sabor & Brasa

Aplicación web de restaurante con frontend responsive, API Node.js/Express y persistencia PostgreSQL. Se puede instalar en un servidor propio con Docker Compose, sin depender de las cuentas del desarrollador ni de Render.

## Instalación en servidor

Consulta **[INSTALL.md](INSTALL.md)** y ejecuta:

```bash
sh scripts/install.sh
```

El instalador genera un archivo `.env` local con secretos aleatorios. Revisa el dominio y la configuración, y luego inicia el paquete:

```bash
docker compose up -d --build
docker compose exec app npm run admin:create
```

La aplicación queda disponible en `http://SERVIDOR:8080` para la primera comprobación. Para producción configura HTTPS con un proxy inverso y actualiza las URLs de `.env`.

## Arquitectura incluida

- Frontend público responsive servido por Express.
- API REST para catálogo, categorías, autenticación administrativa, pedidos, reseñas y panel.
- PostgreSQL 16 en un volumen persistente de Docker.
- Migraciones automáticas al iniciar el contenedor.
- Healthchecks de base de datos y aplicación.
- Secretos y credenciales configurables por instalación, fuera del repositorio.

## Desarrollo local sin Docker

Requiere Node.js 20+ y PostgreSQL 14+. Copia `.env.example` a `.env`, configura `DATABASE_URL`, instala dependencias con `npm install`, ejecuta `npm run db:migrate`, crea el administrador con `npm run admin:create` y arranca con `npm start`.

## Integraciones que requieren cuenta del comprador

Dodo Payments tiene código de checkout y webhook, pero requiere credenciales propias, configuración del producto y validación de eventos y firma en modo de prueba antes de habilitar pagos reales. Las fotografías todavía se guardan como URLs HTTPS; la carga a almacenamiento permanente externo no está integrada y debe completarse antes de producción si el administrador necesita subir imágenes desde el panel.

No incluyas el archivo `.env`, claves privadas, contraseñas ni datos reales en un ZIP de distribución. Cada comprador debe configurar sus propias cuentas y credenciales.

## Documentación

- [Instalación completa](INSTALL.md)
- [Configuración del backend](BACKEND-SETUP.md)
- [Integración frontend/API y limitaciones conocidas](BACKEND-INTEGRATION.md)
