'use strict';

const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('ospecDesktop', {
  isDesktop: true,
  version: '4.1.0',
  platform: process.platform,
  pickFolder: () => ipcRenderer.invoke('ospec:pick-folder'),
  getPathForFile: (file) => {
    try {
      if (webUtils && typeof webUtils.getPathForFile === 'function') {
        return webUtils.getPathForFile(file) || null;
      }
      return (file && file.path) || null;
    } catch {
      return null;
    }
  },
  openExternalUrl: (url) => ipcRenderer.invoke('ospec:open-external-url', url),
  openDesktopLogs: () => ipcRenderer.invoke('ospec:open-logs'),
  getDesktopStatus: () => ipcRenderer.invoke('ospec:get-status'),
  switchDesktopMode: (payload) => ipcRenderer.invoke('ospec:switch-mode', payload),
  pairRelayServer: (payload) => ipcRenderer.invoke('ospec:pair-relay-server', payload),
  toggleLanAccess: (payload) => ipcRenderer.invoke('ospec:toggle-lan-access', payload),
  syncIntegratedToolchain: () => ipcRenderer.invoke('ospec:sync-toolchain'),
  updateDesktopPrefs: (payload) => ipcRenderer.invoke('ospec:update-prefs', payload),
  setWindowTheme: (isDark) => ipcRenderer.invoke('ospec:set-window-theme', { isDark }),
  notify: (title, body) => ipcRenderer.invoke('ospec:notify', { title, body }),
  onMenuAction: (callback) => {
    if (typeof callback !== 'function') return () => undefined;
    const listener = (_evt, action) => callback(action);
    ipcRenderer.on('ospec:menu-action', listener);
    return () => ipcRenderer.removeListener('ospec:menu-action', listener);
  },
  // Ospec 4.1 Native Built-in Multi-Tab Persistent Chromium Browser (T3-Style)
  browserGetState: () => ipcRenderer.invoke('ospec:browser-get-state'),
  browserOpenTab: (payload) => ipcRenderer.invoke('ospec:browser-open-tab', payload),
  browserActivateTab: (tabId) => ipcRenderer.invoke('ospec:browser-activate-tab', tabId),
  browserCloseTab: (payload) => ipcRenderer.invoke('ospec:browser-close-tab', payload),
  browserNavigate: (payload) => ipcRenderer.invoke('ospec:browser-navigate', payload),
  browserGoBack: (tabId) => ipcRenderer.invoke('ospec:browser-go-back', tabId),
  browserGoForward: (tabId) => ipcRenderer.invoke('ospec:browser-go-forward', tabId),
  browserReload: (tabId) => ipcRenderer.invoke('ospec:browser-reload', tabId),
  browserToggleDevTools: (tabId) => ipcRenderer.invoke('ospec:browser-toggle-devtools', tabId),
  browserSyncViewport: (payload) => ipcRenderer.invoke('ospec:browser-sync-viewport', payload),
  browserCaptureScreenshot: (tabId) => ipcRenderer.invoke('ospec:browser-capture-screenshot', tabId),
  onBrowserState: (callback) => {
    if (typeof callback !== 'function') return () => undefined;
    const listener = (_evt, state) => callback(state);
    ipcRenderer.on('ospec:browser-state', listener);
    return () => ipcRenderer.removeListener('ospec:browser-state', listener);
  },
});
