import 'dotenv/config';
import fs from 'fs';
import path from 'path';
import express from 'express';
import { getStore } from './backend/db/store.ts';
import apiRouter from './backend/routes/api.ts';

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  // Ensure initial store and uploads folder are ready
  getStore();
  const publicDir = path.resolve(process.cwd(), 'public');
  const uploadsDir = path.join(publicDir, 'uploads');
  if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
  }

  app.set('trust proxy', 1);
  app.use(express.json({ limit: '8mb' }));
  app.use(express.urlencoded({ extended: true, limit: '8mb' }));

  // Serve uploaded dish photos
  app.use('/uploads', express.static(uploadsDir));

  // Mount REST API
  app.use('/api', apiRouter);

  // API 404 fallback
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API endpoint not found.' });
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  // Global error handler
  app.use(
    (
      err: Error,
      _req: express.Request,
      res: express.Response,
      _next: express.NextFunction,
    ) => {
      console.error('Server error:', err.message);
      res.status(500).json({ error: 'An unexpected server error occurred.' });
    },
  );

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`FoodieHub server running at http://localhost:${PORT}`);
  });
}

startServer();
