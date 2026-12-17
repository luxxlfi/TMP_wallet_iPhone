import type { CapacitorConfig } from '@capacitor/cli'

const config: CapacitorConfig = {
  appId: 'id.tokenmerahputih.wallet.testnet',
  appName: 'TMP Wallet Testnet',
  webDir: 'dist',
  android: {
    // Matikan inspeksi WebView lewat kabel USB, juga pada build debug yang dibagikan ke penguji.
    webContentsDebuggingEnabled: false,
  },
  plugins: {
    SystemBars: {
      insetsHandling: 'css',
      initialViewportFitValueHint: 'cover',
      style: 'DARK',
    },
  },
}

export default config
