import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig(({ command, isPreview }) => ({
  plugins: [react()],
  base: command === 'build' || isPreview ? '/prism-operations-control-tower/' : '/',
  build: { assetsInlineLimit: 0 }
}));
