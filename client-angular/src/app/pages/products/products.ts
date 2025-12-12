import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ApiService } from '../../services/api';
import { CartService } from '../../services/cart';

@Component({
  selector: 'app-products',
  imports: [CommonModule, FormsModule],
  template: `
    <div class="products-page">
      <div class="container">
        <div class="products-layout">
          <!-- Filters Sidebar -->
          <aside class="filters-sidebar">
            <h3>Filters</h3>
            
            <div class="filter-group">
              <label for="search">Search</label>
              <input 
                type="text" 
                id="search"
                [(ngModel)]="searchTerm" 
                (ngModelChange)="onSearchChange()"
                placeholder="Search products...">
            </div>

            <div class="filter-group">
              <label for="category">Category</label>
              <select id="category" [(ngModel)]="selectedCategory" (ngModelChange)="onFilterChange()">
                <option value="">All Categories</option>
                @for (category of categories; track category) {
                  <option [value]="category">{{ category }}</option>
                }
              </select>
            </div>

            <div class="filter-group">
              <label for="minPrice">Min Price (₹)</label>
              <input 
                type="number" 
                id="minPrice"
                [(ngModel)]="minPrice"
                placeholder="0">
            </div>

            <div class="filter-group">
              <label for="maxPrice">Max Price (₹)</label>
              <input 
                type="number" 
                id="maxPrice"
                [(ngModel)]="maxPrice"
                placeholder="10000000">
            </div>

            <div class="filter-group">
              <label for="sortBy">Sort By</label>
              <select id="sortBy" [(ngModel)]="sortBy" (ngModelChange)="onFilterChange()">
                <option value="createdAt-desc">Newest First</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="name-asc">Name: A-Z</option>
                <option value="name-desc">Name: Z-A</option>
              </select>
            </div>

            <button (click)="applyFilters()" class="btn btn-primary btn-full">Apply Filters</button>
            <button (click)="resetFilters()" class="btn btn-secondary btn-full">Reset</button>
          </aside>

          <!-- Products Grid -->
          <div class="products-main">
            <div class="products-header">
              <h2>Products</h2>
              <div class="products-count">
                @if (!loading && pagination) {
                  {{ pagination.total }} products found
                }
              </div>
            </div>

            @if (loading) {
              <div class="loading-state">
                <p>Loading products...</p>
              </div>
            } @else {
              <div class="products-grid">
                @for (product of products; track product._id) {
                  <div class="product-card">
                    @if (product.compareAtPrice && product.compareAtPrice > product.price) {
                      <div class="discount-badge">-{{ getDiscountPercent(product) }}%</div>
                    }
                    <div class="product-image">
                      <div class="no-image">
                        <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
                          <path d="M5 17H4a2 2 0 01-2-2V5a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2h-1M5 17v-2a1 1 0 011-1h12a1 1 0 011 1v2M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2"/>
                          <path d="M9 9l3 3 4-4m0 0l2 2m-2-2v4"/>
                        </svg>
                      </div>
                      @if (product.stock < 10 && product.stock > 0) {
                        <span class="badge-low-stock">Only {{ product.stock }} left</span>
                      }
                      @if (product.stock === 0) {
                        <span class="badge-out-stock">Out of Stock</span>
                      }
                    </div>
                    <div class="product-info">
                      <h3>{{ product.name }}</h3>
                      <p class="product-category">{{ product.category }}</p>
                      @if (product.brand) {
                        <p class="product-brand">{{ product.brand }}</p>
                      }
                      <p class="product-description">{{ product.description?.substring(0, 100) }}...</p>
                      <div class="product-footer">
                        <div class="price-container">
                          <span class="product-price">₹{{ product.price | number }}</span>
                          @if (product.compareAtPrice && product.compareAtPrice > product.price) {
                            <span class="compare-price">₹{{ product.compareAtPrice | number }}</span>
                          }
                        </div>
                        <button 
                          class="btn btn-small" 
                          (click)="addToCart(product)"
                          [disabled]="product.stock === 0">
                          {{ product.stock === 0 ? 'Out of Stock' : 'Add to Cart' }}
                        </button>
                      </div>
                    </div>
                  </div>
                } @empty {
                  <div class="empty-state">
                    <p>No products found matching your criteria.</p>
                    <button (click)="resetFilters()" class="btn btn-primary">Clear Filters</button>
                  </div>
                }
              </div>

              @if (pagination && pagination.pages > 1) {
                <div class="pagination">
                  <button 
                    (click)="goToPage(currentPage - 1)" 
                    [disabled]="currentPage === 1"
                    class="btn btn-secondary">
                    Previous
                  </button>
                  
                  @for (page of getPageNumbers(); track page) {
                    <button 
                      (click)="goToPage(page)"
                      [class.active]="page === currentPage"
                      class="btn btn-page">
                      {{ page }}
                    </button>
                  }
                  
                  <button 
                    (click)="goToPage(currentPage + 1)" 
                    [disabled]="currentPage === pagination.pages"
                    class="btn btn-secondary">
                    Next
                  </button>
                </div>
              }
            }
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .products-page {
      padding: 2rem 0;
      min-height: 80vh;
      background: #f8f9fa;
    }
    .container {
      max-width: 1400px;
      margin: 0 auto;
      padding: 0 1rem;
    }
    .products-layout {
      display: grid;
      grid-template-columns: 280px 1fr;
      gap: 2rem;
    }
    .filters-sidebar {
      background: white;
      padding: 1.5rem;
      border-radius: 8px;
      height: fit-content;
      position: sticky;
      top: 20px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .filters-sidebar h3 {
      margin-bottom: 1.5rem;
      color: #2c3e50;
      border-bottom: 2px solid #3498db;
      padding-bottom: 0.5rem;
    }
    .filter-group {
      margin-bottom: 1.5rem;
    }
    .filter-group label {
      display: block;
      margin-bottom: 0.5rem;
      font-weight: 600;
      color: #555;
      font-size: 0.9rem;
    }
    .filter-group input,
    .filter-group select {
      width: 100%;
      padding: 0.75rem;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      font-size: 0.95rem;
    }
    .filter-group input:focus,
    .filter-group select:focus {
      outline: none;
      border-color: #3498db;
    }
    .btn-full {
      width: 100%;
      margin-bottom: 0.75rem;
    }
    .products-main {
      background: white;
      padding: 2rem;
      border-radius: 8px;
      box-shadow: 0 2px 8px rgba(0,0,0,0.1);
    }
    .products-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      margin-bottom: 2rem;
      padding-bottom: 1rem;
      border-bottom: 2px solid #e2e8f0;
    }
    .products-header h2 {
      margin: 0;
      color: #2c3e50;
    }
    .products-count {
      color: #7f8c8d;
      font-size: 0.95rem;
    }
    .loading-state {
      text-align: center;
      padding: 4rem 0;
      color: #7f8c8d;
      font-size: 1.1rem;
    }
    .products-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 2rem;
    }
    .product-card {
      background: white;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      overflow: hidden;
      transition: transform 0.3s, box-shadow 0.3s;
      position: relative;
    }
    .product-card:hover {
      transform: translateY(-4px);
      box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    }
    .discount-badge {
      position: absolute;
      top: 10px;
      left: 10px;
      background: #ef4444;
      color: white;
      padding: 4px 10px;
      border-radius: 20px;
      font-size: 0.85rem;
      font-weight: 600;
      z-index: 1;
      box-shadow: 0 2px 8px rgba(239, 68, 68, 0.3);
    }
    .product-image {
      position: relative;
      height: 220px;
      overflow: hidden;
      background: #f8f9fa;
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
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #f8f9fa;
      color: #94a3b8;
    }
    .no-image p {
      margin-top: 0.5rem;
      font-size: 0.9rem;
      color: #94a3b8;
    }
    .badge-low-stock {
      position: absolute;
      bottom: 10px;
      right: 10px;
      background: #f59e0b;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .badge-out-stock {
      position: absolute;
      bottom: 10px;
      right: 10px;
      background: #ef4444;
      color: white;
      padding: 0.25rem 0.75rem;
      border-radius: 4px;
      font-size: 0.75rem;
      font-weight: 600;
    }
    .product-info {
      padding: 1rem;
    }
    .product-info h3 {
      font-size: 1.125rem;
      margin-bottom: 0.25rem;
      color: #2c3e50;
    }
    .product-category {
      color: #7f8c8d;
      font-size: 0.85rem;
      margin-bottom: 0.25rem;
    }
    .product-brand {
      color: #3498db;
      font-size: 0.8rem;
      font-weight: 600;
      margin-bottom: 0.5rem;
    }
    .product-description {
      color: #555;
      font-size: 0.875rem;
      margin-bottom: 1rem;
      line-height: 1.4;
    }
    .product-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 0.5rem;
    }
    .price-container {
      display: flex;
      flex-direction: column;
      gap: 0.25rem;
    }
    .product-price {
      font-size: 1.25rem;
      font-weight: 700;
      color: #667eea;
    }
    .compare-price {
      font-size: 0.9rem;
      color: #999;
      text-decoration: line-through;
    }
    .btn-small {
      padding: 0.5rem 1rem;
      background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
      color: white;
      border: none;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 600;
      transition: transform 0.2s;
    }
    .btn-small:hover:not(:disabled) {
      transform: scale(1.05);
    }
    .btn-small:disabled {
      background: #94a3b8;
      cursor: not-allowed;
    }
    .btn-primary {
      background: #3498db;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 4px;
      cursor: pointer;
      font-weight: 600;
    }
    .btn-primary:hover {
      background: #2980b9;
    }
    .btn-secondary {
      background: #95a5a6;
      color: white;
      border: none;
      padding: 0.75rem 1.5rem;
      border-radius: 4px;
      cursor: pointer;
    }
    .btn-secondary:hover {
      background: #7f8c8d;
    }
    .empty-state {
      text-align: center;
      padding: 4rem 2rem;
      color: #7f8c8d;
    }
    .empty-state p {
      margin-bottom: 1rem;
      font-size: 1.1rem;
    }
    .pagination {
      display: flex;
      justify-content: center;
      align-items: center;
      gap: 0.5rem;
      margin-top: 2rem;
      padding-top: 2rem;
      border-top: 1px solid #e2e8f0;
    }
    .btn-page {
      background: white;
      border: 1px solid #e2e8f0;
      color: #2c3e50;
      padding: 0.5rem 1rem;
      border-radius: 4px;
      cursor: pointer;
      min-width: 40px;
    }
    .btn-page:hover {
      background: #f8f9fa;
    }
    .btn-page.active {
      background: #3498db;
      color: white;
      border-color: #3498db;
    }
    .btn-secondary:disabled {
      opacity: 0.5;
      cursor: not-allowed;
    }
    @media (max-width: 1024px) {
      .products-layout {
        grid-template-columns: 1fr;
      }
      .filters-sidebar {
        position: static;
      }
    }
    @media (max-width: 768px) {
      .products-grid {
        grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
        gap: 1rem;
      }
    }
  `]
})
export class ProductsComponent implements OnInit {
  apiService = inject(ApiService);
  cartService = inject(CartService);

