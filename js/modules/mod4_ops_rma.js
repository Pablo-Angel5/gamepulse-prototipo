let cdnRegionFilter = 'ALL';
let cdnAlertFilter = 'ALL';
let rmaSerialInput = 'SN-DECK-884920';
let rmaDeviceIssue = 'PulseDeck OLED — Fallo en pantalla/botón';
let rmaGenerated = true;
let rmaTimelineStep = 3;
let mod4Feedback = '';

function getCpuStatus(cpu) {
  if (cpu > 85) return { label: 'crítico', color: '#ef4444', badgeBg: 'rgba(239,68,68,0.2)' };
  if (cpu >= 70) return { label: 'advertencia', color: '#f59e0b', badgeBg: 'rgba(245,158,11,0.2)' };
  return { label: 'normal', color: '#14b8a6', badgeBg: 'rgba(20,184,166,0.2)' };
}

function renderModule4(view) {
  const db = Store.getDB();
  const criticalNode = db.cdnNodes.find(n => n.cpu > 85);
  const hwOrders = db.orders.filter(o => o.type === 'HARDWARE' && o.serial);
  const visibleNodes = db.cdnNodes.filter(n => {
    if (cdnRegionFilter !== 'ALL' && n.region !== cdnRegionFilter) return false;
    const st = getCpuStatus(n.cpu).label;
    if (cdnAlertFilter === 'CRITICAL' && st !== 'crítico') return false;
    if (cdnAlertFilter === 'WARNING' && st !== 'advertencia') return false;
    if (cdnAlertFilter === 'NORMAL' && st !== 'normal') return false;
    return true;
  });

  view.innerHTML = `
    <div class="section-header">
      <div class="section-title">
        <h1>Operaciones CDN y Logística de Garantías RMA (CU-04 y CU-05)</h1>
        <p>Telemetría de servidores en vivo (&gt; 85% crítico) y trazabilidad de devoluciones físicas</p>
      </div>
    </div>
    ${criticalNode ? `<div class="alert alert-danger"><span><strong>⚠ Alerta CDN:</strong> <strong>${criticalNode.id}</strong> superó el 85% de CPU (<strong>${criticalNode.cpu}%</strong>). Balanceo de carga activado (RNF-03).</span><button class="btn btn-outline" style="padding:5px 12px; white-space:nowrap;" onclick="balanceCdnLoad()">Ajustar balanceo</button></div>`
      : `<div class="alert alert-success"><span><strong>✓ Infraestructura CDN Estable:</strong> Todos los nodos operan bajo el umbral crítico del 85%.</span><button class="btn btn-outline" style="padding:5px 12px;" onclick="simulateTrafficSpike()">Simular Pico Lanzamiento</button></div>`}
    ${mod4Feedback}
    <div class="checkout-split">
      <div class="panel-card">
        <h2>Monitoreo de infraestructura CDN</h2>
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:8px; margin-bottom:14px;">
          <div style="display:flex; gap:8px;">
            <select class="form-control" style="width:auto; padding:6px 10px; font-size:0.82rem;" onchange="cdnRegionFilter=this.value; renderView();">
              <option value="ALL" ${cdnRegionFilter === 'ALL' ? 'selected' : ''}>Región: todas</option>
              <option value="EU" ${cdnRegionFilter === 'EU' ? 'selected' : ''}>Europa (EU)</option>
              <option value="US" ${cdnRegionFilter === 'US' ? 'selected' : ''}>Norteamérica (US)</option>
              <option value="JP" ${cdnRegionFilter === 'JP' ? 'selected' : ''}>Asia (JP)</option>
            </select>
            <select class="form-control" style="width:auto; padding:6px 10px; font-size:0.82rem;" onchange="cdnAlertFilter=this.value; renderView();">
              <option value="ALL" ${cdnAlertFilter === 'ALL' ? 'selected' : ''}>Nivel de alerta: todos</option>
              <option value="CRITICAL" ${cdnAlertFilter === 'CRITICAL' ? 'selected' : ''}>Crítico (&gt; 85%)</option>
              <option value="WARNING" ${cdnAlertFilter === 'WARNING' ? 'selected' : ''}>Advertencia (70-85%)</option>
              <option value="NORMAL" ${cdnAlertFilter === 'NORMAL' ? 'selected' : ''}>Normal (&lt; 70%)</option>
            </select>
          </div>
          <div style="font-size:0.82rem; color:var(--text-muted);">Tráfico en vivo: <strong style="color:#fff;">4.8 Tbps</strong></div>
        </div>
        ${visibleNodes.map(node => {
          const st = getCpuStatus(node.cpu);
          return `
            <div class="cdn-node-card">
              <div style="display:flex; justify-content:space-between; align-items:center;"><strong>${node.id}</strong><span style="background:${st.badgeBg}; color:${st.color}; border:1px solid ${st.color}; padding:2px 10px; border-radius:6px; font-size:0.75rem; font-weight:600;">${st.label}</span></div>
              <div style="font-size:0.82rem; color:var(--text-muted); margin-top:4px;">CPU: <strong style="color:#fff;">${node.cpu}%</strong></div>
              <div class="cpu-bar-bg"><div class="cpu-bar-fill" style="width:${node.cpu}%; background:${st.color};"></div></div>
            </div>
          `;
        }).join('')}
        <div style="display:flex; justify-content:space-between; flex-wrap:wrap; gap:8px; font-size:0.74rem; color:var(--text-muted); margin-top:12px;">
          <span>🟢 normal &lt; 70% &nbsp; 🟡 advertencia 70-85% &nbsp; 🔴 crítico &gt; 85%</span><span>registro de incidentes activo</span>
        </div>
      </div>
      <div class="panel-card">
        <h2>Devolución de hardware RMA y seguimiento</h2>
        <div class="form-group">
          <label>Equipos adquiridos en Checkout (RN-13):</label>
          <select class="form-control" onchange="rmaSerialInput=this.value; renderView();">
            ${hwOrders.map(h => `
              <option value="${h.serial}" ${rmaSerialInput === h.serial ? 'selected' : ''}>
                ${h.title} — Serie: ${h.serial} ${db.usedRmaSerials.includes(h.serial) ? '(RMA ya usado)' : '(Disponible)'}
              </option>
            `).join('')}
            <option value="SN-DECK-000111" ${rmaSerialInput === 'SN-DECK-000111' ? 'selected' : ''}>
              PulseDeck OLED — Serie: SN-DECK-000111 (RMA ya usado - Prueba bloqueo)
            </option>
          </select>
        </div>
        <div class="form-group">
          <label>Dispositivo y falla:</label>
          <select class="form-control" onchange="rmaDeviceIssue=this.value">
            <option ${rmaDeviceIssue.includes('pantalla') ? 'selected' : ''}>PulseDeck OLED — Fallo en pantalla/botón</option>
            <option ${rmaDeviceIssue.includes('batería') ? 'selected' : ''}>PulseDeck OLED — Sobrecalentamiento / batería</option>
          </select>
        </div>
        <button class="btn btn-primary btn-full" onclick="generateRmaLabel()">Validar y generar etiqueta RMA (PDF)</button>
        ${rmaGenerated ? `
          <div class="rma-pdf-card">
            <div style="display:flex; align-items:center; gap:12px;">
              <div style="background:var(--primary); color:#fff; padding:10px 12px; border-radius:8px; font-weight:800; font-size:0.85rem;">PDF</div>
              <div>
                <strong style="font-size:0.88rem;">etiqueta_rma_9941.pdf</strong>
                <div style="font-family:monospace; letter-spacing:2px; font-size:0.75rem; color:var(--text-silver); margin:2px 0;">|||| || |||| ||| |||| ||</div>
                <div style="font-size:0.74rem; color:var(--text-muted);">enviado a correo usuario@gamepulse.com</div>
              </div>
            </div>
            <div style="display:flex; flex-direction:column; gap:6px;">
              <button class="btn btn-outline" style="padding:5px 10px; font-size:0.76rem;" onclick="alert('Descargando etiqueta_rma_9941.pdf (RF-16)...')">Descargar PDF</button>
              <button class="btn btn-outline" style="padding:5px 10px; font-size:0.76rem;" onclick="mod4Feedback='<div class=\\'alert alert-info\\'><span>Etiqueta RMA reenviada al correo del usuario.</span></div>'; renderView();">Reenviar correo</button>
            </div>
          </div>
          <div class="timeline-steps">
            <div class="timeline-step"><div class="step-dot ${rmaTimelineStep >= 1 ? 'done' : ''}">✓</div><div>1. Solicitado</div></div>
            <div class="timeline-step"><div class="step-dot ${rmaTimelineStep >= 2 ? 'done' : ''}">✓</div><div>2. Etiqueta PDF</div></div>
            <div class="timeline-step"><div class="step-dot ${rmaTimelineStep === 3 ? 'active' : (rmaTimelineStep > 3 ? 'done' : '')}">🚚</div><div>3. En tránsito</div></div>
            <div class="timeline-step"><div class="step-dot ${rmaTimelineStep >= 4 ? 'done' : ''}">4</div><div>4. Recibido en taller</div></div>
          </div>
          <div style="margin-top:16px; display:flex; justify-content:space-between; align-items:center; font-size:0.74rem; color:var(--text-muted);">
            <span>Última sincronización API transportista: hace 15 min (historial conservado)</span>
            <button class="btn btn-outline" style="padding:3px 8px; font-size:0.72rem;" onclick="advanceRmaTracking()">Sync API</button>
          </div>
        ` : ''}
      </div>
    </div>
  `;
}

