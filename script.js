/* ============================================================
   AquaPure — Website JavaScript
   Features: Sticky header, mobile nav, cart, product filter,
             scroll animations, counter, quick view, toast,
             contact form, back-to-top, search bar
   ============================================================ */

'use strict';

/* ========================================================
   Product Data (mirrors HTML cards)
   ======================================================== */
const PRODUCTS = [
  {
    id: 0,
    name: 'AquaPure 500ml Bottle',
    category: 'packaged',
    price: 15,
    oldPrice: 18,
    rating: 5,
    reviews: 1248,
    tag: 'Best Seller',
    desc: 'pH balanced mineral water, 7-stage purified. Perfect for on-the-go hydration.',
    icon: '💧'
  },
  {
    id: 1,
    name: 'AquaPure 1L Premium',
    category: 'packaged',
    price: 25,
    oldPrice: 30,
    rating: 5,
    reviews: 876,
    tag: 'New',
    desc: 'Extra mineral-enriched water with enhanced electrolytes for active lifestyles.',
    icon: '🌊'
  },
  {
    id: 2,
    name: 'AquaPure 20L Can',
    category: 'packaged',
    price: 80,
    oldPrice: 100,
    rating: 4,
    reviews: 2341,
    tag: null,
    desc: 'Family-size reusable water can. Ideal for home & office dispensers.',
    icon: '🪣'
  },
  {
    id: 3,
    name: 'AquaPure RO-7 Purifier',
    category: 'purifier',
    price: 8999,
    oldPrice: 12500,
    rating: 5,
    reviews: 3102,
    tag: '🔥 Hot',
    desc: '7-stage RO+UV+UF+TDS controller. Wall-mounted with 12L storage tank.',
    icon: '🔬'
  },
  {
    id: 4,
    name: 'AquaPure UV Shield',
    category: 'purifier',
    price: 3499,
    oldPrice: 4999,
    rating: 4,
    reviews: 987,
    tag: null,
    desc: 'Compact UV purifier for municipal water. Kills 99.9% bacteria & viruses.',
    icon: '☀️'
  },
  {
    id: 5,
    name: 'Smart Water Dispenser',
    category: 'accessories',
    price: 5499,
    oldPrice: 7000,
    rating: 5,
    reviews: 445,
    tag: null,
    desc: 'Hot & cold dispenser compatible with all 20L AquaPure cans. LED indicator.',
    icon: '🚰'
  },
  {
    id: 6,
    name: 'RO Membrane Filter Kit',
    category: 'accessories',
    price: 1299,
    oldPrice: 1800,
    rating: 4,
    reviews: 612,
    tag: null,
    desc: 'Annual replacement kit — includes pre-filter, RO membrane & post-carbon filter.',
    icon: '🔧'
  },
  {
    id: 7,
    name: 'AquaPure 200ml Pouch',
    category: 'packaged',
    price: 3,
    oldPrice: 5,
    rating: 4,
    reviews: 4560,
    tag: null,
    desc: 'Economy drinking water pouches. Great for events, travel & bulk orders.',
    icon: '🧴'
  }
];

/* ========================================================
   Cart State
   ======================================================== */
let cart = JSON.parse(localStorage.getItem('aquapure_cart') || '[]');

function saveCart() {
  localStorage.setItem('aquapure_cart', JSON.stringify(cart));
}

function addToCart(id, name, price) {
  const existing = cart.find(item => item.id === id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id, name, price, qty: 1 });
  }
  saveCart();
  updateCartUI();
  showToast(`✅ ${name} added to cart`);
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  saveCart();
  updateCartUI();
}

function changeQty(id, delta) {
  const item = cart.find(i => i.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) removeFromCart(id);
  else {
    saveCart();
    updateCartUI();
  }
}

