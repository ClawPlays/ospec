import { existsSync } from 'node:fs';
import path from 'node:path';

// Supports building from either `<repo>/mobile` (monorepo root) or `<workbench>/mobile`
const webDirCandidate = existsSync(path.resolve(__dirname, '..', 'workbench', 'dist'))
  ? '../workbench/dist'
  : '../dist';

const config = {
  appId: 'ai.ospec.mobile',
  appName: 'Ospec',
  webDir: webDirCandidate,
  bundledWebRuntime: false,
  server: {
    androidScheme: 'http',
    iosScheme: 'capacitor',
    cleartext: true,
    allowNavigation: ['*'],
  },
  ios: {
    contentInset: 'never',
    allowsLinkPreview: false,
    scrollEnabled: true,
    limitsNavigationsToAppBoundDomains: false,
    preferredContentMode: 'mobile',
    backgroundColor: '#0c0e12',
  },
  android: {
    allowMixedContent: true,
    captureInput: true,
    webContentsDebuggingEnabled: false,
    backgroundColor: '#0c0e12',
  },
};

export default config;