  products: any[] = [];
  categories: string[] = [];
  pagination: any = null;
  
  searchTerm = '';
  selectedCategory = '';
  minPrice: number | null = null;
  maxPrice: number | null = null;
  sortBy = 'createdAt-desc';
  currentPage = 1;
  limit = 12;
  
  loading = true;
  searchTimeout: any;

  ngOnInit() {
    this.loadCategories();
    this.loadProducts();
  }

  loadCategories() {
    this.apiService.getCategories().subscribe({
      next: (categories) => {
        this.categories = categories;
      },
      error: (error) => {
        console.error('Error loading categories:', error);
      }
    });
  }

  loadProducts() {
    this.loading = true;
    const params: any = {
      page: this.currentPage,
      limit: this.limit
    };
    
    if (this.searchTerm) {
      params.search = this.searchTerm;
    }
    if (this.selectedCategory) {
      params.category = this.selectedCategory;
    }
    if (this.minPrice !== null && this.minPrice > 0) {
      params.minPrice = this.minPrice;
    }
    if (this.maxPrice !== null && this.maxPrice > 0) {
      params.maxPrice = this.maxPrice;
    }
    
    // Parse sort
    const [sortField, sortOrder] = this.sortBy.split('-');
    params.sortBy = sortField;
    params.sortOrder = sortOrder;

    this.apiService.getProducts(params).subscribe({
      next: (response) => {
        this.products = response.products || response;
        this.pagination = response.pagination || null;
        this.loading = false;
        console.log('Products loaded:', this.products.length);
      },
      error: (error) => {
        console.error('Error loading products:', error);
        this.loading = false;
      }
    });
  }

