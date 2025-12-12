import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { CartService, CartItem } from '../../services/cart';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
    <div class="checkout-container">
      <div class="checkout-form">
        <h2>Checkout</h2>
        
        <div *ngIf="error" class="alert-error">{{ error }}</div>
        <div *ngIf="success" class="alert-success">{{ success }}</div>

        <form (ngSubmit)="handleCheckout()">
          <!-- Shipping Address -->
          <div class="form-section">
            <h3>Shipping Address</h3>
            <div class="form-group">
              <label for="street">Street Address *</label>
              <input type="text" id="street" [(ngModel)]="shipping.street" name="street" required>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="city">City *</label>
                <input type="text" id="city" [(ngModel)]="shipping.city" name="city" required>
              </div>
              <div class="form-group">
                <label for="state">State *</label>
                <input type="text" id="state" [(ngModel)]="shipping.state" name="state" required>
              </div>
            </div>
            <div class="form-row">
              <div class="form-group">
                <label for="zipCode">ZIP Code *</label>
                <input type="text" id="zipCode" [(ngModel)]="shipping.zipCode" name="zipCode" required>
              </div>
              <div class="form-group">
                <label for="country">Country *</label>
                <input type="text" id="country" [(ngModel)]="shipping.country" name="country" value="India" required>
              </div>
            </div>
          </div>

          <!-- Payment Method -->
          <div class="form-section">
            <h3>Payment Method</h3>
            <div class="form-group">
              <label for="paymentMethod">Select Payment Method *</label>
              <select id="paymentMethod" [(ngModel)]="paymentMethod" name="paymentMethod" (change)="onPaymentMethodChange()" required>
                <option value="">Choose payment method</option>
                <option value="credit_card">Credit Card</option>
                <option value="debit_card">Debit Card</option>
                <option value="upi">UPI</option>
                <option value="net_banking">Net Banking</option>
                <option value="cod">Cash on Delivery</option>
              </select>
            </div>

            <!-- Card Details (shown only for card payments) -->
            <div *ngIf="paymentMethod === 'credit_card' || paymentMethod === 'debit_card'">
              <div class="form-group">
                <label for="cardHolder">Cardholder Name *</label>
                <input type="text" id="cardHolder" [(ngModel)]="cardDetails.cardHolder" name="cardHolder" required>
              </div>
              <div class="form-group">
                <label for="cardNumber">Card Number *</label>
                <input type="text" id="cardNumber" [(ngModel)]="cardDetails.cardNumber" name="cardNumber" 
                       placeholder="1234 5678 9012 3456" maxlength="16" required>
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="cardExpiry">Expiry Date (MM/YY) *</label>
                  <input type="text" id="cardExpiry" [(ngModel)]="cardDetails.cardExpiry" name="cardExpiry" 
                         placeholder="12/25" maxlength="5" required>
                </div>
                <div class="form-group">
                  <label for="cardCVV">CVV *</label>
                  <input type="text" id="cardCVV" [(ngModel)]="cardDetails.cardCVV" name="cardCVV" 
                         placeholder="123" maxlength="3" required>
                </div>
              </div>
            </div>
          </div>

          <!-- Order Notes -->
          <div class="form-section">
            <h3>Additional Notes (Optional)</h3>
            <div class="form-group">
              <label for="notes">Order Notes</label>
              <textarea id="notes" [(ngModel)]="notes" name="notes" rows="3" 
                        placeholder="Any special instructions for delivery..."></textarea>
            </div>
          </div>

          <button type="submit" class="btn-primary btn-block" [disabled]="loading || cartItems.length === 0">
            {{ loading ? 'Processing...' : 'Place Order' }}
          </button>
        </form>
      </div>

      <!-- Order Summary -->
      <div class="order-summary">
        <h3>Order Summary</h3>
        
        <div class="cart-items-preview">
          <div *ngFor="let item of cartItems" class="cart-item-preview">
            <img [src]="item.image || 'https://via.placeholder.com/60'" [alt]="item.name">
            <div class="item-details">
              <div class="item-name">{{ item.name }}</div>
              <div class="item-quantity">Qty: {{ item.quantity }}</div>
            </div>
            <div class="item-price">₹{{ (item.price * item.quantity).toLocaleString('en-IN') }}</div>
          </div>
        </div>

        <div class="summary-divider"></div>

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
          <span>{{ shippingCost === 0 ? 'FREE' : '₹' + shippingCost.toLocaleString('en-IN') }}</span>
        </div>
        <div class="summary-row total">
          <span>Total:</span>
          <span>₹{{ total.toLocaleString('en-IN') }}</span>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .checkout-container {
      max-width: 1200px;
      margin: 2rem auto;
      padding: 0 1rem;
      display: grid;
      grid-template-columns: 1fr 400px;
      gap: 2rem;
    }
    .checkout-form {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    h2 {
      margin-bottom: 1.5rem;
      color: #2c3e50;
    }
    .form-section {
      margin-bottom: 2rem;
    }
    .form-section h3 {
      margin-bottom: 1rem;
      color: #2c3e50;
      border-bottom: 2px solid #3498db;
      padding-bottom: 0.5rem;
    }
    .form-group {
      margin-bottom: 1rem;
    }
    .form-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #555;
    }
    .form-group input,
    .form-group select,
    .form-group textarea {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #ddd;
      border-radius: 4px;
      font-size: 1rem;
    }
    .form-group input:focus,
    .form-group select:focus,
    .form-group textarea:focus {
      outline: none;
      border-color: #3498db;
    }
    .form-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 1rem;
    }
    .order-summary {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
      height: fit-content;
      position: sticky;
      top: 2rem;
    }
    .order-summary h3 {
      margin-bottom: 1rem;
      color: #2c3e50;
    }
    .cart-items-preview {
      max-height: 300px;
      overflow-y: auto;
      margin-bottom: 1rem;
    }
    .cart-item-preview {
      display: flex;
      gap: 1rem;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #eee;
    }
    .cart-item-preview img {
      width: 60px;
      height: 60px;
      object-fit: cover;
      border-radius: 4px;
    }
    .item-details {
      flex: 1;
    }
    .item-name {
      font-weight: 600;
      margin-bottom: 0.25rem;
      font-size: 0.9rem;
    }
    .item-quantity {
      color: #7f8c8d;
      font-size: 0.85rem;
    }
    .item-price {
      color: #3498db;
      font-weight: 600;
    }
    .summary-divider {
      border-top: 2px solid #eee;
      margin: 1rem 0;
    }
    .summary-row {
      display: flex;
      justify-content: space-between;
      margin-bottom: 0.75rem;
      padding: 0.5rem 0;
    }
    .summary-row.total {
      font-size: 1.25rem;
      font-weight: bold;
      border-top: 2px solid #ddd;
      padding-top: 1rem;
      margin-top: 0.5rem;
    }
    .btn-primary {
      background: #3498db;
      color: white;
      border: none;
      padding: 1rem 1.5rem;
      border-radius: 4px;
      cursor: pointer;
      font-size: 1rem;
      font-weight: 600;
    }
    .btn-primary:hover:not(:disabled) {
      background: #2980b9;
    }
    .btn-primary:disabled {
      background: #95a5a6;
      cursor: not-allowed;
    }
    .btn-block {
      width: 100%;
    }
    .alert-error {
      background: #fee2e2;
      color: #991b1b;
      padding: 0.75rem;
      border-radius: 4px;
      margin-bottom: 1rem;
    }
    .alert-success {
      background: #d1fae5;
      color: #065f46;
      padding: 0.75rem;
      border-radius: 4px;
      margin-bottom: 1rem;
    }

    @media (max-width: 968px) {
      .checkout-container {
        grid-template-columns: 1fr;
      }
      .order-summary {
        position: static;
      }
    }
  `]
})
export class CheckoutComponent implements OnInit {
  cartItems: CartItem[] = [];
  subtotal = 0;
  tax = 0;
  shippingCost = 0;
  total = 0;
  loading = false;
  error = '';
  success = '';

  shipping = {
    street: '',
    city: '',
    state: '',
    zipCode: '',
    country: 'India'
  };

  paymentMethod = '';
  cardDetails = {
    cardHolder: '',
    cardNumber: '',
    cardExpiry: '',
    cardCVV: ''
  };
  notes = '';

  constructor(
    private cartService: CartService,
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    this.cartService.cart$.subscribe(items => {
      this.cartItems = items;
      this.calculateSummary();
      
      if (items.length === 0) {
        this.router.navigate(['/cart']);
      }
    });
  }

  calculateSummary(): void {
    this.subtotal = this.cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    this.tax = this.subtotal * 0.1;
    this.shippingCost = this.subtotal > 8300 ? 0 : 830;
    this.total = this.subtotal + this.tax + this.shippingCost;
  }

  onPaymentMethodChange(): void {
    // Reset card details when payment method changes
    if (this.paymentMethod !== 'credit_card' && this.paymentMethod !== 'debit_card') {
      this.cardDetails = {
        cardHolder: '',
        cardNumber: '',
        cardExpiry: '',
        cardCVV: ''
      };
    }
  }

  handleCheckout(): void {
    this.error = '';
    this.success = '';
    
    // Validate shipping address
    if (!this.shipping.street || !this.shipping.city || !this.shipping.state || 
        !this.shipping.zipCode || !this.shipping.country) {
      this.error = 'Please fill in all shipping address fields';
      return;
    }

    // Validate payment method
    if (!this.paymentMethod) {
      this.error = 'Please select a payment method';
      return;
    }

    // Validate card details if paying by card
    if (this.paymentMethod === 'credit_card' || this.paymentMethod === 'debit_card') {
      if (!this.cardDetails.cardHolder || !this.cardDetails.cardNumber || 
          !this.cardDetails.cardExpiry || !this.cardDetails.cardCVV) {
        this.error = 'Please fill in all card details';
        return;
      }
    }

    this.loading = true;

    // Validate cart items have productId
    const invalidItems = this.cartItems.filter(item => !item.productId);
    if (invalidItems.length > 0) {
      this.error = 'Some cart items are missing product information. Please refresh and try again.';
      this.loading = false;
      console.error('Invalid cart items:', invalidItems);
      return;
    }

    const orderData: any = {
      items: this.cartItems.map(item => ({
        productId: item.productId,
        quantity: item.quantity
      })),
      shippingAddress: this.shipping,
      billingAddress: this.shipping, // Using same address for billing
      paymentMethod: this.paymentMethod,
      notes: this.notes
    };

    // Add paymentData object if paying by card (backend expects this structure)
    if (this.paymentMethod === 'credit_card' || this.paymentMethod === 'debit_card') {
      orderData.paymentData = {
        cardNumber: this.cardDetails.cardNumber,
        cardExpiry: this.cardDetails.cardExpiry,
        cardCVV: this.cardDetails.cardCVV,
        cardHolder: this.cardDetails.cardHolder
      };
    }

    // Debug logging
    console.log('Placing order with data:', JSON.stringify(orderData, null, 2));
    console.log('Cart items:', this.cartItems);
    console.log('Auth token present:', !!this.authService.getToken());

    this.apiService.createOrder(orderData).subscribe({
      next: (order) => {
        this.success = 'Order placed successfully!';
        this.cartService.clearCart();
        setTimeout(() => {
          this.router.navigate(['/orders']);
        }, 2000);
        this.loading = false;
      },
      error: (err) => {
        console.error('Order error:', err);
        console.error('Error status:', err.status);
        console.error('Error message:', err.error);
        console.error('Full error object:', JSON.stringify(err, null, 2));
        
        // Extract meaningful error message
        let errorMessage = 'Failed to place order. Please try again.';
        
        if (err.error) {
          if (typeof err.error === 'string') {
            errorMessage = err.error;
          } else if (err.error.error) {
            errorMessage = err.error.error;
          } else if (err.error.message) {
            errorMessage = err.error.message;
          }
        } else if (err.message) {
          errorMessage = err.message;
        }
        
        // Add status-specific messages
        if (err.status === 0) {
          errorMessage = 'Cannot connect to server. Please check if the backend is running.';
        } else if (err.status === 401) {
          errorMessage = 'Please log in to place an order.';
          setTimeout(() => this.router.navigate(['/login']), 1500);
        } else if (err.status === 400) {
          errorMessage = errorMessage || 'Invalid order data. Please check all fields.';
        }
        
        this.error = errorMessage;
        this.loading = false;
      }
    });
  }
}
