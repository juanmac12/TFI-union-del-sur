const MESES_NOMBRES = ['','Enero','Febrero','Marzo','Abril','Mayo','Junio','Julio','Agosto','Septiembre','Octubre','Noviembre','Diciembre'];

function escHtml(val) {
  return String(val ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

async function renderCuotas() {
  const area = document.getElementById('content-area');
  const now = new Date();
  const mesesOpts = Array.from({length:12},(_,i)=>`<option value="${i+1}" ${i+1===now.getMonth()+1?'selected':''}>${MESES_NOMBRES[i+1]}</option>`).join('');

  let categorias = [];
  try { categorias = await apiFetch('/categorias'); } catch {}
  const catOpts = categorias.map(c=>`<option value="${c.id}">${c.nombre}</option>`).join('');

  area.innerHTML = `
    <div class="section-header">
      <h2>Cuotas</h2>
      <button class="btn btn-primary" id="btn-generar-cuotas">⚡ Generar cuotas del período</button>
    </div>
    <div class="toolbar">
      <select id="f-mes">${mesesOpts}</select>
      <input type="number" id="f-anio" value="${now.getFullYear()}" style="width:90px" min="2020" max="2030">
      <select id="f-cat"><option value="">Todas las categorías</option>${catOpts}</select>
      <button class="btn btn-secondary" id="btn-buscar-cuotas">Buscar</button>
      <span class="spacer"></span>
    </div>
    <div class="card">
      <div class="table-wrap" id="cuotas-wrap">
        <div class="loading"><div class="spinner"></div> Cargando...</div>
      </div>
    </div>`;

  const cargar = async () => {
    const params = new URLSearchParams({
      mes: document.getElementById('f-mes').value,
      anio: document.getElementById('f-anio').value
    });
    const cat = document.getElementById('f-cat').value;
    if (cat) params.append('categoriaId', cat);
    const cuotas = await apiFetch('/cuotas?' + params);
    const wrap = document.getElementById('cuotas-wrap');
    wrap.innerHTML = renderTable(
      ['Jugador','Categoría','Monto','Dcto. hermanos','Total','Estado','Acciones'],
      cuotas,
      c => {
        const total = c.monto - (c.descuentoHermanos || 0);
        return `<tr>
          <td><strong>${c.jugadorNombre}</strong></td>
          <td>${c.categoriaNombre}</td>
          <td>${formatPeso(c.monto)}</td>
          <td>${c.descuentoHermanos > 0 ? `<span style="color:var(--success)">-${formatPeso(c.descuentoHermanos)}</span>` : '—'}</td>
          <td><strong>${formatPeso(total)}</strong></td>
          <td>${badge(c.estado)}</td>
          <td>${c.estado !== 'pagada'
            ? `<button type="button" class="btn btn-sm btn-success btn-pagar" data-id="${c.id}" data-nombre="${escHtml(c.jugadorNombre)}">💳 Pagar</button>`
            : `<button type="button" class="btn btn-sm btn-secondary btn-comprobante" data-id="${c.id}" aria-label="Ver comprobante de pago de ${escHtml(c.jugadorNombre)}"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><polyline points="14 2 14 8 20 8"/><line x1="16" y1="13" x2="8" y2="13"/><line x1="16" y1="17" x2="8" y2="17"/></svg>Comprobante</button>`}</td>
        </tr>`;
      }
    );
    wrap.querySelectorAll('.btn-pagar').forEach(btn =>
      btn.addEventListener('click', () => abrirModalPago(btn.dataset.id, btn.dataset.nombre)));
    wrap.querySelectorAll('.btn-comprobante').forEach(btn =>
      btn.addEventListener('click', () => {
        const cuota = cuotas.find(item => item.id === Number(btn.dataset.id));
        if (cuota) abrirComprobantePago(cuota);
      }));
  };

  document.getElementById('btn-buscar-cuotas').addEventListener('click', cargar);
  document.getElementById('btn-generar-cuotas').addEventListener('click', () => abrirModalGenerarCuotas(mesesOpts));
  cargar();
}

function abrirModalGenerarCuotas(mesesOpts) {
  openModal('Generar cuotas del período', `
    <form id="form-generar">
      <div class="form-grid">
        <div class="field"><label>Mes *</label><select name="mes">${mesesOpts}</select></div>
        <div class="field"><label>Año *</label><input type="number" name="anio" value="${new Date().getFullYear()}" required></div>
        <div class="field form-group-full"><label>Monto único ($ ARS) — opcional</label><input type="number" name="monto" placeholder="Vacío = monto de cada categoría" step="100" min="0"></div>
      </div>
      <p style="font-size:13px;color:var(--text-muted);margin:12px 0">Se genera una cuota por cada jugador activo con el monto configurado en su categoría (o el monto único, si lo completás). Si tiene hermanos en el club, se aplica 10% de descuento automáticamente.</p>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-primary">Generar</button>
      </div>
    </form>`);

  document.getElementById('form-generar').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await apiFetch('/cuotas/generar', {
        method: 'POST',
        body: JSON.stringify({ mes: +fd.get('mes'), anio: +fd.get('anio'), monto: +fd.get("monto") || null })
      });
      showToast(res.message);
      closeModal();
      renderCuotas();
    } catch (err) { showToast(err.message, 'error'); }
  });
}

