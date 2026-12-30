/// <reference types="vitest/config" />
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { VitePWA } from 'vite-plugin-pwa';

// Ścieżki względne: ta sama paczka działa w katalogu głównym domeny i w podkatalogu (np. GitHub Pages).
// ARTIFACT=1 buduje wersję bez service workera (strony na claude.ai go nie pozwalają).
const artifact = process.env.ARTIFACT === '1';
export default defineConfig({
  base: './',
  define: { __PWA__: JSON.stringify(!artifact) },
  plugins: [
    react(),
    tailwindcss(),
    VitePWA({
      disable: artifact,
      registerType: 'prompt',
      includeAssets: ['icons/*.png', 'icons/icon.svg'],
      workbox: { globPatterns: ['**/*.{js,css,html,svg,png,woff2,bin,json}'], maximumFileSizeToCacheInBytes: 6_000_000, navigateFallback: 'index.html', cleanupOutdatedCaches: true },
      manifest: {
        id: './', name: 'Masażysta: wirtualny gabinet pracy z ciałem', short_name: 'Masażysta', lang: 'pl', start_url: './', scope: './', display: 'standalone',
        description: 'Gabinet 3D: gdzie ucisnąć, jak trzymać i po czym poznać, że puściło. Bóle po bieganiu, pływaniu i rowerze, praca z powięzią, punktami spustowymi i emocjami w ciele.',
        background_color: '#eef1ee', theme_color: '#eef1ee',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' }, { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { include: ['tests/**/*.test.ts'], environment: 'node' },
});