function updateCartUI() {
  const countEl = document.getElementById('cartCount');
  const itemsEl = document.getElementById('cartItems');
  const emptyEl = document.getElementById('cartEmpty');
  const footerEl = document.getElementById('cartFooter');
  const totalEl = document.getElementById('cartTotal');

  const totalQty = cart.reduce((s, i) => s + i.qty, 0);
  countEl.textContent = totalQty;
  countEl.style.display = totalQty > 0 ? 'flex' : 'none';

  if (cart.length === 0) {
    emptyEl.style.display = 'block';
    footerEl.style.display = 'none';
    // Remove all items except empty placeholder
    Array.from(itemsEl.children).forEach(child => {
      if (!child.classList.contains('cart-empty')) child.remove();
    });
    return;
  }

  emptyEl.style.display = 'none';
  footerEl.style.display = 'block';

  // Re-render cart items
  Array.from(itemsEl.children).forEach(child => {
    if (!child.classList.contains('cart-empty')) child.remove();
  });

  let total = 0;
  cart.forEach(item => {
    total += item.price * item.qty;
    const el = document.createElement('div');
    el.className = 'cart-item';
    el.innerHTML = `
      <div class="cart-item__img">${PRODUCTS[item.id]?.icon || '💧'}</div>
      <div class="cart-item__info">
        <div class="cart-item__name">${item.name}</div>
        <div class="cart-item__price">₹${item.price.toLocaleString('en-IN')}</div>
        <div class="cart-item__controls">
          <button class="qty-btn" onclick="changeQty(${item.id}, -1)">−</button>
          <span class="qty-val">${item.qty}</span>
          <button class="qty-btn" onclick="changeQty(${item.id}, 1)">+</button>
        </div>
      </div>
      <button class="cart-item__remove" onclick="removeFromCart(${item.id})">✕</button>
    `;
    itemsEl.appendChild(el);
  });

  totalEl.textContent = '₹' + total.toLocaleString('en-IN');
}

/* ========================================================
   Toast
   ======================================================== */
let toastTimer;
function showToast(msg) {
  const toast = document.getElementById('toast');
  toast.textContent = msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 3000);
}

/* ========================================================
   Quick View Modal
   ======================================================== */
function openQuickView(id) {
  const p = PRODUCTS[id];
  if (!p) return;

  const modal = document.getElementById('quickViewModal');
  const overlay = document.getElementById('modalOverlay');
  const content = document.getElementById('modalContent');

  const stars = '★'.repeat(p.rating) + '☆'.repeat(5 - p.rating);

  content.innerHTML = `
    <div class="modal-img" style="font-size:5rem">${p.icon}</div>
    <div class="modal-info">
      <span class="product-tag">${p.category === 'packaged' ? 'Packaged Water' : p.category === 'purifier' ? 'Water Purifier' : 'Accessory'}</span>
      <h3 class="product-name">${p.name}</h3>
      <p class="product-desc">${p.desc}</p>
      <div class="product-rating" style="margin-bottom:12px">
        <span class="stars">${stars}</span>
        <span class="rating-count">(${p.reviews.toLocaleString('en-IN')} reviews)</span>
      </div>
      <div style="display:flex;align-items:baseline;gap:10px;margin-bottom:24px">
        <span class="modal-price">₹${p.price.toLocaleString('en-IN')}</span>
        <span class="modal-old">₹${p.oldPrice.toLocaleString('en-IN')}</span>
      </div>
      <button class="btn btn--primary btn--lg btn--full add-to-cart"
        data-id="${p.id}" data-name="${p.name}" data-price="${p.price}"
        onclick="addToCart(${p.id},'${p.name}',${p.price}); closeQuickView()">
        Add to Cart
      </button>
    </div>
  `;

  modal.classList.add('open');
  overlay.classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeQuickView() {
  document.getElementById('quickViewModal').classList.remove('open');
  document.getElementById('modalOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

/* ========================================================
   Cart Drawer
   ======================================================== */
function openCart() {
  document.getElementById('cartDrawer').classList.add('open');
  document.getElementById('cartOverlay').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartDrawer').classList.remove('open');
  document.getElementById('cartOverlay').classList.remove('open');
  document.body.style.overflow = '';
}

/* ========================================================
   Counter Animation
   ======================================================== */
function animateCounters() {
  document.querySelectorAll('.stat__num').forEach(el => {
    const target = parseFloat(el.dataset.count);
    const isFloat = target % 1 !== 0;
    const duration = 1600;
    const start = performance.now();

    function step(now) {
      const progress = Math.min((now - start) / duration, 1);
      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const val = target * eased;
      el.textContent = isFloat ? val.toFixed(1) : Math.round(val);
      if (progress < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  });
}

/* ========================================================
   Scroll Animations (Intersection Observer)
   ======================================================== */
function initScrollAnimations() {
  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry, i) => {
      if (entry.isIntersecting) {
        // Stagger within same parent
        const siblings = entry.target.parentElement.querySelectorAll('[data-animate]');
        let delay = 0;
        siblings.forEach((sib, idx) => {
          if (sib === entry.target) delay = idx * 80;
        });
        setTimeout(() => entry.target.classList.add('animated'), delay);
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });

  document.querySelectorAll('[data-animate]').forEach(el => observer.observe(el));
}

/* Trigger counters when hero stats are visible */
function initCounterObserver() {
  const statsEl = document.querySelector('.hero__stats');
  if (!statsEl) return;

  let triggered = false;
  const obs = new IntersectionObserver(entries => {
    if (entries[0].isIntersecting && !triggered) {
      triggered = true;
      animateCounters();
    }
  }, { threshold: 0.5 });
  obs.observe(statsEl);
}

/* ========================================================
   Product Filter Tabs
   ======================================================== */
function initProductFilter() {
  const tabs = document.querySelectorAll('.tab-btn');
  const cards = document.querySelectorAll('.product-card');

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');

      const filter = tab.dataset.filter;
      cards.forEach(card => {
        if (filter === 'all' || card.dataset.category === filter) {
          card.classList.remove('hidden');
          card.style.animation = 'none';
          card.offsetHeight; // reflow
          card.style.animation = '';
        } else {
          card.classList.add('hidden');
        }
      });
    });
  });
}

