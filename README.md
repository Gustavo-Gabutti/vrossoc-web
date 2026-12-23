# Vrossoc Web

Sitio web oficial de **Vrossoc**, enfocado en indumentaria y accesorios masculinos de todo tipo (desde vinchas y medias hasta zapatillas y perfumes). Cuenta con catálogo **minorista** y **mayorista**, canales de contacto diferenciados para cada modalidad y un formulario mayorista protegido con Cloudflare Turnstile y envío de correos mediante Resend.

> **Estado del proyecto:** En desarrollo (dominio definitivo pendiente de configuración).

---

## Tecnologías

- **Frontend:** HTML5, CSS3, JavaScript (ES Modules)
- **Backend / Serverless:** Netlify Functions (`netlify/functions/contact.mjs`)
- **Envío de correos:** [Resend](https://resend.com)
- **Seguridad antispam:** Cloudflare Turnstile + Rate Limiting por IP
- **Automatización y utilidades (Node.js):** `sharp` (optimización de imágenes), `dotenv`, `netlify-cli`, `linkinator`, `lighthouse`

---

## Estructura del proyecto

```text
vrossoc-web/
├── assets/
│   ├── css/                # Estilos del sitio
│   ├── img/                # Imágenes optimizadas e íconos (og, PWA)
│   └── js/                 # Catálogo, pedido y config.js generado
├── netlify/
│   └── functions/
│       └── contact.mjs     # Función serverless para el formulario mayorista
├── scripts/
│   ├── build-config.mjs    # Genera assets/js/config.js desde .env
│   ├── generate-sitemap.mjs# Genera sitemap.xml
│   └── optimize-images.mjs # Optimiza imágenes con sharp
├── .env.example            # Plantilla de variables de entorno
├── .gitignore
├── index.html              # Página principal / catálogo
├── mayorista.html          # Sección y formulario mayorista
├── privacidad.html         # Política de privacidad
├── terminos.html           # Términos y condiciones
├── 404.html                # Página de error 404
├── netlify.toml            # Configuración de despliegue en Netlify
├── package.json
├── robots.txt
├── site.webmanifest
└── sitemap.xml
```

---

## Catálogo y pedidos

- Los productos, talles, precios y promos se editan en `assets/js/catalogo.js`. Cada producto usa la foto `assets/img/productos/<id>.webp`.
- El pedido termina en un mensaje de WhatsApp; sus reglas están en `assets/js/pedido.js` y se prueban con `npm test`.
- El diseño y las decisiones de la demo están en `docs/demo-venta.md`.
