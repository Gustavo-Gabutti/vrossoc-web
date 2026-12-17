// Genera assets/js/config.js SOLO con valores públicos. Los secretos jamás pasan por acá.
import 'dotenv/config';
import { writeFileSync } from 'node:fs';

const publicConfig = {
  siteUrl: process.env.SITE_URL || 'https://www.vrossoc.com.ar',
  gaId: process.env.GA_MEASUREMENT_ID || '',
  turnstileSiteKey: process.env.TURNSTILE_SITE_KEY || ''
};

writeFileSync(
  'assets/js/config.js',
  `// Archivo generado por scripts/build-config.mjs — no editar a mano.\nwindow.VROSSOC_CONFIG = ${JSON.stringify(publicConfig, null, 2)};\n`
);
console.log('✔ config.js generado');