/* ========================================================
   Active Nav Link on Scroll
   ======================================================== */
function initNavHighlight() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav__link');

  const observer = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          link.classList.toggle('active', link.getAttribute('href') === '#' + id);
        });
      }
    });
  }, { threshold: 0.4 });

  sections.forEach(s => observer.observe(s));
}

/* ========================================================
   Sticky Header Shadow
   ======================================================== */
function initStickyHeader() {
  const header = document.getElementById('header');
  window.addEventListener('scroll', () => {
    header.classList.toggle('scrolled', window.scrollY > 30);
  }, { passive: true });
}

/* ========================================================
   Back to Top
   ======================================================== */
function initBackToTop() {
  const btn = document.getElementById('backToTop');
  window.addEventListener('scroll', () => {
    btn.classList.toggle('show', window.scrollY > 400);
  }, { passive: true });
  btn.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
}

/* ========================================================
   Mobile Navigation
   ======================================================== */
function initMobileNav() {
  const hamburger = document.getElementById('hamburger');
  const nav = document.getElementById('nav');

  hamburger.addEventListener('click', () => {
    hamburger.classList.toggle('open');
    nav.classList.toggle('open');
  });

  // Close on nav link click
  nav.querySelectorAll('.nav__link').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      nav.classList.remove('open');
    });
  });
}

/* ========================================================
   Search Bar
   ======================================================== */
function initSearch() {
  const toggle = document.getElementById('searchToggle');
  const bar = document.getElementById('searchBar');
  const close = document.getElementById('searchClose');
  const input = document.getElementById('searchInput');

  toggle.addEventListener('click', () => {
    bar.classList.toggle('open');
    if (bar.classList.contains('open')) input.focus();
  });

  close.addEventListener('click', () => {
    bar.classList.remove('open');
    input.value = '';
  });

  // Live search filtering
  input.addEventListener('input', () => {
    const query = input.value.toLowerCase().trim();
    const cards = document.querySelectorAll('.product-card');
    if (!query) {
      cards.forEach(c => c.classList.remove('hidden'));
      // Restore current tab filter
      const activeTab = document.querySelector('.tab-btn.active');
      if (activeTab && activeTab.dataset.filter !== 'all') {
        cards.forEach(c => {
          if (c.dataset.category !== activeTab.dataset.filter) c.classList.add('hidden');
        });
      }
      return;
    }
    // Switch to all when searching
    document.querySelectorAll('.tab-btn').forEach(t => {
      t.classList.toggle('active', t.dataset.filter === 'all');
    });
    cards.forEach(card => {
      const name = card.querySelector('.product-name')?.textContent.toLowerCase() || '';
      const desc = card.querySelector('.product-desc')?.textContent.toLowerCase() || '';
      card.classList.toggle('hidden', !(name.includes(query) || desc.includes(query)));
    });
  });
}

/* ========================================================
   Contact Form
   ======================================================== */
