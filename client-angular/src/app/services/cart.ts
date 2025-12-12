import { Injectable, PLATFORM_ID, inject } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { BehaviorSubject } from 'rxjs';

export interface CartItem {
  productId: string;
  name: string;
  price: number;
  quantity: number;
  image?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private cartSubject = new BehaviorSubject<CartItem[]>(this.getCartFromStorage());
  public cart$ = this.cartSubject.asObservable();

  constructor() {}

  private getCartFromStorage(): CartItem[] {
    if (this.isBrowser) {
      const cartStr = localStorage.getItem('cart');
      return cartStr ? JSON.parse(cartStr) : [];
    }
    return [];
  }

  private saveCart(cart: CartItem[]): void {
    if (this.isBrowser) {
      localStorage.setItem('cart', JSON.stringify(cart));
    }
    this.cartSubject.next(cart);
  }

  getCart(): CartItem[] {
    return this.cartSubject.value;
  }

  getCartCount(): number {
    return this.cartSubject.value.reduce((sum, item) => sum + item.quantity, 0);
  }

  getCartTotal(): number {
    return this.cartSubject.value.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  }

  addToCart(product: any, quantity: number = 1): void {
    const cart = this.getCart();
    
    // Handle both product objects (with _id) and CartItem objects (with productId)
    const productId = product.productId || product._id;
    
    if (!productId) {
      console.error('Cannot add to cart: missing product ID', product);
      return;
    }
    
    const existingItem = cart.find(item => item.productId === productId);

    if (existingItem) {
      existingItem.quantity += quantity;
    } else {
      cart.push({
        productId: productId,
        name: product.name,
        price: product.price,
        quantity,
        image: product.image || product.images?.[0]
      });
    }

    this.saveCart(cart);
  }

  updateQuantity(productId: string, quantity: number): void {
    const cart = this.getCart();
    const item = cart.find(item => item.productId === productId);
    
    if (item) {
      item.quantity = quantity;
      if (item.quantity <= 0) {
        this.removeFromCart(productId);
      } else {
        this.saveCart(cart);
      }
    }
  }

  removeFromCart(productId: string): void {
    const cart = this.getCart().filter(item => item.productId !== productId);
    this.saveCart(cart);
  }

  clearCart(): void {
    this.saveCart([]);
  }
}
