async function renderCategorias() {
  const area = document.getElementById('content-area');
  try {
    const cats = await apiFetch('/categorias');
    area.innerHTML = `
      <div class="section-header">
        <h2>Categorías (${cats.length})</h2>
        <button class="btn btn-primary" id="btn-nueva-cat">+ Nueva categoría</button>
      </div>
      <div class="card">
        <div class="table-wrap">
          ${renderTable(
            ['Nombre','Nacimientos','Cuota mensual','Entrenador','Jugadores','Acciones'],
            cats,
            c => `<tr>
              <td><strong>${c.nombre}</strong></td>
              <td>${c.anioNacimientoDesde} – ${c.anioNacimientoHasta}</td>
              <td>${formatPeso(c.montoCuota)}</td>
              <td>${c.entrenadorNombre || '<span style="color:var(--text-muted)">Sin asignar</span>'}</td>
              <td>${badge(c.cantJugadores + ' activos', {'0 activos':'badge-gris'})||c.cantJugadores}</td>
              <td>
                <button class="btn btn-sm btn-secondary btn-edit-cat" data-id="${c.id}">✏️ Editar</button>
                <button class="btn btn-sm btn-danger btn-del-cat" data-id="${c.id}" style="margin-left:6px">🗑️</button>
              </td>
            </tr>`
          )}
        </div>
      </div>`;

    document.getElementById('btn-nueva-cat').addEventListener('click', () => abrirModalCategoria());

    area.querySelectorAll('.btn-edit-cat').forEach(btn => {
      btn.addEventListener('click', () => abrirModalCategoria(cats.find(c => String(c.id) === btn.dataset.id)));
    });

    area.querySelectorAll('.btn-del-cat').forEach(btn => {
      btn.addEventListener('click', () => confirmInline(btn, async () => {
        try {
          await apiFetch(`/categorias/${btn.dataset.id}`, { method: 'DELETE' });
          showToast('Categoría desactivada');
        } catch (e) { showToast(e.message, 'error'); }
        renderCategorias();
      }));
    });
  } catch (err) {
    area.innerHTML = `<div class="alert alert-warning">⚠️ ${err.message}</div>`;
  }
}

async function abrirModalCategoria(cat = null) {
  const titulo = cat ? 'Editar categoría' : 'Nueva categoría';
  const anio = new Date().getFullYear();

  // Entrenadores disponibles para asignar a la categoría
  let entrenadores = [];
  try { entrenadores = await apiFetch('/usuarios?rol=entrenador'); } catch {}
  const entOpts = entrenadores.map(e =>
    `<option value="${e.id}" ${cat?.entrenadorId === e.id ? 'selected' : ''}>${e.nombre}</option>`).join('');

  openModal(titulo, `
    <form id="form-cat">
      <div class="form-grid">
        <div class="field form-group-full">
          <label>Nombre *</label>
          <input name="nombre" required value="${cat?.nombre || ''}">
        </div>
        <div class="field">
          <label>Año nacimiento (desde) *</label>
          <input type="number" name="anioDesde" required value="${cat?.anioNacimientoDesde || anio - 12}" min="1990" max="${anio}">
        </div>
        <div class="field">
          <label>Año nacimiento (hasta) *</label>
          <input type="number" name="anioHasta" required value="${cat?.anioNacimientoHasta || anio - 10}" min="1990" max="${anio}">
        </div>
        <div class="field">
          <label>Cuota mensual ($ ARS) *</label>
          <input type="number" name="montoCuota" required value="${cat?.montoCuota ?? 15000}" min="0" step="100">
        </div>
        <div class="field">
          <label>Entrenador</label>
          <select name="entrenadorId"><option value="">Sin asignar</option>${entOpts}</select>
        </div>
      </div>
      <p style="font-size:13px;color:var(--text-muted);margin:12px 0">El entrenador asignado es el único que ve esta categoría en su app. Las cuentas se crean en la sección Usuarios.</p>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">${cat ? 'Guardar cambios' : 'Crear'}</button>
      </div>
    </form>`);

  document.getElementById('form-cat').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = {
      nombre: fd.get('nombre'), anioDesde: +fd.get('anioDesde'), anioHasta: +fd.get('anioHasta'),
      entrenadorId: fd.get('entrenadorId') ? +fd.get('entrenadorId') : null,
      montoCuota: +fd.get('montoCuota')
    };
    try {
      if (cat) await apiFetch(`/categorias/${cat.id}`, { method: 'PUT', body: JSON.stringify(body) });
      else await apiFetch('/categorias', { method: 'POST', body: JSON.stringify(body) });
      showToast(cat ? 'Categoría actualizada' : 'Categoría creada');
      closeModal();
      renderCategorias();
    } catch (err) { showToast(err.message, 'error'); }
  });
}
