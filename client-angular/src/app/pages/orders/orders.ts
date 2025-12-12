import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-orders',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <section class="orders-section">
      <div class="container">
        <h2>My Orders</h2>
        
        <div *ngIf="loading" class="loading">
          <div class="spinner"></div>
          <p>Loading your orders...</p>
        </div>
        
        <div *ngIf="!loading && orders.length === 0" class="empty-state">
          <h3>No orders yet</h3>
          <p>Start shopping to see your orders here!</p>
          <a routerLink="/products" class="btn-primary">Browse Products</a>
        </div>

        <div *ngIf="!loading && orders.length > 0" class="orders-list">
          <div *ngFor="let order of orders" class="order-card">
            <div class="order-header">
              <div class="order-info">
                <h3>Order #{{ order.orderNumber }}</h3>
                <p class="order-date">Placed on {{ formatDate(order.createdAt) }}</p>
                <p class="payment-info">
                  <strong>Payment:</strong> {{ formatPaymentMethod(order.paymentMethod) }}
                  <span *ngIf="order.paymentDetails?.cardLast4"> (****{{ order.paymentDetails.cardLast4 }})</span>
                </p>
              </div>
              <div class="order-summary">
                <span class="status-badge" [ngClass]="order.orderStatus">{{ order.orderStatus }}</span>
                <span class="status-badge payment-badge" [ngClass]="order.paymentStatus">{{ order.paymentStatus }}</span>
                <p class="order-total">₹{{ order.total.toLocaleString('en-IN') }}</p>
              </div>
            </div>
            
            <div class="order-items">
              <h4>Items:</h4>
              <div *ngFor="let item of order.items" class="order-item">
                <span class="item-quantity">{{ item.quantity }}x</span>
                <span class="item-name">{{ item.name }}</span>
                <span class="item-subtotal">₹{{ item.subtotal.toLocaleString('en-IN') }}</span>
              </div>
            </div>
            
            <div class="order-address">
              <h4>Shipping Address:</h4>
              <p>{{ order.shippingAddress.street }}, {{ order.shippingAddress.city }}, 
                 {{ order.shippingAddress.state }} {{ order.shippingAddress.zipCode }}, 
                 {{ order.shippingAddress.country }}</p>
            </div>

            <div *ngIf="order.trackingNumber" class="tracking-info">
              <strong>Tracking Number:</strong> {{ order.trackingNumber }}
            </div>

            <div *ngIf="order.notes" class="order-notes">
              <strong>Notes:</strong> {{ order.notes }}
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .orders-section {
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
    .loading {
      text-align: center;
      padding: 3rem;
      font-size: 1.2rem;
      color: #7f8c8d;
    }
    .spinner {
      border: 4px solid #f3f3f3;
      border-top: 4px solid #3498db;
      border-radius: 50%;
      width: 50px;
      height: 50px;
      animation: spin 1s linear infinite;
      margin: 0 auto 1rem;
    }
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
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
    .btn-primary {
      display: inline-block;
      background: #3498db;
      color: white;
      padding: 0.75rem 1.5rem;
      border-radius: 4px;
      text-decoration: none;
      margin-top: 1rem;
    }
    .orders-list {
      display: flex;
      flex-direction: column;
      gap: 1.5rem;
    }
    .order-card {
      background: white;
      padding: 1.5rem;
      border-radius: 10px;
      box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    }
    .order-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #eee;
    }
    .order-info h3 {
      margin: 0 0 0.5rem 0;
      color: #2c3e50;
    }
    .order-date {
      color: #7f8c8d;
      margin: 0.25rem 0;
      font-size: 0.9rem;
    }
    .payment-info {
      color: #7f8c8d;
      margin: 0.25rem 0;
      font-size: 0.9rem;
    }
    .order-summary {
      text-align: right;
    }
    .status-badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 600;
      margin-left: 0.5rem;
    }
    .status-badge.pending {
      background: #fff3cd;
      color: #856404;
    }
    .status-badge.processing {
      background: #cce5ff;
      color: #004085;
    }
    .status-badge.shipped {
      background: #d1ecf1;
      color: #0c5460;
    }
    .status-badge.delivered {
      background: #d4edda;
      color: #155724;
    }
    .status-badge.cancelled {
      background: #f8d7da;
      color: #721c24;
    }
    .payment-badge.paid {
      background: #d4edda;
      color: #155724;
    }
    .payment-badge.pending {
      background: #fff3cd;
      color: #856404;
    }
    .payment-badge.failed {
      background: #f8d7da;
      color: #721c24;
    }
    .order-total {
      font-size: 1.2rem;
      font-weight: bold;
      margin: 0.5rem 0 0 0;
      color: #2c3e50;
    }
    .order-items {
      margin-bottom: 1rem;
      padding-bottom: 1rem;
      border-bottom: 1px solid #eee;
    }
    .order-items h4 {
      margin-bottom: 0.75rem;
      color: #2c3e50;
    }
    .order-item {
      display: flex;
      gap: 1rem;
      margin-bottom: 0.5rem;
      padding: 0.5rem;
      background: #f8f9fa;
      border-radius: 4px;
    }
    .item-quantity {
      font-weight: 600;
      min-width: 40px;
    }
    .item-name {
      flex: 1;
    }
    .item-subtotal {
      font-weight: 600;
      color: #3498db;
    }
    .order-address h4 {
      margin-bottom: 0.5rem;
      color: #2c3e50;
    }
    .order-address p {
      margin: 0;
      color: #7f8c8d;
      line-height: 1.6;
    }
    .tracking-info {
      margin-top: 1rem;
      padding: 1rem;
      background-color: #e8f4f8;
      border-radius: 5px;
      border-left: 4px solid #3498db;
    }
    .tracking-info strong {
      color: #2c3e50;
    }
    .order-notes {
      margin-top: 1rem;
      padding: 0.75rem;
      background-color: #fff3cd;
      border-radius: 5px;
      font-size: 0.9rem;
      color: #856404;
    }
    @media (max-width: 768px) {
      .order-header {
        flex-direction: column;
        gap: 1rem;
      }
      .order-summary {
        text-align: left;
      }
    }
  `]
})
export class OrdersComponent implements OnInit {
  orders: any[] = [];
  loading = true;

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isAuthenticated()) {
      this.router.navigate(['/login']);
      return;
    }

    this.loadOrders();
  }

  loadOrders(): void {
    this.loading = true;
    console.log('Loading orders...');
    
    this.apiService.getMyOrders().subscribe({
      next: (orders) => {
        console.log('Orders loaded successfully:', orders);
        this.orders = orders || [];
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load orders:', err);
        console.error('Error status:', err.status);
        console.error('Error details:', err.error);
        this.orders = [];
        this.loading = false;
        
        // Check if it's an auth error
        if (err.status === 401) {
          console.log('Unauthorized - redirecting to login');
          this.router.navigate(['/login']);
        }
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }

  formatPaymentMethod(method: string): string {
    return method.replace('_', ' ').toUpperCase();
  }
}
