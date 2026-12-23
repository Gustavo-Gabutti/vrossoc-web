// Catálogo de la demo. precio: null = "Consultá precio".
// Los precios salen de los carteles de la vidriera; los talles son de muestra.
export const CATEGORIAS = [
  { id: 'conjuntos', nombre: 'Conjuntos' },
  { id: 'bermudas', nombre: 'Bermudas' },
  { id: 'baggys', nombre: 'Baggys' },
  { id: 'remeras', nombre: 'Remeras' },
  { id: 'buzos', nombre: 'Buzos y sweaters' },
  { id: 'gorras', nombre: 'Gorras' }
];

// Promos por categoría: se pueden combinar modelos y talles.
export const PROMOS = {
  remeras: { cantidad: 2, total: 15000 }
};

const LETRAS = ['S', 'M', 'L', 'XL'];
const NUMEROS = ['40', '42', '44', '46'];

export const PRODUCTOS = [
  { id: 'conjunto-more', nombre: 'Conjunto More', categoria: 'conjuntos', precio: null, talles: LETRAS, alt: 'Remera y short negros con la palabra More en letra gótica blanca' },
  { id: 'bermuda-obsession', nombre: 'Bermuda Obsession', categoria: 'bermudas', precio: null, talles: LETRAS, alt: 'Bermuda negra con la palabra Obsession en letras blancas con puntas' },
  { id: 'baggy-escorpion', nombre: 'Baggy araña y escorpión', categoria: 'baggys', precio: 22000, talles: NUMEROS, alt: 'Jeans baggy oscuros con una telaraña, una araña y un escorpión en blanco' },
  { id: 'gorra-bordada', nombre: 'Gorra bordada ángel', categoria: 'gorras', precio: null, talles: ['Único'], alt: 'Gorra negra con un esqueleto alado bordado en dorado y gris' },
  { id: 'bermuda-camuflada', nombre: 'Bermuda camuflada', categoria: 'bermudas', precio: null, talles: LETRAS, alt: 'Bermuda camuflada verde con una frase en letra cursiva blanca' },
  { id: 'remera-estampada', nombre: 'Remera estampada', categoria: 'remeras', precio: 9000, talles: LETRAS, alt: 'Varias remeras negras y blancas con estampas grandes' },
  { id: 'buzo-crudo', nombre: 'Buzo crudo con cierre', categoria: 'buzos', precio: null, talles: LETRAS, alt: 'Buzo color crudo con capucha y cierre negro' },
  { id: 'bermuda-volcy', nombre: 'Bermuda Volcy', categoria: 'bermudas', precio: null, talles: LETRAS, alt: 'Bermuda negra gastada con la palabra Volcy y tachas a los costados' },
  { id: 'baggy-animal-print', nombre: 'Baggy animal print', categoria: 'baggys', precio: 22000, talles: NUMEROS, alt: 'Jeans baggy negros, grises y con estampado de leopardo' },
  { id: 'sweater-tejido', nombre: 'Sweater tejido', categoria: 'buzos', precio: null, talles: LETRAS, alt: 'Sweaters tejidos en bordó, negro, blanco y crudo con dibujos' },
  { id: 'bermuda-gris', nombre: 'Bermuda gris', categoria: 'bermudas', precio: null, talles: LETRAS, alt: 'Bermuda de algodón gris con cordón' },
  { id: 'bermuda-negra', nombre: 'Bermuda negra lisa', categoria: 'bermudas', precio: null, talles: LETRAS, alt: 'Bermuda negra lisa con etiqueta' }
];
