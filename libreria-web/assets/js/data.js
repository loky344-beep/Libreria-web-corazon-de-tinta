// Utilidades y almacenamiento para Librería Web (sin seed de catálogo)

// Formateo de moneda (ARS)
const money = (cents) => new Intl.NumberFormat('es-AR', { style: 'currency', currency: 'ARS' }).format((cents || 0) / 100);

// IDs simples
const uid = (p = 'id') => `${p}-${Math.random().toString(36).slice(2, 9)}`;

// Wrapper de localStorage seguro
const store = {
  get(key, def) {
    try { return JSON.parse(localStorage.getItem(key)) ?? def; } catch { return def; }
  },
  set(key, val) { localStorage.setItem(key, JSON.stringify(val)); },
  del(key) { localStorage.removeItem(key); }
};

// Inicializaciones mínimas (sin libros/categorías/pedidos locales)
(function seed(){
  if(store.get('cart') == null) store.set('cart', []);
  if(store.get('user') == null) store.set('user', null);
  if(store.get('token') == null) store.set('token', null);
})();
