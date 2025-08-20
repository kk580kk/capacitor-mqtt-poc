import { defineConfig } from 'vite';

export default defineConfig({
  root: './src',
  build: {
    outDir: '../dist',
    minify: false,
    emptyOutDir: true,
    rollupOptions: {
      external: ['capacitor-mqtt-native-plugin'],
    },
  },
  optimizeDeps: {
    exclude: ['capacitor-mqtt-native-plugin'],
  },
});
