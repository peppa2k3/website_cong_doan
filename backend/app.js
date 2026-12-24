const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const compression = require('compression');
const cookieParser = require('cookie-parser');
const mongoSanitize = require('express-mongo-sanitize');
const rateLimit = require('express-rate-limit');
const path = require('path');

const routes = require('./routes');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Only trust a proxy when configured for the deployment.
app.set('trust proxy', process.env.TRUST_PROXY_HOPS ? Number(process.env.TRUST_PROXY_HOPS) : false);

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:3000',
    credentials: true,
  })
);
app.use(compression());
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));
app.use(cookieParser());
app.use(mongoSanitize());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Giới hạn tần suất gọi API chung để chống lạm dụng
const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 500,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use('/api', globalLimiter);

// Phục vụ file tĩnh đã upload (ảnh, văn bản, media)
// Never mount the document directory (including legacy complaint files).
for (const directory of ['images', 'media']) {
  app.use('/uploads/' + directory, express.static(path.join(__dirname, 'uploads', directory), {
    dotfiles: 'deny',
    setHeaders(res) {
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Content-Security-Policy', "sandbox; default-src 'none'");
    },
  }));
}

app.get('/api/health', (req, res) => res.json({ success: true, message: 'API đang hoạt động.' }));
app.get('/api/upload-limits', (req, res) => {
  const { maxUploadBytes } = require('./config/upload');
  res.json({ file: maxUploadBytes, video: maxUploadBytes * 4 });
});

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