function balanceCdnLoad() { const db = Store.getDB(); db.cdnNodes.forEach(n => { if (n.cpu > 85) n.cpu = 62; }); Store.saveDB(db); mod4Feedback = `<div class="alert alert-success"><span><strong>✓ Balanceo ejecutado:</strong> CPU de Node-FRA-03 bajó de 95% a 62%.</span></div>`; renderView(); }
function simulateTrafficSpike() { const db = Store.getDB(); const f = db.cdnNodes.find(n => n.id === 'Node-FRA-03'); if (f) f.cpu = 95; Store.saveDB(db); mod4Feedback = ''; renderView(); }
function generateRmaLabel() {
  const serial = rmaSerialInput.trim().toUpperCase(); const db = Store.getDB();
  if (db.usedRmaSerials.includes(serial)) { mod4Feedback = `<div class="alert alert-danger"><span><strong>✕ Serie Duplicada (RN-13):</strong> <code>${serial}</code> ya tiene una garantía RMA utilizada.</span></div>`; renderView(); return; }
  db.usedRmaSerials.push(serial); Store.saveDB(db);
  rmaGenerated = true; rmaTimelineStep = 2;
  mod4Feedback = `<div class="alert alert-success"><span><strong>✓ Garantía Validada (RN-13 / RN-14):</strong> Serie <code>${serial}</code> registrada. Etiqueta <code>etiqueta_rma_9941.pdf</code> generada.</span></div>`; renderView();
}
function advanceRmaTracking() { rmaTimelineStep = rmaTimelineStep < 4 ? rmaTimelineStep + 1 : 3; mod4Feedback = `<div class="alert alert-info"><span><strong>Sincronización Horaria API Transportista (RN-20):</strong> Evento añadido sin sobrescribir historial.</span></div>`; renderView(); }