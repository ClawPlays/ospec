'use strict';

const { contextBridge, ipcRenderer, webUtils } = require('electron');

contextBridge.exposeInMainWorld('ospecDesktop', {
  isDesktop: true,
  version: '4.0.0',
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
});
