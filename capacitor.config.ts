import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.radiolive.app',
  appName: 'Radio Live',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    // Autorise les flux radio en http:// (beaucoup de stations n'ont pas de HTTPS)
    cleartext: true,
  },
  android: { allowMixedContent: true },
  plugins: {
    PushNotifications: { presentationOptions: ['badge', 'sound', 'alert'] },
  },
};

export default config;
