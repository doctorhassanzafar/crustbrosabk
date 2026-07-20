/* ============================================================
   CRUST BROS — main.js
   Cart, size selection, WhatsApp order, scroll effects
   ============================================================ */
(function () {
  'use strict';

  /* ---------- cached DOM ---------- */
  var hamburger    = document.getElementById('hamburger');
  var navLinks     = document.getElementById('navLinks');
  var cartBtn      = document.getElementById('cartBtn');
  var cartBadge    = document.getElementById('cartBadge');
  var cartOverlay  = document.getElementById('cartOverlay');
  var cartDrawer   = document.getElementById('cartDrawer');
  var cdClose      = document.getElementById('cdClose');
  var cdBody       = document.getElementById('cdBody');
  var cdEmpty      = document.getElementById('cdEmpty');
  var cdFooter     = document.getElementById('cdFooter');
  var cdTotal      = document.getElementById('cdTotal');
  var cdClear      = document.getElementById('cdClear');
  var cdWa         = document.getElementById('cdWa');
  var inpName      = document.getElementById('inpName');
  var inpPhone     = document.getElementById('inpPhone');
  var inpAddr      = document.getElementById('inpAddr');
  var toast        = document.getElementById('toast');
  var toastMsg     = document.getElementById('toastMsg');
  var btt          = document.getElementById('btt');

  /* ---------- state ---------- */
  var cart = [];

  /* ---------- helpers ---------- */
  function fmt(n) { return 'Rs ' + n.toLocaleString('en-PK'); }

  function showToast(msg) {
    toastMsg.textContent = msg;
    toast.classList.add('show');
    clearTimeout(showToast._t);
    showToast._t = setTimeout(function () { toast.classList.remove('show'); }, 2200);
  }

  /* ---------- mobile nav ---------- */
  hamburger.addEventListener('click', function () {
    hamburger.classList.toggle('open');
    navLinks.classList.toggle('open');
  });
  navLinks.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
    });
  });

  /* ---------- size buttons ---------- */
  document.querySelectorAll('.size-row').forEach(function (row) {
    row.querySelectorAll('.size-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        /* toggle active */
        row.querySelectorAll('.size-btn').forEach(function (b) { b.classList.remove('active'); });
        btn.classList.add('active');

        /* update displayed price */
        var card = btn.closest('.item-card');
        if (!card) return;
        var prices = JSON.parse(card.getAttribute('data-prices'));
        var price = prices[btn.getAttribute('data-size')] || prices[Object.keys(prices)[0]];
        var priceEl = card.querySelector('.item-price');
        if (priceEl) priceEl.textContent = fmt(price);
      });
    });
  });

  /* ---------- add to cart ---------- */
  document.querySelectorAll('.add-btn').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var card = btn.closest('.item-card');
      if (!card) return;

      var name = card.getAttribute('data-name');
      var prices = JSON.parse(card.getAttribute('data-prices'));
      var size = 'default';
      var price = prices['default'];

      var activeSize = card.querySelector('.size-btn.active');
      if (activeSize && prices[activeSize.getAttribute('data-size')]) {
        size = activeSize.getAttribute('data-size');
        price = prices[size];
      }

      var key = size === 'default' ? name : name + ' (' + size + ')';
      var existing = null;
      for (var i = 0; i < cart.length; i++) {
        if (cart[i].key === key) { existing = cart[i]; break; }
      }
      if (existing) {
        existing.qty++;
      } else {
        cart.push({ key: key, name: name, size: size, price: price, qty: 1 });
      }

      renderCart();
      showToast(name + (size !== 'default' ? ' (' + size + ')' : '') + ' added');
    });
  });

  /* ---------- render cart ---------- */
  function renderCart() {
    var totalQty = 0;
    var totalPrice = 0;
    for (var i = 0; i < cart.length; i++) {
      totalQty += cart[i].qty;
      totalPrice += cart[i].price * cart[i].qty;
    }
    cartBadge.textContent = totalQty;

    /* remove old items */
    var oldItems = cdBody.querySelectorAll('.ci');
    for (var j = 0; j < oldItems.length; j++) oldItems[j].remove();

    if (cart.length === 0) {
      cdEmpty.style.display = '';
      cdFooter.style.display = 'none';
      return;
    }

    cdEmpty.style.display = 'none';
    cdFooter.style.display = '';

    cart.forEach(function (item, idx) {
      var div = document.createElement('div');
      div.className = 'ci';
      div.innerHTML =
        '<div class="ci-info">' +
          '<div class="ci-name">' + item.name + '</div>' +
          (item.size !== 'default' ? '<div class="ci-meta">Size: ' + item.size + '</div>' : '') +
          '<div class="ci-qty">' +
            '<button data-idx="' + idx + '" data-d="-1">−</button>' +
            '<span>' + item.qty + '</span>' +
            '<button data-idx="' + idx + '" data-d="1">+</button>' +
          '</div>' +
        '</div>' +
        '<div class="ci-price">' + fmt(item.price * item.qty) + '</div>';
      cdBody.appendChild(div);
    });

    cdTotal.textContent = fmt(totalPrice);

    /* qty buttons */
    cdBody.querySelectorAll('.ci-qty button').forEach(function (b) {
      b.addEventListener('click', function () {
        var idx = parseInt(b.getAttribute('data-idx'));
        var d = parseInt(b.getAttribute('data-d'));
        cart[idx].qty += d;
        if (cart[idx].qty < 1) cart.splice(idx, 1);
        renderCart();
      });
    });
  }

  /* ---------- open / close drawer ---------- */
  function openDrawer() {
    cartDrawer.classList.add('open');
    cartOverlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
  function closeDrawer() {
    cartDrawer.classList.remove('open');
    cartOverlay.classList.remove('open');
    document.body.style.overflow = '';
  }
  cartBtn.addEventListener('click', openDrawer);
  cdClose.addEventListener('click', closeDrawer);
  cartOverlay.addEventListener('click', closeDrawer);

  /* ---------- clear cart ---------- */
  cdClear.addEventListener('click', function () {
    cart = [];
    renderCart();
  });

  /* ---------- whatsapp order ---------- */
  cdWa.addEventListener('click', function () {
    if (cart.length === 0) return;

    var name = inpName.value.trim();
    var phone = inpPhone.value.trim();
    var addr = inpAddr.value.trim();

    if (!name || !phone) {
      showToast('Please enter your name and phone number');
      inpName.focus();
      return;
    }

    var total = 0;
    for (var i = 0; i < cart.length; i++) total += cart[i].price * cart[i].qty;

    var msg = '*New Order — Crust Bros*\n\n';
    msg += '*Customer:* ' + name + '\n';
    msg += '*Phone:* ' + phone + '\n';
    if (addr) msg += '*Address:* ' + addr + '\n';
    msg += '\n*Items:*\n';
    cart.forEach(function (item) {
      msg += '• ' + item.name;
      if (item.size !== 'default') msg += ' (' + item.size + ')';
      msg += ' x' + item.qty + ' — ' + fmt(item.price * item.qty) + '\n';
    });
    msg += '\n*Total: ' + fmt(total) + '*';
    msg += '\n\n_Please confirm availability and delivery time._';

    window.open('https://wa.me/923276003399?text=' + encodeURIComponent(msg), '_blank');
  });

  /* ---------- scroll reveal ---------- */
  var reveals = document.querySelectorAll('.item-card, .feature-card, .stat-box');
  if (reveals.length) {
    var observer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('vis');
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });

    reveals.forEach(function (el, i) {
      el.classList.add('reveal');
      el.style.transitionDelay = (i % 4) * 0.08 + 's';
      observer.observe(el);
    });
  }

  /* ---------- back to top ---------- */
  window.addEventListener('scroll', function () {
    btt.classList.toggle('show', window.scrollY > 500);
  });
  btt.addEventListener('click', function () {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

})();
