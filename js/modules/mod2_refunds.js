let refundFilter = 'ALL';
let selectedOrderId = 'ORD-9001';
let refundReason = 'No es lo que esperaba';
let refundDesc = '';
let refundMethod = 'WALLET';
let refundAck = true;
let mod2Feedback = '';

function isOrderEligible(order) {
  return order.type === 'JUEGO' && order.hoursPlayed < 2 && order.daysAgo < 14;
}

function renderModule2(view) {
  let db = Store.getDB();
  if (!db.tickets) { db = JSON.parse(JSON.stringify(DEFAULT_DB)); Store.saveDB(db); }
  const userOrders = db.orders.filter(o => o.type === 'JUEGO' && o.status !== 'REEMBOLSADO');
  const filteredOrders = userOrders.filter(o => refundFilter === 'ELIGIBLE' ? isOrderEligible(o) : (refundFilter === 'INELIGIBLE' ? !isOrderEligible(o) : true));
  if (!filteredOrders.some(o => o.id === selectedOrderId) && filteredOrders.length > 0) selectedOrderId = filteredOrders[0].id;
  const selectedOrder = filteredOrders.find(o => o.id === selectedOrderId) || filteredOrders[0] || null;

  view.innerHTML = `
    <div class="section-header">
      <div class="section-title">
        <h1>Portal Autogestionable de Reembolsos y Soporte (CU-02)</h1>
        <p>Evaluación automática (&lt; 2h jugadas y &lt; 14 días) y derivación única a soporte (&lt; 10s)</p>
      </div>
    </div>
    ${mod2Feedback}
    <div class="checkout-split">
      <div class="panel-card">
        <h2>Mis Compras</h2>
        <div class="form-group" style="max-width:260px;">
          <label>Filtrar por:</label>
          <select class="form-control" onchange="refundFilter=this.value; mod2Feedback=''; renderView();">
            <option value="ALL" ${refundFilter === 'ALL' ? 'selected' : ''}>Todas las compras (${userOrders.length})</option>
            <option value="ELIGIBLE" ${refundFilter === 'ELIGIBLE' ? 'selected' : ''}>Elegibles (&lt; 2h y &lt; 14 días)</option>
            <option value="INELIGIBLE" ${refundFilter === 'INELIGIBLE' ? 'selected' : ''}>No Elegibles (Revisión Soporte)</option>
          </select>
        </div>
        <div class="purchase-grid">
          ${filteredOrders.map(o => {
            const ok = isOrderEligible(o);
            const isSelected = selectedOrder && o.id === selectedOrder.id;
            return `
              <div class="purchase-card ${isSelected ? 'selected' : ''}" onclick="selectedOrderId='${o.id}'; mod2Feedback=''; renderView();">
                <div>
                  <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:8px;">
                    <strong style="font-size:0.9rem;">${o.title}</strong>
                    <input type="radio" name="selectedGame" ${isSelected ? 'checked' : ''} />
                  </div>
                  <div style="display:flex; gap:10px; align-items:center;">
                    <div class="mini-cover" style="background:${o.color || '#27272a'}; width:56px; height:56px;"><i data-lucide="gamepad-2" size="24" color="#fff"></i></div>
                    <div style="font-size:0.76rem; color:var(--text-muted); line-height:1.45;">
                      <div>Comprado: Hace ${o.daysAgo} días</div>
                      <div>Tiempo jugado: <strong>${o.hoursPlayed} hrs</strong></div>
                      <button class="btn btn-outline" style="margin-top:6px; padding:2px 8px; font-size:0.7rem;" onclick="event.stopPropagation(); toggleHoursPlayed('${o.id}')">
                        ${o.hoursPlayed < 2 ? 'Simular +5h juego' : 'Resetear a 0.5h'}
                      </button>
                    </div>
                  </div>
                </div>
                <div class="elig-pill ${ok ? 'elig-yes' : 'elig-no'}">${ok ? 'Elegible (< 2h y < 14 días)' : 'No Elegible'}</div>
              </div>
            `;
          }).join('')}
        </div>
        ${db.tickets.length > 0 ? `
          <div style="margin-top:22px; padding-top:16px; border-top:1px solid var(--border);">
            <h3 style="font-size:0.95rem; margin-bottom:10px;">Tickets de Soporte Activos / Cerrados</h3>
            ${db.tickets.map(t => `
              <div style="background:#101013; border:1px solid var(--border); border-radius:8px; padding:10px 12px; margin-bottom:8px; font-size:0.82rem;">
                <div style="display:flex; justify-content:space-between; align-items:center;"><strong>${t.id} • ${t.gameTitle}</strong><span class="badge-role">${t.status}</span></div>
                <div style="color:var(--text-muted); margin-top:4px;">Área (&lt; 10s): <strong>${t.assignedArea}</strong> • Agente: <strong>${t.agent}</strong> (RN-07)</div>
                ${t.status !== 'CERRADO' ? `<button class="btn btn-outline" style="margin-top:8px; padding:4px 10px; font-size:0.78rem;" onclick="closeTicket('${t.id}')">Cerrar Ticket</button>` : `<div style="margin-top:8px; padding-top:8px; border-top:1px dashed var(--border);">${t.rating ? `<span style="color:#fbbf24;">★ Encuesta enviada: ${t.rating}/5 estrellas (RN-19)</span>` : `<span>Encuesta (RN-19): </span>${[1,2,3,4,5].map(n => `<button class="star-btn" onclick="rateTicket('${t.id}', ${n})">${n} ★</button>`).join(' ')}`}</div>`}
              </div>
            `).join('')}
          </div>
        ` : ''}
      </div>
      <div class="panel-card">
        <h2>Solicitud de Reembolso</h2>
        ${selectedOrder ? `
          <div style="background:var(--bg-elevated); padding:12px 14px; border-radius:8px; margin-bottom:16px; border-bottom:2px dashed var(--border);">
            <div style="font-size:0.95rem;"><strong>Juego Seleccionado:</strong> ${selectedOrder.title}</div>
            <div style="font-size:0.92rem; color:#2dd4bf; margin-top:4px;"><strong>Monto a devolver:</strong> ${selectedOrder.totalFormatted}</div>
          </div>
          <div class="form-row-2 form-group">
            <div>
              <label>Motivo del reembolso:</label>
              <select class="form-control" onchange="refundReason=this.value">
                <option ${refundReason === 'No es lo que esperaba' ? 'selected' : ''}>No es lo que esperaba</option>
                <option ${refundReason === 'Lo compré por error' ? 'selected' : ''}>Lo compré por error</option>
                <option ${refundReason === 'Problemas técnicos / rendimiento' ? 'selected' : ''}>Problemas técnicos / rendimiento</option>
              </select>
            </div>
            <div><label>Describe el problema (opcional):</label><textarea class="form-control" rows="2" placeholder="Cuéntanos qué pasó..." oninput="refundDesc=this.value">${refundDesc}</textarea></div>
          </div>
          <div class="form-group" style="margin-top:10px;">
            <label>Elige un método de devolución:</label>
            <label class="radio-option"><input type="radio" name="refMethod" ${refundMethod === 'WALLET' ? 'checked' : ''} onchange="refundMethod='WALLET'" /><span><strong>Cartera GamePulse (Inmediato)</strong></span></label>
            <label class="radio-option"><input type="radio" name="refMethod" ${refundMethod === 'ORIGINAL' ? 'checked' : ''} onchange="refundMethod='ORIGINAL'" /><span>Método de pago original (Visa 4242)</span></label>
          </div>
          <label style="display:flex; align-items:center; gap:8px; font-size:0.82rem; color:var(--text-muted); margin:14px 0 18px; cursor:pointer;"><input type="checkbox" ${refundAck ? 'checked' : ''} onchange="refundAck=this.checked" /> Entiendo que el juego será removido de mi biblioteca</label>
          <div style="display:flex; gap:10px;">
            <button class="btn btn-success" style="flex:1;" onclick="submitRefund('${selectedOrder.id}')">Solicitar Reembolso</button>
            <button class="btn btn-danger" onclick="mod2Feedback=''; renderView();">Cancelar ✕</button>
          </div>
          <div style="margin-top:16px; display:flex; align-items:center; justify-content:space-between; font-size:0.75rem; color:var(--text-muted);">
            <span>Reglas: &lt; 2h jugadas y &lt; 14 días. Tickets derivados se asignan en &lt; 10 s.</span>
            <span class="help-tip" data-tip="RN-01: Reembolso automático (< 2h y < 14d). RNF-02 / RN-07: Casos fuera de regla generan ticket único en < 10s.">?</span>
          </div>
        ` : '<p style="color:var(--text-muted);">No hay compras en esta categoría. Compra un juego en Checkout (Módulo 1) para probar.</p>'}
      </div>
    </div>
  `;
}

