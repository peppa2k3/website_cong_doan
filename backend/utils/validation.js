const ApiError = require('./ApiError');

function pagination(query, defaultLimit = 20) {
  function integer(value, fallback, max) {
    if (value === undefined) return fallback;
    if ((typeof value !== 'string' && typeof value !== 'number') || !/^[1-9]\d*$/.test(String(value))) {
      throw new ApiError(400, 'Tham số phân trang phải là số nguyên dương.');
    }
    const n = Number(value);
    if (!Number.isSafeInteger(n) || n > max) throw new ApiError(400, 'Tham số phân trang vượt giới hạn.');
    return n;
  }
  return { page: integer(query.page, 1, 10000), limit: integer(query.limit, defaultLimit, 100) };
}

function textQuery(value, max = 200) {
  if (typeof value !== 'string' || value.length > max) throw new ApiError(400, 'Tham số tìm kiếm không hợp lệ.');
  return value.trim();
}

function escapeRegex(value) {
  return textQuery(value).replace(/[.*+?^$${}()|[\]\\]/g, '\\$&');
}

function validPassword(value) {
  return typeof value === 'string' && value.length >= 8 && Buffer.byteLength(value, 'utf8') <= 72;
}

module.exports = { pagination, textQuery, escapeRegex, validPassword };
