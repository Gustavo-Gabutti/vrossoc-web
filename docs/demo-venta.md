# Demo de venta: catálogo con pedido por WhatsApp

Aprobado el 21/12/2026.

## Objetivo

Que el dueño de Vrossoc vea la web y la reconozca como suya. El cliente elige talle, arma un pedido y lo manda en un solo mensaje de WhatsApp.

**Queda afuera:** pago online, stock, panel de carga y publicación. No se muestran testimonios, precios ni promociones que no salgan del local.

## Alternativas

| Opción | A favor | En contra |
|---|---|---|
| **HTML, CSS y JS actuales (elegida)** | Rápida de mostrar, sin build ni servidor | El catálogo se edita en un archivo |
| Next.js, como Vergel | Panel, stock y pagos | Mucho más trabajo antes de tener la venta |
| Solo retocar lo actual | Mínimo esfuerzo | Sigue pareciendo una plantilla |

## Diseño

- **Color:** dos temas. El oscuro es el predeterminado: fondo `#111113`, texto `#F4F3F9` y botones lavanda. El claro usa lavanda `#E8E6F3` de fondo, por la luz de los espejos, y tinta `#111113`. El violeta marca solo estados (filtro, foco y pedido) y el rojo `#B3202E`, los carteles, que son de papel blanco en los dos temas.
- **Cambio de tema:** botón "Ver en claro / Ver en oscuro" en la barra (en el celular, dentro del menú). Queda guardado en el navegador. Los colores están al principio de `styles.css`.
- **Letra:** Cinzel, por el cartel, en títulos; Archivo en el resto. Las dos se sirven desde el sitio.
- **Recurso propio:** el rombo de líneas del logo, dibujado en vector, que se traza al cargar la portada.
- **Orden de la página:** portada con la fachada, carteles de la vidriera, catálogo con filtros, por mayor, locales.

## Reglas del pedido

- Precios conocidos: baggy $22.000; remera $9.000 o 2 por $15.000, combinando talles. El resto va como "Consultá precio".
- El total suma solo lo que tiene precio y avisa si falta confirmar algo.
- Cantidad de 1 a 20 por renglón. El mismo producto con otro talle es otro renglón.
- Entrega: retiro en González Lelong, retiro en Somacal o envío, que pide la localidad.
- El pedido se guarda en el navegador; si está dañado o tiene productos que ya no existen, se descarta esa parte.

## Archivos

| Archivo | Responsabilidad |
|---|---|
| `assets/js/catalogo.js` | Categorías y productos |
| `assets/js/pedido.js` | Reglas puras: agregar, cambiar, total, mensaje, leer lo guardado |
| `assets/js/tienda.js` | Tarjetas, filtros y panel del pedido |
| `assets/js/tema.js` | Aplica el tema guardado antes de pintar |
| `assets/js/main.js` | Menú, botón de tema, cookies y formulario mayorista |
| `tests/pedido.test.mjs` | Pruebas de las reglas (`npm test`) |

## Plan

- [x] Fotos, tipografías y logo
- [x] Reglas del pedido, con las pruebas primero
- [x] Portada, carteles, catálogo y panel
- [x] Mismo estilo en mayorista, legales y 404
- [x] Revisión en navegador: celular, escritorio, teclado y consola

## Casos que hay que cubrir

1. Agregar sin elegir talle: avisa y no agrega.
2. Datos guardados dañados: la página abre con el pedido vacío.
3. Pedido con y sin precios: el total no hace pasar por definitivo un parcial.
4. Nombre o localidad con `&`, `#` o saltos de línea: el mensaje llega entero.
5. Envío sin localidad: avisa antes de abrir WhatsApp.
