(() => {
  'use strict';

  const CONSENT_KEY = 'vrossoc_cookie_consent_v1';
  const cfg = window.VROSSOC_CONFIG || {};

  // Año actual en el footer
  document.querySelectorAll('#year').forEach((el) => {
    el.textContent = String(new Date().getFullYear());
  });

  // 1. Menú mobile
  const navToggle = document.getElementById('navToggle');
  const nav = document.getElementById('nav');

  function setMenuState(open) {
    if (!navToggle || !nav) return;
    navToggle.setAttribute('aria-expanded', String(open));
    navToggle.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
    nav.classList.toggle('is-open', open);
    document.body.classList.toggle('menu-open', open);
  }

  if (navToggle && nav) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMenuState(!isOpen);
    });

    nav.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setMenuState(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && navToggle.getAttribute('aria-expanded') === 'true') {
        setMenuState(false);
        navToggle.focus();
      }
    });
  }

  // 2. Botón flotante de WhatsApp (minorista / mayorista)
  const fabBtn = document.getElementById('fabBtn');
  const fabMenu = document.getElementById('fabMenu');

  function setFabState(open) {
    if (!fabBtn || !fabMenu) return;
    fabBtn.setAttribute('aria-expanded', String(open));
    fabMenu.hidden = !open;
  }

  if (fabBtn && fabMenu) {
    fabBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      const isOpen = fabBtn.getAttribute('aria-expanded') === 'true';
      setFabState(!isOpen);
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#fab')) {
        setFabState(false);
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && fabBtn.getAttribute('aria-expanded') === 'true') {
        setFabState(false);
        fabBtn.focus();
      }
    });
  }

  // 3. Consultas por WhatsApp desde tarjetas de productos
  document.querySelectorAll('.js-consult').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = btn.closest('.product-card');
      const name = card?.dataset.name || 'una prenda';
      const price = card?.dataset.price || '';
      const text = encodeURIComponent(
        `Hola Vrossoc! Quiero consultar disponibilidad y talles de: ${name}${price ? ` (${price})` : ''}.`
      );
      window.open(`https://wa.me/5493704392709?text=${text}`, '_blank', 'noopener,noreferrer');
    });
  });

  // 4. Cookies + Google Analytics 4 condicional
  const cookieBanner = document.getElementById('cookieBanner');
  let analyticsLoaded = false;

  function loadAnalytics() {
    if (analyticsLoaded || !cfg.gaId) return;
    analyticsLoaded = true;

    window.dataLayer = window.dataLayer || [];
    window.gtag = function gtag() {
      window.dataLayer.push(arguments);
    };
    window.gtag('js', new Date());
    window.gtag('config', cfg.gaId, { anonymize_ip: true });

    const script = document.createElement('script');
    script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(cfg.gaId)}`;
    script.async = true;
    document.head.appendChild(script);
  }

  function applyConsent(value) {
    try {
      localStorage.setItem(CONSENT_KEY, value);
    } catch (_) {
      // Ignorar si el almacenamiento está bloqueado
    }
    if (cookieBanner) {
      cookieBanner.hidden = true;
    }
    if (value === 'accepted') {
      loadAnalytics();
    }
  }

  function getSavedConsent() {
    try {
      return localStorage.getItem(CONSENT_KEY);
    } catch (_) {
      return null;
    }
  }

  const savedConsent = getSavedConsent();
  if (savedConsent === 'accepted') {
    loadAnalytics();
  } else if (!savedConsent && cookieBanner) {
    cookieBanner.hidden = false;
  }

  if (cookieBanner) {
    cookieBanner.querySelectorAll('[data-consent]').forEach((btn) => {
      btn.addEventListener('click', () => {
        applyConsent(btn.getAttribute('data-consent'));
      });
    });
  }

  document.querySelectorAll('.js-cookie-prefs').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (cookieBanner) {
        cookieBanner.hidden = false;
        const firstBtn = cookieBanner.querySelector('button');
        if (firstBtn) firstBtn.focus();
      }
    });
  });

  // 5. Inicializar Turnstile y formulario en mayorista.html
  const turnstileEl = document.getElementById('turnstile');
  if (turnstileEl && cfg.turnstileSiteKey) {
    turnstileEl.setAttribute('data-sitekey', cfg.turnstileSiteKey);
  }

  const form = document.getElementById('contactForm');
  if (!form) return;

  const statusEl = document.getElementById('formStatus');
  const phoneRegex = /^[0-9 +()-]{8,20}$/;

  function setFieldError(id, message) {
    const input = document.getElementById(id);
    const err = document.getElementById(`${id}-error`);
    if (input) {
      input.setAttribute('aria-invalid', message ? 'true' : 'false');
    }
    if (err) {
      err.textContent = message || '';
    }
  }

  function validateForm() {
    let valid = true;
    let firstInvalid = null;

    const nombre = form.nombre.value.trim();
    if (nombre.length < 2 || nombre.length > 80) {
      setFieldError('nombre', 'Ingresá tu nombre y apellido (mínimo 2 caracteres).');
      valid = false;
      firstInvalid ??= form.nombre;
    } else {
      setFieldError('nombre', '');
    }

    const telefono = form.telefono.value.trim();
    if (!phoneRegex.test(telefono)) {
      setFieldError('telefono', 'Ingresá un número de WhatsApp válido (ej: 3704 123456).');
      valid = false;
      firstInvalid ??= form.telefono;
    } else {
      setFieldError('telefono', '');
    }

    const ciudad = form.ciudad.value.trim();
    if (!ciudad || ciudad.length > 60) {
      setFieldError('ciudad', 'Indicá tu ciudad o localidad.');
      valid = false;
      firstInvalid ??= form.ciudad;
    } else {
      setFieldError('ciudad', '');
    }

    const tipo = form.tipo.value;
    if (!tipo) {
      setFieldError('tipo', 'Elegí un tipo de consulta.');
      valid = false;
      firstInvalid ??= form.tipo;
    } else {
      setFieldError('tipo', '');
    }

    const mensaje = form.mensaje.value.trim();
    if (mensaje.length < 10 || mensaje.length > 1000) {
      setFieldError('mensaje', 'Escribí un mensaje de entre 10 y 1000 caracteres.');
      valid = false;
      firstInvalid ??= form.mensaje;
    } else {
      setFieldError('mensaje', '');
    }

    if (!form.acepto.checked) {
      setFieldError('acepto', 'Tenés que aceptar la política de privacidad para enviar.');
      valid = false;
      firstInvalid ??= form.acepto;
    } else {
      setFieldError('acepto', '');
    }

    if (firstInvalid) {
      firstInvalid.focus();
    }
    return valid;
  }

  ['nombre', 'telefono', 'ciudad', 'tipo', 'mensaje', 'acepto'].forEach((fieldName) => {
    const el = form.elements[fieldName];
    if (!el) return;
    const evt = el.tagName === 'SELECT' || el.type === 'checkbox' ? 'change' : 'input';
    el.addEventListener(evt, () => {
      if (statusEl) {
        statusEl.textContent = '';
        statusEl.className = 'form__status';
      }
      setFieldError(fieldName, '');
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    const submitBtn = form.querySelector('button[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    if (statusEl) {
      statusEl.textContent = 'Enviando consulta...';
      statusEl.className = 'form__status';
    }

    const turnstileToken = form.querySelector('[name="cf-turnstile-response"]')?.value || '';

    const payload = {
      nombre: form.nombre.value.trim(),
      telefono: form.telefono.value.trim(),
      ciudad: form.ciudad.value.trim(),
      tipo: form.tipo.value,
      mensaje: form.mensaje.value.trim(),
      acepto: form.acepto.checked,
      empresa_web: form.empresa_web.value,
      turnstileToken
    };

    try {
      const res = await fetch(form.action, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.error || 'No se pudo enviar la consulta. Probá de nuevo o escribinos por WhatsApp.');
      }

      form.reset();
      if (window.turnstile && typeof window.turnstile.reset === 'function') {
        window.turnstile.reset();
      }
      if (statusEl) {
        statusEl.textContent = 'Listo, recibimos tu consulta. Te respondemos por WhatsApp o mail.';
        statusEl.className = 'form__status form__status--ok';
      }
    } catch (err) {
      if (statusEl) {
        statusEl.textContent = err.message;
        statusEl.className = 'form__status form__status--err';
      }
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
})();