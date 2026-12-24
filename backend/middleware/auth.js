const asyncHandler = require('./asyncHandler');
const ApiError = require('../utils/ApiError');
const { verifyAccessToken } = require('../utils/tokens');
const User = require('../models/User');

/**
 * Xác thực người dùng qua Access Token (Bearer).
 * Gắn req.user (đã kèm role + permissions) nếu hợp lệ.
 */
const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;

  if (!token) {
    throw new ApiError(401, 'Chưa đăng nhập hoặc phiên làm việc đã hết hạn.');
  }

  let payload;
  try {
    payload = verifyAccessToken(token);
    if (payload.type !== 'access' || typeof payload.sid !== 'string') throw new Error('Invalid session');
  } catch (err) {
    throw new ApiError(401, 'Token không hợp lệ hoặc đã hết hạn.');
  }

  const user = await User.findById(payload.sub).select('+sessionId').populate('role');
  if (!user || !user.isActive || user.sessionId !== payload.sid) {
    throw new ApiError(401, 'Tài khoản không tồn tại hoặc đã bị khoá.');
  }

  req.user = user;
  req.userPermissions = user.role ? user.role.permissions : [];
  next();
});

module.exports = { protect };