  onSearchChange() {
    clearTimeout(this.searchTimeout);
    this.searchTimeout = setTimeout(() => {
      this.currentPage = 1;
      this.loadProducts();
    }, 500);
  }

  onFilterChange() {
    this.currentPage = 1;
    this.loadProducts();
  }

  applyFilters() {
    this.currentPage = 1;
    this.loadProducts();
  }

  resetFilters() {
    this.searchTerm = '';
    this.selectedCategory = '';
    this.minPrice = null;
    this.maxPrice = null;
    this.sortBy = 'createdAt-desc';
    this.currentPage = 1;
    this.loadProducts();
  }

  goToPage(page: number) {
    if (page >= 1 && page <= (this.pagination?.pages || 1)) {
      this.currentPage = page;
      this.loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  getPageNumbers(): number[] {
    if (!this.pagination) return [];
    
    const pages: number[] = [];
    const totalPages = this.pagination.pages;
    const current = this.currentPage;
    
    // Show max 5 page numbers
    let start = Math.max(1, current - 2);
    let end = Math.min(totalPages, current + 2);
    
    // Adjust if near the start or end
    if (current <= 3) {
      end = Math.min(5, totalPages);
    }
    if (current >= totalPages - 2) {
      start = Math.max(1, totalPages - 4);
    }
    
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    
    return pages;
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
    
    // Show a brief success message
    const button = event?.target as HTMLButtonElement;
    if (button) {
      const originalText = button.textContent;
      button.textContent = '✓ Added!';
      button.style.background = '#27ae60';
      setTimeout(() => {
        button.textContent = originalText || 'Add to Cart';
        button.style.background = '';
      }, 1500);
    }
  }
}
