let currentRegion = 'PE';
let selectedProductId = 'p1';
let cardMode = 'SAVED';
let hasCoupon = false;
let couponCode = '';
let currentIdempotencyKey = generateIdemKey();
let mod1Feedback = '';

function generateIdemKey() {
  return 'IDEM-' + Math.random().toString(36).substring(2, 10).toUpperCase();
}

function formatMoney(amountUSD) {
  const reg = Store.getDB().regions[currentRegion];
  const converted = amountUSD * reg.rate;
  return `${reg.symbol}${reg.currency === 'JPY' ? Math.round(converted) : converted.toFixed(2)}`;
}

function renderModule1(view) {
  const db = Store.getDB();
  const reg = db.regions[currentRegion];
  const prod = db.catalog.find(p => p.id === selectedProductId) || db.catalog[0];
  const regionOptions = Object.entries(db.regions).map(([c, r]) => `<option value="${c}" ${c === currentRegion ? 'selected' : ''}>${r.label}</option>`).join('');
  const prodOptions = db.catalog.map(p => `<option value="${p.id}" ${p.id === selectedProductId ? 'selected' : ''}>${p.title} (${p.type})</option>`).join('');

  const subtotalUSD = prod.priceUSD;
  const discountUSD = (hasCoupon && couponCode.trim().toUpperCase() === 'PULSE10') ? subtotalUSD * 0.10 : 0;
  const taxableUSD = Math.max(0.01, subtotalUSD - discountUSD);
  const taxUSD = taxableUSD * reg.tax;
  const totalUSD = taxableUSD + taxUSD;

  view.innerHTML = `
    <div class="section-header">
      <div class="section-title">
        <h1>Pasarela de Pago y Checkout Regional (CU-01)</h1>
        <p>Validación PCI-DSS (&lt; 3s), idempotencia y reversión automática de saldo (&lt; 24h)</p>
      </div>
      <div class="toolbar">
        <label style="font-size:0.82rem; color:var(--text-muted);">Ítem en checkout:</label>
        <select class="form-control" style="width:auto;" onchange="selectedProductId=this.value; currentIdempotencyKey=generateIdemKey(); mod1Feedback=''; renderView();">${prodOptions}</select>
      </div>
    </div>
    ${session.sanctioned ? `<div class="alert alert-danger"><span><strong>Cuenta Restringida (RN-18):</strong> Esta cuenta tiene una sanción activa y no puede completar pagos.</span></div>` : ''}
    ${mod1Feedback}
    <div class="checkout-split">
      <div class="panel-card">
        <h2>Pago con Tarjeta</h2>
        <label class="radio-option"><input type="radio" name="cardType" ${cardMode === 'SAVED' ? 'checked' : ''} onchange="cardMode='SAVED'; renderView();" /><span><strong>Visa terminada en 4242</strong></span></label>
        <label class="radio-option"><input type="radio" name="cardType" ${cardMode === 'NEW' ? 'checked' : ''} onchange="cardMode='NEW'; renderView();" /><span>Usar otra tarjeta</span></label>
        <div style="margin-top:14px; ${cardMode === 'SAVED' ? 'opacity:0.75;' : ''}">
          <div class="form-row-3 form-group">
            <div><label>Número de Tarjeta</label><input type="text" class="form-control" value="${cardMode === 'SAVED' ? '•••• •••• •••• 4242' : ''}" placeholder="4532 •••• •••• 8890" ${cardMode === 'SAVED' ? 'disabled' : ''} /></div>
            <div><label>Caducidad</label><input type="text" class="form-control" value="${cardMode === 'SAVED' ? '08/28' : ''}" placeholder="MM/AA" ${cardMode === 'SAVED' ? 'disabled' : ''} /></div>
            <div><label style="display:flex; align-items:center; justify-content:space-between;">CVV <span class="help-tip" data-tip="Código de seguridad de 3 o 4 dígitos al reverso de la tarjeta.">?</span></label><input type="password" class="form-control" value="${cardMode === 'SAVED' ? '123' : ''}" maxlength="4" ${cardMode === 'SAVED' ? 'disabled' : ''} /></div>
          </div>
          <div class="form-row-2 form-group">
            <div><label>Nombres</label><input type="text" class="form-control" value="${session.name.split(' ')[0]}" /></div>
            <div><label>Apellidos</label><input type="text" class="form-control" value="${session.name.split(' ')[1] || 'Usuario'}" /></div>
          </div>
        </div>
        <div class="form-group"><label>País / Región (RN-09)</label><select class="form-control" onchange="currentRegion=this.value; mod1Feedback=''; renderView();">${regionOptions}</select></div>
        <label style="display:flex; align-items:center; gap:8px; font-size:0.83rem; color:var(--text-muted); margin-bottom:18px; cursor:pointer;"><input type="checkbox" checked /> Guardar mi información de pago para facilitar el proceso de pago</label>
        <div style="display:flex; gap:10px; flex-wrap:wrap;">
          <button class="btn btn-success" style="flex:1;" onclick="processPayment('SUCCESS')">Pagar ${formatMoney(totalUSD)}</button>
          <button class="btn btn-danger" onclick="processPayment('FAIL_REVERT')">Cancelar / Simular Fallo ✕</button>
        </div>
        <button class="btn btn-outline btn-full" style="margin-top:8px;" onclick="processPayment('RETRY_DUPLICATE')"><i data-lucide="copy-check" size="15"></i> Simular Reintento de Red (Misma Llave)</button>
        <div class="pci-note"><i data-lucide="lock" size="14"></i> Pago cifrado y protegido bajo estándar PCI-DSS (RNF-05)</div>
      </div>
      <div class="panel-card">
        <h2>Resumen del Pedido</h2>
        <div style="display:flex; gap:14px; align-items:center; padding-bottom:14px; border-bottom:1px solid var(--border);">
          <div class="mini-cover" style="background:${prod.color};"><i data-lucide="${prod.type === 'JUEGO' ? 'gamepad-2' : 'cpu'}" size="30" color="#fff"></i></div>
          <div>
            <div style="font-weight:700; font-size:1.02rem;">${prod.title}</div>
            <div style="font-size:1.15rem; font-weight:700; color:#2dd4bf; margin:2px 0;">${formatMoney(subtotalUSD)}</div>
            <div style="font-size:0.78rem; color:var(--text-muted);">Método de pago: Pago con tarjeta • ${prod.type}</div>
          </div>
        </div>
        <div class="summary-box">
          <div class="summary-row"><span>Subtotal:</span><span>${formatMoney(subtotalUSD)}</span></div>
          <div class="summary-row"><span>Descuento:</span><span>- ${formatMoney(discountUSD)}</span></div>
          <div class="summary-row"><span style="display:flex; align-items:center; gap:6px;">${reg.currency === 'PEN' ? 'IGV (18%)' : `Impuesto (${(reg.tax * 100).toFixed(1)}%)`}<span class="help-tip" data-tip="Impuesto calculado según la región seleccionada (RN-09 / RNF-11).">?</span></span><span>${formatMoney(taxUSD)}</span></div>
          <div class="summary-row summary-total"><span>Total:</span><span>${formatMoney(totalUSD)}</span></div>
        </div>
        <div style="display:flex; align-items:center; justify-content:space-between; margin-bottom:8px;">
          <label style="display:flex; align-items:center; gap:8px; font-size:0.85rem; cursor:pointer;"><input type="checkbox" ${hasCoupon ? 'checked' : ''} onchange="hasCoupon=this.checked; renderView();" /> ¿Tienes un cupón de descuento?</label>
          <span class="help-tip" data-tip="Usa el código PULSE10 para obtener 10% de descuento validando precio > 0 (RN-05).">?</span>
        </div>
        ${hasCoupon ? `<div style="display:flex; gap:8px; margin-bottom:10px;"><input type="text" class="form-control" placeholder="Código (ej. PULSE10)" value="${couponCode}" oninput="couponCode=this.value" /><button class="btn btn-primary" onclick="renderView()">Aplicar</button></div>` : ''}
        <div class="idempotency-box"><strong>Llave de Idempotencia (RN-17):</strong> ${currentIdempotencyKey}</div>
      </div>
    </div>
  `;
}

