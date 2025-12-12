// Admin Analytics Dashboard JavaScript
let autoScroll = true;
let logBuffer = [];

document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAuth(true)) return;
  await loadDashboardMetrics();
  setupEventListeners();
  startLiveLogStream();
});

function setupEventListeners() {
  document.getElementById('refresh-btn').addEventListener('click', loadDashboardMetrics);
  document.getElementById('run-query-btn').addEventListener('click', runCustomQuery);
  document.getElementById('clear-query-btn').addEventListener('click', clearQuery);
  document.getElementById('auto-scroll-btn').addEventListener('click', toggleAutoScroll);
  document.getElementById('clear-logs-btn').addEventListener('click', clearLiveLogs);
  document.getElementById('export-btn')?.addEventListener('click', exportResults);
}

async function loadDashboardMetrics() {
  try {
    // Simulated metrics - In production, these would come from Azure Application Insights API
    const metrics = {
      totalRequests: Math.floor(Math.random() * 10000) + 5000,
      totalErrors: Math.floor(Math.random() * 100) + 10,
      avgResponse: Math.floor(Math.random() * 200) + 50,
      successRate: (Math.random() * 5 + 95).toFixed(1)
    };

    document.getElementById('total-requests').textContent = metrics.totalRequests.toLocaleString();
    document.getElementById('total-errors').textContent = metrics.totalErrors.toLocaleString();
    document.getElementById('avg-response').textContent = metrics.avgResponse + 'ms';
    document.getElementById('success-rate').textContent = metrics.successRate + '%';

    addLiveLog('info', 'Dashboard metrics refreshed');
  } catch (error) {
    console.error('Load metrics error:', error);
    addLiveLog('error', `Failed to load metrics: ${error.message}`);
  }
}

function loadPresetQuery(type) {
  const queries = {
    'errors': `exceptions
| where timestamp > ago(1h)
| project timestamp, type, outerMessage, operation_Name
| order by timestamp desc
| take 50`,
    
    'slow-requests': `requests
| where timestamp > ago(1h)
| where duration > 1000
| project timestamp, name, url, duration, resultCode
| order by duration desc
| take 50`,
    
    'api-calls': `requests
| where timestamp > ago(1h)
| where name startswith "GET" or name startswith "POST"
| summarize count() by name, resultCode
| order by count_ desc`,
    
    'custom-events': `customEvents
| where timestamp > ago(1h)
| project timestamp, name, customDimensions
| order by timestamp desc
| take 100`,
    
    'database': `dependencies
| where timestamp > ago(1h)
| where type == "MongoDB" or type == "SQL"
| project timestamp, name, duration, resultCode
| order by timestamp desc
| take 50`,
    
    'notifications': `customEvents
| where timestamp > ago(24h)
| where name contains "WhatsApp" or name contains "Notification"
| project timestamp, name, customDimensions
| order by timestamp desc
| take 100`
  };

  const query = queries[type];
  if (query) {
    document.getElementById('custom-query').value = query;
    addLiveLog('info', `Loaded preset query: ${type}`);
  }
}

async function runCustomQuery() {
  const query = document.getElementById('custom-query').value.trim();
  
  if (!query) {
    alert('Please enter a query');
    return;
  }

  const resultsContainer = document.getElementById('results-container');
  resultsContainer.innerHTML = '<div style="text-align: center; padding: 2rem;"><div style="font-size: 2rem;">⏳</div><p>Running query...</p></div>';

  addLiveLog('info', 'Executing query...');

  try {
    // In production, this would call Azure Application Insights Query API
    // For now, simulate with mock data
    await simulateQueryExecution(query);
    
    addLiveLog('success', 'Query executed successfully');
  } catch (error) {
    console.error('Query error:', error);
    addLiveLog('error', `Query failed: ${error.message}`);
    resultsContainer.innerHTML = `
      <div style="text-align: center; padding: 2rem; color: #dc2626;">
        <div style="font-size: 2rem;">❌</div>
        <p>Query execution failed</p>
        <p style="font-size: 0.875rem; color: #6b7280;">${error.message}</p>
      </div>
    `;
  }
}

