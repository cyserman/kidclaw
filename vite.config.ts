import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

/**
 * After a production build, write the full file list into dist/sw.js so the service worker can
 * precache everything on first install — the app then works with no signal on the tablets.
 */
function precacheList(): Plugin {
  return {
    name: 'kidclaw-precache',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve(__dirname, 'dist');
      const sw = path.join(dist, 'sw.js');
      if (!fs.existsSync(sw)) return;
      const walk = (d: string): string[] => fs.readdirSync(d, { withFileTypes: true })
        .flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
      const files = walk(dist).map(f => './' + path.relative(dist, f).split(path.sep).join('/')).filter(f => f !== './sw.js');
      const out = fs.readFileSync(sw, 'utf8')
        .replace('self.__PRECACHE__ || []', JSON.stringify(['./', ...files]))
        .replace('__BUILD_ID__', String(Date.now()));
      fs.writeFileSync(sw, out);
    },
  };
}

export default defineConfig({
  // Relative paths: works from any folder, GitHub Pages, or a Capacitor WebView.
  base: './',
  plugins: [react(), tailwindcss(), precacheList()],
  resolve: { alias: { '@': path.resolve(__dirname, '.') } },
  server: {
    // HMR is disabled in AI Studio via DISABLE_HMR env var.
    hmr: process.env.DISABLE_HMR !== 'true',
  },
});
