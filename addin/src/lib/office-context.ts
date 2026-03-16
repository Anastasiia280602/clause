// Detect add-in context by URL path (Office.onReady is async and too late for initial routing)
export function getIsOfficeHost(): boolean {
  return window.location.pathname.startsWith('/addin');
}