function processPayment(mode) {
  if (session.sanctioned) {
    mod1Feedback = `<div class="alert alert-danger"><span><strong>Operación Denegada (RN-18):</strong> Las cuentas sancionadas no pueden realizar compras.</span></div>`;
    renderView(); return;
  }
  const db = Store.getDB();
  const prod = db.catalog.find(p => p.id === selectedProductId);
  const reg = db.regions[currentRegion];

  if (mode === 'RETRY_DUPLICATE') {
    mod1Feedback = db.processedIdempotencyKeys.includes(currentIdempotencyKey)
      ? `<div class="alert alert-warning"><span><strong>Cobro Duplicado Evitado (RN-17):</strong> La llave <code>${currentIdempotencyKey}</code> ya fue procesada. No se realizó un segundo cargo.</span></div>`
      : `<div class="alert alert-info"><span>Ejecuta primero <strong>Pagar</strong> para registrar la llave y luego simula un reintento duplicado.</span></div>`;
    renderView(); return;
  }
  if (mode === 'FAIL_REVERT') {
    mod1Feedback = `<div class="alert alert-danger"><span><strong>✕ Error en el pago:</strong> Si se retuvo tu saldo, se revertirá automáticamente en menos de 24 horas (RN-06).</span><button class="btn btn-outline" style="padding:5px 12px;" onclick="mod1Feedback=''; renderView();">Reintentar</button></div>`;
    renderView(); return;
  }
  if (prod.type === 'JUEGO' && db.orders.some(o => o.productId === prod.id && o.status === 'COMPLETADO')) {
    mod1Feedback = `<div class="alert alert-warning"><span><strong>Licencia ya adquirida:</strong> Ya posees <strong>${prod.title}</strong> en tu biblioteca. Reembólsalo en el Módulo 2 o elige otro título.</span></div>`;
    renderView(); return;
  }

  const startTime = performance.now();
  db.processedIdempotencyKeys.push(currentIdempotencyKey);
  const subtotalUSD = prod.priceUSD;
  const discountUSD = (hasCoupon && couponCode.trim().toUpperCase() === 'PULSE10') ? subtotalUSD * 0.10 : 0;
  const totalUSD = Math.max(0.01, subtotalUSD - discountUSD) * (1 + reg.tax);

  db.orders.unshift({
    id: 'ORD-' + Math.floor(1000 + Math.random() * 9000), userId: session.id, productId: prod.id, title: prod.title, type: prod.type,
    totalFormatted: `${formatMoney(totalUSD)} ${reg.currency}`, status: 'COMPLETADO', hoursPlayed: 0.0, daysAgo: 0,
    serial: prod.type === 'HARDWARE' ? 'SN-DECK-' + Math.floor(100000 + Math.random() * 900000) : null, color: prod.color
  });
  Store.saveDB(db);
  const elapsed = ((performance.now() - startTime) / 1000 + 0.35).toFixed(2);
  mod1Feedback = `<div class="alert alert-success"><span><strong>✓ Pago aprobado en ${elapsed}s (RNF-01 &lt; 3s):</strong> <strong>${prod.title}</strong> registrado con llave <code>${currentIdempotencyKey}</code>.</span></div>`;
  renderView();
}