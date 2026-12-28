import { release, restrictCallbacks } from './pipeline/release.mjs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  base: process.env.ATLAS_BASE || '/',
  define: release(),
  plugins: [
    restrictCallbacks(),
    react(),
    {
      name: 'atlas-security-policy',
      apply: 'build',
      transformIndexHtml() {
        return [
          {
            tag: 'meta',
            injectTo: 'head-prepend',
            attrs: {
              'http-equiv': 'Content-Security-Policy',
              content:
                "default-src 'self'; base-uri 'none'; object-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; font-src 'self' data:; img-src 'self' data:; frame-src https://www.youtube-nocookie.com; form-action 'self'",
            },
          },
        ];
      },
    },
  ],
  build: {
    rolldownOptions: {
      output: {
        codeSplitting: {
          groups: [
            { name: 'three', test: /node_modules\/three\// },
            { name: 'react', test: /node_modules\/react/ },
          ],
        },
      },
    },
  },
});
