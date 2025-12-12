// Home Page JavaScript
document.addEventListener('DOMContentLoaded', async () => {
  await loadFeaturedProducts();
  await loadCategories();
  showAdminFeatures();
});

// Show admin-only features
function showAdminFeatures() {
  const token = localStorage.getItem('token');
  const user = localStorage.getItem('user');
  
  if (token && user) {
    try {
      const userData = JSON.parse(user);
      if (userData.role === 'admin') {
        const lowStockBtn = document.getElementById('low-stock-alert-btn');
        if (lowStockBtn) {
          lowStockBtn.style.display = 'inline-flex';
        }
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
    }
  }
}

async function loadFeaturedProducts() {
  try {
    const data = await api.getProducts({ isFeatured: 'true', limit: 6 });
    const grid = document.getElementById('featured-products-grid');
    
    if (data.products.length === 0) {
      grid.innerHTML = '<p>No featured products available</p>';
      return;
    }

    grid.innerHTML = data.products.map(product => createProductCard(product)).join('');
    attachAddToCartListeners();
  } catch (error) {
    console.error('Error loading featured products:', error);
    document.getElementById('featured-products-grid').innerHTML = 
      '<p>Error loading products. Please try again later.</p>';
  }
}

async function loadCategories() {
  try {
    const categories = await api.getCategories();
    const container = document.getElementById('categories-list');
    
    container.innerHTML = categories.map(category => `
      <a href="products.html?category=${encodeURIComponent(category)}" class="category-card">
        <h3>${category}</h3>
      </a>
    `).join('');
  } catch (error) {
    console.error('Error loading categories:', error);
  }
}

function createProductCard(product) {
  const discount = product.compareAtPrice ? 
    Math.round((1 - product.price / product.compareAtPrice) * 100) : 0;
  
  const imageHtml = `<div class="no-image">
         <svg width="60" height="60" viewBox="0 0 24 24" fill="none" stroke="#94a3b8" stroke-width="1.5">
           <path d="M5 17H4a2 2 0 01-2-2V5a2 2 0 012-2h16a2 2 0 012 2v10a2 2 0 01-2 2h-1M5 17v-2a1 1 0 011-1h12a1 1 0 011 1v2M5 17v2a2 2 0 002 2h10a2 2 0 002-2v-2"/>
           <path d="M9 9l3 3 4-4m0 0l2 2m-2-2v4"/>
         </svg>
       </div>`;
  
  return `
    <div class="product-card">
      ${discount > 0 ? `<div class="discount-badge">-${discount}%</div>` : ''}
      ${imageHtml}
      <div class="product-info">
        <h3>${product.name}</h3>
        <p class="product-category">${product.category}</p>
        <div class="price-row">
          <span class="price">₹${product.price.toLocaleString('en-IN')}</span>
          ${product.compareAtPrice ? 
            `<span class="compare-price">₹${product.compareAtPrice.toLocaleString('en-IN')}</span>` : ''}
        </div>
        <button class="btn btn-primary add-to-cart" data-product='${JSON.stringify(product)}'>
          Add to Cart
        </button>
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