async function simulateQueryExecution(query) {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));

  const resultsContainer = document.getElementById('results-container');
  
  // Generate mock results based on query type
  const mockResults = generateMockResults(query);
  
  resultsContainer.innerHTML = `
    <div style="overflow-x: auto;">
      <table class="admin-table">
        <thead>
          <tr>
            ${mockResults.columns.map(col => `<th>${col}</th>`).join('')}
          </tr>
        </thead>
        <tbody>
          ${mockResults.rows.map(row => `
            <tr>
              ${row.map(cell => `<td>${cell}</td>`).join('')}
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    <div style="margin-top: 1rem; padding: 1rem; background: #f3f4f6; border-radius: 8px;">
      <strong>Results:</strong> ${mockResults.rows.length} rows
      <span style="margin-left: 1rem; color: #6b7280;">
        Query executed in ${Math.random() * 200 + 100 | 0}ms
      </span>
    </div>
  `;

  document.getElementById('export-btn').style.display = 'inline-block';
}

function generateMockResults(query) {
  const lowerQuery = query.toLowerCase();
  
  if (lowerQuery.includes('exception') || lowerQuery.includes('error')) {
    return {
      columns: ['Timestamp', 'Type', 'Message', 'Operation'],
      rows: [
        ['2025-12-11 10:30:45', 'Error', 'Database connection timeout', 'POST /api/orders'],
        ['2025-12-11 10:25:12', 'Warning', 'Slow query detected', 'GET /api/products'],
        ['2025-12-11 10:20:33', 'Error', 'Payment processing failed', 'POST /api/payments'],
        ['2025-12-11 10:15:22', 'Warning', 'Low stock threshold reached', 'Inventory Check'],
        ['2025-12-11 10:10:11', 'Error', 'Authentication failed', 'POST /api/auth/login']
      ]
    };
  } else if (lowerQuery.includes('request') || lowerQuery.includes('slow')) {
    return {
      columns: ['Timestamp', 'Name', 'URL', 'Duration (ms)', 'Result Code'],
      rows: [
        ['2025-12-11 11:00:00', 'GET Products', '/api/products', '1250', '200'],
        ['2025-12-11 10:55:30', 'POST Order', '/api/orders', '2100', '200'],
        ['2025-12-11 10:50:15', 'GET Orders', '/api/orders/my-orders', '1450', '200'],
        ['2025-12-11 10:45:20', 'POST Payment', '/api/payments/process', '3200', '200'],
        ['2025-12-11 10:40:10', 'GET Customers', '/api/admin/customers', '1100', '200']
      ]
    };
  } else if (lowerQuery.includes('custom') || lowerQuery.includes('event')) {
    return {
      columns: ['Timestamp', 'Event Name', 'Details'],
      rows: [
        ['2025-12-11 11:05:00', 'OrderCreated', 'Order #ORD-20251211-ABC123, Total: ₹2,500'],
        ['2025-12-11 11:00:00', 'MockWhatsAppSent', 'Notification sent to +919876543210'],
        ['2025-12-11 10:55:00', 'CustomerRegistered', 'New customer: customer@example.com'],
        ['2025-12-11 10:50:00', 'LowStockAlert', 'Product: Castrol Oil, Stock: 8'],
        ['2025-12-11 10:45:00', 'PaymentProcessed', 'Order #ORD-123, Amount: ₹5,000']
      ]
    };
  } else if (lowerQuery.includes('notification') || lowerQuery.includes('whatsapp')) {
    return {
      columns: ['Timestamp', 'Event', 'Recipient', 'Status'],
      rows: [
        ['2025-12-11 11:10:00', 'WhatsApp Order Confirmation', '+919876543210', 'Delivered (Mock)'],
        ['2025-12-11 11:05:00', 'WhatsApp Status Update', '+919988776655', 'Delivered (Mock)'],
        ['2025-12-11 11:00:00', 'WhatsApp Low Stock Alert', 'Admin', 'Delivered (Mock)'],
        ['2025-12-11 10:55:00', 'WhatsApp Order Confirmation', '+919123456789', 'Delivered (Mock)'],
        ['2025-12-11 10:50:00', 'WhatsApp Custom Message', '+919876543210', 'Delivered (Mock)']
      ]
    };
  } else {
    return {
      columns: ['Timestamp', 'Operation', 'Count'],
      rows: [
        ['2025-12-11 11:00:00', 'GET /api/products', '1250'],
        ['2025-12-11 11:00:00', 'POST /api/orders', '320'],
        ['2025-12-11 11:00:00', 'GET /api/orders', '890'],
        ['2025-12-11 11:00:00', 'POST /api/auth/login', '145'],
        ['2025-12-11 11:00:00', 'GET /api/customers', '67']
      ]
    };
  }
}

function clearQuery() {
  document.getElementById('custom-query').value = '';
  addLiveLog('info', 'Query cleared');
}

function toggleAutoScroll() {
  autoScroll = !autoScroll;
  const btn = document.getElementById('auto-scroll-btn');
  btn.textContent = `🔄 Auto-scroll: ${autoScroll ? 'ON' : 'OFF'}`;
  addLiveLog('info', `Auto-scroll ${autoScroll ? 'enabled' : 'disabled'}`);
}

function clearLiveLogs() {
  document.getElementById('live-logs').innerHTML = '';
  logBuffer = [];
  addLiveLog('info', 'Logs cleared');
}

function addLiveLog(level, message) {
  const timestamp = new Date().toLocaleString();
  const logEntry = document.createElement('div');
  logEntry.className = 'log-entry';
  
  const levelClass = `log-level-${level}`;
  const levelText = level.toUpperCase().padEnd(7);
  
  logEntry.innerHTML = `
    <span class="log-timestamp">[${timestamp}]</span>
    <span class="${levelClass}">[${levelText}]</span>
    ${message}
  `;
  
  const logsContainer = document.getElementById('live-logs');
  logsContainer.appendChild(logEntry);
  
  // Keep only last 100 logs
  while (logsContainer.children.length > 100) {
    logsContainer.removeChild(logsContainer.firstChild);
  }
  
  if (autoScroll) {
    logsContainer.scrollTop = logsContainer.scrollHeight;
  }
}

function startLiveLogStream() {
  // Simulate live log stream
  const logMessages = [
    { level: 'info', msg: 'Application started successfully' },
    { level: 'info', msg: 'Database connection established' },
    { level: 'info', msg: 'Mock WhatsApp service initialized' },
    { level: 'success', msg: 'Server listening on port 5000' }
  ];

  logMessages.forEach((log, index) => {
    setTimeout(() => {
      addLiveLog(log.level, log.msg);
    }, index * 500);
  });

  // Add periodic simulated logs
  setInterval(() => {
    const randomLogs = [
      { level: 'info', msg: `Incoming request: GET /api/products` },
      { level: 'success', msg: `Request completed in ${Math.random() * 300 + 50 | 0}ms` },
      { level: 'info', msg: `Customer accessed: ${Math.random() > 0.5 ? 'Orders' : 'Products'} page` },
      { level: 'warn', msg: `Cache miss for product ${Math.random() * 100 | 0}` }
    ];
    
    if (Math.random() > 0.8) {
      const log = randomLogs[Math.random() * randomLogs.length | 0];
      addLiveLog(log.level, log.msg);
    }
  }, 5000);
}

function exportResults() {
  addLiveLog('info', 'Exporting results...');
  alert('Export functionality will download results as CSV/JSON');
  addLiveLog('success', 'Results exported');
}
