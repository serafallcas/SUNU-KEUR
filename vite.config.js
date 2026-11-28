import { defineConfig } from 'vite';

// base relative : le build fonctionne aussi bien dans Bolt qu'en sous-dossier (GitHub Pages)
export default defineConfig({
  base: './',
  server: { host: true, port: 5173 },
  preview: { host: true, port: 4173 },
});
