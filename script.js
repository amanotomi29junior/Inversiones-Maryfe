const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-btn');
const products = document.querySelectorAll('.product');
const cartPanel = document.getElementById('cartPanel');
const overlay = document.getElementById('overlay');
const openCartBtn = document.getElementById('openCartBtn');
const closeCartBtn = document.getElementById('closeCartBtn');
const clearCartBtn = document.getElementById('clearCartBtn');
const checkoutBtn = document.getElementById('checkoutBtn');
const cartItemsEl = document.getElementById('cartItems');
const cartCountEl = document.getElementById('cartCount');
const cartTotalEl = document.getElementById('cartTotal');
const cartItemsCountEl = document.getElementById('cartItemsCount');

const WHATSAPP_NUMBER = '584248451698';
let currentFilter = 'all';
let cart = JSON.parse(localStorage.getItem('maryfeCart')) || [];

function saveCart() {
  localStorage.setItem('maryfeCart', JSON.stringify(cart));
}

function formatMoney(value) {
  return `$${Number(value).toFixed(2)}`;
}

function productLabel(name) {
  return name.charAt(0).toUpperCase() + name.slice(1);
}

function applyFilters() {
  const query = searchInput.value.toLowerCase().trim();
  products.forEach(product => {
    const name = product.dataset.name || '';
    const category = product.dataset.category || '';
    const matchesSearch = name.includes(query) || category.includes(query);
    const matchesFilter = currentFilter === 'all' || category === currentFilter;
    product.classList.toggle('hidden', !(matchesSearch && matchesFilter));
  });
}

function renderCart() {
  cartItemsEl.innerHTML = '';

  if (!cart.length) {
    cartItemsEl.innerHTML = `<div class="cart-item"><div><h4>Tu carrito está vacío</h4><p>Agrega productos para armar el pedido.</p></div></div>`;
  }

  let total = 0;
  let itemsCount = 0;

  cart.forEach(item => {
    total += item.price * item.quantity;
    itemsCount += item.quantity;

    const row = document.createElement('div');
    row.className = 'cart-item';
    row.innerHTML = `
      <div>
        <h4>${productLabel(item.name)}</h4>
        <p>${formatMoney(item.price)} c/u</p>
        <div class="cart-controls">
          <button data-action="minus" data-id="${item.id}">−</button>
          <strong>${item.quantity}</strong>
          <button data-action="plus" data-id="${item.id}">+</button>
        </div>
      </div>
      <div style="display:flex;flex-direction:column;justify-content:space-between;align-items:flex-end;gap:10px;">
        <strong>${formatMoney(item.price * item.quantity)}</strong>
        <button class="remove-item" data-action="remove" data-id="${item.id}">Eliminar</button>
      </div>
    `;
    cartItemsEl.appendChild(row);
  });

  cartCountEl.textContent = itemsCount;
  cartItemsCountEl.textContent = itemsCount;
  cartTotalEl.textContent = formatMoney(total);
  saveCart();
}

function addToCart(productEl) {
  const id = `${productEl.dataset.name}-${productEl.dataset.price}`;
  const name = productEl.dataset.name;
  const price = Number(productEl.dataset.price);

  const existing = cart.find(item => item.id === id);
  if (existing) existing.quantity += 1;
  else cart.push({ id, name, price, quantity: 1 });

  renderCart();
  openCart();
}

function openCart() {
  cartPanel.classList.add('open');
  overlay.classList.add('show');
}

function closeCart() {
  cartPanel.classList.remove('open');
  overlay.classList.remove('show');
}

function updateCartItem(id, action) {
  const item = cart.find(x => x.id === id);
  if (!item) return;

  if (action === 'plus') item.quantity += 1;
  if (action === 'minus') item.quantity -= 1;

  cart = cart.filter(x => x.quantity > 0);
  renderCart();
}

function buildWhatsAppMessage() {
  if (!cart.length) return `https://wa.me/${WHATSAPP_NUMBER}?text=Hola%20quiero%20informaci%C3%B3n%20de%20Inversiones%20Maryfe`;

  const lines = [
    'Hola Inversiones Maryfe, quiero hacer este pedido:',
    '',
    ...cart.map(item => `• ${productLabel(item.name)} x${item.quantity} = ${formatMoney(item.price * item.quantity)}`),
    '',
    `Total: ${formatMoney(cart.reduce((sum, item) => sum + item.price * item.quantity, 0))}`,
    '',
    'Gracias.'
  ];

  const message = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${message}`;
}

searchInput.addEventListener('input', applyFilters);

filterButtons.forEach(button => {
  button.addEventListener('click', () => {
    filterButtons.forEach(btn => btn.classList.remove('active'));
    button.classList.add('active');
    currentFilter = button.dataset.filter;
    applyFilters();
  });
});

document.querySelectorAll('.add-cart').forEach(button => {
  button.addEventListener('click', () => addToCart(button.closest('.product')));
});

openCartBtn.addEventListener('click', openCart);
closeCartBtn.addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);

clearCartBtn.addEventListener('click', () => {
  cart = [];
  renderCart();
});

checkoutBtn.addEventListener('click', () => {
  window.open(buildWhatsAppMessage(), '_blank', 'noopener,noreferrer');
});

cartItemsEl.addEventListener('click', (e) => {
  const action = e.target.dataset.action;
  const id = e.target.dataset.id;
  if (!action || !id) return;

  if (action === 'remove') {
    cart = cart.filter(item => item.id !== id);
    renderCart();
    return;
  }

  updateCartItem(id, action);
});

document.addEventListener('DOMContentLoaded', () => {
  products.forEach((el, i) => {
    el.style.animationDelay = `${i * 90}ms`;
  });
  renderCart();
});