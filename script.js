
    // ============ PRODUCTOS ============
const products = [
  {
    id: 1,
    name: 'G-SHOCK Classic',
    price: 450000,
    image: 'https://pngimg.com/uploads/watches/watches_PNG101444.png',
    description: 'Resistencia y estilo clásico para el día a día',
    category: 'classic',
    stock: 15
  },
  {
    id: 2,
    name: 'G-SHOCK Pro',
    price: 600000,
    image: 'https://pngimg.com/uploads/watches/watches_PNG101445.png',
    description: 'Tecnología avanzada para profesionales',
    category: 'sport',
    stock: 8
  },
  {
    id: 3,
    name: 'G-SHOCK Limited',
    price: 750000,
    image: 'https://pngimg.com/uploads/watches/watches_PNG101447.png',
    description: 'Edición limitada con acabados premium',
    category: 'premium',
    stock: 5
  },
  {
    id: 4,
    name: 'G-SHOCK Sport',
    price: 500000,
    image: 'https://pngimg.com/uploads/watches/watches_PNG101448.png',
    description: 'Diseñado para atletas de alto rendimiento',
    category: 'sport',
    stock: 12
  },
  {
    id: 5,
    name: 'G-SHOCK Tactical',
    price: 680000,
    image: 'https://pngimg.com/uploads/watches/watches_PNG101450.png',
    description: 'Durabilidad extrema para ambientes hostiles',
    category: 'premium',
    stock: 6
  },
  {
    id: 6,
    name: 'G-SHOCK Urban',
    price: 420000,
    image: 'https://pngimg.com/uploads/watches/watches_PNG101446.png',
    description: 'Estilo urbano con funcionalidad moderna',
    category: 'classic',
    stock: 20
  }
];

// ============ ESTADO DE LA APLICACIÓN ============
let cart = [];
let currentDiscount = 0;
let currentCoupon = '';
let currentStep = 1;
let orderNumber = 0;

// ============ CONSTANTES ============
const SHIPPING_THRESHOLD = 1000000;
const SHIPPING_COST = 15000;
const COUPONS = {
  'GSHOCK15': 15,
  'GSHOCK10': 10,
  'WELCOME20': 20
};

// ============ INICIALIZACIÓN ============
document.addEventListener('DOMContentLoaded', () => {
  loadCart();
  renderProducts();
  updateCartUI();
  setupFilters();
  setupSearch();
});

// ============ RENDERIZADO DE PRODUCTOS ============
function renderProducts(filter = 'all') {
  const grid = document.getElementById('productsGrid');
  const filteredProducts = filter === 'all' 
    ? products 
    : products.filter(p => p.category === filter);
  
  grid.innerHTML = filteredProducts.map(product => `
    <div class="card" data-category="${product.category}">
      ${product.stock < 10 ? `<span class="stock-badge">¡Solo ${product.stock} disponibles!</span>` : ''}
      <img src="${product.image}" alt="${product.name}">
      <h3>${product.name}</h3>
      <p class="description">${product.description}</p>
      <p class="price">$${formatPrice(product.price)}</p>
      <button class="btn" onclick="addToCart(${product.id})">
        <i class="fas fa-cart-plus"></i> Agregar al Carrito
      </button>
    </div>
  `).join('');
}

// ============ FILTROS ============
function setupFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderProducts(btn.dataset.filter);
    });
  });
}

// ============ BÚSQUEDA ============
function setupSearch() {
  const searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', (e) => {
    const searchTerm = e.target.value.toLowerCase();
    const cards = document.querySelectorAll('.card');
    
    cards.forEach(card => {
      const name = card.querySelector('h3').textContent.toLowerCase();
      const description = card.querySelector('.description').textContent.toLowerCase();
      
      if (name.includes(searchTerm) || description.includes(searchTerm)) {
        card.style.display = 'block';
      } else {
        card.style.display = 'none';
      }
    });
  });
}

// ============ CARRITO DE COMPRAS ============
function addToCart(productId) {
  const product = products.find(p => p.id === productId);
  const existingItem = cart.find(item => item.id === productId);
  
  if (existingItem) {
    if (existingItem.quantity < product.stock) {
      existingItem.quantity++;
    } else {
      showNotification(`Stock máximo alcanzado (${product.stock} unidades)`, 'warning');
      return;
    }
  } else {
    cart.push({
      ...product,
      quantity: 1
    });
  }
  
  saveCart();
  updateCartUI();
  showNotification(`${product.name} agregado al carrito`);
  
  // Animación del badge
  const badge = document.getElementById('cartBadge');
  badge.style.animation = 'none';
  setTimeout(() => badge.style.animation = 'pulse 2s infinite', 10);
}

