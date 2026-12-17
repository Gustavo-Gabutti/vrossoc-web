const rateStore = new Map();

const ALLOWED_TYPES = new Set(['mayorista', 'minorista', 'otro']);
const PHONE_REGEX = /^[0-9 +()-]{8,20}$/;

function jsonResponse(statusCode, body) {
  return new Response(JSON.stringify(body), {
    status: statusCode,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store'
    }
  });
}

function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getClientIp(request) {
  const nfIp = request.headers.get('x-nf-client-connection-ip');
  if (nfIp) return nfIp.trim();
  const forwarded = request.headers.get('x-forwarded-for');
  if (forwarded) return forwarded.split(',')[0].trim();
  return 'unknown';
}

function isRateLimited(ip, maxRequests, windowMs) {
  const now = Date.now();
  const entry = rateStore.get(ip);

  if (!entry || now - entry.windowStart >= windowMs) {
    rateStore.set(ip, { count: 1, windowStart: now });
    return false;
  }

  if (entry.count >= maxRequests) {
    return true;
  }

  entry.count += 1;
  return false;
}

async function verifyTurnstile(token, secretKey, ip) {
  if (!secretKey) return true;
  if (!token || typeof token !== 'string') return false;

  const formData = new URLSearchParams();
  formData.append('secret', secretKey);
  formData.append('response', token);
  if (ip && ip !== 'unknown') {
    formData.append('remoteip', ip);
  }

  const res = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
    method: 'POST',
    body: formData
  });
  if (!res.ok) return false;
  const data = await res.json();
  return Boolean(data.success);
}

export default async (request) => {
  if (request.method !== 'POST') {
    return jsonResponse(405, { error: 'Método no permitido.' });
  }

  const maxRate = Number.parseInt(process.env.RATE_LIMIT_MAX || '5', 10) || 5;
  const windowMs = Number.parseInt(process.env.RATE_LIMIT_WINDOW_MS || '600000', 10) || 600000;
  const ip = getClientIp(request);

  if (isRateLimited(ip, maxRate, windowMs)) {
    return jsonResponse(429, {
      error: 'Enviaste varias consultas seguidas. Esperá unos minutos o escribinos directo por WhatsApp.'
    });
  }

  let data;
  try {
    data = await request.json();
  } catch (_) {
    return jsonResponse(400, { error: 'Formato de envío inválido.' });
  }

  // Honeypot anti-spam: si viene completo, responder OK silencioso para no alertar al bot
  if (typeof data.empresa_web === 'string' && data.empresa_web.trim().length > 0) {
    return jsonResponse(200, { ok: true });
  }

  const nombre = typeof data.nombre === 'string' ? data.nombre.trim() : '';
  const telefono = typeof data.telefono === 'string' ? data.telefono.trim() : '';
  const ciudad = typeof data.ciudad === 'string' ? data.ciudad.trim() : '';
  const tipo = typeof data.tipo === 'string' ? data.tipo.trim() : '';
  const mensaje = typeof data.mensaje === 'string' ? data.mensaje.trim() : '';
  const acepto = Boolean(data.acepto);
  const turnstileToken = typeof data.turnstileToken === 'string' ? data.turnstileToken.trim() : '';

  if (nombre.length < 2 || nombre.length > 80) {
    return jsonResponse(400, { error: 'Revisá el campo nombre y apellido.' });
  }
  if (!PHONE_REGEX.test(telefono)) {
    return jsonResponse(400, { error: 'Revisá el número de WhatsApp.' });
  }
  if (!ciudad || ciudad.length > 60) {
    return jsonResponse(400, { error: 'Indicá tu ciudad.' });
  }
  if (!ALLOWED_TYPES.has(tipo)) {
    return jsonResponse(400, { error: 'Seleccioná un tipo de consulta válido.' });
  }
  if (mensaje.length < 10 || mensaje.length > 1000) {
    return jsonResponse(400, { error: 'El mensaje debe tener entre 10 y 1000 caracteres.' });
  }
  if (!acepto) {
    return jsonResponse(400, { error: 'Debés aceptar la política de privacidad.' });
  }

  const turnstileOk = await verifyTurnstile(
    turnstileToken,
    process.env.TURNSTILE_SECRET_KEY || '',
    ip
  );
  if (!turnstileOk) {
    return jsonResponse(400, { error: 'No se pudo validar la verificación anti-spam. Recargá e intentá de nuevo.' });
  }

  const resendKey = process.env.RESEND_API_KEY || '';
  const toEmail = process.env.CONTACT_TO_EMAIL || '';
  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'web@vrossoc.com.ar';

  if (resendKey && toEmail) {
    const mailRes = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: `VROSSOC Web <${fromEmail}>`,
        to: [toEmail],
        subject: `[VROSSOC] Consulta ${tipo} — ${nombre} (${ciudad})`,
        html: `
          <h2>Nueva consulta desde la web de VROSSOC</h2>
          <p><strong>Nombre:</strong> ${escapeHtml(nombre)}</p>
          <p><strong>WhatsApp:</strong> ${escapeHtml(telefono)}</p>
          <p><strong>Ciudad:</strong> ${escapeHtml(ciudad)}</p>
          <p><strong>Tipo:</strong> ${escapeHtml(tipo)}</p>
          <p><strong>Mensaje:</strong><br>${escapeHtml(mensaje).replaceAll('\n', '<br>')}</p>
        `
      })
    });

    if (!mailRes.ok) {
      return jsonResponse(502, {
        error: 'Hubo un problema al enviar el correo. Probá escribirnos por WhatsApp.'
      });
    }
  }

  return jsonResponse(200, { ok: true });
};