window.ViogenAuth = (function() {
  const STORAGE_KEY = 'viogen_auth';
  const STORAGE_USER_KEY = 'viogen_user';
  
  // SECURITY: Configuration moved to server-side for security

  function isLoggedIn() {
    return sessionStorage.getItem(STORAGE_KEY) === '1';
  }

  function getCurrentUser() {
    const userStr = sessionStorage.getItem(STORAGE_USER_KEY);
    return userStr ? JSON.parse(userStr) : null;
  }

  async function login(username, password) {
    // SECURITY: All authentication handled server-side
    // No credentials stored in client-side code!
    
    try {
      // Call secure backend API
      const response = await fetch('api/secure-auth.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username, password })
      });
      
      if (response.ok) {
        const result = await response.json();
        if (result.success) {
          sessionStorage.setItem(STORAGE_KEY, '1');
          sessionStorage.setItem(STORAGE_USER_KEY, JSON.stringify(result.user));
          return true;
        }
      }
      
      // If we get here, authentication failed
      return false;
      
    } catch (error) {
      console.error('Authentication error:', error);
      // If PHP/server is not available, show helpful message
      if (error.message && error.message.includes('fetch')) {
        console.log('Server authentication unavailable - check PHP configuration');
      }
      return false;
    }
  }

  function logout() {
    sessionStorage.removeItem(STORAGE_KEY);
    sessionStorage.removeItem(STORAGE_USER_KEY);
  }

  function guardLogin(redirectBase = 'login.html') {
    if (!isLoggedIn()) {
      const next = encodeURIComponent(location.pathname + location.search);
      location.href = `${redirectBase}?next=${next}`;
    }
  }

  function redirectAfterLogin() {
    location.href = 'index.html';
  }

  return { isLoggedIn, login, logout, guardLogin, redirectAfterLogin, getCurrentUser };
})();