function removeFromCart(productId) {
  cart = cart.filter(item => item.id !== productId);
  saveCart();
  updateCartUI();
  showNotification('Producto eliminado del carrito', 'info');
}

function updateQuantity(productId, change) {
  const item = cart.find(item => item.id === productId);
  const product = products.find(p => p.id === productId);
  
  if (item) {
    const newQuantity = item.quantity + change;
    
    if (newQuantity > 0 && newQuantity <= product.stock) {
      item.quantity = newQuantity;
      saveCart();
      updateCartUI();
    } else if (newQuantity > product.stock) {
      showNotification(`Stock máximo: ${product.stock} unidades`, 'warning');
    } else {
      removeFromCart(productId);
    }
  }
}

function updateCartUI() {
  const cartBadge = document.getElementById('cartBadge');
  const cartContent = document.getElementById('cartContent');
  const cartFooter = document.getElementById('cartFooter');
  
  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartBadge.textContent = totalItems;
  
  if (cart.length === 0) {
    cartContent.innerHTML = `
      <div class="empty-cart">
        <i class="fas fa-shopping-bag"></i>
        <p>Tu carrito está vacío</p>
        <button class="btn btn-primary" onclick="toggleCart()">Explorar productos</button>
      </div>
    `;
    cartFooter.style.display = 'none';
  } else {
    cartContent.innerHTML = cart.map(item => `
      <div class="cart-item">
        <img src="${item.image}" alt="${item.name}">
        <div class="cart-item-info">
          <h4>${item.name}</h4>
          <p class="price">$${formatPrice(item.price)}</p>
        </div>
        <div class="cart-item-actions">
          <div class="quantity-controls">
            <button onclick="updateQuantity(${item.id}, -1)">-</button>
            <span>${item.quantity}</span>
            <button onclick="updateQuantity(${item.id}, 1)">+</button>
          </div>
          <button class="remove-item" onclick="removeFromCart(${item.id})">
            <i class="fas fa-trash"></i>
          </button>
        </div>
      </div>
    `).join('');
    cartFooter.style.display = 'block';
    updateCartSummary();
  }
}

function updateCartSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = subtotal * (currentDiscount / 100);
  const subtotalAfterDiscount = subtotal - discount;
  const shipping = subtotalAfterDiscount >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotalAfterDiscount + shipping;
  
  document.getElementById('subtotal').textContent = `$${formatPrice(subtotal)}`;
  document.getElementById('total').textContent = `$${formatPrice(total)}`;
  
  // Descuento
  const discountRow = document.getElementById('discountRow');
  if (currentDiscount > 0) {
    discountRow.style.display = 'flex';
    document.getElementById('discountPercent').textContent = currentDiscount;
    document.getElementById('discountAmount').textContent = `-$${formatPrice(discount)}`;
  } else {
    discountRow.style.display = 'none';
  }
  
  // Envío
  const shippingEl = document.getElementById('shipping');
  const shippingNote = document.getElementById('shippingNote');
  
  if (shipping === 0) {
    shippingEl.innerHTML = '<span style="color: var(--success)">¡GRATIS!</span>';
    shippingNote.style.display = 'none';
  } else {
    shippingEl.textContent = `$${formatPrice(shipping)}`;
    const remaining = SHIPPING_THRESHOLD - subtotalAfterDiscount;
    shippingNote.style.display = 'flex';
    document.getElementById('freeShippingAmount').textContent = `$${formatPrice(remaining)}`;
  }
}

function applyCoupon() {
  const input = document.getElementById('couponInput');
  const code = input.value.toUpperCase().trim();
  
  if (COUPONS[code]) {
    if (currentCoupon === code) {
      showNotification('Este cupón ya está aplicado', 'info');
      return;
    }
    
    currentDiscount = COUPONS[code];
    currentCoupon = code;
    input.value = '';
    updateCartSummary();
    showNotification(`¡Cupón aplicado! ${currentDiscount}% de descuento`, 'success');
  } else {
    showNotification('Cupón inválido', 'error');
  }
}

function toggleCart() {
  const sidebar = document.getElementById('cartSidebar');
  sidebar.classList.toggle('active');
}

// ============ CHECKOUT ============
function openCheckout() {
  if (cart.length === 0) return;
  
  document.getElementById('checkoutModal').classList.add('active');
  currentStep = 1;
  updateCheckoutStep(1);
  renderCheckoutItems();
  document.body.style.overflow = 'hidden';
}

function closeCheckout() {
  document.getElementById('checkoutModal').classList.remove('active');
  document.body.style.overflow = 'auto';
}