function abrirModalPago(id, nombre) {
  openModal(`Registrar pago — ${nombre}`, `
    <form id="form-pago">
      <div class="form-grid col-1">
        <div class="field"><label>Método de pago *</label>
          <select name="metodo"><option>Efectivo</option><option>Transferencia</option><option>Tarjeta</option></select>
        </div>
        <div class="field"><label>Monto pagado *</label><input type="number" name="monto" required step="0.01" placeholder="0.00"></div>
      </div>
      <div class="form-actions">
        <button type="button" class="btn btn-secondary" onclick="closeModal()">Cancelar</button>
        <button type="submit" class="btn btn-success">Confirmar pago</button>
      </div>
    </form>`);

  document.getElementById('form-pago').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      await apiFetch(`/cuotas/${id}/pagar`, {
        method: 'POST',
        body: JSON.stringify({ metodo: fd.get('metodo'), monto: +fd.get('monto') })
      });
      showToast('Pago registrado correctamente');
      closeModal();
      renderCuotas();
    } catch (err) { showToast(err.message, 'error'); }
  });
}

function getComprobanteDialog() {
  let dialog = document.getElementById('comprobante-dialog');
  if (dialog) return dialog;

  dialog = document.createElement('dialog');
  dialog.id = 'comprobante-dialog';
  dialog.className = 'comprobante-dialog';
  dialog.setAttribute('closedby', 'any');
  dialog.setAttribute('aria-labelledby', 'comprobante-dialog-title');
  document.body.appendChild(dialog);

  dialog.addEventListener('close', () => {
    dialog.returnValue = '';
  });

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const outside = (e) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    dialog.addEventListener('pointerdown', (e) => { pressedOutside = outside(e); });
    dialog.addEventListener('pointerup', (e) => { if (pressedOutside && outside(e)) dialog.close(); });
  }

  return dialog;
}

function abrirComprobantePago(cuota) {
  const dialog = getComprobanteDialog();
  const descuento = Number(cuota.descuentoHermanos || 0);
  const monto = Number(cuota.monto || 0);
  const total = monto - descuento;
  const mesNombre = MESES_NOMBRES[cuota.periodoMes] || String(cuota.periodoMes || '');
  const periodoTexto = `${mesNombre} ${cuota.periodoAnio || ''}`.trim();
  const nroRecibo = `UDS-${cuota.periodoAnio || new Date().getFullYear()}${String(cuota.periodoMes || 0).padStart(2, '0')}-${String(cuota.id).padStart(6, '0')}`;
  const hoy = formatFecha(new Date().toISOString());

  dialog.innerHTML = `
    <div class="comprobante-dialog-bar">
      <h1 id="comprobante-dialog-title" class="comprobante-dialog-title">Comprobante de pago</h1>
      <form method="dialog">
        <button type="submit" value="close" class="modal-close" aria-label="Cerrar comprobante">✕</button>
      </form>
    </div>
    <div class="comprobante-body">
      <article class="comprobante-sheet">
        <header class="comprobante-head">
          <div class="comprobante-brand">
            <img src="assets/logo.png" alt="Escudo Fundación Unión del Sur" class="comprobante-logo">
            <div>
              <div class="comprobante-club">Fundación Unión del Sur</div>
              <div class="comprobante-address">Av. Soberanía Nacional 3425 · Resistencia, Chaco</div>
            </div>
          </div>
          <div class="comprobante-meta">
            <div class="comprobante-num">Recibo N.º ${escHtml(nroRecibo)}</div>
            <div class="comprobante-issued">Emitido: ${escHtml(hoy)}</div>
          </div>
        </header>

        <div class="comprobante-grid">
          <div>
            <div class="comprobante-field-label">Jugador</div>
            <div class="comprobante-field-value">${escHtml(cuota.jugadorNombre)}</div>
          </div>
          <div>
            <div class="comprobante-field-label">Categoría</div>
            <div class="comprobante-field-value">${escHtml(cuota.categoriaNombre)}</div>
          </div>
          <div>
            <div class="comprobante-field-label">Período</div>
            <div class="comprobante-field-value">${escHtml(periodoTexto)}</div>
          </div>
          <div>
            <div class="comprobante-field-label">Estado</div>
            <div class="comprobante-field-value">Pagada</div>
          </div>
        </div>

        <table class="comprobante-table">
          <thead>
            <tr><th>Concepto</th><th>Importe</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Cuota mensual (${escHtml(periodoTexto)})</td>
              <td>${formatPeso(monto)}</td>
            </tr>
            <tr>
              <td>Descuento por hermanos (10%)</td>
              <td>${descuento > 0 ? `- ${formatPeso(descuento)}` : 'No aplica'}</td>
            </tr>
            <tr class="comprobante-total-row">
              <td>Total abonado</td>
              <td>${formatPeso(total)}</td>
            </tr>
          </tbody>
        </table>

        <div class="comprobante-pay-row">
          <span><strong>Fecha de pago:</strong> ${escHtml(formatFecha(cuota.fechaPago))}</span>
          <span><strong>Medio de pago:</strong> ${escHtml(cuota.metodoPago || 'No informado')}</span>
        </div>

        <p class="comprobante-footnote">Comprobante interno emitido por Secretaría — Fundación Unión del Sur. Documento no válido como factura fiscal.</p>
      </article>
    </div>
    <div class="comprobante-actions">
      <form method="dialog">
        <button type="submit" value="close" class="btn btn-secondary">Cerrar</button>
      </form>
      <button type="button" class="btn btn-primary" id="btn-imprimir-comprobante" autofocus>
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
        Imprimir / Guardar PDF
      </button>
    </div>`;

  document.getElementById('btn-imprimir-comprobante').addEventListener('click', () => {
    const prevTitle = document.title;
    const slug = String(cuota.jugadorNombre || 'jugador')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    document.title = `Comprobante-${nroRecibo}-${slug || 'cuota'}`;
    const restore = () => {
      document.title = prevTitle;
      window.removeEventListener('afterprint', restore);
    };
    window.addEventListener('afterprint', restore);
    window.print();
    setTimeout(restore, 1500);
  });

  dialog.showModal();
}
