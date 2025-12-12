import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-navbar',
  imports: [CommonModule, RouterModule],
  template: `
    <nav class="navbar">
      <div class="container">
        <div class="nav-brand">
          <h1><a routerLink="/" style="color: inherit; text-decoration: none;">PEP Auto Retail</a></h1>
        </div>
        <ul class="nav-menu">
          <li><a routerLink="/" routerLinkActive="active" [routerLinkActiveOptions]="{exact: true}">Home</a></li>
          <li><a routerLink="/products" routerLinkActive="active">Products</a></li>
          <li>
            <a routerLink="/cart" routerLinkActive="active">
              Cart <span class="badge">{{ cartCount }}</span>
            </a>
          </li>
          @if (isAuthenticated) {
            <li><a routerLink="/orders" routerLinkActive="active">My Orders</a></li>
          }
          <li><a routerLink="/chatbot" routerLinkActive="active">💬 Chat</a></li>
          @if (isAuthenticated) {
            @if (isAdmin) {
              <li><a routerLink="/admin" routerLinkActive="active">Admin</a></li>
            }
            <li>
              <a href="#" (click)="logout($event)">
                Logout ({{ currentUser?.firstName }})
              </a>
            </li>
          } @else {
            <li><a routerLink="/login" routerLinkActive="active">Login</a></li>
            <li><a routerLink="/register" routerLinkActive="active">Register</a></li>
          }
        </ul>
      </div>
    </nav>
  `,
  styles: [`
    .navbar {
      background-color: #1e293b;
      padding: 1rem 0;
      box-shadow: 0 2px 4px rgba(0,0,0,0.1);
    }
    .container {
      max-width: 1200px;
      margin: 0 auto;
      padding: 0 1rem;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    .nav-brand h1 {
      color: white;
      font-size: 1.5rem;
      margin: 0;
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
      transition: color 0.3s;
    }
    .nav-menu a:hover, .nav-menu a.active {
      color: #3b82f6;
    }
    .badge {
      background-color: #ef4444;
      color: white;
      padding: 0.125rem 0.5rem;
      border-radius: 1rem;
      font-size: 0.75rem;
    }
  `]
})
export class NavbarComponent {
  authService = inject(AuthService);
  cartService = inject(CartService);

  cartCount = 0;
  isAuthenticated = false;
  isAdmin = false;
  currentUser: any = null;

  ngOnInit() {
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.isAuthenticated = !!user;
      this.isAdmin = this.authService.isAdmin();
    });

    this.cartService.cart$.subscribe(() => {
      this.cartCount = this.cartService.getCartCount();
    });
  }

  logout(event: Event) {
    event.preventDefault();
    this.authService.logout();
    window.location.href = '/';
  }
}