function updateCheckoutStep(step) {
  currentStep = step;
  
  // Update step indicators
  document.querySelectorAll('.step').forEach((el, index) => {
    if (index + 1 <= step) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });
  
  // Update content
  document.querySelectorAll('.checkout-step-content').forEach((el, index) => {
    if (index + 1 === step) {
      el.classList.add('active');
    } else {
      el.classList.remove('active');
    }
  });
}

function nextStep(step) {
  // Validate current step
  if (currentStep === 1) {
    const name = document.getElementById('customerName').value.trim();
    const email = document.getElementById('customerEmail').value.trim();
    const phone = document.getElementById('customerPhone').value.trim();
    
    if (!name || !email || !phone) {
      showNotification('Por favor completa todos los campos requeridos', 'error');
      return;
    }
  }
  
  if (currentStep === 2) {
    const address = document.getElementById('address').value.trim();
    const city = document.getElementById('city').value.trim();
    const state = document.getElementById('state').value.trim();
    
    if (!address || !city || !state) {
      showNotification('Por favor completa todos los campos requeridos', 'error');
      return;
    }
  }
  
  updateCheckoutStep(step);
  renderOrderSummary();
}

function prevStep(step) {
  updateCheckoutStep(step);
}

function renderCheckoutItems() {
  const container = document.getElementById('checkoutItems');
  container.innerHTML = cart.map(item => `
    <div class="checkout-item">
      <img src="${item.image}" alt="${item.name}">
      <div class="checkout-item-info">
        <h5>${item.name}</h5>
        <p class="quantity">Cantidad: ${item.quantity}</p>
        <p class="price">$${formatPrice(item.price * item.quantity)}</p>
      </div>
    </div>
  `).join('');
  
  updateCheckoutSummary();
}

function updateCheckoutSummary() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = subtotal * (currentDiscount / 100);
  const subtotalAfterDiscount = subtotal - discount;
  const shipping = subtotalAfterDiscount >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  const total = subtotalAfterDiscount + shipping;
  
  document.getElementById('checkoutSubtotal').textContent = `$${formatPrice(subtotal)}`;
  document.getElementById('checkoutTotal').textContent = `$${formatPrice(total)}`;
  
  const discountRow = document.getElementById('checkoutDiscountRow');
  if (currentDiscount > 0) {
    discountRow.style.display = 'flex';
    document.getElementById('checkoutDiscount').textContent = `-$${formatPrice(discount)}`;
  } else {
    discountRow.style.display = 'none';
  }
  
  const shippingEl = document.getElementById('checkoutShipping');
  shippingEl.textContent = shipping === 0 ? '¡GRATIS!' : `$${formatPrice(shipping)}`;
}

function renderOrderSummary() {
  const container = document.getElementById('orderItems');
  const total = calculateTotal();
  
  container.innerHTML = cart.map(item => `
    <div class="order-item">
      <span>${item.name} x${item.quantity}</span>
      <span>$${formatPrice(item.price * item.quantity)}</span>
    </div>
  `).join('');
  
  document.getElementById('orderTotal').textContent = `$${formatPrice(total)}`;
}

function calculateTotal() {
  const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  const discount = subtotal * (currentDiscount / 100);
  const subtotalAfterDiscount = subtotal - discount;
  const shipping = subtotalAfterDiscount >= SHIPPING_THRESHOLD ? 0 : SHIPPING_COST;
  return subtotalAfterDiscount + shipping;
}

function selectPayment(method) {
  const qrModal = document.getElementById('paymentQR');
  const qrImage = document.getElementById('qrImage');
  const methodName = document.getElementById('paymentMethodName');
  const appName = document.getElementById('appName');
  const paymentAmount = document.getElementById('paymentAmount');
  
  const total = calculateTotal();
  paymentAmount.textContent = `$${formatPrice(total)}`;
  
  // QR codes (en producción, estos serían códigos reales)
  const qrCodes = {
    'nequi': 'https://chart.googleapis.com/chart?cht=qr&chl=Pagar+a+G-SHOCK+Nequi&chs=300x300',
    'daviplata': 'https://chart.googleapis.com/chart?cht=qr&chl=Pagar+a+G-SHOCK+Daviplata&chs=300x300',
    'bancolombia': 'https://chart.googleapis.com/chart?cht=qr&chl=Pagar+a+G-SHOCK+Bancolombia&chs=300x300'
  };
  
  if (method === 'cash') {
    // Para efectivo, confirmar directamente
    confirmPayment();
    return;
  }
  
  const methodNames = {
    'nequi': 'Nequi',
    'daviplata': 'Daviplata',
    'bancolombia': 'Bancolombia'
  };
  
  methodName.textContent = `Pagar con ${methodNames[method]}`;
  appName.textContent = methodNames[method];
  qrImage.src = qrCodes[method] || qrCodes.nequi;
  
  qrModal.style.display = 'flex';
}

