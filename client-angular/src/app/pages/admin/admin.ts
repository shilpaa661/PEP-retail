import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ApiService } from '../../services/api';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar-admin">
      <div class="container">
        <div class="nav-brand">
          <h1>PEP Retail Admin</h1>
        </div>
        <ul class="nav-menu">
          <li><a routerLink="/admin" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Dashboard</a></li>
          <li><a routerLink="/">Storefront</a></li>
          <li><a href="#" (click)="logout($event)">Logout</a></li>
        </ul>
      </div>
    </nav>

    <section class="admin-section">
      <div class="container">
        <div class="header-actions">
          <h2>Dashboard</h2>
          <button class="btn-whatsapp" (click)="sendLowStockAlert()" [disabled]="sending">
            📱 {{ sending ? 'Sending...' : 'Send WhatsApp Alert' }}
          </button>
        </div>
        
        <div *ngIf="loading" class="loading">Loading dashboard...</div>

        <div *ngIf="!loading">
          <!-- Stats Cards -->
          <div class="stats-grid">
            <div class="stat-card">
              <h3>Total Customers</h3>
              <p class="stat-value">{{ stats.customers || 0 }}</p>
            </div>
            <div class="stat-card">
              <h3>Total Orders</h3>
              <p class="stat-value">{{ stats.orders || 0 }}</p>
            </div>
            <div class="stat-card">
              <h3>Active Products</h3>
              <p class="stat-value">{{ stats.products || 0 }}</p>
            </div>
            <div class="stat-card">
              <h3>Total Revenue</h3>
              <p class="stat-value">₹{{ (stats.revenue || 0).toLocaleString('en-IN') }}</p>
            </div>
          </div>

          <!-- Order Status Overview -->
          <div class="dashboard-section">
            <h3>Orders by Status</h3>
            <div class="order-status-grid">
              <div class="status-card pending">
                <h4>Pending</h4>
                <p class="status-count">{{ stats.ordersByStatus?.pending || 0 }}</p>
              </div>
              <div class="status-card processing">
                <h4>Processing</h4>
                <p class="status-count">{{ stats.ordersByStatus?.processing || 0 }}</p>
              </div>
              <div class="status-card shipped">
                <h4>Shipped</h4>
                <p class="status-count">{{ stats.ordersByStatus?.shipped || 0 }}</p>
              </div>
              <div class="status-card delivered">
                <h4>Delivered</h4>
                <p class="status-count">{{ stats.ordersByStatus?.delivered || 0 }}</p>
              </div>
            </div>
          </div>

          <!-- Recent Notifications -->
          <div class="dashboard-section">
            <div class="section-header">
              <h3>📱 Recent Notifications</h3>
              <button class="btn-secondary" (click)="loadNotifications()">🔄 Refresh</button>
            </div>
            
            <div class="notification-stats">
              <div class="notif-stat">
                <div class="notif-value">{{ notificationStats.total }}</div>
                <div class="notif-label">Total Messages</div>
              </div>
              <div class="notif-stat">
                <div class="notif-value sent">{{ notificationStats.sent }}</div>
                <div class="notif-label">Sent</div>
              </div>
              <div class="notif-stat">
                <div class="notif-value pending">{{ notificationStats.pending }}</div>
                <div class="notif-label">Pending</div>
              </div>
              <div class="notif-stat">
                <div class="notif-value failed">{{ notificationStats.failed }}</div>
                <div class="notif-label">Failed</div>
              </div>
            </div>

            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Type</th>
                    <th>Recipient</th>
                    <th>Message</th>
                    <th>Status</th>
                    <th>Time</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngIf="notifications.length === 0">
                    <td colspan="5" style="text-align: center; padding: 2rem;">No notifications yet</td>
                  </tr>
                  <tr *ngFor="let notification of notifications">
                    <td>{{ notification.type }}</td>
                    <td>{{ notification.recipient }}</td>
                    <td class="message-cell">{{ notification.message }}</td>
                    <td><span class="status-badge" [ngClass]="notification.status">{{ notification.status }}</span></td>
                    <td>{{ formatTime(notification.createdAt) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <!-- Customers Section -->
          <div class="dashboard-section">
            <h3>Recent Customers</h3>
            <div class="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th>Role</th>
                    <th>Joined</th>
                  </tr>
                </thead>
                <tbody>
                  <tr *ngIf="customers.length === 0">
                    <td colspan="5" style="text-align: center; padding: 2rem;">No customers yet</td>
                  </tr>
                  <tr *ngFor="let customer of customers.slice(0, 10)">
                    <td>{{ customer.firstName }} {{ customer.lastName }}</td>
                    <td>{{ customer.email }}</td>
                    <td>{{ customer.phone || 'N/A' }}</td>
                    <td><span class="role-badge" [ngClass]="customer.role">{{ customer.role }}</span></td>
                    <td>{{ formatDate(customer.createdAt) }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </section>
  `,
  styles: [`
    .navbar-admin {
      background: #2c3e50;
      color: white;
      padding: 1rem 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 1rem;
    }
    .navbar-admin .container {
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .nav-brand h1 {
      margin: 0;
      font-size: 1.5rem;
    }
    .nav-menu {
      display: flex;
      list-style: none;
      gap: 2rem;
      margin: 0;
      padding: 0;
    }
    .nav-menu a {
      color: white;
      text-decoration: none;
      font-weight: 500;
    }
    .nav-menu a:hover,
    .nav-menu a.active {
      color: #3498db;
    }
    .admin-section {
      padding: 2rem 0;
      background: #f8f9fa;
      min-height: calc(100vh - 64px);
    }
    .header-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
    }
    h2 {
      margin: 0;
      color: #2c3e50;
    }
    .loading {
      text-align: center;
      padding: 3rem;
      font-size: 1.2rem;
      color: #7f8c8d;
    }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
      gap: 1.5rem;
      margin-bottom: 2rem;
    }
    .stat-card {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .stat-card h3 {
      margin: 0 0 0.5rem 0;
      font-size: 0.9rem;
      color: #7f8c8d;
      font-weight: 600;
    }
    .stat-value {
      font-size: 2rem;
      font-weight: bold;
      color: #2c3e50;
      margin: 0;
    }
    .dashboard-section {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
      margin-bottom: 2rem;
    }
    .dashboard-section h3 {
      margin: 0 0 1rem 0;
      color: #2c3e50;
    }
    .section-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 1rem;
    }
    .order-status-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
    }
    .status-card {
      padding: 1rem;
      border-radius: 8px;
      text-align: center;
    }
    .status-card.pending {
      background: #fff3cd;
    }
    .status-card.processing {
      background: #cce5ff;
    }
    .status-card.shipped {
      background: #d1ecf1;
    }
    .status-card.delivered {
      background: #d4edda;
    }
    .status-card h4 {
      margin: 0 0 0.5rem 0;
      font-size: 0.9rem;
    }
    .status-count {
      font-size: 2rem;
      font-weight: bold;
      margin: 0;
    }
    .notification-stats {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
      gap: 1rem;
      margin-bottom: 1.5rem;
    }
    .notif-stat {
      background: #f8f9fa;
      padding: 1rem;
      border-radius: 8px;
      text-align: center;
    }
    .notif-value {
      font-size: 1.5rem;
      font-weight: bold;
      color: #2563eb;
    }
    .notif-value.sent {
      color: #10b981;
    }
    .notif-value.pending {
      color: #f59e0b;
    }
    .notif-value.failed {
      color: #ef4444;
    }
    .notif-label {
      color: #6b7280;
      font-size: 0.875rem;
      margin-top: 0.25rem;
    }
    .table-container {
      overflow-x: auto;
      border-radius: 8px;
      border: 1px solid #e5e7eb;
    }
    table {
      width: 100%;
      border-collapse: collapse;
    }
    thead {
      background: #f9fafb;
    }
    th {
      padding: 0.75rem;
      text-align: left;
      font-weight: 600;
      color: #374151;
      border-bottom: 2px solid #e5e7eb;
    }
    td {
      padding: 0.75rem;
      border-bottom: 1px solid #e5e7eb;
    }
    .message-cell {
      max-width: 300px;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .status-badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 600;
    }
    .status-badge.sent {
      background: #d4edda;
      color: #155724;
    }
    .status-badge.pending {
      background: #fff3cd;
      color: #856404;
    }
    .status-badge.failed {
      background: #f8d7da;
      color: #721c24;
    }
    .role-badge {
      display: inline-block;
      padding: 0.25rem 0.75rem;
      border-radius: 12px;
      font-size: 0.875rem;
      font-weight: 600;
    }
    .role-badge.admin {
      background: #e3f2fd;
      color: #1565c0;
    }
    .role-badge.customer {
      background: #f3e5f5;
      color: #6a1b9a;
    }
    .btn-whatsapp, .btn-secondary {
      padding: 0.75rem 1.5rem;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-size: 1rem;
      font-weight: 600;
    }
    .btn-whatsapp {
      background: #25d366;
      color: white;
    }
    .btn-whatsapp:hover:not(:disabled) {
      background: #20ba5a;
    }
    .btn-whatsapp:disabled {
      background: #95a5a6;
      cursor: not-allowed;
    }
    .btn-secondary {
      background: #6c757d;
      color: white;
    }
    .btn-secondary:hover {
      background: #5a6268;
    }
  `]
})
export class AdminComponent implements OnInit {
  stats: any = {};
  customers: any[] = [];
  notifications: any[] = [];
  notificationStats = {
    total: 0,
    sent: 0,
    pending: 0,
    failed: 0
  };
  loading = true;
  sending = false;

  constructor(
    private apiService: ApiService,
    private authService: AuthService,
    private router: Router
  ) {}

  ngOnInit(): void {
    if (!this.authService.isAdmin()) {
      this.router.navigate(['/']);
      return;
    }

    this.loadDashboardData();
    this.loadNotifications();
  }

  loadDashboardData(): void {
    this.loading = true;
    this.apiService.getAdminStats().subscribe({
      next: (stats) => {
        this.stats = stats;
        this.loading = false;
      },
      error: (err) => {
        console.error('Failed to load dashboard data:', err);
        this.loading = false;
      }
    });

    this.apiService.getCustomers().subscribe({
      next: (customers) => {
        this.customers = customers;
      },
      error: (err) => {
        console.error('Failed to load customers:', err);
      }
    });
  }

  loadNotifications(): void {
    this.apiService.getNotifications(20).subscribe({
      next: (notifications) => {
        this.notifications = notifications;
        this.calculateNotificationStats();
      },
      error: (err) => {
        console.error('Failed to load notifications:', err);
      }
    });
  }

  calculateNotificationStats(): void {
    this.notificationStats = {
      total: this.notifications.length,
      sent: this.notifications.filter(n => n.status === 'sent').length,
      pending: this.notifications.filter(n => n.status === 'pending').length,
      failed: this.notifications.filter(n => n.status === 'failed').length
    };
  }

  sendLowStockAlert(): void {
    if (!confirm('Send low stock alerts to all customers?')) {
      return;
    }

    this.sending = true;
    this.apiService.sendLowStockAlert().subscribe({
      next: (response) => {
        alert('Low stock alerts sent successfully!');
        this.sending = false;
        this.loadNotifications();
      },
      error: (err) => {
        alert('Failed to send alerts: ' + (err.error?.message || 'Unknown error'));
        this.sending = false;
      }
    });
  }

  formatDate(dateString: string): string {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }

  formatTime(dateString: string): string {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  }

  logout(event: Event): void {
    event.preventDefault();
    this.authService.logout();
    this.router.navigate(['/']);
  }
}
