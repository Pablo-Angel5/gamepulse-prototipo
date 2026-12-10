let p2pOpType = 'VENTA';
let p2pFeedback = '';
let secSubView = 'AUDIT';
let auditStatusFilter = 'ALL';
let selectedAuditId = 'T-101';
let selectedVacId = 'V-21';
let secFeedback = '';

function renderModule5Player(view) {
  let db = Store.getDB();
  if (db.p2pItemAvailable === undefined) { db = JSON.parse(JSON.stringify(DEFAULT_DB)); Store.saveDB(db); }
  const available = db.p2pItemAvailable;

  view.innerHTML = `
    <div class="section-header">
      <div class="section-title">
        <h1>Mercado de la Comunidad P2P (CU-06 — Pantalla 1)</h1>
        <p>Verificación atómica de inventario, cálculo de comisión (15%) e IGV y auditoría inalterable</p>
      </div>
      <button class="btn btn-outline" onclick="toggleP2pInventory()">
        <i data-lucide="refresh-cw" size="14"></i> Simular Ítem ${available ? 'Ya Vendido / No Disponible' : 'Disponible de Nuevo'}
      </button>
    </div>

    ${!available ? `
      <div class="alert alert-danger">
        <span><strong>✕ Error:</strong> El ítem ya no está en tu inventario. Intercambio NO completado. Actualiza tu inventario y crea la oferta de nuevo (RF-10).</span>
        <button class="btn btn-outline" style="padding:5px 12px;" onclick="toggleP2pInventory()">Actualizar</button>
      </div>
    ` : ''}

    ${p2pFeedback}

    <div class="checkout-split">
      <div class="panel-card">
        <h2>Mercado de la Comunidad</h2>
        <div style="font-size:0.78rem; color:var(--text-muted); margin-bottom:14px;">
          Estado: <strong style="color:#5eead4;">• Oferta</strong> — <strong style="color:#5eead4;">• Verificando inventario</strong> — ○ Comisión y auditoría — ○ Completada
        </div>

        <div style="display:flex; gap:14px; align-items:center; background:#101013; border:1px solid var(--border); padding:14px; border-radius:10px; margin-bottom:16px;">
          <div class="mini-cover" style="background:linear-gradient(135deg, #7f0909, #432843); width:76px; height:76px;">
            <i data-lucide="sword" size="32" color="#fff"></i>
          </div>
          <div>
            <strong style="font-size:1.05rem;">Karambit | Fade</strong>
            <div style="font-size:0.8rem; color:var(--text-muted); margin:3px 0;">Vendedor: <strong>usuario_02</strong> • Comprador: <strong>usuario_01</strong></div>
            <span class="badge-role" style="${available ? 'border-color:var(--teal); color:#5eead4;' : 'border-color:var(--danger); color:#fca5a5;'}">
              ${available ? '✓ Disponible en inventario' : '✕ No disponible en inventario'}
            </span>
            <div style="font-size:0.72rem; color:var(--text-muted); margin-top:4px;">Inventario actualizado hace 2 s</div>
          </div>
        </div>

        <div class="form-group">
          <label>Tipo de operación:</label>
          <div style="display:flex; gap:16px;">
            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="radio" name="p2pOp" ${p2pOpType === 'VENTA' ? 'checked' : ''} onchange="p2pOpType='VENTA'" /> Compraventa</label>
            <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="radio" name="p2pOp" ${p2pOpType === 'TRADE' ? 'checked' : ''} onchange="p2pOpType='TRADE'" /> Intercambio</label>
          </div>
        </div>

        <label style="display:flex; align-items:center; gap:8px; font-size:0.83rem; color:var(--text-muted); margin-bottom:14px;">
          <input type="checkbox" checked /> Revisar la oferta antes de cerrarla
        </label>

        <div style="background:rgba(217,119,6,0.16); border:1px dashed #f59e0b; padding:10px 12px; border-radius:8px; font-size:0.8rem; color:#fde68a; margin-bottom:16px;">
          Si tu cuenta está suspendida o con sanción no puedes operar en el Mercado P2P (RN-18).
        </div>

        <div style="display:flex; gap:10px;">
          <button class="btn btn-success" style="flex:1;" onclick="confirmP2pTrade()">Confirmar operación</button>
          <button class="btn btn-danger" onclick="p2pFeedback=''; renderView();">Cancelar ✕</button>
        </div>
        <div style="font-size:0.74rem; color:var(--text-muted); margin-top:8px;">Al confirmar se guarda un registro de auditoría inalterable (RF-11 / RN-10).</div>
      </div>

      <div class="panel-card">
        <h2>Resumen de la operación</h2>
        <div style="display:flex; gap:14px; align-items:center; padding-bottom:14px; border-bottom:1px solid var(--border);">
          <div class="mini-cover" style="background:#7f0909;"><i data-lucide="sword" size="28" color="#fff"></i></div>
          <div>
            <div style="font-weight:700;">Karambit | Fade</div>
            <div style="font-size:1.15rem; font-weight:700; color:#2dd4bf;">S/ 100.00</div>
            <div style="font-size:0.78rem; color:var(--text-muted);">Método: Mercado de la Comunidad</div>
          </div>
        </div>

        <div class="summary-box">
          <div class="summary-row"><span>Precio de venta</span><span>S/ 100.00</span></div>
          <div class="summary-row"><span>Comisión de GamePulse (15 %)</span><span>- S/ 15.00</span></div>
          <div class="summary-row"><span>Impuesto s/ comisión (IGV 18 %)</span><span>- S/ 2.70</span></div>
          <div class="summary-row summary-total"><span>Recibirá el vendedor</span><span>S/ 82.30</span></div>
        </div>

        <div style="display:flex; align-items:center; justify-content:space-between; font-size:0.76rem; color:var(--text-muted); margin-top:12px;">
          <span>Comisión de plataforma y validación de inventario atómica.</span>
          <span class="help-tip" data-tip="RF-10: Si el ítem deja de estar disponible antes de confirmar, la operación se cancela automáticamente sin descontar saldo.">?</span>
        </div>
      </div>
    </div>
  `;
}

