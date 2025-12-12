import { Component, inject, OnInit, ViewChild, ElementRef, AfterViewChecked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { CartService } from '../../services/cart';
import { AuthService } from '../../services/auth';

interface ChatMessage {
  text: string;
  sender: 'user' | 'bot';
  timestamp: Date;
}

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="hero">
      <div class="hero-content">
        @if (isAdmin) {
          <a routerLink="/admin" class="low-stock-alert-btn">
            <svg fill="none" stroke="currentColor" viewBox="0 0 24 24" width="20" height="20">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9"/>
            </svg>
            View Low Stock Alerts
          </a>
        }
        <h1>Welcome to PEP Auto Retail</h1>
        <p>Your destination for quality vehicles and car accessories</p>
        <a routerLink="/products" class="btn btn-primary">Shop Now</a>
      </div>
    </div>

    <section class="featured-products">
      <div class="container">
        <h2>Featured Products</h2>
        <div class="products-grid">
          @for (product of featuredProducts; track product._id) {
            <div class="product-card">
              @if (product.compareAtPrice && product.compareAtPrice > product.price) {
                <div class="discount-badge">-{{ getDiscountPercent(product) }}%</div>
              }
              <div class="product-image">
                <div class="no-image">
                  <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
                    <path d="M5 17H4a2 2 0 01-2-2V5a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2h-1M5 17v-2a1 1 0 011-1h12a1 1 0 011 1v2M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2"/>
                    <path d="M9 9l3 3 4-4m0 0l2 2m-2-2v4"/>
                  </svg>
                </div>
              </div>
              <div class="product-info">
                <h3>{{ product.name }}</h3>
                <p class="product-category">{{ product.category }}</p>
                <div class="product-footer">
                  <div class="price-row">
                    <span class="product-price">₹{{ product.price | number }}</span>
                    @if (product.compareAtPrice && product.compareAtPrice > product.price) {
                      <span class="compare-price">₹{{ product.compareAtPrice | number }}</span>
                    }
                  </div>
                  <button class="btn btn-small" (click)="addToCart(product)">Add to Cart</button>
                </div>
              </div>
            </div>
          } @empty {
            <p>Loading featured products...</p>
          }
        </div>
      </div>
    </section>

    <!-- Categories Section -->
    <section class="categories">
      <div class="container">
        <h2>Shop by Category</h2>
        <div class="categories-grid">
          @for (category of categories; track category) {
            <a [routerLink]="['/products']" [queryParams]="{category: category}" class="category-card">
              <h3>{{ category }}</h3>
            </a>
          } @empty {
            <p>Loading categories...</p>
          }
        </div>
      </div>
    </section>

    @if (isChatOpen) {
      <div class="chatbot-widget">
        <div class="chatbot-header">
          <h3>Chat Assistant</h3>
          <button class="close-btn" (click)="toggleChat()" title="Close chat">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
            </svg>
          </button>
        </div>
        
        <div class="chatbot-messages" #chatMessagesDiv>
          @for (message of chatMessages; track $index) {
            <div class="message" [class.user-message]="message.sender === 'user'" 
                 [class.bot-message]="message.sender === 'bot'">
              <div class="message-content">
                <p>{{ message.text }}</p>
                <span class="message-time">{{ formatTime(message.timestamp) }}</span>
              </div>
            </div>
          }
          
          @if (chatMessages.length === 1 && !isSending) {
            <div class="quick-actions">
              <button class="quick-action-btn" (click)="sendQuickMessage('Track my order status')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M9 11l3 3L22 4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                Track my order
              </button>
              <button class="quick-action-btn" (click)="sendQuickMessage('Show my recent orders')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                View my orders
              </button>
              <button class="quick-action-btn" (click)="sendQuickMessage('What are your featured products?')">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M20 7h-4m0 0V3m0 4l3.5-3.5M4 7h4m0 0V3M4 7l3.5-3.5M4 17h4m0 0v4m0-4L4.5 20.5M20 17h-4m0 0v4m0-4l3.5 3.5" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <circle cx="12" cy="12" r="3" stroke="currentColor" stroke-width="2"/>
                </svg>
                Browse products
              </button>
            </div>
          }
          
          @if (isSending) {
            <div class="message bot-message">
              <div class="message-content">
                <div class="typing-indicator">
                  <span></span>
                  <span></span>
                  <span></span>
                </div>
              </div>
            </div>
          }
        </div>
        
        <div class="chatbot-input">
          <input 
            type="text" 
            placeholder="Type your message..."
            [(ngModel)]="userMessage"
            (keyup.enter)="sendMessage()"
            [disabled]="isSending"
          />
          <button (click)="sendMessage()" [disabled]="isSending || !userMessage.trim()">
            <svg width="20" height="20" viewBox="0 0 20 20" fill="none">
              <path d="M18 2L9 11M18 2L12 18L9 11M18 2L2 8L9 11" stroke="currentColor" stroke-width="2" 
                    stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    }
    
    <button class="chatbot-float" [class.chat-open]="isChatOpen" (click)="toggleChat()" [title]="isChatOpen ? 'Close chat' : 'Chat with us'">
      @if (!isChatOpen) {
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" 
                stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      } @else {
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path d="M18 6L6 18M6 6l12 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      }
    </button>
  `,
  styles: [`
    .hero {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 100px 0;
      text-align: center;
    }

    .low-stock-alert-btn {
      display: inline-flex;
      align-items: center;
      gap: 0.5rem;
      padding: 0.75rem 1.5rem;
      background: #f59e0b;
      color: white;
      text-decoration: none;
      border-radius: 8px;
      font-weight: 500;
      transition: background 0.3s;
      margin-bottom: 1.5rem;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }

    .low-stock-alert-btn:hover {
      background: #d97706;
    }

    .hero-content h1 {
      font-size: 3rem;
      margin-bottom: 1rem;
    }

    .hero-content p {
      font-size: 1.5rem;
      margin-bottom: 2rem;
    }

    .featured-products {
      padding: 80px 0;
      background: #f8f9fa;
    }

    .featured-products h2 {
      text-align: center;
      font-size: 2.5rem;
      margin-bottom: 3rem;
      color: #333;
    }

    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 2rem;
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
    }

    .product-card {
      background: white;
      border-radius: 12px;
      overflow: hidden;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      transition: transform 0.3s ease, box-shadow 0.3s ease;
      position: relative;
    }

    .discount-badge {
      position: absolute;
      top: 10px;
      right: 10px;
      background: #ef4444;
      color: white;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 600;
      z-index: 1;
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
    }

    .product-card:hover {
      transform: translateY(-5px);
      box-shadow: 0 4px 16px rgba(0,0,0,0.15);
    }

    .product-image {
      position: relative;
      height: 200px;
      overflow: hidden;
    }

    .product-image img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }

    .no-image {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: #f8f9fa;
    }

    .product-info {
      padding: 1.5rem;
    }

    .product-info h3 {
      font-size: 1.25rem;
      margin-bottom: 0.5rem;
      color: #333;
    }

    .product-category {
      color: #666;
      font-size: 0.9rem;
      margin-bottom: 1rem;
    }

    .product-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-top: 1rem;
      gap: 0.5rem;
    }

    .price-row {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }

    .product-price {
      font-size: 1.5rem;
      font-weight: bold;
      color: #667eea;
    }

    .compare-price {
      font-size: 0.9rem;
      color: #999;
      text-decoration: line-through;
    }

    .chatbot-widget {
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 380px;
      height: 500px;
      background: white;
      border-radius: 16px;
      box-shadow: 0 8px 32px rgba(0,0,0,0.2);
      display: flex;
      flex-direction: column;
      z-index: 1000;
      animation: slideUp 0.3s ease-out;
    }

    @keyframes slideUp {
      from {
        transform: translateY(20px);
        opacity: 0;
      }
      to {
        transform: translateY(0);
        opacity: 1;
      }
    }

    .chatbot-header {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      padding: 16px 20px;
      border-radius: 16px 16px 0 0;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }

    .chatbot-header h3 {
      margin: 0;
      font-size: 1.1rem;
      font-weight: 600;
    }

    .close-btn {
      background: rgba(255,255,255,0.2);
      border: none;
      color: white;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: background 0.2s;
    }

    .close-btn:hover {
      background: rgba(255,255,255,0.3);
    }

    .chatbot-messages {
      flex: 1;
      overflow-y: auto;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }

    .quick-actions {
      display: flex;
      flex-direction: column;
      gap: 8px;
      margin-top: 8px;
    }

    .quick-action-btn {
      display: flex;
      align-items: center;
      gap: 8px;
      padding: 12px 16px;
      background: white;
      border: 1px solid #e0e0e0;
      border-radius: 8px;
      color: #667eea;
      font-size: 0.9rem;
      cursor: pointer;
      transition: all 0.2s;
      text-align: left;
    }

    .quick-action-btn:hover {
      background: #f8f9ff;
      border-color: #667eea;
      transform: translateX(4px);
    }

    .quick-action-btn svg {
      flex-shrink: 0;
    }

    .message {
      display: flex;
      animation: fadeIn 0.3s ease-out;
    }

    @keyframes fadeIn {
      from {
        opacity: 0;
        transform: translateY(10px);
      }
      to {
        opacity: 1;
        transform: translateY(0);
      }
    }

    .user-message {
      justify-content: flex-end;
    }

    .bot-message {
      justify-content: flex-start;
    }

    .message-content {
      max-width: 70%;
      padding: 12px 16px;
      border-radius: 12px;
      background: #f0f0f0;
    }

    .user-message .message-content {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
    }

    .message-content p {
      margin: 0 0 4px 0;
      word-wrap: break-word;
    }

    .message-time {
      font-size: 0.7rem;
      opacity: 0.7;
    }

    .typing-indicator {
      display: flex;
      gap: 4px;
      padding: 4px 0;
    }

    .typing-indicator span {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: #999;
      animation: typing 1.4s infinite;
    }

    .typing-indicator span:nth-child(2) {
      animation-delay: 0.2s;
    }

    .typing-indicator span:nth-child(3) {
      animation-delay: 0.4s;
    }

    @keyframes typing {
      0%, 60%, 100% {
        transform: translateY(0);
      }
      30% {
        transform: translateY(-10px);
      }
    }

    .chatbot-input {
      padding: 16px;
      border-top: 1px solid #e0e0e0;
      display: flex;
      gap: 8px;
    }

    .chatbot-input input {
      flex: 1;
      padding: 10px 14px;
      border: 1px solid #e0e0e0;
      border-radius: 20px;
      outline: none;
      font-size: 0.95rem;
    }

    .chatbot-input input:focus {
      border-color: #667eea;
    }

    .chatbot-input button {
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      color: white;
      width: 40px;
      height: 40px;
      border-radius: 50%;
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      transition: transform 0.2s;
    }

    .chatbot-input button:hover:not(:disabled) {
      transform: scale(1.1);
    }

    .chatbot-input button:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }

    .chatbot-float {
      position: fixed;
      bottom: 20px;
      right: 20px;
      width: 60px;
      height: 60px;
      border-radius: 50%;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      border: none;
      box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
      cursor: pointer;
      display: flex;
      align-items: center;
      justify-content: center;
      color: white;
      transition: transform 0.3s ease;
      z-index: 999;
      animation: pulse 2s infinite;
    }

    @keyframes pulse {
      0% {
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
      }
      50% {
        box-shadow: 0 4px 20px rgba(102, 126, 234, 0.6);
      }
      100% {
        box-shadow: 0 4px 12px rgba(102, 126, 234, 0.4);
      }
    }

    .chatbot-float:hover {
      transform: scale(1.1);
    }

    .chatbot-float.chat-open {
      background: #ff4444;
      animation: none;
    }

    .chatbot-float.chat-open:hover {
      background: #cc0000;
    }

    @media (max-width: 768px) {
      .hero-content h1 {
        font-size: 2rem;
      }
      
      .hero-content p {
        font-size: 1.2rem;
      }

      .products-grid {
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 1rem;
      }

      .chatbot-widget {
        bottom: 0;
        right: 0;
        left: 0;
        width: 100%;
        height: 100%;
        border-radius: 0;
      }

      .chatbot-header {
        border-radius: 0;
      }
    }
  `]
})
export class HomeComponent implements OnInit, AfterViewChecked {
  @ViewChild('chatMessagesDiv') chatMessagesContainer!: ElementRef;
  
  apiService = inject(ApiService);
  cartService = inject(CartService);
  authService = inject(AuthService);

  featuredProducts: any[] = [];
  categories: string[] = [];
  isAdmin = false;
  isChatOpen = false;
  chatMessages: ChatMessage[] = [];
  userMessage = '';
  isSending = false;

  ngOnInit() {
    this.isAdmin = this.authService.isAdmin();
    this.loadFeaturedProducts();
    this.loadCategories();
    this.initializeChat();
  }

  ngAfterViewChecked() {
    this.scrollToBottom();
  }

  loadFeaturedProducts() {
    this.apiService.getProducts({ isFeatured: 'true', limit: 6 }).subscribe({
      next: (response: any) => {
        this.featuredProducts = response.products || response;
        console.log('Featured products loaded:', this.featuredProducts);
      },
      error: (error: any) => {
        console.error('Error loading featured products:', error);
      }
    });
  }

  loadCategories() {
    this.apiService.getCategories().subscribe({
      next: (categories: string[]) => {
        this.categories = categories;
        console.log('Categories loaded:', categories);
      },
      error: (error: any) => {
        console.error('Error loading categories:', error);
      }
    });
  }

  getDiscountPercent(product: any): number {
    if (!product.compareAtPrice || product.compareAtPrice <= product.price) {
      return 0;
    }
    return Math.round((1 - product.price / product.compareAtPrice) * 100);
  }

  addToCart(product: any) {
    if (!product._id) {
      console.error('Cannot add to cart: product missing _id', product);
      return;
    }
    
    this.cartService.addToCart(product, 1);
  }

  initializeChat() {
    this.chatMessages.push({
      text: 'Hello! How can I help you today?',
      sender: 'bot',
      timestamp: new Date()
    });
  }

  toggleChat() {
    this.isChatOpen = !this.isChatOpen;
  }

  sendQuickMessage(message: string) {
    this.userMessage = message;
    this.sendMessage();
  }

  sendMessage() {
    const message = this.userMessage.trim();
    if (!message) return;

    this.chatMessages.push({
      text: message,
      sender: 'user',
      timestamp: new Date()
    });

    this.userMessage = '';
    this.isSending = true;

    this.apiService.sendMessage(message).subscribe({
      next: (response) => {
        this.chatMessages.push({
          text: response.response,
          sender: 'bot',
          timestamp: new Date()
        });
        this.isSending = false;
      },
      error: (error) => {
        console.error('Chat error:', error);
        this.chatMessages.push({
          text: 'Sorry, I encountered an error. Please try again.',
          sender: 'bot',
          timestamp: new Date()
        });
        this.isSending = false;
      }
    });
  }

  formatTime(date: Date): string {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  scrollToBottom() {
    try {
      if (this.chatMessagesContainer) {
        this.chatMessagesContainer.nativeElement.scrollTop =
          this.chatMessagesContainer.nativeElement.scrollHeight;
      }
    } catch (err) {
      // Ignore scroll errors
    }
  }
}
