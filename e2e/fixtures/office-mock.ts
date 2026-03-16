import { Page } from '@playwright/test';

export async function setupOfficeMock(page: Page) {
  // Block real Office.js CDN
  await page.route('**/appsforoffice.microsoft.com/**', route => route.abort());

  // Inject mock Office object
  await page.addInitScript(() => {
    (window as any).Office = {
      context: {
        host: 'Word',
        platform: 'PC',
        document: {
          url: 'test-contract.docx',
          getSelectedDataAsync: (_type: any, cb: any) => cb({ status: 'succeeded', value: '' }),
          body: {
            getOoxml: () => ({ value: '<w:document>test</w:document>' }),
          },
        },
        ui: {
          openBrowserWindow: (url: string) => window.open(url, '_blank'),
          displayDialogAsync: () => {},
        },
        requirements: { isSetSupported: () => true },
      },
      onReady: (cb: any) => { if (cb) cb({ host: 'Word', platform: 'PC' }); return Promise.resolve(); },
      AddinCommands: { _taskPaneAction: null },
    };
  });

  // Also set the localStorage flag (simulates loading from /addin/)
  await page.addInitScript(() => {
    localStorage.setItem('clause-is-addin', '1');
  });
}
