require('dotenv').config();
const { JWT_ACCESS_SECRET: access, JWT_REFRESH_SECRET: refresh } = process.env;
if (!access || !refresh || access.length < 32 || refresh.length < 32 || access === refresh ||
    /doi_chuoi_bi_mat/i.test(access + refresh)) {
  throw new Error('Cần cấu hình hai JWT secret riêng biệt, ngẫu nhiên, ít nhất 32 ký tự.');
}
if (process.env.NODE_ENV === 'production' && !process.env.MONGO_URI) {
  throw new Error('Production bắt buộc cấu hình MONGO_URI.');
}
const app = require('./app');
const connectDB = require('./config/db');

const PORT = process.env.PORT || 5000;

async function start() {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`[Server] Công đoàn Portal API đang chạy tại cổng ${PORT} (${process.env.NODE_ENV || 'development'})`);
  });
}

start();

process.on('unhandledRejection', (err) => {
  console.error('[UnhandledRejection]', err);
});
