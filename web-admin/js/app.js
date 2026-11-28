const sectionTitles = {
  reportes: 'Dashboard',
  categorias: 'Categorías',
  jugadores: 'Jugadores',
  cuotas: 'Cuotas',
  seguros: 'Seguros',
  carnets: 'Carnets de Liga',
  asistencia: 'Asistencia',
  partidos: 'Partidos y Resultados',
  ia: 'Recordatorio IA',
  usuarios: 'Usuarios'
};

// typeof: si el .js de un módulo todavía no está (llega en otra rama), el panel sigue andando
const sectionRenders = {
  reportes:   typeof renderReportes   === 'function' ? renderReportes   : null,
  categorias: typeof renderCategorias === 'function' ? renderCategorias : null,
  jugadores:  typeof renderJugadores  === 'function' ? renderJugadores  : null,
  cuotas:     typeof renderCuotas     === 'function' ? renderCuotas     : null,
  seguros:    typeof renderSeguros    === 'function' ? renderSeguros    : null,
  carnets:    typeof renderCarnets    === 'function' ? renderCarnets    : null,
  asistencia: typeof renderAsistencia === 'function' ? renderAsistencia : null,
  partidos:   typeof renderPartidos   === 'function' ? renderPartidos   : null,
  ia:         typeof renderIA         === 'function' ? renderIA         : null,
  usuarios:   typeof renderUsuarios   === 'function' ? renderUsuarios   : null
};

let currentSection = 'reportes';

function navigateTo(section) {
  if (!(section in sectionRenders)) return;
  currentSection = section;

  document.querySelectorAll('.nav-item').forEach(a => {
    a.classList.toggle('active', a.dataset.section === section);
  });

  document.getElementById('topbar-title').textContent = sectionTitles[section] || section;
  closeModal();

  if (!sectionRenders[section]) {
    document.getElementById('content-area').innerHTML =
      '<div class="card" style="padding:24px;">Este módulo todavía no está integrado en esta versión.</div>';
    return;
  }

  document.getElementById('content-area').innerHTML = '<div class="loading"><div class="spinner"></div> Cargando...</div>';
  sectionRenders[section]();
}

// Modal helpers
function openModal(title, bodyHtml) {
  document.getElementById('modal-title').textContent = title;
  document.getElementById('modal-body').innerHTML = bodyHtml;
  document.getElementById('modal-overlay').classList.add('active');
}
function closeModal() {
  document.getElementById('modal-overlay').classList.remove('active');
}

// Toast
function showToast(msg, type = 'success') {
  const container = document.getElementById('toast-container');
  const toast = document.createElement('div');
  toast.className = `toast toast-${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

// Confirm inline helper (replaces element content with confirm buttons)
function confirmInline(btnEl, onConfirm) {
  const original = btnEl.outerHTML;
  const parent = btnEl.parentNode;
  const wrapper = document.createElement('span');
  wrapper.innerHTML = `
    <span style="font-size:13px;font-weight:700;color:#c0392b;margin-right:6px;">¿Confirmar?</span>
    <button class="btn btn-sm btn-danger" id="confirm-yes">Sí</button>
    <button class="btn btn-sm btn-secondary" id="confirm-no" style="margin-left:4px;">No</button>
  `;
  parent.replaceChild(wrapper, btnEl);
  wrapper.querySelector('#confirm-yes').addEventListener('click', () => {
    wrapper.innerHTML = '<span class="spinner" style="display:inline-block"></span>';
    onConfirm();
  });
  wrapper.querySelector('#confirm-no').addEventListener('click', () => {
    wrapper.outerHTML = original;
  });
}

// Render table helper
function renderTable(columns, rows, rowFn) {
  if (!rows || rows.length === 0) {
    return `<table><thead><tr>${columns.map(c=>`<th>${c}</th>`).join('')}</tr></thead>
      <tbody><tr class="empty-row"><td colspan="${columns.length}">Sin datos</td></tr></tbody></table>`;
  }
  return `<table>
    <thead><tr>${columns.map(c=>`<th>${c}</th>`).join('')}</tr></thead>
    <tbody>${rows.map(rowFn).join('')}</tbody>
  </table>`;
}

// Init
document.addEventListener('DOMContentLoaded', () => {
  if (!getToken()) {
    window.location.href = 'login.html';
    return;
  }

  const nombre = localStorage.getItem('user_nombre') || 'Admin';
  document.getElementById('user-name-display').textContent = nombre;
  document.getElementById('user-chip').textContent = nombre;

  // Nav click handlers
  document.querySelectorAll('.nav-item').forEach(a => {
    a.addEventListener('click', (e) => {
      e.preventDefault();
      navigateTo(a.dataset.section);
    });
  });

  // Modal close
  document.getElementById('modal-close').addEventListener('click', closeModal);
  document.getElementById('modal-overlay').addEventListener('click', (e) => {
    if (e.target === document.getElementById('modal-overlay')) closeModal();
  });

  // Logout
  document.getElementById('btn-logout').addEventListener('click', () => {
    clearSession();
    window.location.href = 'login.html';
  });

  // Hash routing
  const hash = window.location.hash.replace('#', '');
  const inicio = sectionRenders.reportes ? 'reportes' : 'categorias';
  navigateTo(sectionRenders[hash] ? hash : inicio);
});
