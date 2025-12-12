import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private http = inject(HttpClient);
  private platformId = inject(PLATFORM_ID);
  private isBrowser = isPlatformBrowser(this.platformId);
  private apiUrl = 'http://localhost:5000/api';

  private getHeaders(): HttpHeaders {
    let token = '';
    if (this.isBrowser) {
      token = localStorage.getItem('token') || '';
    }
    return new HttpHeaders({
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : ''
    });
  }

  // Products
  getProducts(params?: any): Observable<any> {
    return this.http.get(`${this.apiUrl}/products`, { params });
  }

  getProduct(id: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/products/${id}`);
  }

  getCategories(): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/products/meta/categories`);
  }

  // Orders
  getMyOrders(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/orders/my-orders`, { headers: this.getHeaders() });
  }

  createOrder(orderData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/orders`, orderData, { headers: this.getHeaders() });
  }

  // Chatbot
  sendMessage(message: string): Observable<any> {
    return this.http.post(`${this.apiUrl}/bot/messages`, { message });
  }

  // Admin
  getAdminStats(): Observable<any> {
    return this.http.get(`${this.apiUrl}/admin/stats`, { headers: this.getHeaders() });
  }

  getCustomers(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/customers`, { headers: this.getHeaders() });
  }

  getNotifications(limit: number = 10): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/admin/notifications?limit=${limit}`, { headers: this.getHeaders() });
  }

  sendLowStockAlert(): Observable<any> {
    return this.http.post(`${this.apiUrl}/admin/notifications/low-stock`, {}, { headers: this.getHeaders() });
  }
}
