// Shopping Cart Management
const cart = {
  items: [],

  init() {
    this.loadCart();
    this.updateCartCount();
  },

  loadCart() {
    const cartData = localStorage.getItem('cart');
    if (cartData) {
      this.items = JSON.parse(cartData);
    }
  },

  saveCart() {
    localStorage.setItem('cart', JSON.stringify(this.items));
    this.updateCartCount();
  },

  addItem(product, quantity = 1) {
    const existingItem = this.items.find(item => item.productId === product._id);
    
    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      this.items.push({
        productId: product._id,
        name: product.name,
        price: product.price,
        quantity: quantity,
        image: product.images && product.images.length > 0 ? product.images[0] : ''
      });
    }
    
    this.saveCart();
    this.showNotification('Product added to cart!');
  },

  updateQuantity(productId, quantity) {
    const item = this.items.find(item => item.productId === productId);
    if (item) {
      item.quantity = quantity;
      if (item.quantity <= 0) {
        this.removeItem(productId);
      } else {
        this.saveCart();
      }
    }
  },

  removeItem(productId) {
    this.items = this.items.filter(item => item.productId !== productId);
    this.saveCart();
  },

  clearCart() {
    this.items = [];
    this.saveCart();
  },

  getItems() {
    return this.items;
  },

  getSubtotal() {
    return this.items.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  },

  getTax() {
    return this.getSubtotal() * 0.1; // 10% tax
  },

  getShipping() {
    return this.getSubtotal() > 8300 ? 0 : 830; // Free shipping over ₹8300
  },

  getTotal() {
    return this.getSubtotal() + this.getTax() + this.getShipping();
  },

  updateCartCount() {
    const countElements = document.querySelectorAll('#cart-count');
    const totalItems = this.items.reduce((sum, item) => sum + item.quantity, 0);
    countElements.forEach(el => {
      el.textContent = totalItems;
    });
  },

  showNotification(message) {
    // Simple notification - you can enhance this
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
      position: fixed;
      top: 80px;
      right: 20px;
      background: #28a745;
      color: white;
      padding: 15px 25px;
      border-radius: 5px;
      z-index: 10000;
      animation: slideIn 0.3s ease;
    `;
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease';
      setTimeout(() => notification.remove(), 300);
    }, 2000);
  }
};

// Initialize cart on page load
cart.init();