function closePaymentQR() {
  document.getElementById('paymentQR').style.display = 'none';
}

function confirmPayment() {
  // Generar número de orden
  orderNumber = Math.floor(10000 + Math.random() * 90000);
  
  // Mostrar modal de éxito
  document.getElementById('checkoutModal').classList.remove('active');
  document.getElementById('successModal').classList.add('active');
  document.getElementById('orderNumber').textContent = `#${orderNumber}`;
  
  // Limpiar carrito
  cart = [];
  currentDiscount = 0;
  currentCoupon = '';
  saveCart();
  updateCartUI();
  
  // Limpiar formularios
  document.getElementById('customerForm').reset();
  document.getElementById('shippingForm').reset();
  
  // Confetti effect (opcional)
  createConfetti();
}

function closeSuccess() {
  document.getElementById('successModal').classList.remove('active');
  document.body.style.overflow = 'auto';
  scrollToCatalog();
}

// ============ UTILIDADES ============
function formatPrice(price) {
  return price.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ".");
}

function saveCart() {
  localStorage.setItem('gshock_cart', JSON.stringify(cart));
  localStorage.setItem('gshock_discount', currentDiscount);
  localStorage.setItem('gshock_coupon', currentCoupon);
}

function loadCart() {
  const savedCart = localStorage.getItem('gshock_cart');
  const savedDiscount = localStorage.getItem('gshock_discount');
  const savedCoupon = localStorage.getItem('gshock_coupon');
  
  if (savedCart) cart = JSON.parse(savedCart);
  if (savedDiscount) currentDiscount = parseInt(savedDiscount);
  if (savedCoupon) currentCoupon = savedCoupon;
}

function showNotification(message, type = 'success') {
  const notification = document.getElementById('notification');
  const icon = notification.querySelector('i');
  const text = document.getElementById('notificationText');
  
  text.textContent = message;
  
  // Cambiar icono según tipo
  const icons = {
    success: 'fa-check-circle',
    error: 'fa-exclamation-circle',
    warning: 'fa-exclamation-triangle',
    info: 'fa-info-circle'
  };
  
  icon.className = `fas ${icons[type] || icons.success}`;
  
  // Cambiar color según tipo
  const colors = {
    success: 'var(--success)',
    error: '#ff4444',
    warning: 'var(--accent)',
    info: 'var(--primary)'
  };
  
  notification.style.background = colors[type] || colors.success;
  notification.classList.add('show');
  
  setTimeout(() => {
    notification.classList.remove('show');
  }, 3000);
}

function scrollToCatalog() {
  document.getElementById('catalogo').scrollIntoView({ behavior: 'smooth' });
}

function showPromo() {
  showNotification('¡Usa el cupón GSHOCK15 para 15% de descuento!', 'info');
  setTimeout(() => {
    scrollToCatalog();
  }, 500);
}

function createConfetti() {
  // Efecto visual simple de confetti
  const colors = ['#ff3c00', '#ffcc00', '#00ff88', '#ffffff'];
  
  for (let i = 0; i < 50; i++) {
    const confetti = document.createElement('div');
    confetti.style.position = 'fixed';
    confetti.style.width = '10px';
    confetti.style.height = '10px';
    confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
    confetti.style.left = Math.random() * 100 + '%';
    confetti.style.top = '-10px';
    confetti.style.borderRadius = '50%';
    confetti.style.zIndex = '10000';
    confetti.style.pointerEvents = 'none';
    
    document.body.appendChild(confetti);
    
    const duration = Math.random() * 3 + 2;
    const rotation = Math.random() * 360;
    
    confetti.animate([
      { transform: 'translateY(0) rotate(0deg)', opacity: 1 },
      { transform: `translateY(${window.innerHeight}px) rotate(${rotation}deg)`, opacity: 0 }
    ], {
      duration: duration * 1000,
      easing: 'cubic-bezier(0.25, 0.46, 0.45, 0.94)'
    });
    
    setTimeout(() => confetti.remove(), duration * 1000);
  }
}

// ============ CERRAR MODAL AL HACER CLICK FUERA ============
document.addEventListener('click', (e) => {
  const checkoutModal = document.getElementById('checkoutModal');
  const successModal = document.getElementById('successModal');
  
  if (e.target === checkoutModal) {
    closeCheckout();
  }
  
  if (e.target === successModal) {
    closeSuccess();
  }
});

// ============ CERRAR CARRITO CON ESC ============
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    const sidebar = document.getElementById('cartSidebar');
    if (sidebar.classList.contains('active')) {
      toggleCart();
    }
  }
});


