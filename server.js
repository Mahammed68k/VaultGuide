// Express production server for static Vite build with SPA routing fallback
import express from 'express';
import path from 'path';
import zlib from 'zlib';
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

// Lightweight zero-dependency gzip compression for text responses
const COMPRESSIBLE_TYPES = /^(?:text\/|application\/(?:javascript|json|xml|ld\+json)|image\/svg\+xml)/i;
app.use((req, res, next) => {
  const acceptEncoding = req.headers['accept-encoding'] || '';
  if (!/\bgzip\b/i.test(String(acceptEncoding)) || req.method === 'HEAD') {
    return next();
  }

  const origWrite = res.write.bind(res);
  const origEnd = res.end.bind(res);
  const chunks = [];
  let shouldCompress = null;

  const decideCompression = () => {
    if (shouldCompress !== null) return shouldCompress;
    const contentType = String(res.getHeader('Content-Type') || '');
    const alreadyEncoded = Boolean(res.getHeader('Content-Encoding'));
    shouldCompress = !alreadyEncoded && COMPRESSIBLE_TYPES.test(contentType);
    if (shouldCompress) {
      res.setHeader('Vary', 'Accept-Encoding');
    }
    return shouldCompress;
  };

  res.write = (chunk, encoding, callback) => {
    if (chunk && decideCompression()) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      if (typeof callback === 'function') callback();
      return true;
    }
    return origWrite(chunk, encoding, callback);
  };

  res.end = (chunk, encoding, callback) => {
    if (chunk) {
      if (decideCompression()) {
        chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk, encoding));
      } else {
        return origEnd(chunk, encoding, callback);
      }
    }

    if (shouldCompress && chunks.length > 0) {
      const buffer = Buffer.concat(chunks);
      if (buffer.length >= 256) {
        try {
          const gzipped = zlib.gzipSync(buffer, { level: 6 });
          res.setHeader('Content-Encoding', 'gzip');
          res.setHeader('Content-Length', String(gzipped.length));
          return origEnd(gzipped, callback);
        } catch {
          // Fall back to uncompressed response
        }
      }
      res.setHeader('Content-Length', String(buffer.length));
      return origEnd(buffer, callback);
    }

    return origEnd(chunk, encoding, callback);
  };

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

// Explicitly serve Agentic Resource Discovery (ARD) manifest before static dotfiles: 'ignore'
app.get('/.well-known/ard.json', (_req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(distDir, '.well-known', 'ard.json'));
});

// Serve static files with cache headers matching Vite hashed builds
app.use(
  express.static(distDir, {
    dotfiles: 'ignore',
    setHeaders: (res, filePath) => {
      if (/\.(?:html|xml|txt|json)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'no-cache');
      } else if (filePath.startsWith(assetsDir + path.sep)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      } else if (/\.(?:svg|webp|jpe?g|png|ico|woff2?)$/i.test(filePath)) {
        res.setHeader('Cache-Control', 'public, max-age=31536000');
      } else {
        res.setHeader('Cache-Control', 'public, max-age=86400');
      }
    },
  })
);

// SPA fallback for all HTML navigation requests
app.get('*', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.sendFile(path.join(distDir, 'index.html'));
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Production server running on http://0.0.0.0:${PORT}`);
});
