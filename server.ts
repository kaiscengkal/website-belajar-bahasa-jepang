import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { createApiApp } from './src/server/app.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = createApiApp();
const PORT = Number(process.env.PORT) || 3000;

function resolveStaticDir(): string {
  const distDir = path.resolve(__dirname, 'dist');
  if (fs.existsSync(path.join(distDir, 'index.html'))) {
    return distDir;
  }
  const publicDir = path.resolve(__dirname, 'public');
  if (fs.existsSync(path.join(publicDir, 'index.html'))) {
    return publicDir;
  }
  return distDir;
}

function mountProductionStatic() {
  const staticDir = resolveStaticDir();
  const indexHtmlPath = path.join(staticDir, 'index.html');

  // Serve Vite build output (index.html, assets/*, src/assets/*, robots.txt, sitemap.xml)
  app.use(
    express.static(staticDir, {
      index: 'index.html',
      maxAge: '1h',
    })
  );

  // Also ensure public/ static files (robots.txt, sitemap.xml) resolve if not yet copied
  const publicDir = path.resolve(__dirname, 'public');
  if (staticDir !== publicDir && fs.existsSync(publicDir)) {
    app.use(express.static(publicDir));
  }

  // SPA fallback for all non-API GET routes so / , /index.html , and refreshed SPA paths return 200
  app.get(/^\/(?!api(?:\/|$)).*/, (_req, res) => {
    if (fs.existsSync(indexHtmlPath)) {
      res.sendFile(indexHtmlPath);
    } else {
      res.status(500).send('Frontend build belum tersedia. Jalankan "npm run build" terlebih dahulu.');
    }
  });
}

async function startServer() {
  if (process.env.NODE_ENV !== 'production' && !process.env.VERCEL) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    mountProductionStatic();
  }

  if (!process.env.VERCEL) {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`NIHONGO MASTER server listening on http://0.0.0.0:${PORT}`);
    });
  }
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  if (!process.env.VERCEL) {
    process.exit(1);
  }
});

export default app;
