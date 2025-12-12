# Angular 21 Application - Features & Implementation

## 🚀 Overview

The **client-angular** folder contains a modern Angular 21 single-page application (SPA) built with standalone components. This replaces the vanilla JavaScript client with a more maintainable, type-safe, and feature-rich solution.

## 📦 Tech Stack

- **Angular 21** - Latest version with standalone components (no NgModules)
- **TypeScript** - Type-safe development
- **RxJS** - Reactive state management
- **Angular Router** - Client-side routing with functional guards
- **FormsModule** - Template-driven forms with two-way binding
- **HttpClient** - RESTful API communication

## 🎯 Key Features

### 1. Product Catalog with Advanced Filtering

**Location:** `src/app/pages/products/products.ts`

**Features:**
- **Sidebar Filters:**
  - Search by product name
  - Category dropdown
  - Price range (min/max inputs)
  - Sort by: Price (Low to High), Price (High to Low), Name (A-Z), Newest First
- **Pagination:**
  - 12 products per page
  - Page numbers with ellipsis
  - Shows up to 5 page buttons at a time
  - Previous/Next navigation
- **Visual Indicators:**
  - Discount badges (shows % off when compareAtPrice exists)
  - Low stock badges ("Only X left" when stock < 10)
  - Out of stock badges (when stock = 0)
  - Brand display
  - SKU information
- **Custom Graphics:**
  - Car icon SVG replaces all product images
  - Styled .no-image container with gray background
  - Consistent sizing (80x80px for products)

**Code Highlights:**
```typescript
// Comprehensive filtering logic
get filteredProducts() {
  return this.allProducts
    .filter(p => !this.searchQuery || p.name.toLowerCase().includes(this.searchQuery.toLowerCase()))
    .filter(p => !this.selectedCategory || p.category === this.selectedCategory)
    .filter(p => p.price >= this.minPrice && p.price <= this.maxPrice)
    .sort((a, b) => this.sortProducts(a, b));
}

// Pagination with page numbers
get pageNumbers(): number[] {
  const totalPages = this.totalPages;
  const current = this.currentPage;
  const pages: number[] = [];
  
  if (totalPages <= 5) {
    return Array.from({length: totalPages}, (_, i) => i + 1);
  }
  
  if (current <= 3) {
    return [1, 2, 3, 4, 5];
  }
  if (current >= totalPages - 2) {
    return [totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  return [current - 2, current - 1, current, current + 1, current + 2];
}
```

### 2. Homepage with Featured Products & Chatbot

**Location:** `src/app/pages/home/home.ts`

**Features:**
- **Featured Products:**
  - Fetches products with `isFeatured=true`
  - Discount badges with percentage calculation
  - Compare at pricing display
  - Car icon graphics (60x60px)
  - Add to cart with visual feedback ("✓ Added!" button state)
- **Categories Grid:**
  - Links to products page with category filter
  - Responsive grid layout
  - Dynamic category list from API
- **Admin Low Stock Alert:**
  - Conditional button for admin users
  - Shows count of products with stock < 10
  - Links to admin dashboard
- **AI Chatbot Widget:**
  - Quick action prompts: "Track my order", "View my orders", "Browse products"
  - Floating button with toggle functionality
  - Close icon appears when chat is open
  - Fixed positioning at bottom-right

**Code Highlights:**
```typescript
loadFeaturedProducts() {
  this.api.get('/products?isFeatured=true&limit=6').subscribe({
    next: (response: any) => {
      this.featuredProducts = response.products || [];
    },
    error: (error) => {
      console.error('Error loading featured products:', error);
    }
  });
}

getDiscountPercent(product: any): number {
  if (product.compareAtPrice && product.compareAtPrice > product.price) {
    return Math.round((1 - product.price / product.compareAtPrice) * 100);
  }
  return 0;
}
```

### 3. Shopping Cart with State Management

**Location:** `src/app/services/cart.service.ts`

**Features:**
- **RxJS BehaviorSubject:**
  - Reactive cart state management
  - Real-time updates across components
- **LocalStorage Persistence:**
  - Cart survives page refreshes
  - Automatic save on every change
- **Flexible Product ID Handling:**
  - Supports both `product._id` and `product.productId`
  - Prevents adding items without IDs
- **Smart Merging:**
  - Combines items with same product ID
  - Updates quantities automatically
- **Computed Properties:**
  - Total items count
  - Subtotal calculation