function initContactForm() {
  const form = document.getElementById('contactForm');
  if (!form) return;

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const btn = form.querySelector('button[type="submit"]');
    const success = document.getElementById('formSuccess');

    btn.textContent = 'Sending…';
    btn.disabled = true;

    setTimeout(() => {
      btn.textContent = 'Send Message';
      btn.disabled = false;
      success.classList.add('show');
      form.reset();
      setTimeout(() => success.classList.remove('show'), 5000);
    }, 1500);
  });
}

/* ========================================================
   Smooth Scroll for Nav Links
   ======================================================== */
function initSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const target = document.querySelector(this.getAttribute('href'));
      if (target) {
        e.preventDefault();
        const offset = 80;
        const top = target.getBoundingClientRect().top + window.scrollY - offset;
        window.scrollTo({ top, behavior: 'smooth' });
      }
    });
  });
}

/* ========================================================
   Event Delegation for Add-to-Cart buttons
   ======================================================== */
function initCartButtons() {
  document.addEventListener('click', (e) => {
    const btn = e.target.closest('.add-to-cart');
    if (!btn) return;
    const id = parseInt(btn.dataset.id);
    const name = btn.dataset.name;
    const price = parseInt(btn.dataset.price);
    addToCart(id, name, price);

    // Brief animation on button
    btn.textContent = '✓ Added!';
    btn.style.background = 'linear-gradient(135deg, #22C55E, #16A34A)';
    setTimeout(() => {
      btn.textContent = 'Add to Cart';
      btn.style.background = '';
    }, 1200);
  });
}

/* ========================================================
   Cart Button & Overlay Events
   ======================================================== */
function initCartEvents() {
  document.getElementById('cartBtn').addEventListener('click', openCart);
  document.getElementById('cartClose').addEventListener('click', closeCart);
  document.getElementById('cartOverlay').addEventListener('click', closeCart);

  const shopLink = document.getElementById('cartShopLink');
  if (shopLink) shopLink.addEventListener('click', closeCart);
}

/* ========================================================
   Modal Events
   ======================================================== */
function initModalEvents() {
  document.getElementById('modalClose').addEventListener('click', closeQuickView);
  document.getElementById('modalOverlay').addEventListener('click', closeQuickView);
}

/* ========================================================
   Keyboard Accessibility
   ======================================================== */
function initKeyboard() {
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeQuickView();
      closeCart();
      document.getElementById('searchBar').classList.remove('open');
    }
  });
}

/* ========================================================
   Subtle Parallax on Hero Bubbles
   ======================================================== */
function initParallax() {
  const bubbles = document.querySelectorAll('.hero__bubble');
  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    bubbles.forEach((b, i) => {
      const speed = 0.1 + i * 0.05;
      b.style.transform = `translateY(${y * speed}px)`;
    });
  }, { passive: true });
}

/* ========================================================
   CTA Banner Email Form
   ======================================================== */
function initCtaForm() {
  const btn = document.querySelector('.cta-banner .btn--white');
  const input = document.querySelector('.cta-input');
  if (!btn || !input) return;

  btn.addEventListener('click', () => {
    if (!input.value.includes('@')) {
      showToast('⚠️ Please enter a valid email address');
      return;
    }
    showToast('🎉 Subscribed! Check your email for the discount code.');
    input.value = '';
  });
}

/* ========================================================
   Init on DOM Ready
   ======================================================== */
document.addEventListener('DOMContentLoaded', () => {
  initStickyHeader();
  initMobileNav();
  initSearch();
  initSmoothScroll();
  initScrollAnimations();
  initCounterObserver();
  initProductFilter();
  initNavHighlight();
  initBackToTop();
  initCartButtons();
  initCartEvents();
  initModalEvents();
  initContactForm();
  initKeyboard();
  initParallax();
  initCtaForm();

  // Initial cart render
  updateCartUI();

  // Hide cart count badge if empty
  const countEl = document.getElementById('cartCount');
  if (cart.length === 0) countEl.style.display = 'none';

  // Trigger hero animations on load
  setTimeout(() => {
    document.querySelectorAll('.hero [data-animate]').forEach((el, i) => {
      setTimeout(() => el.classList.add('animated'), i * 150);
    });
  }, 200);
});

/* =====================================
   3D Bottle Scroll Rotation
===================================== */



