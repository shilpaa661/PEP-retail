// Admin Products Management JavaScript
let currentPage = 1;
let editingProductId = null;

document.addEventListener('DOMContentLoaded', async () => {
  if (!auth.requireAuth(true)) return;
  await loadProducts();
  setupEventListeners();
});

function setupEventListeners() {
  document.getElementById('add-product-btn').addEventListener('click', () => {
    editingProductId = null;
    resetForm();
    document.getElementById('product-modal-title').textContent = 'Add New Product';
    document.getElementById('product-modal').style.display = 'block';
  });
  
  const modal = document.getElementById('product-modal');
  const closeBtn = modal.querySelector('.close');
  const cancelBtn = document.getElementById('cancel-product-btn');
  
  closeBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });
  
  cancelBtn.addEventListener('click', () => {
    modal.style.display = 'none';
  });
  
  document.getElementById('product-form').addEventListener('submit', handleProductSubmit);
}

async function loadProducts(page = 1) {
  try {
    currentPage = page;
    const data = await api.getProducts({ page, limit: 20, sortBy: 'createdAt', sortOrder: 'desc' });
    
    renderProductsTable(data.products);
    renderPagination(data.pagination);
  } catch (error) {
    console.error('Error loading products:', error);
    alert('Error loading products');
  }
}

function renderProductsTable(products) {
  const tbody = document.getElementById('products-table-body');
  
  if (products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8">No products found</td></tr>';
    return;
  }
  
  tbody.innerHTML = products.map(product => `
    <tr>
      <td>${product.sku}</td>
      <td>${product.name}</td>
      <td><div style="max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${product.description}">${product.description}</div></td>
      <td>${product.category}</td>
      <td>₹${product.price.toLocaleString('en-IN')}</td>
      <td>${product.stock}</td>
      <td>
        <span class="status-badge ${product.isActive ? 'active' : 'inactive'}">
          ${product.isActive ? 'Active' : 'Inactive'}
        </span>
      </td>
      <td>
        <button class="btn-icon" onclick="editProduct('${product._id}')" title="Edit">✏️</button>
        <button class="btn-icon" onclick="deleteProduct('${product._id}')" title="Delete">🗑️</button>
      </td>
    </tr>
  `).join('');
}

function renderPagination(pagination) {
  const container = document.getElementById('products-pagination');
  
  if (pagination.pages <= 1) {
    container.innerHTML = '';
    return;
  }
  
  let html = '';
  
  if (pagination.page > 1) {
    html += `<button class="page-btn" onclick="loadProducts(${pagination.page - 1})">Previous</button>`;
  }
  
  for (let i = 1; i <= pagination.pages; i++) {
    if (i === pagination.page) {
      html += `<button class="page-btn active">${i}</button>`;
    } else if (i === 1 || i === pagination.pages || Math.abs(i - pagination.page) <= 2) {
      html += `<button class="page-btn" onclick="loadProducts(${i})">${i}</button>`;
    }
  }
  
  if (pagination.page < pagination.pages) {
    html += `<button class="page-btn" onclick="loadProducts(${pagination.page + 1})">Next</button>`;
  }
  
  container.innerHTML = html;
}

async function editProduct(productId) {
  try {
    const product = await api.getProduct(productId);
    
    editingProductId = productId;
    document.getElementById('product-modal-title').textContent = 'Edit Product';
    document.getElementById('product-id').value = productId;
    document.getElementById('product-name').value = product.name;
    document.getElementById('product-sku').value = product.sku;
    document.getElementById('product-description').value = product.description;
    document.getElementById('product-category').value = product.category;
    document.getElementById('product-brand').value = product.brand || '';
    document.getElementById('product-price').value = product.price;
    document.getElementById('product-compare-price').value = product.compareAtPrice || '';
    document.getElementById('product-stock').value = product.stock;
    document.getElementById('product-active').checked = product.isActive;
    document.getElementById('product-featured').checked = product.isFeatured;
    document.getElementById('product-tags').value = product.tags ? product.tags.join(', ') : '';
    
    document.getElementById('product-modal').style.display = 'block';
  } catch (error) {
    console.error('Error loading product:', error);
    alert('Error loading product details');
  }
}

async function deleteProduct(productId) {
  if (!confirm('Are you sure you want to delete this product?')) {
    return;
  }
  
  try {
    await api.deleteProduct(productId);
    alert('Product deleted successfully');
    await loadProducts(currentPage);
  } catch (error) {
    console.error('Error deleting product:', error);
    alert('Error deleting product: ' + error.message);
  }
}

async function handleProductSubmit(e) {
  e.preventDefault();
  
  const productData = {
    name: document.getElementById('product-name').value,
    sku: document.getElementById('product-sku').value,
    description: document.getElementById('product-description').value,
    category: document.getElementById('product-category').value,
    brand: document.getElementById('product-brand').value,
    price: parseFloat(document.getElementById('product-price').value),
    stock: parseInt(document.getElementById('product-stock').value),
    isActive: document.getElementById('product-active').checked,
    isFeatured: document.getElementById('product-featured').checked,
  };
  
  const comparePrice = document.getElementById('product-compare-price').value;
  if (comparePrice) {
    productData.compareAtPrice = parseFloat(comparePrice);
  }
  
  const tags = document.getElementById('product-tags').value;
  if (tags) {
    productData.tags = tags.split(',').map(t => t.trim()).filter(t => t);
  }
  
  try {
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = true;
    
    if (editingProductId) {
      await api.updateProduct(editingProductId, productData);
      alert('Product updated successfully');
    } else {
      await api.createProduct(productData);
      alert('Product created successfully');
    }
    
    document.getElementById('product-modal').style.display = 'none';
    await loadProducts(currentPage);
  } catch (error) {
    console.error('Error saving product:', error);
    alert('Error saving product: ' + error.message);
  } finally {
    const submitBtn = e.target.querySelector('button[type="submit"]');
    submitBtn.disabled = false;
  }
}

function resetForm() {
  document.getElementById('product-form').reset();
  document.getElementById('product-id').value = '';
  document.getElementById('product-active').checked = true;
  document.getElementById('product-featured').checked = false;
}