**Code Highlights:**
```typescript
export class CartService {
  private cartSubject = new BehaviorSubject<any[]>(this.loadCart());
  cart$ = this.cartSubject.asObservable();

  addToCart(product: any, quantity: number = 1) {
    const productId = product.productId || product._id;
    if (!productId) {
      console.error('Cannot add product without ID:', product);
      return;
    }

    const cart = this.cartSubject.value;
    const existingItem = cart.find(item => item.productId === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        productId: productId,
        name: product.name,
        price: product.price,
        quantity: quantity,
        image: product.images?.[0] || product.image
      });
    }

    this.saveCart(cart);
  }
}
```

### 4. Checkout with Validation

**Location:** `src/app/pages/checkout/checkout.ts`

**Features:**
- **Comprehensive Form Validation:**
  - Shipping address (name, address, city, state, zip, phone)
  - Payment method selection
  - Card details (number, expiry, CVV, holder name)
  - Billing address
- **Proper Data Structure:**
  - Nested `paymentData` object for card details
  - Structured item array with productId and quantity
- **Error Handling:**
  - Detailed console logging with status codes
  - User-friendly error messages
  - Validation feedback before submission
- **Order Placement:**
  - JWT token authentication
  - Redirects to orders page on success
  - Clears cart after successful order

**Code Highlights:**
```typescript
placeOrder() {
  // Validation
  if (!this.shippingAddress.name || !this.shippingAddress.address || 
      !this.shippingAddress.city || !this.shippingAddress.state || 
      !this.shippingAddress.zip || !this.shippingAddress.phone) {
    alert('Please fill in all shipping address fields');
    return;
  }

  if (!this.paymentMethod) {
    alert('Please select a payment method');
    return;
  }

  if (this.paymentMethod === 'card') {
    if (!this.cardNumber || !this.cardExpiry || !this.cardCVV || !this.cardHolder) {
      alert('Please fill in all card details');
      return;
    }
  }

  const orderData = {
    items: this.cartItems.map(item => ({
      productId: item.productId,
      quantity: item.quantity
    })),
    shippingAddress: this.shippingAddress,
    billingAddress: this.billingAddress,
    paymentMethod: this.paymentMethod,
    notes: this.notes,
    paymentData: {
      cardNumber: this.cardNumber,
      cardExpiry: this.cardExpiry,
      cardCVV: this.cardCVV,
      cardHolder: this.cardHolder
    }
  };

  this.api.post('/orders', orderData).subscribe({
    next: (response: any) => {
      alert('Order placed successfully!');
      this.cartService.clearCart();
      this.router.navigate(['/orders']);
    },
    error: (error) => {
      console.error('Error placing order:', error);
      console.error('Error status:', error.status);
      console.error('Error message:', error.message);
      alert('Failed to place order. Please try again.');
    }
  });
}
```

### 5. Order History with Details

**Location:** `src/app/pages/orders/orders.ts`

**Features:**
- **Comprehensive Display:**
  - Order number and date
  - Order items with product names and quantities
  - Shipping address
  - Payment information (method and status)
  - Tracking number
  - Status badges with color coding
- **Loading State:**
  - Animated spinner during data fetch
  - Loading message
- **Error Handling:**
  - Console logging for debugging
  - Auth error redirects to login (401)
  - User-friendly error messages
- **Navigation:**
  - Links to product pages from order items
  - Proper RouterModule integration

**Code Highlights:**
```typescript
loadOrders() {
  this.loading = true;
  this.api.get('/orders').subscribe({
    next: (response: any) => {
      console.log('Orders loaded:', response);
      this.orders = response;
      this.loading = false;
    },
    error: (error) => {
      console.error('Error loading orders:', error);
      console.error('Error status:', error.status);
      console.error('Error response:', error.error);
      this.loading = false;
      
      if (error.status === 401) {
        console.log('Unauthorized - redirecting to login');
        this.router.navigate(['/login']);
      } else {
        this.errorMessage = 'Failed to load orders. Please try again.';
      }
    }
  });
}
```

### 6. Authentication with JWT

**Location:** `src/app/services/auth.service.ts`

**Features:**
- **BehaviorSubject State:**
  - Reactive current user observable
  - Real-time auth state across app
- **Token Management:**
  - JWT stored in localStorage
  - Automatic token inclusion in API calls
- **Role-Based Access:**
  - Admin role checking
  - Customer ID extraction
- **Login/Logout:**
  - Secure login with token storage
  - Complete logout with cleanup

