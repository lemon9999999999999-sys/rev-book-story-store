(function () {
  'use strict';

  var BOOKS = [
    { id: 1, title: 'The Lantern in the Fog', author: 'Mira Hale', cat: 'Short Stories', img: 'img/b1.jpg', price: 12.99, old: 16.99, rating: 4.8, tag: 'Bestseller', pages: 184,
      desc: 'Twelve haunting short stories set on foggy coasts, in empty houses and along forgotten roads. Each tale ends with a quiet turn you will think about for days.' },
    { id: 2, title: 'Ashes of the Winter Crown', author: 'Daniel Rowe', cat: 'Fantasy', img: 'img/b2.jpg', price: 18.50, old: 0, rating: 4.9, tag: 'New', pages: 512,
      desc: 'When the last dragon wakes above the northern peaks, a young cartographer must choose between her kingdom and the creature that could save it.' },
    { id: 3, title: 'Moonlight Meadow Tales', author: 'Lena Fischer', cat: 'Children', img: 'img/b3.jpg', price: 9.99, old: 12.99, rating: 4.7, tag: 'Ages 3–8', pages: 64,
      desc: 'Ten gentle bedtime stories about a little fox and her best friend the rabbit. Illustrated on every page and perfect for reading aloud.' },
    { id: 4, title: 'Summer at the Seaside Pier', author: 'Clara Bennett', cat: 'Romance', img: 'img/b4.jpg', price: 13.75, old: 0, rating: 4.5, tag: '', pages: 326,
      desc: 'Two strangers, one summer, and a seaside town that keeps its secrets. A warm, funny and quietly moving love story.' },
    { id: 5, title: 'Two Moons Over Mars', author: 'Idris Kamal', cat: 'Sci-Fi', img: 'img/b5.jpg', price: 16.25, old: 19.99, rating: 4.6, tag: 'Staff pick', pages: 440,
      desc: 'The first colony on Mars hears a signal from beneath the red dust. A tense, clever science-fiction thriller about what we leave behind.' },
    { id: 6, title: 'The Gentle Morning Method', author: 'Sofia Alvarez', cat: 'Self-Help', img: 'img/b6.jpg', price: 11.40, old: 0, rating: 4.4, tag: '', pages: 210,
      desc: 'A practical guide to calmer mornings, clearer focus and small habits that last — no hustle culture, just gentle steps that work.' }
  ];
  var FORMATS = [
    { key: 'paper', label: 'Paperback', add: 0 },
    { key: 'ebook', label: 'Ebook', add: -4 },
    { key: 'audio', label: 'Audiobook', add: 5 }
  ];
  var cats = ['All'].concat(BOOKS.map(function (b) { return b.cat; }).filter(function (v, i, a) { return a.indexOf(v) === i; }));

  var state = { cat: 'All', q: '', sort: 'featured', cart: [] };
  try { state.cart = JSON.parse(localStorage.getItem('iwp_cart') || '[]'); } catch (e) { state.cart = []; }

  var $ = function (s) { return document.querySelector(s); };
  var money = function (n) { return '$' + n.toFixed(2); };
  var esc = function (s) {
    return String(s).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;').split(String.fromCharCode(34)).join('&quot;');
  };
  var stars = function (r) { var f = Math.round(r); return '★★★★★'.slice(0, f) + '☆☆☆☆☆'.slice(0, 5 - f) + ' <small>' + r.toFixed(1) + '</small>'; };
  var fmtOf = function (k) { return FORMATS.filter(function (f) { return f.key === k; })[0]; };
  var priceOf = function (b, k) { return Math.max(2.99, b.price + fmtOf(k).add); };

  function toast(msg) {
    var t = $('#toast'); t.textContent = msg; t.classList.add('show');
    clearTimeout(toast.t); toast.t = setTimeout(function () { t.classList.remove('show'); }, 2000);
  }

  /* ---------- shop ---------- */
  function renderChips() {
    $('#chips').innerHTML = cats.map(function (c) {
      return '<button class="chip' + (c === state.cat ? ' on' : '') + '" data-cat="' + esc(c) + '">' + esc(c) + '</button>';
    }).join('');
  }
  function renderGrid() {
    var list = BOOKS.filter(function (b) {
      var okC = state.cat === 'All' || b.cat === state.cat;
      var q = state.q.trim().toLowerCase();
      return okC && (!q || b.title.toLowerCase().indexOf(q) > -1 || b.author.toLowerCase().indexOf(q) > -1);
    });
    if (state.sort === 'low') list.sort(function (a, b) { return a.price - b.price; });
    if (state.sort === 'high') list.sort(function (a, b) { return b.price - a.price; });
    if (state.sort === 'rating') list.sort(function (a, b) { return b.rating - a.rating; });
    $('#empty').hidden = list.length > 0;
    $('#grid').innerHTML = list.map(function (b) {
      return '<article class="card">' +
        '<div class="cover" data-open="' + b.id + '"><img src="' + b.img + '" alt="Cover of ' + esc(b.title) + '" width="300" height="400" loading="lazy">' +
        (b.tag ? '<span class="tag">' + esc(b.tag) + '</span>' : '') + '</div>' +
        '<div class="info"><h3>' + esc(b.title) + '</h3><span class="author">' + esc(b.author) + '</span>' +
        '<span class="stars">' + stars(b.rating) + '</span>' +
        '<div class="buy"><span class="price">' + money(b.price) + (b.old ? '<s>' + money(b.old) + '</s>' : '') + '</span>' +
        '<button class="add" data-add="' + b.id + '">Add</button></div></div></article>';
    }).join('');
  }

  /* ---------- product modal ---------- */
  var current = { id: 0, fmt: 'paper' };
  function openProduct(id) {
    var b = BOOKS.filter(function (x) { return x.id === id; })[0];
    current = { id: id, fmt: 'paper' };
    drawProduct(b);
    $('#modal').hidden = false;
    document.body.style.overflow = 'hidden';
  }
  function drawProduct(b) {
    $('#pd').innerHTML =
      '<img src="' + b.img + '" alt="Cover of ' + esc(b.title) + '">' +
      '<div><span class="meta">' + esc(b.cat) + ' · ' + b.pages + ' pages</span>' +
      '<h2>' + esc(b.title) + '</h2><span class="author">by ' + esc(b.author) + '</span>' +
      '<div class="stars" style="margin-top:6px">' + stars(b.rating) + '</div>' +
      '<p>' + esc(b.desc) + '</p>' +
      '<div class="formats">' + FORMATS.map(function (f) {
        return '<button class="fmt' + (f.key === current.fmt ? ' on' : '') + '" data-fmt="' + f.key + '">' + f.label + ' · ' + money(priceOf(b, f.key)) + '</button>';
      }).join('') + '</div>' +
      '<button class="btn primary" id="pdAdd">Add to cart — ' + money(priceOf(b, current.fmt)) + '</button></div>';
  }
  function closeProduct() { $('#modal').hidden = true; document.body.style.overflow = ''; }

  /* ---------- cart ---------- */
  function save() { localStorage.setItem('iwp_cart', JSON.stringify(state.cart)); }
  function addToCart(id, fmt) {
    fmt = fmt || 'paper';
    var it = state.cart.filter(function (c) { return c.id === id && c.fmt === fmt; })[0];
    if (it) it.qty++; else state.cart.push({ id: id, fmt: fmt, qty: 1 });
    save(); renderCart(); toast('Added to cart');
  }
  function totals() {
    var sub = 0, physical = false;
    state.cart.forEach(function (c) {
      var b = BOOKS.filter(function (x) { return x.id === c.id; })[0];
      sub += priceOf(b, c.fmt) * c.qty;
      if (c.fmt === 'paper') physical = true;
    });
    var ship = !physical || sub >= 35 ? 0 : 4.99;
    return { sub: sub, ship: ship, physical: physical, total: sub + ship };
  }
  function renderCart() {
    var n = state.cart.reduce(function (s, c) { return s + c.qty; }, 0);
    $('#cartCount').textContent = n;
    var box = $('#cartItems');
    if (!state.cart.length) {
      box.innerHTML = '<div class="cart-empty">📚<p>Your cart is empty.</p></div>';
      $('#cartFoot').style.display = 'none';
      return;
    }
    $('#cartFoot').style.display = '';
    box.innerHTML = state.cart.map(function (c, i) {
      var b = BOOKS.filter(function (x) { return x.id === c.id; })[0];
      return '<div class="line"><img src="' + b.img + '" alt="">' +
        '<div><h4>' + esc(b.title) + '</h4><small>' + fmtOf(c.fmt).label + ' · ' + money(priceOf(b, c.fmt)) + '</small>' +
        '<div class="qty"><button data-dec="' + i + '" aria-label="Less">−</button><span>' + c.qty + '</span><button data-inc="' + i + '" aria-label="More">+</button></div></div>' +
        '<div style="text-align:right"><strong>' + money(priceOf(b, c.fmt) * c.qty) + '</strong><br><button class="rm" data-rm="' + i + '">Remove</button></div></div>';
    }).join('');
    var t = totals();
    $('#subtotal').textContent = money(t.sub);
    $('#shipping').textContent = !t.physical ? 'Digital — none' : (t.ship === 0 ? 'Free' : money(t.ship));
  }
  function openCart() { $('#drawer').classList.add('open'); $('#drawerBg').hidden = false; $('#drawer').setAttribute('aria-hidden', 'false'); }
  function closeCart() { $('#drawer').classList.remove('open'); $('#drawerBg').hidden = true; $('#drawer').setAttribute('aria-hidden', 'true'); }

  /* ---------- checkout (demo) ---------- */
  function openCheckout() {
    if (!state.cart.length) return;
    var t = totals();
    closeCart();
    $('#coBody').innerHTML =
      '<h3 style="font-size:1.5rem;margin-bottom:14px">Checkout</h3>' +
      '<form id="coForm">' +
      '<label class="field">Full name<input required name="n"></label>' +
      '<label class="field">Email<input required type="email" name="e"></label>' +
      (t.physical ? '<label class="field">Shipping address<input required name="a"></label>' : '') +
      '<label class="field">Card number (demo)<input required inputmode="numeric" maxlength="19" placeholder="4242 4242 4242 4242" name="c"></label>' +
      '<div class="two"><label class="field">Expiry<input required placeholder="MM/YY" maxlength="5"></label><label class="field">CVC<input required inputmode="numeric" maxlength="4"></label></div>' +
      '<div class="row" style="margin:6px 0 14px"><span>Total</span><strong>' + money(t.total) + '</strong></div>' +
      '<button class="btn primary full" type="submit">Pay ' + money(t.total) + '</button>' +
      '<p class="meta" style="margin-top:10px;text-align:center">Demo checkout — no real payment is taken.</p></form>';
    $('#co').hidden = false;
    document.body.style.overflow = 'hidden';
    $('#coForm').addEventListener('submit', function (e) {
      e.preventDefault();
      var order = 'IW-' + Math.floor(100000 + Math.random() * 900000);
      state.cart = []; save(); renderCart();
      $('#coBody').innerHTML = '<div class="done"><div class="ok">🎉</div><h3 style="font-size:1.5rem;margin:8px 0">Thank you!</h3><p class="muted">Order <strong>' + order + '</strong> is confirmed. A receipt was sent to your email.</p><br><button class="btn primary" data-close-co>Continue shopping</button></div>';
    });
  }
  function closeCheckout() { $('#co').hidden = true; document.body.style.overflow = ''; }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var t = e.target;
    var el;
    if ((el = t.closest('[data-cat]'))) { state.cat = el.dataset.cat; renderChips(); renderGrid(); return; }
    if ((el = t.closest('[data-add]'))) { addToCart(+el.dataset.add); return; }
    if ((el = t.closest('[data-open]'))) { openProduct(+el.dataset.open); return; }
    if ((el = t.closest('[data-fmt]'))) {
      current.fmt = el.dataset.fmt;
      drawProduct(BOOKS.filter(function (x) { return x.id === current.id; })[0]); return;
    }
    if (t.closest('#pdAdd')) { addToCart(current.id, current.fmt); closeProduct(); openCart(); return; }
    if (t.closest('[data-close]') || t === $('#modal')) { closeProduct(); return; }
    if (t.closest('[data-close-co]') || t === $('#co')) { closeCheckout(); return; }
    if ((el = t.closest('[data-inc]'))) { state.cart[+el.dataset.inc].qty++; save(); renderCart(); return; }
    if ((el = t.closest('[data-dec]'))) {
      var i = +el.dataset.dec; state.cart[i].qty--; if (state.cart[i].qty < 1) state.cart.splice(i, 1);
      save(); renderCart(); return;
    }
    if ((el = t.closest('[data-rm]'))) { state.cart.splice(+el.dataset.rm, 1); save(); renderCart(); return; }
    if (t.closest('#openCart')) { openCart(); return; }
    if (t.closest('[data-close-cart]') || t === $('#drawerBg')) { closeCart(); return; }
    if (t.closest('#checkout')) { openCheckout(); return; }
    if (t.closest('#burger')) { $('#links').classList.toggle('open'); return; }
    if (t.closest('#links a')) { $('#links').classList.remove('open'); }
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') { closeProduct(); closeCart(); closeCheckout(); } });

  $('#search').addEventListener('input', function (e) { state.q = e.target.value; renderGrid(); });
  $('#sort').addEventListener('change', function (e) { state.sort = e.target.value; renderGrid(); });
  $('#readMore').addEventListener('click', function () {
    var m = document.querySelector('.excerpt .more'); m.hidden = false; this.style.display = 'none';
  });
  $('#buyStory').addEventListener('click', function () { addToCart(1, 'ebook'); openCart(); });
  $('#contactForm').addEventListener('submit', function (e) { e.preventDefault(); e.target.reset(); toast('Message sent — we will reply soon'); });
  $('#yr').textContent = new Date().getFullYear();

  renderChips(); renderGrid(); renderCart();
})();