function toggleHoursPlayed(orderId) {
  const db = Store.getDB();
  const o = db.orders.find(x => x.id === orderId);
  if (o) { o.hoursPlayed = o.hoursPlayed < 2 ? 5.2 : 0.5; Store.saveDB(db); mod2Feedback = ''; renderView(); }
}

function submitRefund(orderId) {
  if (!refundAck) { alert('Confirma que el juego será removido de tu biblioteca.'); return; }
  const db = Store.getDB();
  const order = db.orders.find(o => o.id === orderId);
  if (isOrderEligible(order)) {
    order.status = 'REEMBOLSADO'; Store.saveDB(db);
    mod2Feedback = `<div class="alert alert-success"><span><strong>✓ Reembolso Aprobado Automáticamente (RN-01):</strong> <strong>${order.title}</strong> (${order.hoursPlayed}h &lt; 2h y ${order.daysAgo}d &lt; 14d). Removido de biblioteca y devuelto <strong>${order.totalFormatted}</strong>.</span></div>`;
  } else {
    mod2Feedback = `<div class="alert alert-danger"><span><strong>✕ Evaluación automática:</strong> Este producto supera las 2h de juego (${order.hoursPlayed}). No aplica reembolso inmediato.</span><button class="btn btn-outline" style="padding:5px 12px; white-space:nowrap;" onclick="createSupportTicket('${order.id}')">Derivar a Soporte</button></div>`;
  }
  renderView();
}

