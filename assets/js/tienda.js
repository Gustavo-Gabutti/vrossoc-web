import { CATEGORIAS, PRODUCTOS, PROMOS } from './catalogo.js';
import { MAXIMO, agregar, buscar, cambiarCantidad, contar, enlace, faltantes, leer, pesos, plural, totales } from './pedido.js';

const CLAVE = 'vrossoc_pedido_v1';
const $ = (id) => document.getElementById(id);

function crear(etiqueta, clase, props = {}, ...hijos) {
  const { datos, aria, ...resto } = props;
  const n = Object.assign(document.createElement(etiqueta), resto);
  if (clase) n.className = clase;
  Object.assign(n.dataset, datos);
  for (const [k, v] of Object.entries(aria ?? {})) n.setAttribute(`aria-${k}`, v);
  n.append(...hijos);
  return n;
}

// ───── Estado ─────
let pedido = [];
try {
  pedido = leer(localStorage.getItem(CLAVE));
} catch {
  // Sin almacenamiento el pedido dura lo que dura la página
}

function guardar(nuevo) {
  pedido = nuevo;
  try {
    localStorage.setItem(CLAVE, JSON.stringify(pedido));
  } catch {
    // Ídem
  }
  $('aviso').textContent = '';
  $('aviso').classList.remove('aviso--error');
  pintarPedido();
}

// ───── Catálogo ─────
const textoPromo = ({ cantidad, total }) => `${cantidad} por ${pesos(total)}`;

function tarjeta(p, i) {
  const talles = crear('fieldset', 'talles');
  talles.append(crear('legend', 'sr', { textContent: `Talle de ${p.nombre}` }));
  for (const t of p.talles) {
    const radio = crear('input', 'sr', { type: 'radio', name: `talle-${p.id}`, value: t, checked: p.talles.length === 1 });
    talles.append(crear('label', 'talle', {}, radio, crear('span', '', { textContent: t })));
  }
  const estado = crear('p', 'prenda__estado', { aria: { live: 'polite' } });
  const boton = crear('button', 'btn btn--tinta', { type: 'button', textContent: 'Agregar', aria: { label: `Agregar ${p.nombre} al pedido` } });
  boton.addEventListener('click', () => {
    const elegido = talles.querySelector('input:checked');
    talles.classList.toggle('talles--falta', !elegido);
    if (!elegido) {
      estado.textContent = 'Elegí un talle';
      talles.querySelector('input').focus();
      return;
    }
    const antes = contar(pedido);
    guardar(agregar(pedido, p.id, elegido.value));
    estado.textContent = contar(pedido) > antes ? 'Listo, está en tu pedido' : `Hasta ${MAXIMO} por talle`;
  });
  talles.addEventListener('change', () => {
    talles.classList.remove('talles--falta');
    estado.textContent = '';
  });

  const precio = crear('p', 'prenda__precio', { textContent: p.precio === null ? 'Consultá precio' : pesos(p.precio) });
  if (p.precio === null) precio.classList.add('prenda__precio--consulta');
  if (PROMOS[p.categoria]) precio.append(crear('span', 'prenda__promo', { textContent: textoPromo(PROMOS[p.categoria]) }));

  return crear('li', 'prenda', { datos: { categoria: p.categoria } },
    crear('div', 'prenda__foto', {},
      crear('img', '', { loading: i < 4 ? 'eager' : 'lazy', width: 640, height: 800, alt: p.alt, src: `/assets/img/productos/${p.id}.webp` })),
    crear('h3', 'prenda__nombre', { textContent: p.nombre }), precio, talles, boton, estado);
}

const grilla = $('grilla');
grilla.replaceChildren(...PRODUCTOS.map(tarjeta));

const filtros = $('filtros');
function filtrar(categoria) {
  let visibles = 0;
  for (const li of grilla.children) {
    li.hidden = Boolean(categoria) && li.dataset.categoria !== categoria;
    if (!li.hidden) visibles += 1;
  }
  for (const b of filtros.children) b.setAttribute('aria-pressed', String(b.dataset.filtro === categoria));
  $('cuantos').textContent = visibles === 1 ? '1 modelo' : `${visibles} modelos`;
}
for (const c of [{ id: '', nombre: 'Todo' }, ...CATEGORIAS]) {
  filtros.append(crear('button', 'filtro', { type: 'button', textContent: c.nombre, datos: { filtro: c.id }, onclick: () => filtrar(c.id) }));
}
filtrar('');
document.querySelectorAll('a[data-ver]').forEach((a) => a.addEventListener('click', () => filtrar(a.dataset.ver)));

