import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.example.capacitormqttpoc',
  appName: 'capacitor-mqtt-poc',
  webDir: 'www',
  server: {
    androidScheme: 'https'
  }
};

export default config;