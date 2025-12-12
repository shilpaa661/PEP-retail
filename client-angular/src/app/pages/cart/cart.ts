import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { CartService, CartItem } from '../../services/cart';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="cart-section">
      <div class="container">
        <h2>Shopping Cart</h2>
        
        <div *ngIf="cartItems.length === 0" class="empty-state">
          <h3>Your cart is empty</h3>
          <p>Add some products to get started!</p>
          <a routerLink="/products" class="btn-primary">Browse Products</a>
        </div>

        <div *ngIf="cartItems.length > 0" class="cart-layout">
          <!-- Cart Items -->
          <div class="cart-items">
            <div *ngFor="let item of cartItems" class="cart-item">
              <img [src]="item.image || 'https://via.placeholder.com/100'" [alt]="item.name">
              <div class="cart-item-details">
                <h3>{{ item.name }}</h3>
                <p class="cart-item-price">₹{{ item.price.toLocaleString('en-IN') }}</p>
              </div>
              <div class="cart-item-quantity">
                <button class="qty-btn" (click)="updateQuantity(item.productId, item.quantity - 1)">-</button>
                <input type="number" [value]="item.quantity" min="1" 
                       (change)="updateQuantity(item.productId, +$any($event.target).value)">
                <button class="qty-btn" (click)="updateQuantity(item.productId, item.quantity + 1)">+</button>
              </div>
              <div class="cart-item-total">
                <p>₹{{ (item.price * item.quantity).toLocaleString('en-IN') }}</p>
              </div>
              <button class="cart-item-remove" (click)="removeItem(item.productId)">&times;</button>
            </div>
          </div>

          <!-- Cart Summary -->
          <div class="cart-summary">
            <h3>Order Summary</h3>
            <div class="summary-row">
              <span>Subtotal:</span>
              <span>₹{{ subtotal.toLocaleString('en-IN') }}</span>
            </div>
            <div class="summary-row">
              <span>Tax (10%):</span>
              <span>₹{{ tax.toLocaleString('en-IN') }}</span>
            </div>
            <div class="summary-row">
              <span>Shipping:</span>
              <span>{{ shipping === 0 ? 'FREE' : '₹' + shipping.toLocaleString('en-IN') }}</span>
            </div>
            <div class="summary-row total">
              <span>Total:</span>
              <span>₹{{ total.toLocaleString('en-IN') }}</span>
            </div>
            <button class="btn-primary btn-block" (click)="proceedToCheckout()">Proceed to Checkout</button>
            <a routerLink="/products" class="btn-secondary btn-block">Continue Shopping</a>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .cart-section {
      padding: 3rem 0;
      min-height: 70vh;
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
    }
    h2 {
      margin-bottom: 2rem;
      color: #2c3e50;
    }
    .empty-state {
      text-align: center;
      padding: 3rem;
      background: white;
      border-radius: 10px;
    }
    .empty-state h3 {
      margin-bottom: 1rem;
    }
    .cart-layout {
      display: grid;
      grid-template-columns: 1fr 400px;
      gap: 2rem;
    }
    .cart-items {
      background: white;
      padding: 1.5rem;
      border-radius: 10px;
    }
    .cart-item {
      display: grid;
      grid-template-columns: 100px 1fr auto auto auto;
      gap: 1rem;
      padding: 1rem;
      border-bottom: 1px solid #eee;
      align-items: center;
    }
    .cart-item img {
      width: 100px;
      height: 100px;
      object-fit: cover;
      border-radius: 8px;
    }
    .cart-item-details h3 {
      margin: 0 0 0.5rem 0;
      font-size: 1.1rem;
    }
    .cart-item-price {
      color: #3498db;
      font-weight: 600;
      margin: 0;
    }
    .cart-item-quantity {
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .qty-btn {
      width: 30px;
      height: 30px;
      border: 1px solid #ddd;
      background: white;
      cursor: pointer;
      border-radius: 4px;
    }
    .qty-btn:hover {
      background: #f0f0f0;
    }
    .cart-item-quantity input {
      width: 60px;
      text-align: center;
      padding: 0.5rem;
      border: 1px solid #ddd;
      border-radius: 4px;
    }
    .cart-item-total p {
      font-weight: 600;
      font-size: 1.1rem;
      margin: 0;
    }
    .cart-item-remove {
      background: #e74c3c;
      color: white;
      border: none;
      width: 30px;
      height: 30px;
      border-radius: 50%;
      cursor: pointer;
      font-size: 1.5rem;
      line-height: 1;
    }
    .cart-summary {
      background: white;
      padding: 1.5rem;
      border-radius: 10px;
      height: fit-content;
      position: sticky;
      top: 2rem;
    }
    .cart-summary h3 {
      margin-bottom: 1rem;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      padding: 0.75rem 0;
      border-bottom: 1px solid #eee;
    }
    .summary-row.total {
      font-size: 1.2rem;
      font-weight: bold;
      border-top: 2px solid #ddd;
      border-bottom: none;
      margin-top: 0.5rem;
    }
    .btn-primary, .btn-secondary {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 1rem;
      text-align: center;
      text-decoration: none;
      display: block;
    }
    .btn-primary {
      background: #3498db;
      color: white;
    }
    .btn-primary:hover {
      background: #2980b9;
    }
    .btn-secondary {
      background: #95a5a6;
      color: white;
      margin-top: 0.5rem;
    }
    .btn-block {
      width: 100%;
    }

    @media (max-width: 768px) {
      .cart-layout {
        grid-template-columns: 1fr;
      }
      .cart-item {
        grid-template-columns: 80px 1fr;
        gap: 0.5rem;
      }
      .cart-item-quantity {
        grid-column: 1 / -1;
      }
      .cart-item-total {
        grid-column: 1 / -1;
      }
      .cart-item-remove {
        position: absolute;
        top: 1rem;
        right: 1rem;
      }
    }
  `]
})
export class CartComponent implements OnInit {
  cartItems: CartItem[] = [];
  subtotal = 0;
  tax = 0;
  shipping = 0;
  total = 0;

  constructor(
    private cartService: CartService,
    private router: Router
  ) {}

  ngOnInit(): void {
    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
      this.calculateSummary();
    });
  }

  calculateSummary(): void {
    this.subtotal = this.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    this.tax = this.subtotal * 0.1;
    this.shipping = this.subtotal > 8300 ? 0 : 830;
    this.total = this.subtotal + this.tax + this.shipping;
  }

  updateQuantity(productId: string, quantity: number): void {
    if (quantity < 1) return;
    this.cartService.updateQuantity(productId, quantity);
  }

  removeItem(productId: string): void {
    this.cartService.removeFromCart(productId);
  }

  proceedToCheckout(): void {
    this.router.navigate(['/checkout']);
  }
}
