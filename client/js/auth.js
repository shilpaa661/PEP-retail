// Authentication Helper Functions
const auth = {
  getToken() {
    return localStorage.getItem('token');
  },

  getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  },

  setAuth(token, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  },

  clearAuth() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  },

  isLoggedIn() {
    return !!this.getToken();
  },

  isAdmin() {
    const user = this.getUser();
    return user && user.role === 'admin';
  },

  logout() {
    this.clearAuth();
    window.location.href = 'index.html';
  },

  requireAuth(adminOnly = false) {
    if (!this.isLoggedIn()) {
      window.location.href = 'login.html';
      return false;
    }
    if (adminOnly && !this.isAdmin()) {
      alert('Admin access required');
      window.location.href = 'index.html';
      return false;
    }
    return true;
  }
};

// Update navigation based on auth state
function updateNavigation() {
  const authNav = document.getElementById('auth-nav');
  const adminAuthNav = document.getElementById('admin-auth-nav');
  
  if (auth.isLoggedIn()) {
    const user = auth.getUser();
    const userName = user ? `${user.firstName} ${user.lastName}` : 'User';
    
    if (authNav) {
      authNav.innerHTML = `
        <span style="margin-right: 15px;">Hello, ${userName}</span>
        <a href="#" id="logout-btn">Logout</a>
      `;
      
      const logoutBtn = document.getElementById('logout-btn');
      if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
          e.preventDefault();
          auth.logout();
        });
      }
    }
  } else {
    if (authNav) {
      authNav.innerHTML = '<a href="login.html">Login</a>';
    }
  }

  // Admin logout
  if (adminAuthNav) {
    const adminLogoutBtn = document.getElementById('admin-logout');
    if (adminLogoutBtn) {
      adminLogoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        auth.logout();
      });
    }
  }
}

// Initialize navigation on page load
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', updateNavigation);
} else {
  updateNavigation();
}
