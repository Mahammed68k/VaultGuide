// Express production server for static Vite build with SPA routing fallback
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

app.disable('x-powered-by');

// Basic iframe-safe security headers
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});

const distDir = path.join(__dirname, 'dist');
const assetsDir = path.join(distDir, 'assets');

// Return 404 for dotfiles (except /.well-known/) and sensitive extensions
// so they never fall through to index.html with HTTP 200
app.use((req, res, next) => {
  const reqPath = req.path;
  const isBlockedDotfile = /\/\.(?!well-known(?:\/|$))[^/]+/.test(reqPath);
  const isSensitiveExt = /\.(?:env|sql|bak|log|ini)$/i.test(reqPath);
  if (isBlockedDotfile || isSensitiveExt) {
    return res.status(404).end();
  }
  next();
});

// Serve static files with cache headers matching Vite hashed builds:
// - HTML always revalidates so users receive new deploys immediately
// - Hashed /assets/* bundles cache for 1 year as immutable
// - Unhashed public media (images, icons, videos) cache for 1 day
app.use(
  express.static(distDir, {
    dotfiles: 'ignore',
    setHeaders: (res, filePath) => {
      if (filePath.endsWith('.html')) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (filePath.startsWith(assetsDir + path.sep)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    },
  })
);

// SPA fallback for all HTML navigation requests
app.get('*', (req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Production server running on http://0.0.0.0:${PORT}`);
});
