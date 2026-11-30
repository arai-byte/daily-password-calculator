import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import { createHash } from 'crypto';
import fs from 'fs';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';

/**
 * Generates dist/sw.js from sw/sw.template.js after the build.
 * - Injects the list of every built file (precache for offline use)
 * - Injects a version derived from the file contents, so every change to the
 *   app produces a new, app-specific cache name and triggers an update.
 */
function serviceWorkerPlugin(): Plugin {
  let outDir = 'dist';
  return {
    name: 'daily-password-calculator-sw',
    apply: 'build',
    configResolved(config) {
      outDir = path.resolve(config.root, config.build.outDir);
    },
    closeBundle() {
      const files: string[] = [];
      const walk = (dir: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          if (entry.isDirectory()) walk(full);
          else files.push(path.relative(outDir, full).split(path.sep).join('/'));
        }
      };
      walk(outDir);
      const precache = files
        .filter((f) => f !== 'sw.js' && f !== '.nojekyll' && !f.endsWith('.woff'))
        .sort();
      const hash = createHash('sha256');
      for (const f of precache) {
        hash.update(f);
        hash.update(fs.readFileSync(path.join(outDir, f)));
      }
      const pkg = JSON.parse(fs.readFileSync(path.resolve(__dirname, 'package.json'), 'utf8'));
      const version = `${pkg.version}-${hash.digest('hex').slice(0, 10)}`;
      const template = fs.readFileSync(path.resolve(__dirname, 'sw/sw.template.js'), 'utf8');
      const sw = template
        .replace('__APP_VERSION__', JSON.stringify(version))
        .replace('__PRECACHE_FILES__', JSON.stringify(precache, null, 2));
      fs.writeFileSync(path.join(outDir, 'sw.js'), sw);
      // GitHub Pages: serve files as-is (no Jekyll processing)
      fs.writeFileSync(path.join(outDir, '.nojekyll'), '');
    },
  };
}

export default defineConfig(() => {
  return {
    // Relative base so the app works under a sub-path such as
    // https://<user>.github.io/daily-password-calculator/
    base: './',
    plugins: [react(), tailwindcss(), serviceWorkerPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
  };
});