function toggleP2pInventory() {
  const db = Store.getDB();
  db.p2pItemAvailable = !db.p2pItemAvailable;
  Store.saveDB(db);
  p2pFeedback = '';
  renderView();
}

function confirmP2pTrade() {
  if (session.sanctioned) {
    p2pFeedback = `<div class="alert alert-danger"><span><strong>Operación Bloqueada (RN-18):</strong> Las cuentas sancionadas no pueden operar en el Mercado P2P.</span></div>`;
    renderView(); return;
  }
  const db = Store.getDB();
  if (!db.p2pItemAvailable) {
    p2pFeedback = `<div class="alert alert-danger"><span><strong>Operación Cancelada (RF-10):</strong> El ítem ya no se encuentra en el inventario del vendedor.</span></div>`;
    renderView(); return;
  }
  const newTxId = 'T-' + Math.floor(105 + Math.random() * 890);
  db.auditLogs.unshift({
    id: newTxId, item: 'Karambit | Fade', seller: 'usuario_02', buyer: session.user,
    amount: 'S/ 100.00', fee: 'S/ 15.00', status: 'Completada', hash: 'f83e...19c4', flagged: false
  });
  Store.saveDB(db);
  p2pFeedback = `<div class="alert alert-success"><span><strong>✓ Operación ${newTxId} Completada:</strong> Transferencia atómica ejecutada (S/ 82.30 acreditados) y registrada en la <strong>Auditoría Inalterable</strong> (visible desde rol Admin).</span></div>`;
  renderView();
}

