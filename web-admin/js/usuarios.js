// Usuarios: cuentas de acceso de administradores, entrenadores y familias
const ROL_TEXTO = { admin: 'Administración', entrenador: 'Entrenador', familia: 'Familia' };
const ROL_BADGE = { admin: 'badge-azul', entrenador: 'badge-verde', familia: 'badge-naranja' };

async function renderUsuarios() {
  const area = document.getElementById('content-area');
  try {
    const usuarios = await apiFetch('/usuarios');

    const acceso = (u) => {
      if (u.rol === 'admin') return 'Todo el sistema';
      if (u.rol === 'entrenador') return u.categorias || '<span style="color:var(--text-muted)">Sin categorías asignadas</span>';
      return u.grupoFamiliarContacto
        ? 'Familia de ' + u.grupoFamiliarContacto
        : '<span style="color:var(--danger)">Sin grupo familiar</span>';
    };

    area.innerHTML = `
      <div class="section-header">
        <h2>Usuarios (${usuarios.length})</h2>
        <button class="btn btn-primary" id="btn-nuevo-usuario">+ Nuevo usuario</button>
      </div>
      <p style="font-size:13px;color:var(--text-muted);margin-bottom:16px">
        Cada cuenta tiene un único rol. Los entrenadores ven solo las categorías que tienen asignadas
        y las familias solo a sus hijos (el grupo familiar al que se asocia la cuenta).
      </p>
      <div class="card">
        <div class="table-wrap">
          ${renderTable(
            ['Nombre','Email','Rol','Acceso a','Acciones'],
            usuarios,
            u => `<tr>
              <td><strong>${u.nombre}</strong></td>
              <td>${u.email}</td>
              <td><span class="badge ${ROL_BADGE[u.rol]}">${ROL_TEXTO[u.rol] || u.rol}</span></td>
              <td>${acceso(u)}</td>
              <td>
                <button class="btn btn-sm btn-secondary btn-edit-usr" data-id="${u.id}">✏️ Editar</button>
                <button class="btn btn-sm btn-danger btn-del-usr" data-id="${u.id}" style="margin-left:6px">🗑️</button>
              </td>
            </tr>`
          )}
        </div>
      </div>`;

    document.getElementById('btn-nuevo-usuario').addEventListener('click', () => abrirModalUsuario());

    area.querySelectorAll('.btn-edit-usr').forEach(btn =>
      btn.addEventListener('click', () => abrirModalUsuario(usuarios.find(u => String(u.id) === btn.dataset.id))));

    area.querySelectorAll('.btn-del-usr').forEach(btn =>
      btn.addEventListener('click', () => confirmInline(btn, async () => {
        try {
          await apiFetch(`/usuarios/${btn.dataset.id}`, { method: 'DELETE' });
          showToast('Usuario dado de baja');
        } catch (e) { showToast(e.message, 'error'); }
        renderUsuarios();
      })));
  } catch (err) {
    area.innerHTML = `<div class="alert alert-warning">⚠️ ${err.message}</div>`;
  }
}

async function abrirModalUsuario(usr = null) {
  let grupos = [];
  try { grupos = await apiFetch('/jugadores/grupos'); } catch {}

  const grupoOpts = grupos.map(g =>
    `<option value="${g.grupoId}" ${usr?.grupoFamiliarId === g.grupoId ? 'selected' : ''}>${g.nombreContacto} — ${g.integrantes}</option>`).join('');
  const rolOpts = Object.entries(ROL_TEXTO).map(([valor, texto]) =>
    `<option value="${valor}" ${(usr?.rol || 'entrenador') === valor ? 'selected' : ''}>${texto}</option>`).join('');

  openModal(usr ? 'Editar usuario' : 'Nuevo usuario', `
    <form id="form-usr">
      <div class="form-grid">
        <div class="field form-group-full"><label>Nombre y apellido *</label><input name="nombre" required value="${usr?.nombre || ''}"></div>
        <div class="field form-group-full"><label>Email (usuario de ingreso) *</label><input type="email" name="email" required value="${usr?.email || ''}"></div>
        <div class="field"><label>Rol *</label><select name="rol" id="usr-rol">${rolOpts}</select></div>
        <div class="field"><label>Contraseña ${usr ? '(vacío = no cambiar)' : '*'}</label>
          <input type="password" name="password" ${usr ? '' : 'required'} minlength="6" placeholder="Mínimo 6 caracteres" autocomplete="new-password"></div>
        <div class="field form-group-full" id="usr-grupo-field">
          <label>Grupo familiar *</label>
          <select name="grupoFamiliarId"><option value="">Seleccionar familia...</option>${grupoOpts}</select>
        </div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">${usr ? 'Guardar cambios' : 'Crear usuario'}</button>
      </div>
    </form>`);

  // El grupo familiar solo aplica a las cuentas de familia
  const rolSel = document.getElementById('usr-rol');
  const grupoField = document.getElementById('usr-grupo-field');
  const actualizarGrupo = () => { grupoField.style.display = rolSel.value === 'familia' ? '' : 'none'; };
  rolSel.addEventListener('change', actualizarGrupo);
  actualizarGrupo();

  document.getElementById('form-usr').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    const body = {
      nombre: fd.get('nombre'), email: fd.get('email'), rol: fd.get('rol'),
      password: fd.get('password') || null,
      grupoFamiliarId: fd.get('grupoFamiliarId') ? +fd.get('grupoFamiliarId') : null
    };
    try {
      if (usr) await apiFetch(`/usuarios/${usr.id}`, { method: 'PUT', body: JSON.stringify(body) });
      else await apiFetch('/usuarios', { method: 'POST', body: JSON.stringify(body) });
      showToast(usr ? 'Usuario actualizado' : 'Usuario creado');
      closeModal();
      renderUsuarios();
    } catch (err) { showToast(err.message, 'error'); }
  });
}