// ───── Panel del pedido ─────
const panel = $('panel');
const form = $('formPedido');
const datos = () => Object.fromEntries(['nombre', 'entrega', 'localidad'].map((k) => [k, form.elements[k].value]));

function renglon({ id, talle, cantidad }) {
  const p = buscar(id);
  const cambiar = (n, accion) => {
    guardar(cambiarCantidad(pedido, id, talle, n));
    // Al redibujar se pierde el foco: vuelve al mismo botón o al panel
    const mismo = [...$('renglones').querySelectorAll('button')].find((b) => b.dataset.clave === `${id}|${talle}|${accion}` && !b.disabled);
    (mismo ?? $('tituloPedido')).focus();
  };
  const boton = (texto, accion, n, etiqueta, disabled = false) =>
    crear('button', 'paso', { type: 'button', textContent: texto, disabled, datos: { clave: `${id}|${talle}|${accion}` }, aria: { label: `${etiqueta} ${p.nombre}, talle ${talle}` }, onclick: () => cambiar(n, accion) });
  return crear('li', 'renglon', {},
    crear('img', 'renglon__foto', { src: `/assets/img/productos/${id}.webp`, alt: '', width: 64, height: 80 }),
    crear('div', 'renglon__info', {},
      crear('p', 'renglon__nombre', { textContent: p.nombre }),
      crear('p', 'renglon__detalle', { textContent: `Talle ${talle} · ${p.precio === null ? 'consultar precio' : `${pesos(p.precio)} c/u`}` })),
    crear('div', 'pasos', {},
      boton('−', 'menos', cantidad - 1, cantidad === 1 ? 'Quitar' : 'Restar uno a'),
      crear('span', 'pasos__n', { textContent: cantidad }),
      boton('+', 'mas', cantidad + 1, 'Sumar uno a', cantidad >= MAXIMO)));
}

function pintarPedido() {
  const n = contar(pedido);
  $('cuenta').textContent = n;
  $('cuenta').hidden = n === 0;
  $('abrirPedido').setAttribute('aria-label', n ? `Ver pedido, ${plural(n)}` : 'Ver pedido, vacío');
  $('vacio').hidden = n > 0;
  form.hidden = n === 0;
  $('renglones').replaceChildren(...pedido.map(renglon));

  const { total, ahorro, sinPrecio } = totales(pedido);
  $('ahorro').hidden = !ahorro;
  $('ahorro').textContent = `Promo de vidriera: ahorrás ${pesos(ahorro)}`;
  $('totalNombre').textContent = sinPrecio && total ? 'Subtotal' : 'Total';
  $('totalValor').textContent = total ? pesos(total) : 'A consultar';
  $('totalNota').hidden = !(sinPrecio && total);
  $('totalNota').textContent = `Falta sumar ${plural(sinPrecio)} con precio a consultar.`;
}

function pintarEntrega() {
  const envio = form.elements.entrega.value === 'envio';
  $('campoLocalidad').hidden = !envio;
  form.elements.localidad.required = envio;
}

$('abrirPedido').addEventListener('click', () => {
  panel.showModal();
  $('tituloPedido').focus();
});
panel.querySelectorAll('[data-cerrar]').forEach((b) => b.addEventListener('click', () => panel.close()));
panel.addEventListener('click', (e) => {
  if (e.target === panel) panel.close();
});
$('vaciar').addEventListener('click', () => {
  guardar([]);
  $('tituloPedido').focus();
});
form.addEventListener('change', pintarEntrega);

const AVISOS = { entrega: 'Elegí cómo lo recibís.', localidad: 'Escribí a qué localidad lo enviamos.' };
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const [falta] = faltantes(pedido, datos());
  const aviso = $('aviso');
  aviso.classList.toggle('aviso--error', Boolean(falta));
  if (falta) {
    aviso.textContent = AVISOS[falta] ?? '';
    const campo = form.elements[falta];
    (campo instanceof RadioNodeList ? campo[0] : campo)?.focus();
    return;
  }
  window.open(enlace(pedido, datos()), '_blank', 'noopener,noreferrer');
  aviso.textContent = 'Abrimos WhatsApp con tu pedido escrito. Falta que toques enviar.';
});

pintarPedido();
pintarEntrega();
