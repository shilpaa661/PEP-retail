// Chat Widget JavaScript
class ChatWidget {
  constructor() {
    this.isOpen = false;
    this.messages = [];
    this.API_URL = 'http://localhost:5000/api';
    this.init();
  }

  init() {
    this.injectHTML();
    this.attachEventListeners();
    this.addWelcomeMessage();
  }

  injectHTML() {
    const chatHTML = `
      <div class="chat-widget">
        <button class="chat-button" id="chatToggle">
          <svg class="chat-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M20 2H4c-1.1 0-2 .9-2 2v18l4-4h14c1.1 0 2-.9 2-2V4c0-1.1-.9-2-2-2zm0 14H6l-2 2V4h16v12z"/>
            <path d="M7 9h10v2H7zm0-3h10v2H7zm0 6h7v2H7z"/>
          </svg>
          <svg class="close-icon" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
            <path d="M19 6.41L17.59 5 12 10.59 6.41 5 5 6.41 10.59 12 5 17.59 6.41 19 12 13.41 17.59 19 19 17.59 13.41 12z"/>
          </svg>
        </button>

        <div class="chat-window" id="chatWindow">
          <div class="chat-header">
            <div class="bot-avatar">🤖</div>
            <div class="chat-header-info">
              <h3>PEP Assistant</h3>
              <p>Online now</p>
            </div>
          </div>

          <div class="chat-body" id="chatBody">
            <!-- Messages will be inserted here -->
          </div>

          <div class="chat-footer">
            <div class="chat-input-container">
              <input 
                type="text" 
                class="chat-input" 
                id="chatInput" 
                placeholder="Ask me anything..."
                autocomplete="off"
              >
              <button class="chat-send-btn" id="chatSend">
                <span>Send</span>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M2.01 21L23 12 2.01 3 2 10l15 2-15 2z"/>
                </svg>
              </button>
            </div>
          </div>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', chatHTML);
  }

  attachEventListeners() {
    const toggleBtn = document.getElementById('chatToggle');
    const sendBtn = document.getElementById('chatSend');
    const input = document.getElementById('chatInput');

    toggleBtn.addEventListener('click', () => this.toggleChat());
    sendBtn.addEventListener('click', () => this.sendMessage());
    input.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') this.sendMessage();
    });
  }

  toggleChat() {
    this.isOpen = !this.isOpen;
    const chatWindow = document.getElementById('chatWindow');
    const chatButton = document.getElementById('chatToggle');
    
    if (this.isOpen) {
      chatWindow.classList.add('active');
      chatButton.classList.add('active');
      document.getElementById('chatInput').focus();
    } else {
      chatWindow.classList.remove('active');
      chatButton.classList.remove('active');
    }
  }

  addWelcomeMessage() {
    const welcomeMsg = {
      text: "Hi! 👋 I'm your PEP Auto Retail assistant. I can help you with:\n\n" +
            "• Check vehicle and parts stock\n" +
            "• Get pricing on cars and accessories\n" +
            "• Track your orders\n" +
            "• Browse vehicles by category\n\n" +
            "What would you like to know?",
      isBot: true,
      quickReplies: [
        "Check stock",
        "Track order",
        "Show vehicles",
        "Help"
      ]
    };
    this.addMessage(welcomeMsg);
  }

  addMessage(message) {
    const chatBody = document.getElementById('chatBody');
    const messageDiv = document.createElement('div');
    messageDiv.className = `chat-message ${message.isBot ? 'bot' : 'user'}`;

    const now = new Date();
    const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });

    let content = `
      <div class="message-bubble">
        ${this.formatMessage(message.text)}
        <div class="message-time">${timeStr}</div>
      </div>
    `;

    messageDiv.innerHTML = content;
    chatBody.appendChild(messageDiv);

    // Add quick replies if present
    if (message.quickReplies && message.quickReplies.length > 0) {
      const quickRepliesDiv = document.createElement('div');
      quickRepliesDiv.className = 'chat-message bot';
      quickRepliesDiv.innerHTML = `
        <div class="quick-replies">
          ${message.quickReplies.map(reply => 
            `<button class="quick-reply" onclick="chatWidget.sendQuickReply('${reply}')">${reply}</button>`
          ).join('')}
        </div>
      `;
      chatBody.appendChild(quickRepliesDiv);
    }

    chatBody.scrollTop = chatBody.scrollHeight;
  }

  formatMessage(text) {
    // Convert line breaks
    return text.replace(/\n/g, '<br>');
  }

  async sendMessage() {
    const input = document.getElementById('chatInput');
    const message = input.value.trim();

    if (!message) return;

    // Add user message
    this.addMessage({ text: message, isBot: false });
    input.value = '';

    // Show typing indicator
    this.showTyping();

    try {
      // Check if user is asking about orders
      if (message.toLowerCase().includes('order') || message.toLowerCase().includes('track')) {
        // Get token for authenticated requests
        const token = localStorage.getItem('token');
        
        // Send to bot API with token
        const response = await fetch(`${this.API_URL}/bot/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            text: message,
            from: { id: this.getUserId() },
            conversation: { id: 'web-chat' },
            token: token
          })
        });

        const data = await response.json();
        this.hideTyping();

        // Display bot response
        this.addMessage({ text: data.text || 'Sorry, I didn\'t understand that.', isBot: true });

        // If orders are included in response, display order cards
        if (data.orders && data.orders.length > 0) {
          this.addOrderCards(data.orders);
        }
      } else {
        // Send to bot API
        const response = await fetch(`${this.API_URL}/bot/messages`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify({
            text: message,
            from: { id: this.getUserId() },
            conversation: { id: 'web-chat' }
          })
        });

        const data = await response.json();
        
        this.hideTyping();

        // Check if response includes product info
        if (message.toLowerCase().includes('stock') || message.toLowerCase().includes('available')) {
          await this.enhanceProductResponse(data.text, message);
        } else {
          this.addMessage({ text: data.text || 'Sorry, I didn\'t understand that.', isBot: true });
        }
      }
    } catch (error) {
      console.error('Chat error:', error);
      this.hideTyping();
      this.addMessage({ 
        text: 'Sorry, I\'m having trouble connecting. Please try again.', 
        isBot: true 
      });
    }
  }

  async handleOrderQuery(message) {
    const token = localStorage.getItem('token');
    
    if (!token) {
      this.hideTyping();
      this.addMessage({
        text: "To check your orders, please log in to your account first.",
        isBot: true,
        quickReplies: ["Show products", "Check stock", "Help"]
      });
      return;
    }

    try {
      const response = await fetch(`${this.API_URL}/orders/my-orders`, {
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });

      if (response.ok) {
        const orders = await response.json();
        this.hideTyping();

        if (orders.length === 0) {
          this.addMessage({
            text: "You don't have any orders yet. Would you like to browse our products?",
            isBot: true,
            quickReplies: ["Show products", "Check stock"]
          });
        } else {
          // Show recent orders
          const recentOrders = orders.slice(0, 3);
          let orderText = `You have ${orders.length} order(s). Here are your recent orders:\n\n`;
          
          recentOrders.forEach((order, index) => {
            orderText += `Order #${index + 1}\n`;
            orderText += `Total: ₹${order.total.toLocaleString('en-IN')}\n`;
            orderText += `Status: ${order.orderStatus}\n`;
            orderText += `Date: ${new Date(order.createdAt).toLocaleDateString()}\n\n`;
          });

          this.addMessage({ text: orderText, isBot: true });

          // Add order cards
          this.addOrderCards(recentOrders);
        }
      } else {
        this.hideTyping();
        this.addMessage({
          text: "Please log in to view your orders.",
          isBot: true
        });
      }
    } catch (error) {
      this.hideTyping();
      this.addMessage({
        text: "Sorry, I couldn't fetch your orders. Please try again.",
        isBot: true
      });
    }
  }

  addOrderCards(orders) {
    const chatBody = document.getElementById('chatBody');
    
    orders.forEach(order => {
      const orderCard = document.createElement('div');
      orderCard.className = 'chat-message bot';
      orderCard.innerHTML = `
        <div class="order-status-card">
          <h4>Order #${order.orderNumber || order._id.slice(-6)}</h4>
          <div class="order-detail">
            <span>Status:</span>
            <span class="status-badge status-${order.orderStatus}">${order.orderStatus}</span>
          </div>
          <div class="order-detail">
            <span>Total:</span>
            <span>₹${order.total.toLocaleString('en-IN')}</span>
          </div>
          <div class="order-detail">
            <span>Items:</span>
            <span>${order.items?.length || 0} item(s)</span>
          </div>
          <div class="order-detail">
            <span>Date:</span>
            <span>${new Date(order.createdAt).toLocaleDateString()}</span>
          </div>
          ${order.trackingNumber ? `
            <div class="order-detail">
              <span>Tracking:</span>
              <span>${order.trackingNumber}</span>
            </div>
          ` : ''}
        </div>
      `;
      chatBody.appendChild(orderCard);
    });

    chatBody.scrollTop = chatBody.scrollHeight;
  }

  async enhanceProductResponse(botText, userMessage) {
    try {
      // Extract product name from message
      const productName = userMessage.replace(/is|are|the|in|stock|available/gi, '').trim();
      
      // Fetch product details
      const response = await fetch(`${this.API_URL}/products?search=${productName}&limit=1`);
      const data = await response.json();

      if (data.products && data.products.length > 0) {
        const product = data.products[0];
        
        this.addMessage({ text: botText, isBot: true });

        // Add product card
        const chatBody = document.getElementById('chatBody');
        const productCard = document.createElement('div');
        productCard.className = 'chat-message bot';
        
        const stockStatus = product.stock > 10 ? 'in-stock' : product.stock > 0 ? 'low-stock' : 'out-of-stock';
        const stockText = product.stock > 10 ? 'In Stock' : product.stock > 0 ? 'Low Stock' : 'Out of Stock';

        productCard.innerHTML = `
          <div class="product-card-mini">
            <img src="${product.images[0] || 'https://via.placeholder.com/50'}" alt="${product.name}">
            <div class="product-info-mini">
              <h5>${product.name}</h5>
              <p><strong>$${product.price}</strong></p>
              <div class="stock-indicator">
                <span class="stock-dot ${stockStatus}"></span>
                <span>${stockText} (${product.stock} available)</span>
              </div>
            </div>
          </div>
        `;
        
        chatBody.appendChild(productCard);
        chatBody.scrollTop = chatBody.scrollHeight;
      } else {
        this.addMessage({ text: botText, isBot: true });
      }
    } catch (error) {
      this.addMessage({ text: botText, isBot: true });
    }
  }

  sendQuickReply(reply) {
    const input = document.getElementById('chatInput');
    input.value = reply;
    this.sendMessage();
  }

  showTyping() {
    const chatBody = document.getElementById('chatBody');
    const typingDiv = document.createElement('div');
    typingDiv.className = 'chat-message bot';
    typingDiv.id = 'typingIndicator';
    typingDiv.innerHTML = `
      <div class="typing-indicator active">
        <span></span><span></span><span></span>
      </div>
    `;
    chatBody.appendChild(typingDiv);
    chatBody.scrollTop = chatBody.scrollHeight;
  }

  hideTyping() {
    const typing = document.getElementById('typingIndicator');
    if (typing) typing.remove();
  }

  getUserId() {
    let userId = localStorage.getItem('chatUserId');
    if (!userId) {
      userId = 'user-' + Date.now();
      localStorage.setItem('chatUserId', userId);
    }
    return userId;
  }
}

// Initialize chat widget when DOM is loaded
let chatWidget;
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => {
    chatWidget = new ChatWidget();
  });
} else {
  chatWidget = new ChatWidget();
}
