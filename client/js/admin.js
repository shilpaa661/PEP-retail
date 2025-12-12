// Admin Dashboard JavaScript
document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAuth(true)) return;
  await loadDashboardData();
  await loadNotifications();
  setupEventListeners();
  loadSettings();
});

function setupEventListeners() {
  // WhatsApp notification button
  const whatsappBtn = document.getElementById('whatsapp-notify-btn');
  if (whatsappBtn) {
    whatsappBtn.addEventListener('click', sendWhatsAppNotifications);
  }

  // Refresh notifications button
  const refreshNotifBtn = document.getElementById('refresh-notifications-btn');
  if (refreshNotifBtn) {
    refreshNotifBtn.addEventListener('click', loadNotifications);
  }

  // Settings button and modal
  const settingsBtn = document.getElementById('settings-btn');
  const settingsModal = document.getElementById('settings-modal');
  const closeBtn = settingsModal.querySelector('.close');
  const cancelBtn = document.getElementById('cancel-settings-btn');
  
  settingsBtn.addEventListener('click', () => {
    settingsModal.style.display = 'block';
  });
  
  closeBtn.addEventListener('click', () => {
    settingsModal.style.display = 'none';
  });
  
  cancelBtn.addEventListener('click', () => {
    settingsModal.style.display = 'none';
  });
  
  window.addEventListener('click', (e) => {
    if (e.target === settingsModal) {
      settingsModal.style.display = 'none';
    }
  });
  
  // Settings form
  document.getElementById('settings-form').addEventListener('submit', saveSettings);
}

function loadSettings() {
  const settings = JSON.parse(localStorage.getItem('adminSettings') || '{}');
  document.getElementById('stock-threshold').value = settings.stockThreshold || 10;
  document.getElementById('admin-phone').value = settings.adminPhone || '';
  document.getElementById('auto-notifications').checked = settings.autoNotifications || false;
}

async function saveSettings(e) {
  e.preventDefault();
  
  const settings = {
    stockThreshold: document.getElementById('stock-threshold').value,
    adminPhone: document.getElementById('admin-phone').value,
    autoNotifications: document.getElementById('auto-notifications').checked
  };
  
  localStorage.setItem('adminSettings', JSON.stringify(settings));
  document.getElementById('settings-modal').style.display = 'none';
  
  alert('Settings saved successfully!');
}

