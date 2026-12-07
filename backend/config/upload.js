const maxUploadMB = Number(process.env.MAX_UPLOAD_MB || 10);
const maxUploadBytes = maxUploadMB * 1024 * 1024;
if (maxUploadBytes <= 0 || !Number.isSafeInteger(maxUploadBytes * 4) || !Number.isInteger(maxUploadBytes)) {
  throw new Error('MAX_UPLOAD_MB phải là dung lượng dương hợp lệ.');
}

module.exports = { maxUploadMB, maxUploadBytes };