function renderModule5Admin(view) {
  let db = Store.getDB();
  if (!db.auditLogs) { db = JSON.parse(JSON.stringify(DEFAULT_DB)); Store.saveDB(db); }

  view.innerHTML = `
    <div class="section-header">
      <div class="section-title">
        <h1>Auditoría Inalterable y Moderación / Seguridad (CU-06)</h1>
        <p>Trazabilidad de solo lectura (Pant. 2), Cuarentena VAC y exclusión por Review Bombing (Pant. 3)</p>
      </div>
      <div class="toolbar">
        <button class="btn ${secSubView === 'AUDIT' ? 'btn-primary' : 'btn-outline'}" onclick="secSubView='AUDIT'; secFeedback=''; renderView();">
          <i data-lucide="file-search" size="15"></i> Pantalla 2: Auditoría P2P
        </button>
        <button class="btn ${secSubView === 'MODERATION' ? 'btn-primary' : 'btn-outline'}" onclick="secSubView='MODERATION'; secFeedback=''; renderView();">
          <i data-lucide="shield-alert" size="15"></i> Pantalla 3: VAC & Review Bombing
        </button>
      </div>
    </div>

    ${secFeedback}
    ${secSubView === 'AUDIT' ? renderAuditScreen(db) : renderModerationScreen(db)}
  `;
}

