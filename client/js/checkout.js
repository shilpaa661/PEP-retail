// Checkout JavaScript
document.addEventListener('DOMContentLoaded', () => {
  renderCart();
  setupEventListeners();
});

function setupEventListeners() {
  const checkoutBtn = document.getElementById('checkout-btn');
  const modal = document.getElementById('checkout-modal');
  const closeBtn = modal.querySelector('.close');
  const form = document.getElementById('checkout-form');
  
  checkoutBtn.addEventListener('click', () => {
    if (!auth.isLoggedIn()) {
      alert('Please login to checkout');
      window.location.href = 'login.html';
      return;
    }
    modal.style.display = 'block';
  });
  
  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });
  
  window.addEventListener('click', (e) => {
    if (e.target === modal) {
      modal.style.display = 'none';
    }
  });
  
  form.addEventListener('submit', handleCheckout);
}

function renderCart() {
  const items = cart.getItems();
  const emptyCart = document.getElementById('empty-cart');
  const cartContent = document.getElementById('cart-content');
  
  if (items.length === 0) {
    emptyCart.style.display = 'block';
    cartContent.style.display = 'none';
    return;
  }
  
  emptyCart.style.display = 'none';
  cartContent.style.display = 'grid';
  
  const container = document.getElementById('cart-items-list');
  container.innerHTML = items.map(item => `
    <div class="cart-item">
      <img src="${item.image || 'https://via.placeholder.com/100'}" alt="${item.name}">
      <div class="cart-item-details">
        <h3>${item.name}</h3>
        <p class="cart-item-price">₹${item.price.toLocaleString('en-IN')}</p>
      </div>
      <div class="cart-item-quantity">
        <button class="qty-btn" onclick="updateItemQuantity('${item.productId}', ${item.quantity - 1})">-</button>
        <input type="number" value="${item.quantity}" min="1" 
               onchange="updateItemQuantity('${item.productId}', parseInt(this.value))">
        <button class="qty-btn" onclick="updateItemQuantity('${item.productId}', ${item.quantity + 1})">+</button>
      </div>
      <div class="cart-item-total">
        <p>₹${(item.price * item.quantity).toLocaleString('en-IN')}</p>
      </div>
      <button class="cart-item-remove" onclick="removeItem('${item.productId}')">&times;</button>
    </div>
  `).join('');
  
  updateCartSummary();
}

function updateItemQuantity(productId, quantity) {
  if (quantity < 1) return;
  cart.updateQuantity(productId, quantity);
  renderCart();
}

function removeItem(productId) {
  cart.removeItem(productId);
  renderCart();
}

function updateCartSummary() {
  const subtotal = cart.getSubtotal();
  const tax = cart.getTax();
  const shipping = cart.getShipping();
  const total = cart.getTotal();
  
  document.getElementById('cart-subtotal').textContent = `₹${subtotal.toLocaleString('en-IN')}`;
  document.getElementById('cart-tax').textContent = `₹${tax.toLocaleString('en-IN')}`;
  document.getElementById('cart-shipping').textContent = shipping === 0 ? 'FREE' : `₹${shipping.toLocaleString('en-IN')}`;
  document.getElementById('cart-total').textContent = `₹${total.toLocaleString('en-IN')}`;
}

async function handleCheckout(e) {
  e.preventDefault();
  
  const paymentMethod = document.getElementById('payment-method').value;
  
  const orderData = {
    items: cart.getItems().map(item => ({
      productId: item.productId,
      quantity: item.quantity
    })),
    shippingAddress: {
      street: document.getElementById('shipping-street').value,
      city: document.getElementById('shipping-city').value,
      state: document.getElementById('shipping-state').value,
      zipCode: document.getElementById('shipping-zip').value,
      country: document.getElementById('shipping-country').value
    },
    paymentMethod,
    notes: document.getElementById('order-notes').value
  };

  // Add card details if paying by card
  if (paymentMethod === 'credit_card' || paymentMethod === 'debit_card') {
    const cardHolder = document.getElementById('card-holder');
    const cardNumber = document.getElementById('card-number');
    const cardExpiry = document.getElementById('card-expiry');
    const cardCVV = document.getElementById('card-cvv');

    if (cardHolder && cardNumber && cardExpiry && cardCVV) {
      orderData.paymentData = {
        cardHolder: cardHolder.value,
        cardNumber: cardNumber.value.replace(/\s/g, ''),
        cardExpiry: cardExpiry.value,
        cardCVV: cardCVV.value
      };
    }
  }
  
  try {
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Processing...';
    
    const order = await api.createOrder(orderData);
    
    alert(`Order placed successfully! Order Number: ${order.orderNumber}`);
    cart.clearCart();
    window.location.href = 'orders.html';
  } catch (error) {
    console.error('Checkout error:', error);
    alert(`Error placing order: ${error.message}`);
  } finally {
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = false;
    submitBtn.textContent = 'Place Order';
  }
}