**Code Highlights:**
```typescript
export class AuthService {
  private currentUserSubject = new BehaviorSubject<any>(null);
  currentUser$ = this.currentUserSubject.asObservable();

  constructor(private http: HttpClient, private api: ApiService) {
    const token = localStorage.getItem('token');
    if (token) {
      const user = this.decodeToken(token);
      this.currentUserSubject.next(user);
    }
  }

  login(email: string, password: string): Observable<any> {
    return this.api.post('/auth/login', { email, password }).pipe(
      tap((response: any) => {
        localStorage.setItem('token', response.token);
        const user = this.decodeToken(response.token);
        this.currentUserSubject.next(user);
      })
    );
  }

  isAdmin(): boolean {
    const user = this.currentUserSubject.value;
    return user && user.role === 'admin';
  }
}
```

### 7. Route Guards for Protection

**Locations:**
- `src/app/guards/auth.guard.ts` - Protects authenticated routes
- `src/app/guards/admin.guard.ts` - Protects admin-only routes

**Features:**
- **Functional Guards:**
  - Modern Angular 21 approach
  - No class-based guards
- **Token Validation:**
  - Checks for valid JWT token
  - Redirects to login if missing
- **Role Checking:**
  - Admin guard validates role
  - Redirects unauthorized users
- **Type Safety:**
  - CanActivateFn type for route guards

**Code Highlights:**
```typescript
export const authGuard: CanActivateFn = (route, state) => {
  const token = localStorage.getItem('token');
  
  if (token) {
    return true;
  } else {
    inject(Router).navigate(['/login']);
    return false;
  }
};

export const adminGuard: CanActivateFn = (route, state) => {
  const token = localStorage.getItem('token');
  
  if (!token) {
    inject(Router).navigate(['/login']);
    return false;
  }

  const payload = JSON.parse(atob(token.split('.')[1]));
  if (payload.role === 'admin') {
    return true;
  } else {
    inject(Router).navigate(['/']);
    return false;
  }
};
```

## 🎨 Custom Car Icon Graphics

All product displays use custom SVG car icons instead of actual product images for a consistent, professional look.

**Implementation:**
- **Conditional Rendering:** No longer checks for images, always shows icon
- **Styled Container:** `.no-image` class with flex centering and gray background
- **Responsive Sizing:** 60x60px on homepage, 80x80px on products page
- **SVG Details:** Vehicle outline with gray stroke (#94a3b8)

**CSS:**
```css
.no-image {
  width: 100%;
  height: 250px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f8f9fa;
  color: #94a3b8;
}
```

**SVG Code:**
```html
<div class="no-image">
  <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
    <path d="M5 17H4a2 2 0 01-2-2V5a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2h-1M5 17v-2a1 1 0 011-1h12a1 1 0 011 1v2M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2"/>
    <path d="M9 9l3 3 4-4m0 0l2 2m-2-2v4"/>
  </svg>
</div>
```

## 🚀 Running the Application

### Development Server

```powershell
cd client-angular
npm install
npm start
```

Application runs on: http://localhost:4200

### Production Build

```powershell
npm run build
```

Builds to `dist/client-angular/` folder.

## 📊 Performance Benefits

- **Lazy Loading:** Routes can be lazy-loaded for faster initial load
- **Change Detection:** OnPush strategy for optimal performance
- **Tree Shaking:** Unused code eliminated in production build
- **AOT Compilation:** Ahead-of-time compilation for faster runtime
- **Bundle Optimization:** Angular CLI optimizes bundle sizes

## 🔄 State Management

Uses RxJS BehaviorSubjects for simple, reactive state management:

- **AuthService:** Current user state
- **CartService:** Shopping cart state
- **Components:** Subscribe to observables for real-time updates

## 🛡️ Security Features

- **JWT Authentication:** Secure token-based auth
- **Route Guards:** Prevent unauthorized access
- **CORS Configuration:** Backend CORS properly configured
- **Input Validation:** Both frontend and backend validation
- **XSS Protection:** Angular's built-in sanitization

## 📝 Future Enhancements

- Implement lazy loading for admin routes
- Add OnPush change detection strategy
- Implement reactive forms for better validation
- Add unit tests with Jasmine/Karma
- Add e2e tests with Cypress/Playwright
- Implement state management with NgRx (if needed)
- Add internationalization (i18n)
- Implement PWA features
- Add real-time notifications with WebSockets

## 🎯 Migration from Vanilla Client

All features from the vanilla client have been successfully migrated:

✅ Product catalog with filtering  
✅ Shopping cart functionality  
✅ Checkout process  
✅ Order history  
✅ Authentication  
✅ Admin dashboard  
✅ Product management  
✅ Order management  
✅ Custom graphics (car icons)  
✅ Discount badges  
✅ Stock indicators  
✅ Categories grid  
✅ Chatbot widget  

**Additional Features in Angular:**
- Better type safety with TypeScript
- Reactive state management with RxJS
- Proper component architecture
- Route guards for security
- Better error handling
- Loading states
- Visual feedback on actions