function renderAuditScreen(db) {
  const filtered = db.auditLogs.filter(tx => auditStatusFilter === 'ALL' || tx.status === auditStatusFilter);
  const selectedTx = filtered.find(t => t.id === selectedAuditId) || filtered[0];

  return `
    <div class="alert alert-info">
      <span><strong>🔒 Registro de auditoría inalterable: solo lectura.</strong> Cada movimiento se conserva sin cambios ni posibilidad de edición o borrado (RF-11 / RN-10).</span>
      <button class="btn btn-outline" style="padding:5px 12px; white-space:nowrap;" onclick="alert('Exportando auditoria_p2p_gamepulse.csv con firmas SHA-256...')">Exportar CSV</button>
    </div>

    <div class="checkout-split">
      <div class="panel-card">
        <h2>Historial de transacciones</h2>
        <div class="form-row-2 form-group">
          <div><label>Rango de fecha</label><input type="text" class="form-control" value="01-10 dic 2026" disabled /></div>
          <div>
            <label>Estado</label>
            <select class="form-control" onchange="auditStatusFilter=this.value; renderView();">
              <option value="ALL" ${auditStatusFilter === 'ALL' ? 'selected' : ''}>Todos (${db.auditLogs.length})</option>
              <option value="Completada" ${auditStatusFilter === 'Completada' ? 'selected' : ''}>Completada</option>
              <option value="Cancelada" ${auditStatusFilter === 'Cancelada' ? 'selected' : ''}>Cancelada</option>
              <option value="En revisión" ${auditStatusFilter === 'En revisión' ? 'selected' : ''}>En revisión</option>
            </select>
          </div>
        </div>

        <table class="qa-table">
          <thead><tr><th>Sel</th><th>ID</th><th>Ítem</th><th>Monto</th><th>Estado</th></tr></thead>
          <tbody>
            ${filtered.map(tx => `
              <tr style="cursor:pointer; ${selectedTx && tx.id === selectedTx.id ? 'background:rgba(220,38,38,0.12);' : ''}" onclick="selectedAuditId='${tx.id}'; renderView();">
                <td><input type="radio" ${selectedTx && tx.id === selectedTx.id ? 'checked' : ''} /></td>
                <td><strong>${tx.id}</strong></td>
                <td>${tx.item}</td>
                <td>${tx.amount}</td>
                <td><span class="badge-role" style="${tx.status === 'Completada' ? 'border-color:var(--teal); color:#5eead4;' : (tx.status === 'En revisión' ? 'border-color:#ef4444; color:#fca5a5;' : '')}">${tx.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <div class="panel-card">
        <h2>Detalle de ${selectedTx ? selectedTx.id : '—'}</h2>
        ${selectedTx ? `
          <div style="font-size:0.84rem; color:var(--text-muted); margin-bottom:12px;">
            Vendedor: <strong style="color:#fff;">${selectedTx.seller}</strong> &nbsp;•&nbsp; Comprador: <strong style="color:#fff;">${selectedTx.buyer}</strong>
          </div>
          <div class="summary-box" style="font-family:monospace; font-size:0.82rem;">
            <div>Inventario vendedor: ${selectedTx.item} &nbsp; 1 → 0</div>
            <div style="margin:4px 0;">Inventario comprador: ${selectedTx.item} &nbsp; 0 → 1</div>
            <div>Comisión de plataforma: ${selectedTx.fee}</div>
          </div>

          <strong style="font-size:0.86rem;">Línea de tiempo (solo se agregan eventos — RN-10):</strong>
          <ul style="list-style:none; margin:10px 0 14px; font-size:0.8rem; color:var(--text-silver); line-height:1.8; padding-left:10px; border-left:2px solid var(--teal);">
            <li>● 10:02 — Oferta creada</li>
            <li>● 10:02 — Inventario verificado atómicamente</li>
            <li>● 10:03 — Comisión e IGV calculados</li>
            <li>● 10:03 — Registro de auditoría sellado</li>
            ${selectedTx.flagged ? `<li style="color:#fca5a5;">● 10:09 — Marcado para revisión por analista</li>` : ''}
          </ul>

          <div class="alert alert-success" style="margin-bottom:12px; padding:8px 12px;">
            <span>Huella de integridad: <code>${selectedTx.hash}</code> ✓ válida (No alterada)</span>
          </div>

          <div style="display:flex; gap:10px;">
            <button class="btn btn-danger" style="flex:1;" onclick="flagAuditTx('${selectedTx.id}')">Marcar para revisión</button>
            <button class="btn btn-outline" onclick="alert('Exportando comprobante técnico ${selectedTx.id}.json...')">Exportar detalle</button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function flagAuditTx(id) {
  const db = Store.getDB();
  const tx = db.auditLogs.find(x => x.id === id);
  if (tx) {
    tx.status = 'En revisión';
    tx.flagged = true;
    Store.saveDB(db);
    secFeedback = `<div class="alert alert-warning"><span><strong>Evento añadido (RN-10):</strong> La transacción <strong>${id}</strong> fue marcada para revisión sin modificar ni eliminar registros anteriores.</span></div>`;
    renderView();
  }
}

function renderModerationScreen(db) {
  const excluded = db.reviewBombingExcluded;
  const bars = [
    { day: 'Lun', val: 18, peak: false },
    { day: 'Mar', val: 24, peak: false },
    { day: 'Mié', val: 15, peak: false },
    { day: 'Jue', val: 28, peak: false },
    { day: 'Vie', val: 22, peak: false },
    { day: 'Sáb', val: 20, peak: false },
    { day: 'Dom', val: 135, peak: true }
  ];

  return `
    <div class="alert alert-warning">
      <span><strong>⚠ Alerta:</strong> Pico anómalo de reseñas negativas detectado en <em>Red Dead Redemption 2</em>. ${excluded ? 'Las reseñas marcadas están excluidas del promedio público (RN-11).' : 'Las reseñas anómalas están incluidas actualmente.'}</span>
    </div>

    <div class="checkout-split">
      <div class="panel-card">
        <h2>Cuarentena VAC</h2>
        <div class="alert alert-success" style="padding:8px 12px; margin-bottom:12px;">
          <span><strong>Falsos positivos: 0.07 %</strong> (meta &lt; 0.1 % — RNF-10)</span>
        </div>

        <table class="qa-table">
          <thead><tr><th>Sel</th><th>Caso</th><th>Cuenta</th><th>Firma</th><th>Estado</th></tr></thead>
          <tbody>
            ${db.vacCases.map(c => `
              <tr style="cursor:pointer; ${c.id === selectedVacId ? 'background:rgba(220,38,38,0.12);' : ''}" onclick="selectedVacId='${c.id}'; renderView();">
                <td><input type="radio" ${c.id === selectedVacId ? 'checked' : ''} /></td>
                <td><strong>${c.id}</strong></td>
                <td>${c.account}</td>
                <td><code>${c.signature}</code></td>
                <td><span class="badge-role" style="${c.status === 'Lista blanca' ? 'border-color:var(--teal); color:#5eead4;' : (c.status === 'Sancionada' ? 'border-color:#ef4444; color:#fca5a5;' : 'border-color:#f59e0b; color:#fde68a;')}">${c.status}</span></td>
              </tr>
            `).join('')}
          </tbody>
        </table>

        <div style="background:rgba(217,119,6,0.16); border:1px dashed #f59e0b; padding:10px 12px; border-radius:8px; font-size:0.8rem; color:#fde68a; margin:14px 0;">
          Los casos dudosos no se sancionan automáticamente hasta que un analista los revise en cuarentena (RN-12).
        </div>

        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-success" style="flex:1;" onclick="resolveVacCase('Lista blanca')">Liberar caso</button>
          <button class="btn btn-warning" style="flex:1;" onclick="resolveVacCase('Cuarentena')">Volver a Cuarentena</button>
          <button class="btn btn-danger" style="flex:1;" onclick="resolveVacCase('Sancionada')">Confirmar sanción</button>
        </div>
      </div>

      <div class="panel-card">
        <h2>Review bombing</h2>
        <div style="font-size:0.84rem; color:var(--text-muted);">Juego: <strong style="color:#fff;">Red Dead Redemption 2</strong> — reseñas negativas por día</div>

        <div class="bar-chart">
          ${bars.map(b => `
            <div class="bar-col">
              ${b.peak ? `<span style="font-size:0.68rem; color:#f87171; margin-bottom:4px; font-weight:700;">← pico anómalo</span>` : ''}
              <div class="bar-rect" style="height:${b.val}px; background:${b.peak ? '#ef4444' : '#0d9488'};"></div>
              <span style="font-size:0.74rem; color:var(--text-muted); margin-top:6px;">${b.day}</span>
            </div>
          `).join('')}
        </div>

        <div style="background:rgba(153,27,27,0.22); border:1px dashed #ef4444; padding:12px; border-radius:8px; font-size:0.84rem; margin:14px 0; line-height:1.5;">
          <div><strong>1,240 reseñas marcadas:</strong> ${excluded ? 'excluidas del promedio público' : 'incluidas en el promedio público'}</div>
          <div>Promedio público actual: <strong style="color:${excluded ? '#5eead4' : '#fca5a5'}; font-size:1rem;">${excluded ? '82 % positivo' : '41 % positivo'}</strong> (sin filtro: 41 %)</div>
        </div>

        <div style="display:flex; gap:10px;">
          <button class="btn btn-success" style="flex:1;" onclick="setReviewBombing(true)">Confirmar exclusión</button>
          <button class="btn btn-danger" style="flex:1;" onclick="setReviewBombing(false)">Restaurar al promedio</button>
        </div>
      </div>
    </div>
  `;
}

function resolveVacCase(newStatus) {
  const db = Store.getDB();
  const c = db.vacCases.find(x => x.id === selectedVacId);
  if (c) {
    c.status = newStatus;
    Store.saveDB(db);
    secFeedback = `<div class="alert alert-success"><span><strong>Caso ${c.id} (${c.account}) actualizado:</strong> Estado cambiado a <strong>${newStatus}</strong> tras revisión humana (RN-12).</span></div>`;
    renderView();
  }
}

function setReviewBombing(exclude) {
  const db = Store.getDB();
  db.reviewBombingExcluded = exclude;
  Store.saveDB(db);
  secFeedback = exclude
    ? `<div class="alert alert-success"><span><strong>✓ Exclusión confirmada (RN-11):</strong> Se aislaron 1,240 reseñas coordinadas. El promedio público se mantiene en <strong>82 % positivo</strong>.</span></div>`
    : `<div class="alert alert-warning"><span><strong>Promedio restaurado:</strong> Las 1,240 reseñas volvieron al cálculo público (41 % positivo).</span></div>`;
  renderView();
}