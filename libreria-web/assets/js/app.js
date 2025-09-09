// Librería Web - Lógica principal con backend real (Express + Stripe)
(function(){
  'use strict';

  const API_BASE = location.origin + '/api';

  // Elements
  const sections = [...document.querySelectorAll('[data-route-section]')];
  const navMenu = document.getElementById('navMenu');
  const navToggle = document.getElementById('navToggle');
  const navAuth = document.getElementById('navAuth');
  const navCartCount = document.getElementById('navCartCount');
  const yearEl = document.getElementById('year');

  // Home
  const homeHighlights = document.getElementById('homeHighlights');
  const globalSearchForm = document.getElementById('globalSearchForm');
  const globalSearchInput = document.getElementById('globalSearchInput');

  // Catalog
  const categoryChips = document.getElementById('categoryChips');
  const sortSelect = document.getElementById('sortSelect');
  const catalogGrid = document.getElementById('catalogGrid');
  const catalogEmpty = document.getElementById('catalogEmpty');

  // Cart
  const cartSection = document.getElementById('cart');
  const cartItems = document.getElementById('cartItems');
  const cartEmpty = document.getElementById('cartEmpty');
  const subtotalAmount = document.getElementById('subtotalAmount');
  const shippingAmount = document.getElementById('shippingAmount');
  const totalAmount = document.getElementById('totalAmount');
  const toCheckoutBtn = document.getElementById('toCheckoutBtn');

  // Checkout
  const checkoutSection = document.getElementById('checkout');
  const checkoutForm = document.getElementById('checkoutForm');
  const checkoutItems = document.getElementById('checkoutItems');
  const coSubtotal = document.getElementById('coSubtotal');
  const coShipping = document.getElementById('coShipping');
  const coTotal = document.getElementById('coTotal');
  const checkoutSuccess = document.getElementById('checkoutSuccess');

  // Profile
  const profileContent = document.getElementById('profileContent');

  // Auth
  const loginForm = document.getElementById('loginForm');
  const registerForm = document.getElementById('registerForm');

  // Support
  const supportForm = document.getElementById('supportForm');

  // State helpers
  const state = {
    books: [],
    categories: [],
  };
  const getState = () => ({
    ...state,
    cart: store.get('cart', []),
    user: store.get('user', null),
    token: store.get('token', null),
  });
  const setState = (key, value) => store.set(key, value);

  // API helper
  async function api(path, { method = 'GET', json, auth = false } = {}){
    const opts = { method, headers: { 'Content-Type': 'application/json' } };
    if(json) opts.body = JSON.stringify(json);
    const { token } = getState();
    if(auth && token) opts.headers.Authorization = `Bearer ${token}`;
    const res = await fetch(`${API_BASE}${path}`, opts);
    if(!res.ok){
      let err = 'Error de servidor';
      try{ const d = await res.json(); err = d.error || err; }catch{}
      throw new Error(err);
    }
    try{ return await res.json(); }catch{ return null; }
  }

  // Router
  function showRoute(hash){
    const route = (hash||'#home').replace('#','');
    sections.forEach(sec => {
      const active = sec.id === route;
      sec.hidden = !active;
      if(active) sec.setAttribute('aria-current','page');
      else sec.removeAttribute('aria-current');
    });
    // Update nav current
    [...document.querySelectorAll('[data-route]')].forEach(a => {
      const isActive = a.getAttribute('href') === `#${route}`;
      a.setAttribute('aria-current', isActive ? 'page' : 'false');
    });
    if(navMenu.classList.contains('open')) navMenu.classList.remove('open');

    switch(route){
      case 'home': renderHome(); break;
      case 'catalog': renderCatalog(); break;
      case 'cart': renderCart(); break;
      case 'checkout': renderCheckout(); break;
      case 'profile': renderProfile(); break;
      case 'login': renderAuth(); break;
      case 'terms': break;
      case 'support': break;
      default: location.hash = '#home';
    }
  }

  // UI Helpers
  function el(html){
    const t = document.createElement('template');
    t.innerHTML = html.trim();
    return t.content.firstElementChild;
  }
  function updateCartCount(){
    const { cart } = getState();
    const count = cart.reduce((s,i)=>s+i.qty,0);
    navCartCount.textContent = count;
  }
  function addToCart(id){
    const st = getState();
    const item = st.cart.find(i=>i.id===id);
    if(item) item.qty += 1; else st.cart.push({ id, qty:1 });
    setState('cart', st.cart);
    updateCartCount();
  }
  function removeFromCart(id){
    const st = getState();
    setState('cart', st.cart.filter(i=>i.id!==id));
    updateCartCount();
  }
  function setQty(id, qty){
    const st = getState();
    const it = st.cart.find(i=>i.id===id);
    if(!it) return;
    it.qty = Math.max(1, qty|0);
    setState('cart', st.cart);
  }
  function computeTotals(cart){
    const withData = cart.map(c=>({ ...c, book: state.books.find(b=>b.id===c.id) })).filter(x=>!!x.book);
    const subtotal = withData.reduce((s, i)=> s + i.book.price * i.qty, 0);
    const shipping = withData.length ? 1200 : 0; // flat shipping
    const total = subtotal + shipping;
    return { withData, subtotal, shipping, total };
  }
  function requireAuth(nextHash){
    const { user } = getState();
    if(!user){ location.hash = '#login'; return false; }
    if(nextHash) location.hash = nextHash;
    return true;
  }

  // Data loaders
  async function loadCatalog(){
    const [cats, books] = await Promise.all([
      api('/catalog/categories'),
      api('/catalog/books'),
    ]);
    state.categories = cats;
    state.books = books;
  }

  // Renders
  function renderHome(){
    // ensure data
    if(!state.books.length){ loadCatalog().then(renderHome).catch(console.error); return; }
    const { books } = state;
    const sample = [...books].slice(0, 10);
    homeHighlights.innerHTML = '';
    sample.forEach(b => {
      const card = el(`
        <article class="card book-card">
          <div class="book-cover">
            ${b.image ? `<img src="${b.image}" alt="${b.title}">` : `<div class="cover-fallback" aria-hidden="true">${b.title.slice(0,1)}</div>`}
          </div>
          <h3 class="book-title">${b.title}</h3>
          <p class="book-author">${b.author}</p>
          <div class="book-meta">
            <span class="price">${money(b.price)}</span>
            <button class="btn-add" data-add="${b.id}">Agregar</button>
          </div>
        </article>
      `);
      card.querySelector('[data-add]').addEventListener('click',()=>addToCart(b.id));
      homeHighlights.appendChild(card);
    });
  }

  function renderCatalog(){
    if(!state.books.length){ loadCatalog().then(renderCatalog).catch(console.error); return; }
    const { categories, books } = state;
    // Chips
    categoryChips.innerHTML = '';
    const q = new URLSearchParams(location.hash.split('?')[1] || '');
    const activeCat = q.get('cat') || 'all';
    const activeSearch = q.get('q') || '';

    const chipAll = el(`<button class="chip ${activeCat==='all'?'active':''}" data-cat="all">Todas</button>`);
    chipAll.addEventListener('click', ()=> setQuery({ cat:'all' }));
    categoryChips.appendChild(chipAll);

    categories.forEach(c =>{
      const chip = el(`<button class="chip ${activeCat===c.id?'active':''}" data-cat="${c.id}">${c.name}</button>`);
      chip.addEventListener('click', ()=> setQuery({ cat: c.id }));
      categoryChips.appendChild(chip);
    });

    // Sort
    sortSelect.value = q.get('sort') || 'relevance';
    sortSelect.onchange = () => setQuery({ sort: sortSelect.value });

    // Filter
    let results = books.filter(b => activeCat==='all' || b.category===activeCat);
    if(activeSearch){
      const s = activeSearch.toLowerCase();
      results = results.filter(b => b.title.toLowerCase().includes(s) || b.author.toLowerCase().includes(s));
    }
    // Sort
    const sort = sortSelect.value;
    results = [...results];
    if(sort==='priceAsc') results.sort((a,b)=>a.price-b.price);
    else if(sort==='priceDesc') results.sort((a,b)=>b.price-a.price);
    else if(sort==='titleAsc') results.sort((a,b)=>a.title.localeCompare(b.title));
    else if(sort==='titleDesc') results.sort((a,b)=>b.title.localeCompare(a.title));

    // Render grid
    catalogGrid.innerHTML='';
    if(!results.length){
      catalogEmpty.hidden = false;
      return;
    }
    catalogEmpty.hidden = true;

    results.forEach(b => {
      const card = el(`
        <article class="card book-card">
          <div class="book-cover">
            ${b.image ? `<img src="${b.image}" alt="${b.title}">` : `<div class="cover-fallback" aria-hidden="true">${b.title.slice(0,1)}</div>`}
          </div>
          <h3 class="book-title">${b.title}</h3>
          <p class="book-author">${b.author}</p>
          <div class="book-meta">
            <span class="price">${money(b.price)}</span>
            <button class="btn-add" data-add="${b.id}">Agregar</button>
          </div>
        </article>
      `);
      card.querySelector('[data-add]').addEventListener('click',()=>addToCart(b.id));
      catalogGrid.appendChild(card);
    });
  }

  function renderCart(){
    if(!state.books.length){ loadCatalog().then(renderCart).catch(console.error); return; }
    const { cart } = getState();
    cartItems.innerHTML = '';
    if(!cart.length){
      cartSection.querySelector('.cart-layout').classList.add('hide');
      document.getElementById('cartEmpty').hidden = false;
      subtotalAmount.textContent = money(0);
      shippingAmount.textContent = money(0);
      totalAmount.textContent = money(0);
      return;
    }
    cartSection.querySelector('.cart-layout').classList.remove('hide');
    document.getElementById('cartEmpty').hidden = true;

    const { withData, subtotal, shipping, total } = computeTotals(cart);

    withData.forEach(({ id, qty, book }) => {
      const row = el(`
        <div class="cart-item">
          <div class="book-cover">${book.image ? `<img src="${book.image}" alt="${book.title}">` : `<div class="cover-fallback" aria-hidden="true">${book.title.slice(0,1)}</div>`}</div>
          <div>
            <div class="cart-item-title">${book.title}</div>
            <div class="book-author">${book.author}</div>
            <div class="price">${money(book.price)}</div>
          </div>
          <div style="display:flex;flex-direction:column;gap:.4rem;align-items:end">
            <div class="qty">
              <button data-dec="${id}">-</button>
              <input type="text" inputmode="numeric" value="${qty}" aria-label="Cantidad" />
              <button data-inc="${id}">+</button>
            </div>
            <button class="btn" data-remove="${id}">Quitar</button>
          </div>
        </div>
      `);
      row.querySelector('[data-dec]').onclick = ()=>{ setQty(id, qty-1); renderCart(); };
      row.querySelector('[data-inc]').onclick = ()=>{ setQty(id, qty+1); renderCart(); };
      row.querySelector('[data-remove]').onclick = ()=>{ removeFromCart(id); renderCart(); };
      row.querySelector('input').onchange = (e)=>{ setQty(id, parseInt(e.target.value||'1',10)); renderCart(); };
      cartItems.appendChild(row);
    });

    subtotalAmount.textContent = money(subtotal);
    shippingAmount.textContent = money(shipping);
    totalAmount.textContent = money(total);

    toCheckoutBtn.onclick = () => { if(requireAuth('#checkout')) renderCheckout(); };
  }

  function renderCheckout(){
    if(!state.books.length){ loadCatalog().then(renderCheckout).catch(console.error); return; }
    const { cart } = getState();
    const { withData, subtotal, shipping, total } = computeTotals(cart);

    checkoutItems.innerHTML = '';
    withData.forEach(({ book, qty }) => {
      checkoutItems.appendChild(el(`<div style="display:flex;justify-content:space-between"><span>${book.title} × ${qty}</span><span>${money(book.price*qty)}</span></div>`));
    });
    coSubtotal.textContent = money(subtotal);
    coShipping.textContent = money(shipping);
    coTotal.textContent = money(total);

    checkoutSuccess.hidden = true;

    checkoutForm.onsubmit = async (e) => {
      e.preventDefault();
      const fullName = document.getElementById('fullName');
      const address = document.getElementById('address');
      const city = document.getElementById('city');
      const zip = document.getElementById('zip');
      const accept = document.getElementById('acceptTerms');

      const fields = [fullName,address,city,zip];
      for(const f of fields){ if(!f.value.trim()){ f.focus(); return; } }
      if(!accept.checked){ accept.focus(); return; }

      // Crear sesión de pago en backend
      const items = withData.map(w=>({ id:w.book.id, title:w.book.title, price:w.book.price, qty:w.qty }));
      try{
        const { url, id: sessionId } = await api('/payments/create-checkout-session', {
          method:'POST', json: {
            items,
            successUrl: location.origin + '/#checkout',
            cancelUrl: location.origin + '/#cart',
          }
        });
        // Guardar datos temporales para crear orden al volver
        sessionStorage.setItem('pendingOrder', JSON.stringify({ items, totals: { subtotal, shipping, total }, address: { fullName: fullName.value, address: address.value, city: city.value, zip: zip.value }, sessionId }));
        location.href = url; // redirigir a Stripe
      }catch(err){
        alert(err.message || 'Error al iniciar pago');
      }
    };

    // Si volvemos de Stripe con session_id (viene en el hash), verificamos y creamos la orden
    const hq = new URLSearchParams(location.hash.split('?')[1] || '');
    const sid = hq.get('session_id');
    if(sid){
      finalizeOrderFromStripe(sid).catch(console.error);
      const [baseHash] = location.hash.split('?');
      history.replaceState(null, '', location.origin + '/' + baseHash);
    }
  }

  async function finalizeOrderFromStripe(sessionId){
    try{
      const session = await api(`/payments/session/${sessionId}`);
      if(session.payment_status !== 'paid') return;
      const pending = JSON.parse(sessionStorage.getItem('pendingOrder') || 'null');
      if(!pending || pending.sessionId !== sessionId) return;

      const { token } = getState();
      if(!token){ location.hash = '#login'; return; }

      const order = await api('/orders', { method:'POST', auth:true, json: {
        items: pending.items,
        totals: pending.totals,
        address: pending.address,
        payment: { status: 'paid', sessionId }
      }});

      setState('cart', []);
      updateCartCount();
      checkoutSuccess.hidden = false;
      sessionStorage.removeItem('pendingOrder');
    }catch(err){
      console.error(err);
    }
  }

  function renderProfile(){
    const { user, token } = getState();
    profileContent.innerHTML = '';
    if(!user){
      profileContent.appendChild(el(`<div class="card"><p>Debes iniciar sesión para ver tu perfil.</p><a href="#login" class="btn">Ir a iniciar sesión</a></div>`));
      return;
    }

    const card = el(`<section class="card"><h3>${user.name}</h3><p class="hint">${user.email}</p></section>`);
    profileContent.appendChild(card);

    const ordWrap = el(`<section class="card"><h3>Pedidos</h3><div id="ordersList"></div></section>`);
    profileContent.appendChild(ordWrap);

    const list = ordWrap.querySelector('#ordersList');
    api('/orders', { auth:true }).then(orders => {
      if(!orders.length){ list.appendChild(el('<p class="hint">No tienes pedidos todavía.</p>')); return; }
      orders.forEach(o => {
        const item = el(`<div class="order">
          <h4>Pedido ${o.id}</h4>
          <p class="hint">${new Date(o.createdAt).toLocaleString()}</p>
          <ul>${o.items.map(i=>`<li>${i.title} × ${i.qty} — ${money(i.price*i.qty)}</li>`).join('')}</ul>
          <p style="text-align:right;margin:.5rem 0 0"><strong>Total: ${money(o.totals.total)}</strong></p>
        </div>`);
        list.appendChild(item);
      });
    }).catch(err=>{
      list.appendChild(el(`<p class="hint">Error al cargar pedidos: ${err.message}</p>`));
    });
  }

  function renderAuth(){
    const { user } = getState();
    if(user){ location.hash = '#profile'; return; }
    // login
    loginForm.onsubmit = async (e)=>{
      e.preventDefault();
      const email = document.getElementById('loginEmail').value.trim().toLowerCase();
      const password = document.getElementById('loginPassword').value;
      if(password.length < 6) return;
      try{
        const { token, user } = await api('/auth/login', { method:'POST', json:{ email, password } });
        setState('token', token);
        setState('user', user);
        syncAuthUI();
        location.hash = '#profile';
      }catch(err){ alert(err.message); }
    };

    // register
    registerForm.onsubmit = async (e)=>{
      e.preventDefault();
      const name = document.getElementById('regName').value.trim();
      const email = document.getElementById('regEmail').value.trim().toLowerCase();
      const password = document.getElementById('regPassword').value;
      if(password.length < 6) return;
      try{
        const { token, user } = await api('/auth/register', { method:'POST', json:{ name, email, password } });
        setState('token', token);
        setState('user', user);
        syncAuthUI();
        location.hash = '#profile';
      }catch(err){ alert(err.message); }
    };
  }

  function handleLogout(){
    setState('user', null);
    setState('token', null);
    syncAuthUI();
    location.hash = '#home';
  }

  function syncAuthUI(){
    const { user } = getState();
    if(user){
      navAuth.textContent = 'Salir';
      navAuth.onclick = (e)=>{ e.preventDefault(); handleLogout(); };
    }else{
      navAuth.textContent = 'Ingresar';
      navAuth.onclick = null;
      navAuth.setAttribute('href', '#login');
    }
  }

  function setQuery(patch){
    const [hash, qs] = location.hash.split('?');
    const q = new URLSearchParams(qs || '');
    Object.entries(patch).forEach(([k,v]) => {
      if(v===null || v===undefined || v==='all' || v==='') q.delete(k); else q.set(k, v);
    });
    location.hash = `${hash}?${q.toString()}`.replace(/\?$/, '');
  }

  function init(){
    yearEl.textContent = new Date().getFullYear();

    // mobile nav toggle
    navToggle.onclick = ()=>{
      const isOpen = navMenu.classList.toggle('open');
      navToggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    };

    // route links
    document.body.addEventListener('click', (e)=>{
      const a = e.target.closest('a[data-route]');
      if(!a) return;
      e.preventDefault();
      location.hash = a.getAttribute('href');
    });

    // search
    globalSearchForm.onsubmit = (e)=>{
      e.preventDefault();
      const q = globalSearchInput.value.trim();
      location.hash = '#catalog';
      setTimeout(()=> setQuery({ q }), 0);
    };

    updateCartCount();
    syncAuthUI();

    window.addEventListener('hashchange', ()=> showRoute(location.hash));
    if(!location.hash) location.hash = '#home';
    showRoute(location.hash);
  }

  document.addEventListener('DOMContentLoaded', init);
})();
