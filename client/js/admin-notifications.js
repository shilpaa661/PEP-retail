// Admin Notifications Management JavaScript
let currentPage = 1;
let currentFilters = {};

document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAuth(true)) return;
  await loadNotificationLogs();
  setupEventListeners();
});

function setupEventListeners() {
  document.getElementById('apply-filters').addEventListener('click', applyFilters);
  document.getElementById('clear-filters').addEventListener('click', clearFilters);
  document.getElementById('refresh-btn').addEventListener('click', () => loadNotificationLogs(currentPage));
  
  const modal = document.getElementById('details-modal');
  const closeBtn = modal.querySelector('.close');
  const closeModalBtn = document.getElementById('close-modal-btn');
  
  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });
  
  closeModalBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });
}

function applyFilters() {
  currentFilters = {
    type: document.getElementById('filter-type').value,
    status: document.getElementById('filter-status').value,
    recipient: document.getElementById('filter-recipient').value,
  };
  
  currentPage = 1;
  loadNotificationLogs();
}

function clearFilters() {
  document.getElementById('filter-type').value = '';
  document.getElementById('filter-status').value = '';
  document.getElementById('filter-recipient').value = '';
  
  currentFilters = {};
  currentPage = 1;
  loadNotificationLogs();
}

async function loadNotificationLogs(page = 1) {
  try {
    currentPage = page;
    const params = {
      ...currentFilters,
      page,
      limit: 50
    };
    
    // Remove empty values
    Object.keys(params).forEach(key => {
      if (!params[key]) delete params[key];
    });

    const queryString = new URLSearchParams(params).toString();
    const response = await api.get(`/admin/notifications/logs?${queryString}`);

    if (response.logs) {
      renderLogsTable(response.logs);
      renderPagination(response.page, response.totalPages);
      updateStatistics(response.statistics, response.total);
    }
  } catch (error) {
    console.error('Load notification logs error:', error);
    document.getElementById('logs-table-body').innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 2rem; color: #dc2626;">
          Error loading notification logs: ${error.message}
        </td>
      </tr>
    `;
  }
}

function updateStatistics(stats, total) {
  document.getElementById('total-count').textContent = total || 0;
  document.getElementById('mock-count').textContent = stats?.mock || 0;
  document.getElementById('delivered-count').textContent = stats?.delivered || 0;
  document.getElementById('failed-count').textContent = stats?.failed || 0;
}

function renderLogsTable(logs) {
  const tbody = document.getElementById('logs-table-body');
  
  if (logs.length === 0) {
    tbody.innerHTML = `
      <tr>
        <td colspan="8" style="text-align: center; padding: 2rem; color: #6b7280;">
          No notification logs found
        </td>
      </tr>
    `;
    return;
  }

  tbody.innerHTML = logs.map(log => `
    <tr>
      <td>
        <div>${new Date(log.createdAt).toLocaleDateString()}</div>
        <div class="log-details">${new Date(log.createdAt).toLocaleTimeString()}</div>
      </td>
      <td>
        <span class="status-badge status-${log.type}">
          ${log.type === 'whatsapp' ? '📱' : '📧'} ${log.type.toUpperCase()}
        </span>
      </td>
      <td>${log.recipient}</td>
      <td>${log.title}</td>
      <td>
        <div class="message-preview" title="${log.message}">
          ${log.message}
        </div>
      </td>
      <td>
        <span class="status-badge status-${log.status}">
          ${getStatusEmoji(log.status)} ${log.status.toUpperCase()}
        </span>
        ${log.mode === 'mock' ? '<div class="log-details">Development Mode</div>' : ''}
      </td>
      <td>
        <div style="font-family: monospace; font-size: 0.75rem;">
          ${log.trackingId ? log.trackingId.substring(0, 20) + '...' : 'N/A'}
        </div>
      </td>
      <td>
        <button class="btn btn-sm btn-secondary" onclick="viewLogDetails('${log._id}')">
          👁️ View
        </button>
      </td>
    </tr>
  `).join('');
}

function getStatusEmoji(status) {
  const emojis = {
    mock: '🔧',
    sent: '📤',
    delivered: '✅',
    failed: '❌',
    pending: '⏳'
  };
  return emojis[status] || '📋';
}

async function viewLogDetails(logId) {
  try {
    const log = await api.get(`/admin/notifications/logs/${logId}`);
    
    if (!log || !log.trackingId) {
      // If logId is actually trackingId
      const response = await api.get(`/admin/notifications/logs?trackingId=${logId}`);
      if (response.logs && response.logs.length > 0) {
        showLogDetailsModal(response.logs[0]);
      } else {
        alert('Notification log not found');
      }
    } else {
      showLogDetailsModal(log);
    }
  } catch (error) {
    console.error('View log details error:', error);
    alert('Error loading notification details');
  }
}

function showLogDetailsModal(log) {
  const modal = document.getElementById('details-modal');
  const modalDetails = document.getElementById('modal-details');
  
  modalDetails.innerHTML = `
    <div style="background: white; border-radius: 8px;">
      <div class="detail-row">
        <span class="detail-label">Tracking ID:</span>
        <span class="detail-value" style="font-family: monospace;">${log.trackingId || 'N/A'}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Type:</span>
        <span class="detail-value">
          <span class="status-badge status-${log.type}">
            ${log.type === 'whatsapp' ? '📱' : '📧'} ${log.type.toUpperCase()}
          </span>
        </span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Status:</span>
        <span class="detail-value">
          <span class="status-badge status-${log.status}">
            ${getStatusEmoji(log.status)} ${log.status.toUpperCase()}
          </span>
        </span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Mode:</span>
        <span class="detail-value">
          ${log.mode === 'mock' ? '🔧 Mock (Development)' : '🚀 Production'}
        </span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Recipient:</span>
        <span class="detail-value">${log.recipient}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Title:</span>
        <span class="detail-value"><strong>${log.title}</strong></span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Message:</span>
        <span class="detail-value" style="white-space: pre-wrap;">${log.message}</span>
      </div>
      <div class="detail-row">
        <span class="detail-label">Sent At:</span>
        <span class="detail-value">${new Date(log.sentAt).toLocaleString()}</span>
      </div>
      ${log.deliveredAt ? `
      <div class="detail-row">
        <span class="detail-label">Delivered At:</span>
        <span class="detail-value">${new Date(log.deliveredAt).toLocaleString()}</span>
      </div>
      ` : ''}
      ${log.errorMessage ? `
      <div class="detail-row">
        <span class="detail-label">Error:</span>
        <span class="detail-value" style="color: #dc2626;">${log.errorMessage}</span>
      </div>
      ` : ''}
      ${log.metadata && Object.keys(log.metadata).length > 0 ? `
      <div class="detail-row">
        <span class="detail-label">Metadata:</span>
        <span class="detail-value">
          <pre style="margin: 0; padding: 0.5rem; background: #f3f4f6; border-radius: 4px; overflow-x: auto;">${JSON.stringify(log.metadata, null, 2)}</pre>
        </span>
      </div>
      ` : ''}
      ${log.data && Object.keys(log.data).length > 0 ? `
      <div class="detail-row">
        <span class="detail-label">Additional Data:</span>
        <span class="detail-value">
          <pre style="margin: 0; padding: 0.5rem; background: #f3f4f6; border-radius: 4px; overflow-x: auto;">${JSON.stringify(log.data, null, 2)}</pre>
        </span>
      </div>
      ` : ''}
    </div>
  `;
  
  modal.style.display = 'block';
}

function renderPagination(currentPage, totalPages) {
  const pagination = document.getElementById('logs-pagination');
  
  if (totalPages <= 1) {
    pagination.innerHTML = '';
    return;
  }

  let html = '';
  
  // Previous button
  if (currentPage > 1) {
    html += `<button onclick="loadNotificationLogs(${currentPage - 1})">Previous</button>`;
  }
  
  // Page numbers
  for (let i = 1; i <= totalPages; i++) {
    if (i === currentPage) {
      html += `<button class="active">${i}</button>`;
    } else if (i === 1 || i === totalPages || (i >= currentPage - 2 && i <= currentPage + 2)) {
      html += `<button onclick="loadNotificationLogs(${i})">${i}</button>`;
    } else if (i === currentPage - 3 || i === currentPage + 3) {
      html += `<span>...</span>`;
    }
  }
  
  // Next button
  if (currentPage < totalPages) {
    html += `<button onclick="loadNotificationLogs(${currentPage + 1})">Next</button>`;
  }
  
  pagination.innerHTML = html;
}
