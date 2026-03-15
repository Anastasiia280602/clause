let isOfficeHost = false;

// Office.onReady resolves with host=null outside Office
if (typeof Office !== 'undefined') {
  Office.onReady((info) => {
    isOfficeHost = info.host !== null;
  });
}

export function getIsOfficeHost() { return isOfficeHost; }
