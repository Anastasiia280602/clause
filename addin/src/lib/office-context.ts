// Detect add-in context
// Strategy: check if Office.js script was loaded (it's only added on /addin/ routes via index.html)
export function getIsOfficeHost(): boolean {
  // If Office global exists AND has initialized — we're in add-in
  if (typeof Office !== 'undefined' && Office.context) return true;

  // Fallback: check URL or localStorage flag
  if (window.location.pathname.startsWith('/addin')) {
    localStorage.setItem('clause-is-addin', '1');
    return true;
  }

  // Check if we were in add-in before (survives redirects)
  return localStorage.getItem('clause-is-addin') === '1';
}

// Clear add-in flag (call on explicit logout from browser)
export function clearAddinFlag(): void {
  localStorage.removeItem('clause-is-addin');
}