function createSupportTicket(orderId) {
  const db = Store.getDB(); const order = db.orders.find(o => o.id === orderId);
  const existing = db.tickets.find(t => t.orderId === orderId && t.status !== 'CERRADO');
  if (existing) { mod2Feedback = `<div class="alert alert-warning"><span><strong>Ticket Unificado (RN-07):</strong> Ya existe el ticket <strong>${existing.id}</strong> asignado a <strong>${existing.agent}</strong>.</span></div>`; renderView(); return; }
  const area = refundReason.includes('técnicos') ? 'Soporte Técnico / QA' : 'Facturación y Excepciones';
  const newTicket = { id: 'TCK-' + Math.floor(1000 + Math.random() * 9000), orderId: order.id, gameTitle: order.title, assignedArea: area, agent: 'Agente #04 (Laura V.)', status: 'ASIGNADO (1.4s)', rating: null };
  db.tickets.unshift(newTicket); Store.saveDB(db);
  mod2Feedback = `<div class="alert alert-info"><span><strong>Ticket ${newTicket.id} Creado en 1.4s (RNF-02 &lt; 10s):</strong> Asignado a <strong>${newTicket.agent}</strong> en <em>${area}</em> (RN-07).</span></div>`;
  renderView();
}

function closeTicket(id) { const db = Store.getDB(); const t = db.tickets.find(x => x.id === id); if (t) { t.status = 'CERRADO'; Store.saveDB(db); renderView(); } }
function rateTicket(id, s) { const db = Store.getDB(); const t = db.tickets.find(x => x.id === id); if (t) { t.rating = s; Store.saveDB(db); renderView(); } }