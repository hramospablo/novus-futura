/* ============================================
   Novus Futura — Script
   ============================================ */

// Año dinámico en el footer
document.getElementById('anio').textContent = new Date().getFullYear();

// ---------- Artículos ----------
//
// Mientras este array esté vacío, la web muestra "Primer artículo próximamente".
// Al añadir artículos, se activan automáticamente el buscador, los filtros
// y (si hay alguno con destacado: true) la sección "Destacados".
//
// Formato de cada artículo:
// {
//   titulo: 'Título del artículo',
//   tipo: 'deep-dive',            // 'deep-dive' | 'perspectiva'
//   tags: ['historia', 'tecnología'],
//   fecha: '2027-01-12',          // AAAA-MM-DD
//   resumen: 'Resumen en una o dos frases.',
//   url: 'https://novusfutura.substack.com/p/slug-del-articulo',
//   destacado: false              // true para mostrarlo en "Destacados"
// }
//
// PENDIENTE: cuando el catálogo crezca, sustituir este array por la lectura del
// feed RSS de Substack. Al insertar contenido externo con innerHTML hay que
// tratarlo antes (escapar HTML o construir los nodos con textContent) para
// evitar inyección de código.

const articulos = [];

const hayArticulos = articulos.length > 0;

const proximamente = document.getElementById('proximamente');
const bloqueArticulos = document.getElementById('bloque-articulos');
const seccionDestacados = document.getElementById('destacados');
const grid = document.getElementById('grid-articulos');
const gridDestacados = document.getElementById('grid-destacados');
const sinResultados = document.getElementById('sin-resultados');
const inputBuscar = document.getElementById('buscar');
const botonesFiltro = document.querySelectorAll('.filtro-btn');

let filtroActivo = 'todos';

const etiquetasTipo = {
  'deep-dive': 'Deep Dive',
  'perspectiva': 'Perspectiva'
};

function formatearFecha(iso) {
  const fecha = new Date(iso + 'T00:00:00');
  return fecha.toLocaleDateString('es-ES', { day: '2-digit', month: 'short', year: 'numeric' });
}

function tarjetaHTML(a) {
  return `
    <a class="tarjeta-articulo" href="${a.url}" target="_blank" rel="noopener">
      <div class="tarjeta-meta">
        <span class="tarjeta-tipo">${etiquetasTipo[a.tipo]}</span>
        <span>·</span>
        <time datetime="${a.fecha}">${formatearFecha(a.fecha)}</time>
      </div>
      <h3>${a.titulo}</h3>
      <p class="tarjeta-resumen">${a.resumen}</p>
      <div class="tarjeta-tags">
        ${a.tags.map(t => `<span>${t}</span>`).join('')}
      </div>
    </a>
  `;
}

function renderDestacados() {
  const destacados = articulos.filter(a => a.destacado);
  seccionDestacados.hidden = destacados.length === 0;
  gridDestacados.innerHTML = destacados.map(tarjetaHTML).join('');
}

function renderArticulos() {
  const termino = inputBuscar.value.trim().toLowerCase();

  const filtrados = articulos.filter(a => {
    const coincideTipo = filtroActivo === 'todos' || a.tipo === filtroActivo;
    if (!coincideTipo) return false;

    if (!termino) return true;

    const enTitulo = a.titulo.toLowerCase().includes(termino);
    const enResumen = a.resumen.toLowerCase().includes(termino);
    const enTags = a.tags.some(t => t.toLowerCase().includes(termino));

    return enTitulo || enResumen || enTags;
  });

  if (filtrados.length === 0) {
    grid.innerHTML = '';
    sinResultados.hidden = false;
    return;
  }

  sinResultados.hidden = true;
  grid.innerHTML = filtrados.map(tarjetaHTML).join('');
}

if (hayArticulos) {
  proximamente.hidden = true;
  bloqueArticulos.hidden = false;

  inputBuscar.addEventListener('input', renderArticulos);

  botonesFiltro.forEach(btn => {
    btn.addEventListener('click', () => {
      botonesFiltro.forEach(b => b.classList.remove('is-active'));
      btn.classList.add('is-active');
      filtroActivo = btn.dataset.filtro;
      renderArticulos();
    });
  });

  renderDestacados();
  renderArticulos();
}
