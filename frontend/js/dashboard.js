(function () {
  const token = localStorage.getItem('meridian_token');

  if (!token) {
    window.location.href = 'index.html';
    return;
  }

  const nameEl = document.getElementById('userName');
  const emailEl = document.getElementById('userEmail');
  const tokenEl = document.getElementById('tokenSnippet');
  const issuedEl = document.getElementById('issuedAt');
  const memberSinceEl = document.getElementById('memberSince');
  const logoutBtn = document.getElementById('logoutBtn');

  // Reads the (already-verified-by-the-server) token's payload just to
  // display it — this never trusts the client-decoded claims for access
  // control, that's what the /api/auth/me round trip below is for.
  function decodeJWT(rawToken) {
    try {
      const payload = rawToken.split('.')[1];
      const normalized = payload.replace(/-/g, '+').replace(/_/g, '/');
      return JSON.parse(atob(normalized));
    } catch {
      return null;
    }
  }

  function formatDate(value) {
    return new Date(value).toLocaleString(undefined, {
      dateStyle: 'medium',
      timeStyle: 'short'
    });
  }

  function signOut() {
    localStorage.removeItem('meridian_token');
    window.location.href = 'index.html';
  }

  (async function loadProfile() {
    try {
      const res = await fetch('/api/auth/me', {
        headers: { Authorization: `Bearer ${token}` }
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        throw new Error('Session expired');
      }

      nameEl.textContent = data.user.name;
      emailEl.textContent = data.user.email;
      memberSinceEl.textContent = formatDate(data.user.createdAt);

      tokenEl.textContent = `${token.slice(0, 20)}…${token.slice(-8)}`;

      const claims = decodeJWT(token);
      issuedEl.textContent = claims && claims.iat
        ? formatDate(claims.iat * 1000)
        : 'Unknown';
    } catch (err) {
      signOut();
    }
  })();

  logoutBtn.addEventListener('click', signOut);
})();
