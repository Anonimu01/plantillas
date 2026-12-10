# Plantilla profesional de restaurante

Plantilla responsive de restaurante inspirada en una experiencia visual tipo Sandy's, construida con HTML, CSS y JavaScript sin frameworks.

## Incluye
- Página pública con portada, historia, menú, contacto y reservas.
- Catálogo con cuatro productos por fila en escritorio y tarjetas adaptables a móvil.
- Carrusel de promociones insertado después de cada cuatro productos.
- Categorías, galería individual (campo de imagen preparado para ampliación), carrito y pedido por WhatsApp.
- Modo claro y oscuro.
- Panel administrativo en `admin.html` para crear/eliminar productos y anuncios.
- Formulario de solicitud de reserva que envía los datos por WhatsApp.
- Diseño adaptable a escritorio, tablet y móvil.

## Ejecutar
Abre `index.html` en un navegador o sirve la carpeta con cualquier servidor estático.

## Configuración obligatoria antes de publicar
1. Cambia el teléfono de WhatsApp de ejemplo `18090000000` por el número real del restaurante, con código de país y sin símbolos.
2. Sustituye el nombre, correo, textos, precios, imágenes y productos de demostración.
3. Configura dominio y alojamiento HTTPS.
4. Conecta el panel a un backend y base de datos antes de usarlo con varios administradores o clientes.

## Importante sobre esta primera versión
El panel usa `localStorage`: los datos se guardan únicamente en el navegador y dispositivo donde se editan. No es todavía un panel multiusuario ni sincroniza cambios entre dispositivos. El checkout genera un mensaje de WhatsApp; no procesa pagos. Las reservas son solicitudes pendientes, no confirmaciones automáticas. Para producción se necesita autenticación, API/backend, persistencia central, validación de datos y protección de rutas administrativas.

## Personalización
- Colores y temas: variables CSS al inicio de `styles.css`.
- Productos y datos de muestra: `seedProducts` en `app.js`.
- Promociones de muestra: valor inicial de `sabor_ads` en `app.js`.
