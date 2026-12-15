#!/usr/bin/env node
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

// 1. Patch iOS Info.plist for Local Network (192.168.x.x / Tailscale) & QR Camera permissions
const iosInfoPlist = path.join(rootDir, 'ios', 'App', 'App', 'Info.plist');
if (existsSync(iosInfoPlist)) {
  let plist = readFileSync(iosInfoPlist, 'utf8');
  if (!plist.includes('NSLocalNetworkUsageDescription')) {
    const injection = [
      '\t<key>NSAppTransportSecurity</key>',
      '\t<dict>',
      '\t\t<key>NSAllowsLocalNetworking</key>',
      '\t\t<true/>',
      '\t\t<key>NSAllowsArbitraryLoads</key>',
      '\t\t<true/>',
      '\t</dict>',
      '\t<key>NSLocalNetworkUsageDescription</key>',
      '\t<string>Ospec 需要访问局域网以直连您的开发机工作台，实时操控 AI CLI 与审查代码。</string>',
      '\t<key>NSCameraUsageDescription</key>',
      '\t<string>Ospec 使用相机扫描桌面端直连二维码或上传截图附件。</string>',
    ].join('\n');
    plist = plist.replace(/<\/dict>\s*<\/plist>\s*$/, `${injection}\n</dict>\n</plist>\n`);
    writeFileSync(iosInfoPlist, plist, 'utf8');
    console.log('[ospec-mobile] Patched iOS Info.plist with Local Network & ATS permissions.');
  }
}

// 2. Patch AndroidManifest.xml for LAN HTTP cleartext workstation connections
const androidManifest = path.join(
  rootDir,
  'android',
  'app',
  'src',
  'main',
  'AndroidManifest.xml',
);
if (existsSync(androidManifest)) {
  let xml = readFileSync(androidManifest, 'utf8');
  if (!xml.includes('android:usesCleartextTraffic')) {
    xml = xml.replace('<application', '<application android:usesCleartextTraffic="true"');
    writeFileSync(androidManifest, xml, 'utf8');
    console.log('[ospec-mobile] Patched AndroidManifest.xml with usesCleartextTraffic="true".');
  }
}
