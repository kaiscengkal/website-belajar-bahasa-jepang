
import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import fs from 'fs';
import path from 'path';
import { defineConfig } from 'vite';

export default defineConfig(() => {
  return {
    plugins: [
      react(),
      tailwindcss(),
      {
        name: 'copy-unbundled-src-assets',
        apply: 'build',
        closeBundle(error?: Error): void {
          if (error) {
            return;
          }

          const publicDir = path.resolve(__dirname, 'public');
          const srcAssets = path.resolve(__dirname, 'src/assets');
          const publicAssets = path.resolve(publicDir, 'src/assets');

          const staticDir = path.resolve(__dirname, 'static');

if (fs.existsSync(staticDir)) {
  for (const file of fs.readdirSync(staticDir)) {
    fs.cpSync(
      path.join(staticDir, file),
      path.join(publicDir, file),
      { recursive: true, force: true }
    );
  }
}

          if (fs.existsSync(publicDir) && fs.existsSync(srcAssets)) {
            fs.cpSync(srcAssets, publicAssets, {
              recursive: true,
              force: true,
            });
          }
        },
      },
    ],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    publicDir: false as const,
    build: {
      outDir: 'public',
      emptyOutDir: true,
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
