// Reglas del pedido. Sin acceso a la página: se prueban con `npm test`.
import { PRODUCTOS, PROMOS } from './catalogo.js';

export const WHATSAPP = '5493704392709';
export const MAXIMO = 20;
export const ENTREGAS = {
  lelong: 'Retiro en Av. González Lelong 1390',
  somacal: 'Retiro en Av. Somacal casi Maradona',
  envio: 'Envío'
};

const porId = new Map(PRODUCTOS.map((p) => [p.id, p]));
export const buscar = (id) => porId.get(id);
export const pesos = (n) => `$ ${String(n).replace(/\B(?=(\d{3})+$)/g, '.')}`;
export const plural = (n) => `${n} ${n === 1 ? 'prenda' : 'prendas'}`;

const esEl = (id, talle) => (r) => r.id === id && r.talle === talle;
const unaLinea = (t) => String(t ?? '').replace(/\s+/g, ' ').trim();

export function agregar(pedido, id, talle, cantidad = 1) {
  if (!buscar(id)?.talles.includes(talle)) return pedido;
  const actual = pedido.find(esEl(id, talle));
  if (actual) return cambiarCantidad(pedido, id, talle, actual.cantidad + cantidad);
  return [...pedido, { id, talle, cantidad: Math.min(cantidad, MAXIMO) }];
}

export function cambiarCantidad(pedido, id, talle, cantidad) {
  if (cantidad < 1) return pedido.filter((r) => !esEl(id, talle)(r));
  return pedido.map((r) => (esEl(id, talle)(r) ? { ...r, cantidad: Math.min(cantidad, MAXIMO) } : r));
}

export const contar = (pedido) => pedido.reduce((n, r) => n + r.cantidad, 0);

export function totales(pedido) {
  let lista = 0;
  let sinPrecio = 0;
  let ahorro = 0;
  const conPromo = {};
  for (const { id, cantidad } of pedido) {
    const { precio, categoria } = buscar(id);
    if (precio === null) {
      sinPrecio += cantidad;
      continue;
    }
    lista += precio * cantidad;
    if (PROMOS[categoria]) (conPromo[categoria] ??= []).push(...Array(cantidad).fill(precio));
  }
  // La promo se aplica primero a las prendas más caras de la categoría.
  for (const [categoria, precios] of Object.entries(conPromo)) {
    const promo = PROMOS[categoria];
    precios.sort((a, b) => b - a);
    for (let i = 0; i + promo.cantidad <= precios.length; i += promo.cantidad) {
      const grupo = precios.slice(i, i + promo.cantidad).reduce((a, b) => a + b, 0);
      ahorro += Math.max(0, grupo - promo.total);
    }
  }
  return { total: lista - ahorro, ahorro, sinPrecio };
}

export function faltantes(pedido, { entrega, localidad }) {
  if (!pedido.length) return ['pedido'];
  if (!Object.hasOwn(ENTREGAS, entrega)) return ['entrega'];
  if (entrega === 'envio' && !unaLinea(localidad)) return ['localidad'];
  return [];
}

export function mensaje(pedido, { nombre, entrega, localidad }) {
  const { total, ahorro, sinPrecio } = totales(pedido);
  const lineas = ['¡Hola, Vrossoc! Quiero hacer este pedido:', ''];
  for (const { id, talle, cantidad } of pedido) {
    const p = buscar(id);
    const precio = p.precio === null ? ' (consultar precio)' : ` (${pesos(p.precio)} c/u)`;
    lineas.push(`• ${cantidad} x ${p.nombre}, talle ${talle}${precio}`);
  }
  lineas.push('');
  if (ahorro) lineas.push(`Promo de vidriera: -${pesos(ahorro)}`);
  if (!sinPrecio) lineas.push(`Total: ${pesos(total)}`);
  else if (total) lineas.push(`Subtotal: ${pesos(total)} + ${plural(sinPrecio)} a consultar`);
  else lineas.push('¿Me pasás los precios?');
  lineas.push(entrega === 'envio' ? `Envío a ${unaLinea(localidad)}` : ENTREGAS[entrega]);
  if (unaLinea(nombre)) lineas.push(`Soy ${unaLinea(nombre)}`);
  return lineas.join('\n');
}

export const enlace = (pedido, datos) =>
  `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(mensaje(pedido, datos))}`;

export function leer(texto) {
  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    return [];
  }
  if (!Array.isArray(datos)) return [];
  return datos.reduce(
    (p, r) => (Number.isInteger(r?.cantidad) && r.cantidad > 0 ? agregar(p, r.id, r.talle, r.cantidad) : p),
    []
  );
}
