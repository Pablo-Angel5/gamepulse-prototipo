let buildPreset = '100GB';
let buildName = 'game_build_2.4.1.pak';
let buildVersion = '2.4.1';
let buildSize = 98.4;
let buildRepo = 'QA-Builds';
let buildState = 'PAUSED';
let buildProgress = 50;
let qaApproved = false;
let buildTimer = null;

function renderModule3(view) {
  const transferredGB = ((buildSize * buildProgress) / 100).toFixed(1);
  const totalChunks = Math.round((buildSize * 1024) / 4);
  const doneChunks = Math.round((totalChunks * buildProgress) / 100);
  const isDone = buildProgress >= 100;

  view.innerHTML = `
    <div class="section-header">
      <div class="section-title">
        <h1>Portal de Desarrolladores — Carga de Builds y QA (CU-03)</h1>
        <p>Subida fragmentada (4 MB) hasta 100 GB con tolerancia a cortes y validación QA obligatoria</p>
      </div>
      <div>
        ${buildState === 'PUBLISHED'
          ? `<span class="badge-role" style="border-color:#14b8a6; color:#5eead4; font-size:0.85rem; padding:6px 12px;">✓ PUBLICADO EN TIENDA</span>`
          : `<button class="btn btn-success" ${!(isDone && qaApproved) ? 'disabled' : ''} onclick="publishBuild()"><i data-lucide="rocket" size="16"></i> ${!(isDone && qaApproved) ? 'Publicación Bloqueada (Requiere Carga 100% + QA)' : 'Publicar Build en Tienda'}</button>`}
      </div>
    </div>
    ${buildState === 'PAUSED' ? `<div class="alert alert-warning"><span><strong>✕ Conexión interrumpida:</strong> La carga está en pausa al <strong>${buildProgress}%</strong>. Se reanudará desde el último fragmento confirmado (#${doneChunks.toLocaleString()}), sin volver a 0% (RF-19 / RNF-04).</span><button class="btn btn-warning" style="padding:5px 14px;" onclick="startBuildUpload()">Reanudar</button></div>` : ''}
    ${buildState === 'PUBLISHED' ? `<div class="alert alert-success"><span><strong>✓ Build ${buildName} (v${buildVersion}) publicado en producción:</strong> Escaneo antivirus limpio, compatibilidad SO verificada y aprobación QA registrada (RN-15).</span></div>` : ''}
    <div class="checkout-split">
      <div class="panel-card">
        <h2>Carga de Build</h2>
        <div style="display:flex; gap:18px; margin-bottom:14px; font-size:0.86rem;">
          <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="radio" name="bPreset" ${buildPreset === '100GB' ? 'checked' : ''} onchange="setBuildPreset('100GB')" /> Build de ~100 GB</label>
          <label style="display:flex; align-items:center; gap:6px; cursor:pointer;"><input type="radio" name="bPreset" ${buildPreset === '50GB' ? 'checked' : ''} onchange="setBuildPreset('50GB')" /> Build de 50 GB (valor límite)</label>
        </div>
        <div class="form-row-2 form-group">
          <div><label>Nombre del build</label><input type="text" class="form-control" value="${buildName}" oninput="buildName=this.value" /></div>
          <div><label>Versión</label><input type="text" class="form-control" value="${buildVersion}" oninput="buildVersion=this.value" /></div>
        </div>
        <div class="form-row-2 form-group">
          <div><label>Tamaño</label><input type="text" class="form-control" value="${buildSize} GB" disabled /></div>
          <div><label>Repositorio destino</label><select class="form-control" onchange="buildRepo=this.value"><option ${buildRepo === 'QA-Builds' ? 'selected' : ''}>QA-Builds</option><option ${buildRepo === 'Staging-Release' ? 'selected' : ''}>Staging-Release</option></select></div>
        </div>
        <label style="display:flex; align-items:center; gap:8px; font-size:0.83rem; color:var(--text-muted); margin-bottom:14px;"><input type="checkbox" checked /> Verificar checksum SHA-256 al finalizar</label>
        <div style="display:flex; gap:8px; flex-wrap:wrap;">
          <button class="btn btn-success" ${isDone ? 'disabled' : ''} onclick="startBuildUpload()">${buildState === 'PAUSED' ? 'Reanudar carga' : 'Iniciar carga'}</button>
          <button class="btn btn-warning" ${buildState !== 'UPLOADING' ? 'disabled' : ''} onclick="pauseBuildUpload()">Simular Corte / Pausar</button>
          <button class="btn btn-danger" onclick="resetBuildUpload()">Cancelar ✕</button>
        </div>
        <div class="upload-box">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="font-size:0.9rem;">ID de carga: UP-0042</strong>
            <span class="badge-role" style="${isDone ? 'border-color:#14b8a6; color:#5eead4;' : ''}">Estado: ${isDone ? 'Completada (100%)' : (buildState === 'UPLOADING' ? 'Subiendo fragmentos...' : 'Interrumpida / En pausa')}</span>
          </div>
          <div class="progress-track"><div class="progress-fill ${buildState === 'PAUSED' && !isDone ? 'paused' : ''}" style="width:${buildProgress}%;"></div></div>
          <div style="display:grid; grid-template-columns:repeat(4,1fr); gap:8px; text-align:center; font-size:0.8rem;">
            <div><strong>${transferredGB} / ${buildSize} GB</strong><div style="color:var(--text-muted); font-size:0.72rem;">transferido</div></div>
            <div><strong>${buildProgress} %</strong><div style="color:var(--text-muted); font-size:0.72rem;">avance</div></div>
            <div><strong>${buildState === 'UPLOADING' ? '142 MB/s' : '0 MB/s'}</strong><div style="color:var(--text-muted); font-size:0.72rem;">velocidad</div></div>
            <div><strong>${isDone ? '0s' : (buildState === 'UPLOADING' ? '≈ 3 min' : '≈ 9 min 40 s')}</strong><div style="color:var(--text-muted); font-size:0.72rem;">restante</div></div>
          </div>
          <div style="margin-top:12px; padding-top:10px; border-top:1px dashed var(--border); font-size:0.78rem; color:var(--text-muted);">
            <div>Último fragmento confirmado: <strong>#${doneChunks.toLocaleString()} de ${totalChunks.toLocaleString()}</strong></div>
            <div>Integridad (SHA-256 origen vs. cargado): <strong style="color:${isDone ? '#5eead4' : '#fde68a'};">${isDone ? 'VERIFICADO (Coincide)' : 'pendiente'}</strong></div>
          </div>
        </div>
      </div>
      <div class="panel-card">
        <h2>Registro central de QA</h2>
        <div style="display:grid; grid-template-columns:130px 1fr; gap:6px; font-size:0.84rem; margin-bottom:14px;">
          <span style="color:var(--text-muted);">Build:</span><strong>${buildName}</strong>
          <span style="color:var(--text-muted);">Versión:</span><span>${buildVersion}</span>
          <span style="color:var(--text-muted);">Tamaño:</span><span>${buildSize} GB</span>
          <span style="color:var(--text-muted);">Hash SHA-256:</span><code>9f2c...a41e</code>
          <span style="color:var(--text-muted);">Usuario:</span><span>dev.qa01</span>
        </div>
        <table class="qa-table">
          <thead><tr><th>Evento</th><th>Hora</th><th>Detalle</th></tr></thead>
          <tbody>
            <tr><td>Inicio de carga</td><td>10:02:11</td><td>ID UP-0042</td></tr>
            <tr><td>Avance 25 %</td><td>10:07:05</td><td>Fragmento #${Math.round(totalChunks * 0.25).toLocaleString()}</td></tr>
            <tr class="${buildState === 'PAUSED' && !isDone ? 'row-highlight' : ''}"><td>${isDone ? 'Avance 50 %' : 'Corte detectado'}</td><td>10:11:50</td><td>50 % • fragmento #${Math.round(totalChunks * 0.5).toLocaleString()}</td></tr>
            <tr class="${isDone ? '' : 'row-pending'}"><td>Conexión restablecida</td><td>${isDone ? '10:12:04' : '—'}</td><td>${isDone ? 'Completado' : 'Pendiente'}</td></tr>
            <tr class="${isDone ? '' : 'row-pending'}"><td>Carga completada</td><td>${isDone ? '10:15:38' : '—'}</td><td>100 % • ${buildSize} GB</td></tr>
            <tr class="${isDone ? '' : 'row-pending'}"><td>Checksum & Antivirus</td><td>${isDone ? '10:15:40' : '—'}</td><td>${isDone ? '0 amenazas • Win/Linux/SteamOS OK' : 'Hash origen = hash cargado'}</td></tr>
          </tbody>
        </table>
        <div style="margin-top:16px; padding:12px; background:var(--bg-elevated); border-radius:8px; border:1px solid var(--border);">
          <label style="display:flex; align-items:center; gap:8px; font-size:0.84rem; cursor:pointer;">
            <input type="checkbox" ${qaApproved ? 'checked' : ''} ${!isDone ? 'disabled' : ''} onchange="qaApproved=this.checked; renderView();" />
            <span><strong>Certificación Analista QA (RN-15):</strong> Aprobar build sin vulnerabilidades críticas</span>
          </label>
        </div>
      </div>
    </div>
  `;
}

function setBuildPreset(p) { buildPreset = p; buildSize = p === '100GB' ? 98.4 : 50.0; resetBuildUpload(); }
function startBuildUpload() {
  if (buildTimer) clearInterval(buildTimer); buildState = 'UPLOADING'; renderView();
  buildTimer = setInterval(() => {
    if (buildProgress < 100) { buildProgress = Math.min(100, buildProgress + 10); if (buildProgress === 100) { buildState = 'COMPLETED'; clearInterval(buildTimer); buildTimer = null; } renderView(); }
  }, 400);
}
function pauseBuildUpload() { if (buildTimer) { clearInterval(buildTimer); buildTimer = null; } buildState = 'PAUSED'; renderView(); }
function resetBuildUpload() { if (buildTimer) { clearInterval(buildTimer); buildTimer = null; } buildProgress = 50; buildState = 'PAUSED'; qaApproved = false; renderView(); }
function publishBuild() { buildState = 'PUBLISHED'; renderView(); }