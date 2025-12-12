// Admin Orders Management JavaScript
let currentPage = 1;
let currentFilters = {};

document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAuth(true)) return;
  await loadOrders();
  setupEventListeners();
});

function setupEventListeners() {
  document.getElementById('apply-filters').addEventListener('click', applyFilters);
  document.getElementById('clear-filters').addEventListener('click', clearFilters);
  
  const modal = document.getElementById('status-modal');
  const closeBtn = modal.querySelector('.close');
  const cancelBtn = document.getElementById('cancel-status-btn');
  
  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });
  
  cancelBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });
  
  document.getElementById('status-form').addEventListener('submit', handleStatusUpdate);
}

function applyFilters() {
  currentFilters = {
    status: document.getElementById('filter-status').value,
    paymentStatus: document.getElementById('filter-payment').value,
  };
  
  currentPage = 1;
  loadOrders();
}

function clearFilters() {
  // Reset filter dropdowns
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-payment').value = '';
  
  // Clear filters and reload original data
  currentFilters = {};
  currentPage = 1;
  loadOrders();
}

async function loadOrders(page = 1) {
  try {
    currentPage = page;
    const params = {
      ...currentFilters,
      page,
      limit: 20,
      sortBy: 'createdAt',
      sortOrder: 'desc'
    };
    
    // Remove empty values
    Object.keys(params).forEach(key => {
      if (!params[key]) delete params[key];
    });
    
    const data = await api.getAllOrders(params);
    renderOrdersTable(data.orders);
    renderPagination(data.pagination);
  } catch (error) {
    console.error('Error loading orders:', error);
    alert('Error loading orders');
  }
}

function renderOrdersTable(orders) {
  const tbody = document.getElementById('orders-table-body');
  
  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8">No orders found</td></tr>';
    return;
  }
  
  tbody.innerHTML = orders.map(order => `
    <tr>
      <td><strong>${order.orderNumber}</strong></td>
      <td>${order.customer.firstName} ${order.customer.lastName}</td>
      <td>${order.items.length} items</td>
      <td>₹${order.total.toLocaleString('en-IN')}</td>
      <td><span class="status-badge ${order.orderStatus}">${order.orderStatus}</span></td>
      <td><span class="status-badge ${order.paymentStatus}">${order.paymentStatus}</span></td>
      <td>${new Date(order.createdAt).toLocaleDateString()}</td>
      <td>
        <button class="btn-icon" onclick="updateOrderStatus('${order._id}')" title="Update Status">📝</button>
        <button class="btn-icon" onclick="viewOrderDetails('${order._id}')" title="View Details">👁️</button>
      </td>
    </tr>
  `).join('');
}

function renderPagination(pagination) {
  const container = document.getElementById('orders-pagination');
  
  if (pagination.pages <= 1) {
    container.innerHTML = '';
    return;
  }
  
  let html = '';
  
  if (pagination.page > 1) {
    html += `<button class="page-btn" onclick="loadOrders(${pagination.page - 1})">Previous</button>`;
  }
  
  for (let i = 1; i <= pagination.pages; i++) {
    if (i === pagination.page) {
      html += `<button class="page-btn active">${i}</button>`;
    } else if (i === 1 || i === pagination.pages || Math.abs(i - pagination.page) <= 2) {
      html += `<button class="page-btn" onclick="loadOrders(${i})">${i}</button>`;
    }
  }
  
  if (pagination.page < pagination.pages) {
    html += `<button class="page-btn" onclick="loadOrders(${pagination.page + 1})">Next</button>`;
  }
  
  container.innerHTML = html;
}

async function updateOrderStatus(orderId) {
  try {
    const order = await api.getOrder(orderId);
    
    document.getElementById('order-id').value = orderId;
    document.getElementById('order-status').value = order.orderStatus;
    document.getElementById('payment-status').value = order.paymentStatus;
    document.getElementById('tracking-number').value = order.trackingNumber || '';
    document.getElementById('status-notes').value = '';
    
    document.getElementById('status-modal').style.display = 'block';
  } catch (error) {
    console.error('Error loading order:', error);
    alert('Error loading order details');
  }
}

async function viewOrderDetails(orderId) {
  try {
    const order = await api.getOrder(orderId);
    
    let details = `
Order Number: ${order.orderNumber}
Customer: ${order.customer.firstName} ${order.customer.lastName} (${order.customer.email})
Phone: ${order.customer.phone || 'N/A'}

Order Status: ${order.orderStatus}
Payment Status: ${order.paymentStatus}
Payment Method: ${order.paymentMethod}

Items:
${order.items.map(item => `  - ${item.quantity}x ${item.name} @ ₹${item.price.toLocaleString('en-IN')} = ₹${item.subtotal.toLocaleString('en-IN')}`).join('\n')}

Subtotal: ₹${order.subtotal.toLocaleString('en-IN')}
Tax: ₹${order.tax.toLocaleString('en-IN')}
Shipping: ₹${order.shippingCost.toLocaleString('en-IN')}
Total: ₹${order.total.toLocaleString('en-IN')}

Shipping Address:
${order.shippingAddress.street}
${order.shippingAddress.city}, ${order.shippingAddress.state} ${order.shippingAddress.zipCode}
${order.shippingAddress.country}

${order.trackingNumber ? `Tracking Number: ${order.trackingNumber}` : ''}
${order.notes ? `Notes: ${order.notes}` : ''}

Order Date: ${new Date(order.createdAt).toLocaleString()}
    `;
    
    alert(details);
  } catch (error) {
    console.error('Error loading order details:', error);
    alert('Error loading order details');
  }
}

async function handleStatusUpdate(e) {
  e.preventDefault();
  
  const orderId = document.getElementById('order-id').value;
  const statusData = {
    orderStatus: document.getElementById('order-status').value,
    paymentStatus: document.getElementById('payment-status').value,
    trackingNumber: document.getElementById('tracking-number').value,
    notes: document.getElementById('status-notes').value
  };
  
  try {
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    
    await api.updateOrderStatus(orderId, statusData);
    alert('Order status updated successfully');
    
    document.getElementById('status-modal').style.display = 'none';
    await loadOrders(currentPage);
  } catch (error) {
    console.error('Error updating order status:', error);
    alert('Error updating order status: ' + error.message);
  } finally {
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = false;
  }
}