async function sendWhatsAppNotifications() {
  const btn = document.getElementById('whatsapp-notify-btn');
  const originalText = btn.innerHTML;
  
  // Show modal with options
  const choice = confirm('Choose WhatsApp notification type:\n\nOK = Send Low Stock Alerts\nCancel = Send Custom Message');
  
  if (!choice) {
    // Send custom message
    const phoneNumber = prompt('Enter phone number (with country code):\nExample: +918978018084');
    if (!phoneNumber) return;
    
    const message = prompt('Enter your message:');
    if (!message) return;
    
    try {
      btn.disabled = true;
      btn.innerHTML = '<span>Sending...</span>';
      
      const response = await fetch(`${API_BASE_URL}/admin/notifications/custom`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`
        },
        body: JSON.stringify({ phoneNumber, message })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        alert(`✅ WhatsApp message sent!\n\nTo: ${phoneNumber}\nStatus: ${data.status || 'Sent'}\n\nMode: ${data.mode || 'Unknown'}\nTracking: ${data.trackingId || 'N/A'}`);
        loadNotifications(); // Refresh notifications list
      } else {
        alert(`❌ Error: ${data.error || 'Failed to send message'}`);
      }
    } catch (error) {
      console.error('Error sending custom WhatsApp:', error);
      alert('❌ Failed to send message. Check console for details.');
    } finally {
      btn.disabled = false;
      btn.innerHTML = originalText;
    }
    return;
  }
  
  // Send low stock alerts (original functionality)
  try {
    btn.disabled = true;
    btn.innerHTML = '<span>Sending...</span>';
    
    const response = await fetch(`${API_BASE_URL}/admin/notifications/low-stock`, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });
    
    const data = await response.json();
    
    if (response.ok) {
      const mode = data.mode || 'Unknown';
      const modeIcon = mode === 'twilio' ? '📱' : mode === 'mock' ? '🔔' : '📊';
      
      alert(
        `✅ WhatsApp notifications sent!\n\n` +
        `${modeIcon} Mode: ${mode.toUpperCase()}\n\n` +
        `📦 Low Stock Products: ${data.lowStock}\n` +
        `🚨 Out of Stock: ${data.outOfStock}\n\n` +
        `Check your WhatsApp: ${data.recipient || '+918978018084'}`
      );
      
      loadNotifications(); // Refresh notifications list
    } else {
      alert(`❌ Error: ${data.error}`);
    }
  } catch (error) {
    console.error('Error sending WhatsApp notifications:', error);
    alert('❌ Failed to send notifications. Please check your WhatsApp configuration.');
  } finally {
    btn.disabled = false;
    btn.innerHTML = originalText;
  }
}

// Load WhatsApp mode indicator
async function loadWhatsAppMode() {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/whatsapp/status`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    
    if (response.ok) {
      const data = await response.json();
      const modeIcon = document.getElementById('mode-icon');
      const modeText = document.getElementById('mode-text');
      
      const icons = {
        'twilio': '📱',
        'azure': '☁️',
        'mock': '🔔'
      };
      
      const colors = {
        'twilio': '#25D366',
        'azure': '#0078D4',
        'mock': '#9ca3af'
      };
      
      modeIcon.textContent = icons[data.mode] || '📨';
      modeText.textContent = `WhatsApp Mode: ${data.mode.toUpperCase()} | Recipient: ${data.recipient}`;
      modeText.style.color = colors[data.mode] || '#6b7280';
      
      if (data.mode === 'twilio' && data.configured) {
        modeText.innerHTML += ' ✅';
      } else if (data.mode === 'twilio' && !data.configured) {
        modeText.innerHTML += ' ⚠️ (Not configured)';
      }
    }
  } catch (error) {
    console.error('Error loading WhatsApp mode:', error);
    document.getElementById('mode-text').textContent = 'WhatsApp Mode: Unknown';
  }
}

async function loadDashboardData() {
  try {
    const data = await api.getAdminStats();
    
    // Update stats cards
    document.getElementById('stat-customers').textContent = data.stats.customers;
    document.getElementById('stat-orders').textContent = data.stats.orders;
    document.getElementById('stat-products').textContent = data.stats.activeProducts;
    document.getElementById('stat-revenue').textContent = `₹${data.stats.revenue.toLocaleString('en-IN')}`;
    
    // Update order status counts
    document.getElementById('orders-pending').textContent = data.ordersByStatus.pending;
    document.getElementById('orders-processing').textContent = data.ordersByStatus.processing;
    document.getElementById('orders-shipped').textContent = data.ordersByStatus.shipped;
    document.getElementById('orders-delivered').textContent = data.ordersByStatus.delivered;
    
    // Render recent orders
    renderRecentOrders(data.recentOrders);
    
    // Render low stock products
    renderLowStockProducts(data.lowStockProducts);
  } catch (error) {
    console.error('Error loading dashboard data:', error);
    alert('Error loading dashboard data');
  }
}

function renderRecentOrders(orders) {
  const container = document.getElementById('recent-orders');
  
  if (orders.length === 0) {
    container.innerHTML = '<p>No recent orders</p>';
    return;
  }
  
  container.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>Order #</th>
          <th>Customer</th>
          <th>Total</th>
          <th>Status</th>
          <th>Date</th>
        </tr>
      </thead>
      <tbody>
        ${orders.map(order => `
          <tr>
            <td>${order.orderNumber}</td>
            <td>${order.customer.firstName} ${order.customer.lastName}</td>
            <td>₹${order.total.toLocaleString('en-IN')}</td>
            <td><span class="status-badge ${order.orderStatus}">${order.orderStatus}</span></td>
            <td>${new Date(order.createdAt).toLocaleDateString()}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>
  `;
}

function renderLowStockProducts(products) {
  const container = document.getElementById('low-stock-products');
  
  if (products.length === 0) {
    container.innerHTML = '<p class="success-message">All products have sufficient stock</p>';
    return;
  }
  
  container.innerHTML = `
    <table class="admin-table">
      <thead>
        <tr>
          <th>SKU</th>
          <th>Name</th>
          <th>Category</th>
          <th>Price</th>
          <th>Stock</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        ${products.map(product => {
          if (!product) return '';
          const status = product.stock === 0 ? 
            '<span style="color: #e74c3c; font-weight: 600;">OUT OF STOCK</span>' :
            `<span style="color: #f39c12; font-weight: 600;">LOW STOCK</span>`;
          return `
            <tr class="warning">
              <td>${product.sku || 'N/A'}</td>
              <td><strong>${product.name || 'Unknown Product'}</strong></td>
              <td>${product.category || 'N/A'}</td>
              <td>₹${(product.price || 0).toLocaleString('en-IN')}</td>
              <td><strong style="font-size: 1.2em; color: ${product.stock === 0 ? '#e74c3c' : '#f39c12'}">${product.stock !== undefined ? product.stock : 0}</strong></td>
              <td>${status}</td>
            </tr>
          `;
        }).join('')}
      </tbody>
    </table>
    <div style="margin-top: 1rem; padding: 1rem; background: #fff3cd; border-radius: 8px;">
      <strong>📊 Summary:</strong> ${products.filter(p => p.stock === 0).length} out of stock, 
      ${products.filter(p => p.stock > 0).length} low stock
    </div>
  `;
}

// Load notifications
async function loadNotifications() {
  try {
    const response = await fetch(`${API_BASE_URL}/admin/notifications?limit=10`, {
      headers: { 'Authorization': `Bearer ${localStorage.getItem('token')}` }
    });
    
    if (!response.ok) throw new Error('Failed to load notifications');
    
    const data = await response.json();
    const notifications = data.notifications || [];
    
    // Update stats
    document.getElementById('notif-total').textContent = data.stats?.total || 0;
    document.getElementById('notif-sent').textContent = data.stats?.sent || 0;
    document.getElementById('notif-pending').textContent = data.stats?.pending || 0;
    document.getElementById('notif-failed').textContent = data.stats?.failed || 0;
    
    // Update table
    const tbody = document.getElementById('notifications-table-body');
    if (notifications.length === 0) {
      tbody.innerHTML = '<tr><td colspan="5" style="padding: 2rem; text-align: center; color: #9ca3af;">No notifications found</td></tr>';
      return;
    }
    
    tbody.innerHTML = notifications.map(notif => {
      const statusColors = {
        'mock': 'background: #dbeafe; color: #1e40af;',
        'sent': 'background: #fef3c7; color: #92400e;',
        'delivered': 'background: #d1fae5; color: #065f46;',
        'failed': 'background: #fee2e2; color: #991b1b;'
      };
      
      const typeEmojis = {
        'order_confirmation': '📦',
        'low_stock': '⚠️',
        'out_of_stock': '🚨',
        'low_stock_summary': '📊',
        'custom': '💬'
      };
      
      return `
        <tr style="border-bottom: 1px solid #e5e7eb;">
          <td style="padding: 0.75rem;">
            ${typeEmojis[notif.type] || '📱'} ${notif.type.replace(/_/g, ' ')}
          </td>
          <td style="padding: 0.75rem;">${notif.recipient || 'N/A'}</td>
          <td style="padding: 0.75rem; max-width: 300px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;">
            ${notif.title || notif.message || 'N/A'}
          </td>
          <td style="padding: 0.75rem;">
            <span style="padding: 0.25rem 0.75rem; border-radius: 12px; font-size: 0.875rem; font-weight: 500; ${statusColors[notif.status] || ''}">
              ${notif.status || 'unknown'}
            </span>
          </td>
          <td style="padding: 0.75rem; color: #6b7280; font-size: 0.875rem;">
            ${new Date(notif.createdAt).toLocaleString()}
          </td>
        </tr>
      `;
    }).join('');
    
  } catch (error) {
    console.error('Error loading notifications:', error);
    document.getElementById('notifications-table-body').innerHTML = 
      '<tr><td colspan="5" style="padding: 2rem; text-align: center; color: #ef4444;">Error loading notifications</td></tr>';
  }
}

// Initialize dashboard
document.addEventListener('DOMContentLoaded', () => {
  loadDashboardData();
  loadNotifications();
  loadWhatsAppMode(); // Load WhatsApp mode indicator
});
