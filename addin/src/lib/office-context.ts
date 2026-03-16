// Detect add-in context and persist in sessionStorage
// (path changes during login redirect, so we can't just check current path)
let _isOfficeHost: boolean | null = null;

export function getIsOfficeHost(): boolean {
  if (_isOfficeHost === null) {
    _isOfficeHost = window.location.pathname.startsWith('/addin')
      || sessionStorage.getItem('clause-office-host') === '1';
  }
  if (_isOfficeHost) {
    sessionStorage.setItem('clause-office-host', '1');
  }
  return _isOfficeHost;
}
