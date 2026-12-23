// Va en el <head> y sin defer: así el tema claro se aplica antes de pintar.
// Oscuro es el predeterminado y no necesita JavaScript.
try {
  if (localStorage.getItem('vrossoc_tema_v1') === 'claro') document.documentElement.dataset.tema = 'claro';
} catch {
  // Sin almacenamiento queda el oscuro
}
