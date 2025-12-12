// Products Page JavaScript
let currentPage = 1;
let currentFilters = {};

document.addEventListener('DOMContentLoaded', async () => {
  await loadCategories();
  await loadProducts();
  setupEventListeners();
  loadFiltersFromURL();
});

function setupEventListeners() {
  document.getElementById('apply-filters').addEventListener('click', applyFilters);
  document.getElementById('reset-filters').addEventListener('click', resetFilters);
  
  // Apply filters on Enter key
  document.getElementById('search').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') applyFilters();
  });
}

async function loadCategories() {
  try {
    const categories = await api.getCategories();
    const select = document.getElementById('category');
    
    categories.forEach(category => {
      const option = document.createElement('option');
      option.value = category;
      option.textContent = category;
      select.appendChild(option);
    });
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

function loadFiltersFromURL() {
  const params = new URLSearchParams(window.location.search);
  const category = params.get('category');
  
  if (category) {
    document.getElementById('category').value = category;
    applyFilters();
  }
}

function applyFilters() {
  currentFilters = {
    search: document.getElementById('search').value,
    category: document.getElementById('category').value,
    minPrice: document.getElementById('minPrice').value,
    maxPrice: document.getElementById('maxPrice').value,
  };
  
  const sortBy = document.getElementById('sortBy').value.split('-');
  currentFilters.sortBy = sortBy[0];
  currentFilters.sortOrder = sortBy[1];
  
  currentPage = 1;
  loadProducts();
}

function resetFilters() {
  document.getElementById('search').value = '';
  document.getElementById('category').value = '';
  document.getElementById('minPrice').value = '';
  document.getElementById('maxPrice').value = '';
  document.getElementById('sortBy').value = 'createdAt-desc';
  
  currentFilters = {};
  currentPage = 1;
  loadProducts();
}

async function loadProducts() {
  try {
    const params = {
      ...currentFilters,
      page: currentPage,
      limit: 12
    };
    
    // Remove empty values
    Object.keys(params).forEach(key => {
      if (!params[key]) delete params[key];
    });
    
    const data = await api.getProducts(params);
    const grid = document.getElementById('products-grid');
    const countEl = document.getElementById('products-count');
    
    if (data.products.length === 0) {
      grid.innerHTML = '<p class="no-results">No products found</p>';
      countEl.textContent = '';
      return;
    }
    
    countEl.textContent = `Showing ${data.products.length} of ${data.pagination.total} products`;
    grid.innerHTML = data.products.map(product => createProductCard(product)).join('');
    
    attachAddToCartListeners();
    renderPagination(data.pagination);
  } catch (error) {
    console.error('Error loading products:', error);
    document.getElementById('products-grid').innerHTML = 
      '<p class="error">Error loading products. Please try again later.</p>';
  }
}

function createProductCard(product) {
  const discount = product.compareAtPrice ? 
    Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;
  
  const stockStatus = product.stock === 0 ? 'out-of-stock' : product.stock < 10 ? 'low-stock' : '';
  
  // Stock availability text
  let stockText = '';
  if (product.stock === 0) {
    stockText = '<span style="color: #e74c3c; font-weight: 600;">Out of Stock</span>';
  } else if (product.stock < 10) {
    stockText = `<span style="color: #f39c12; font-weight: 600;">Only ${product.stock} left in stock!</span>`;
  } else {
    stockText = `<span style="color: #27ae60; font-weight: 600;">${product.stock} available</span>`;
  }
  
  const imageHtml = `<div class="no-image">
         <svg width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
           <path d="M5 17H4a2 2 0 01-2-2V5a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2h-1M5 17v-2a1 1 0 011-1h12a1 1 0 011 1v2M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2"/>
           <path d="M9 9l3 3 4-4m0 0l2 2m-2-2v4"/>
         </svg>
       </div>`;
  
  return `
    <div class="product-card ${stockStatus}">
      ${discount > 0 ? `<div class="discount-badge">-${discount}%</div>` : ''}
      ${product.stock === 0 ? '<div class="stock-badge">Out of Stock</div>' : ''}
      ${product.stock > 0 && product.stock < 10 ? '<div class="stock-badge low">Low Stock</div>' : ''}
      ${imageHtml}
      <div class="product-info">
        <h3>${product.name}</h3>
        <p class="product-category">${product.category}</p>
        ${product.brand ? `<p style="color: #7f8c8d; font-size: 0.9rem; margin: 0.3rem 0;"><strong>Brand:</strong> ${product.brand}</p>` : ''}
        <p style="color: #95a5a6; font-size: 0.85rem; margin: 0.3rem 0;">SKU: ${product.sku}</p>
        <p class="product-description">${product.description.substring(0, 100)}...</p>
        ${product.tags && product.tags.length > 0 ? 
          `<div style="margin: 0.5rem 0; display: flex; gap: 0.3rem; flex-wrap: wrap;">
            ${product.tags.slice(0, 3).map(tag => 
              `<span style="background: #ecf0f1; padding: 0.2rem 0.5rem; border-radius: 12px; font-size: 0.75rem; color: #34495e;">${tag}</span>`
            ).join('')}
          </div>` : ''}
        <div style="margin: 0.5rem 0; font-size: 0.9rem; padding: 0.5rem; background: #f8f9fa; border-radius: 6px;">
          <strong>Availability:</strong> ${stockText}
        </div>
        <div class="price-row">
          <span class="price">₹${product.price.toLocaleString('en-IN')}</span>
          ${product.compareAtPrice ? 
            `<span class="compare-price">₹${product.compareAtPrice.toLocaleString('en-IN')}</span>` : ''}
        </div>
        ${product.stock > 0 ? 
          `<button class="btn btn-primary add-to-cart" data-product='${JSON.stringify(product)}'>
            Add to Cart
          </button>` :
          `<button class="btn btn-secondary" disabled>Out of Stock</button>`
        }
      </div>
    </div>
  `;
}

function attachAddToCartListeners() {
  document.querySelectorAll('.add-to-cart').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const product = JSON.parse(e.target.dataset.product);
      cart.addItem(product);
    });
  });
}

function renderPagination(pagination) {
  const container = document.getElementById('pagination');
  
  if (pagination.pages <= 1) {
    container.innerHTML = '';
    return;
  }
  
  let html = '';
  
  // Previous button
  if (pagination.page > 1) {
    html += `<button class="page-btn" onclick="changePage(${pagination.page - 1})">Previous</button>`;
  }
  
  // Page numbers
  for (let i = 1; i <= pagination.pages; i++) {
    if (i === pagination.page) {
      html += `<button class="page-btn active">${i}</button>`;
    } else if (i === 1 || i === pagination.pages || Math.abs(i - pagination.page) <= 2) {
      html += `<button class="page-btn" onclick="changePage(${i})">${i}</button>`;
    } else if (i === pagination.page - 3 || i === pagination.page + 3) {
      html += '<span class="page-dots">...</span>';
    }
  }
  
  // Next button
  if (pagination.page < pagination.pages) {
    html += `<button class="page-btn" onclick="changePage(${pagination.page + 1})">Next</button>`;
  }
  
  container.innerHTML = html;
}

function changePage(page) {
  currentPage = page;
  loadProducts();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
