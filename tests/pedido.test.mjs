import test from 'node:test';
import assert from 'node:assert/strict';
import { agregar, cambiarCantidad, contar, enlace, faltantes, leer, mensaje, pesos, totales } from '../assets/js/pedido.js';

const R = 'remera-estampada';
const B = 'baggy-escorpion';
const O = 'bermuda-obsession';
const RETIRO = { nombre: '', entrega: 'lelong', localidad: '' };

test('agregar suma al mismo talle y separa talles distintos', () => {
  let p = agregar([], R, 'M');
  p = agregar(p, R, 'M');
  p = agregar(p, R, 'L');
  assert.deepEqual(p, [{ id: R, talle: 'M', cantidad: 2 }, { id: R, talle: 'L', cantidad: 1 }]);
});

test('agregar no modifica el pedido original e ignora lo que no existe', () => {
  const p = [];
  agregar(p, R, 'M');
  assert.deepEqual(p, []);
  assert.deepEqual(agregar(p, 'no-existe', 'M'), []);
  assert.deepEqual(agregar(p, R, 'XXXL'), []);
  assert.deepEqual(agregar(p, R, ''), []);
});

test('la cantidad va de 1 a 20 y en 0 se quita', () => {
  const p = agregar([], R, 'M');
  assert.equal(cambiarCantidad(p, R, 'M', 99)[0].cantidad, 20);
  assert.deepEqual(cambiarCantidad(p, R, 'M', 0), []);
  assert.equal(agregar(cambiarCantidad(p, R, 'M', 20), R, 'M')[0].cantidad, 20);
});

test('la promo de remeras combina talles', () => {
  const p = agregar(agregar([], R, 'M'), R, 'L');
  assert.deepEqual(totales(p), { total: 15000, ahorro: 3000, sinPrecio: 0 });
  assert.equal(totales(agregar(p, R, 'S')).total, 24000);
});

test('el total avisa cuántas prendas no tienen precio', () => {
  const p = cambiarCantidad(agregar(agregar([], B, '42'), O, 'M'), O, 'M', 3);
  assert.deepEqual(totales(p), { total: 22000, ahorro: 0, sinPrecio: 3 });
  assert.equal(contar(p), 4);
});

test('el mensaje no presenta un total parcial como definitivo', () => {
  const t = mensaje(agregar(agregar([], B, '42'), O, 'M'), RETIRO);
  assert.match(t, /1 x Baggy araña y escorpión, talle 42/);
  assert.match(t, /1 x Bermuda Obsession, talle M \(consultar precio\)/);
  assert.match(t, /Subtotal: \$ 22\.000 \+ 1 prenda a consultar/);
  assert.doesNotMatch(t, /Total:/);
  assert.match(t, /Retiro en Av\. González Lelong 1390/);
});

test('sin ningún precio no se muestra un total en cero', () => {
  assert.doesNotMatch(mensaje(agregar([], O, 'M'), RETIRO), /\$ 0/);
});

test('con todos los precios muestra el total y la promo', () => {
  const t = mensaje(agregar(agregar([], R, 'M'), R, 'L'), RETIRO);
  assert.match(t, /Total: \$ 15\.000/);
  assert.match(t, /promo/i);
});

test('el enlace conserva &, # y saltos de línea', () => {
  const datos = { nombre: 'Ana & Leo #1', entrega: 'envio', localidad: 'El Colorado\n(centro)' };
  const url = new URL(enlace(agregar([], R, 'M'), datos));
  assert.equal(url.host + url.pathname, 'wa.me/5493704392709');
  const t = url.searchParams.get('text');
  assert.equal(t, mensaje(agregar([], R, 'M'), datos));
  assert.match(t, /Ana & Leo #1/);
  assert.match(t, /Envío a El Colorado \(centro\)/);
});

test('el envío pide localidad y el pedido no puede estar vacío', () => {
  const p = agregar([], R, 'M');
  assert.deepEqual(faltantes(p, { ...RETIRO, entrega: 'envio', localidad: '  ' }), ['localidad']);
  assert.deepEqual(faltantes(p, { ...RETIRO, entrega: '' }), ['entrega']);
  assert.deepEqual(faltantes(p, RETIRO), []);
  assert.deepEqual(faltantes([], RETIRO), ['pedido']);
});

test('leer descarta lo dañado o inexistente', () => {
  for (const malo of [null, '', '{', '5', '{"a":1}', '[null]', '[{"id":"x","talle":"M","cantidad":1}]']) {
    assert.deepEqual(leer(malo), []);
  }
  const mezcla = [
    { id: R, talle: 'M', cantidad: 2 },
    { id: R, talle: 'M', cantidad: 1 },
    { id: R, talle: 'L', cantidad: -4 },
    { id: O, talle: 'S', cantidad: '3' }
  ];
  assert.deepEqual(leer(JSON.stringify(mezcla)), [{ id: R, talle: 'M', cantidad: 3 }]);
});

test('pesos usa punto de miles', () => assert.equal(pesos(15000), '$ 15.000'));
