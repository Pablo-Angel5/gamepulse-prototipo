const DEFAULT_DB = {
  users: [
    { id: 'u1', user: 'jugador', pass: '1234', name: 'Carlos Mendoza', role: 'JUGADOR', sanctioned: false },
    { id: 'u2', user: 'sancionado', pass: '1234', name: 'ToxicPlayer99', role: 'JUGADOR', sanctioned: true },
    { id: 'u3', user: 'dev', pass: '1234', name: 'dev.qa01 (Andes Studio)', role: 'DESARROLLADOR', sanctioned: false },
    { id: 'u4', user: 'admin', pass: '1234', name: 'Analista Ops / Sec', role: 'ADMIN', sanctioned: false }
  ],

  regions: {
    PE: { label: 'Perú (PEN - 18% IGV)', currency: 'PEN', symbol: 'S/ ', rate: 3.75, tax: 0.18 },
    US: { label: 'Norteamérica (USD - 8.5% Tax)', currency: 'USD', symbol: '$', rate: 1, tax: 0.085 },
    EU: { label: 'Unión Europea (EUR - 19% IVA)', currency: 'EUR', symbol: '€', rate: 0.92, tax: 0.19 },
    GB: { label: 'Reino Unido (GBP - 20% VAT)', currency: 'GBP', symbol: '£', rate: 0.79, tax: 0.20 },
    JP: { label: 'Japón (JPY - 10% Tax)', currency: 'JPY', symbol: '¥', rate: 150, tax: 0.10 }
  },

  catalog: [
    { id: 'p1', title: 'Red Dead Redemption 2', type: 'JUEGO', priceUSD: 32.00, stock: null, color: '#991b1b' },
    { id: 'p2', title: 'Cyberpunk 2077', type: 'JUEGO', priceUSD: 39.99, stock: null, color: '#b45309' },
    { id: 'p3', title: 'PulseDeck OLED 512GB', type: 'HARDWARE', priceUSD: 549.00, stock: 4, color: '#3f3f46' }
  ],

  // Sin juegos precargados para que en la demo los compres en Módulo 1 y los reembolses en Módulo 2
  orders: [
    {
      id: 'ORD-9003', userId: 'u1', productId: 'p3', title: 'PulseDeck OLED 512GB', type: 'HARDWARE',
      totalFormatted: 'S/ 2429.33 PEN', status: 'COMPLETADO', hoursPlayed: 0, daysAgo: 10, serial: 'SN-DECK-884920', color: '#3f3f46'
    }
  ],

  tickets: [],
  processedIdempotencyKeys: [],

  cdnNodes: [
    { id: 'Node-AMS-01', region: 'EU', cpu: 45 },
    { id: 'Node-FRA-03', region: 'EU', cpu: 95 },
    { id: 'Node-NYC-01', region: 'US', cpu: 78 },
    { id: 'Node-TYO-02', region: 'JP', cpu: 38 }
  ],

  usedRmaSerials: ['SN-DECK-000111'],

  p2pItemAvailable: true,
  auditLogs: [
    { id: 'T-101', item: 'Karambit | Fade', seller: 'usuario_02', buyer: 'usuario_01', amount: 'S/ 100.00', fee: 'S/ 15.00', status: 'Completada', hash: 'a91f...c27e', flagged: false },
    { id: 'T-102', item: 'Guantes Deportivos', seller: 'usuario_05', buyer: 'usuario_01', amount: 'S/ 60.00', fee: 'S/ 9.00', status: 'Completada', hash: '4b8d...910a', flagged: false },
    { id: 'T-103', item: 'Caja Cromática X', seller: 'usuario_09', buyer: 'usuario_03', amount: 'S/ 25.00', fee: 'S/ 3.75', status: 'Cancelada', hash: '7e2c...551f', flagged: false },
    { id: 'T-104', item: 'AK-47 | Emperatriz', seller: 'usuario_11', buyer: 'usuario_04', amount: 'S/ 80.00', fee: 'S/ 12.00', status: 'En revisión', hash: 'c30a...884b', flagged: true }
  ],
  vacCases: [
    { id: 'V-21', account: 'usuario_07', signature: 'sig_88A1', status: 'Cuarentena' },
    { id: 'V-22', account: 'usuario_12', signature: 'sig_31C9', status: 'Cuarentena' },
    { id: 'V-23', account: 'usuario_30', signature: 'sig_77B4', status: 'Lista blanca' }
  ],
  reviewBombingExcluded: true
};

const Store = {
  getDB() {
    const raw = localStorage.getItem('GAMEPULSE_DB');
    if (!raw) {
      localStorage.setItem('GAMEPULSE_DB', JSON.stringify(DEFAULT_DB));
      return JSON.parse(JSON.stringify(DEFAULT_DB));
    }
    return JSON.parse(raw);
  },
  saveDB(db) { localStorage.setItem('GAMEPULSE_DB', JSON.stringify(db)); },
  resetDemo() {
    localStorage.setItem('GAMEPULSE_DB', JSON.stringify(DEFAULT_DB));
    localStorage.removeItem('GAMEPULSE_SESSION');
    window.location.href = 'index.html';
  },
  getSession() {
    const raw = localStorage.getItem('GAMEPULSE_SESSION');
    return raw ? JSON.parse(raw) : null;
  },
  setSession(user) { localStorage.setItem('GAMEPULSE_SESSION', JSON.stringify(user)); },
  logout() {
    localStorage.removeItem('GAMEPULSE_SESSION');
    window.location.href = 'index.html';
  }
};