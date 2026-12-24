const crypto = require('crypto');
const { validPassword } = require('../utils/validation');
const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const { ok } = require('../utils/response');
const { logAction } = require('../middleware/auditLogger');
const User = require('../models/User');
const {
  signAccessToken,
  signRefreshToken,
  verifyRefreshToken,
  hashToken,
} = require('../utils/tokens');

function setRefreshCookie(res, token) {
  res.cookie('refreshToken', token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'strict',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  });
}

// POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { username, password } = req.body;
  if (typeof username !== 'string' || !username.trim() || username.length > 254 || typeof password !== 'string' || !password || Buffer.byteLength(password) > 72) {
    throw new ApiError(400, 'Vui lòng nhập tên đăng nhập và mật khẩu.');
  }

  const user = await User.findOne({
    $or: [{ username: username.trim().toLowerCase() }, { email: username.trim().toLowerCase() }],
  })
    .select('+password')
    .populate('role');

  if (!user || !user.isActive) {
    throw new ApiError(401, 'Tên đăng nhập hoặc mật khẩu không đúng.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Tên đăng nhập hoặc mật khẩu không đúng.');
  }

  // A fresh login invalidates previous sessions. Compare the password hash so
  // a concurrent password change cannot establish a session with old credentials.
  user.sessionId = crypto.randomUUID();
  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);
  const changed = await User.updateOne(
    { _id: user._id, isActive: true, password: user.password },
    { $set: { sessionId: user.sessionId, refreshTokenHash: hashToken(refreshToken), lastLoginAt: new Date() } }
  );
  if (!changed.matchedCount) throw new ApiError(401, 'Thông tin đăng nhập đã thay đổi.');

  await logAction(
    { user, ip: req.ip, headers: req.headers, method: 'POST', originalUrl: '/api/auth/login' },
    { action: 'login', module: 'auth', description: `${user.fullName} đăng nhập hệ thống` }
  );

  setRefreshCookie(res, refreshToken);

  ok(res, { user: user.toSafeObject(), accessToken }, 'Đăng nhập thành công.');
});

// POST /api/auth/refresh
const refresh = asyncHandler(async (req, res) => {
  const optional = req.query.optional === '1';
  const noSession = (message) => {
    if (optional) return ok(res, null, message);
    throw new ApiError(401, message);
  };

  const token = req.cookies?.refreshToken;
  if (!token) return noSession('Không tìm thấy phiên đăng nhập.');

  let payload;
  try {
    payload = verifyRefreshToken(token);
    if (payload.type !== 'refresh' || typeof payload.sid !== 'string') throw new Error('Invalid session');
  } catch (err) {
    return noSession('Phiên đăng nhập đã hết hạn, vui lòng đăng nhập lại.');
  }

  const user = await User.findById(payload.sub).select('+refreshTokenHash +sessionId').populate('role');
  if (!user || !user.isActive || user.sessionId !== payload.sid || user.refreshTokenHash !== hashToken(token)) {
    return noSession('Phiên đăng nhập không hợp lệ.');
  }

  // Rotate with a compare-and-set so the same refresh token cannot be reused.
  const nextRefresh = signRefreshToken(user);
  const updated = await User.updateOne(
    { _id: user._id, isActive: true, sessionId: payload.sid, refreshTokenHash: hashToken(token) },
    { $set: { refreshTokenHash: hashToken(nextRefresh) } }
  );
  if (!updated.matchedCount) return noSession('Phiên đăng nhập không hợp lệ.');
  setRefreshCookie(res, nextRefresh);
  const accessToken = signAccessToken(user);
  ok(res, { accessToken, user: user.toSafeObject() }, 'Làm mới phiên thành công.');
});

// POST /api/auth/logout
const logout = asyncHandler(async (req, res) => {
  if (req.user) {
    await User.updateOne({ _id: req.user._id, sessionId: req.user.sessionId }, { $unset: { sessionId: '', refreshTokenHash: '' } });
  }
  res.clearCookie('refreshToken', { path: '/api/auth' });
  ok(res, null, 'Đã đăng xuất.');
});

// GET /api/auth/me
const me = asyncHandler(async (req, res) => {
  ok(res, { user: req.user.toSafeObject(), permissions: req.userPermissions }, 'OK');
});

// PUT /api/auth/change-password
const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;
  if (typeof currentPassword !== 'string' || !currentPassword || Buffer.byteLength(currentPassword) > 72 || !validPassword(newPassword)) {
    throw new ApiError(400, 'Mật khẩu mới phải có ít nhất 8 ký tự.');
  }

  const user = await User.findById(req.user._id).select('+password +sessionId +refreshTokenHash');
  if (!user || user.sessionId !== req.user.sessionId) throw new ApiError(401, 'Phiên đăng nhập không hợp lệ.');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) throw new ApiError(401, 'Mật khẩu hiện tại không đúng.');

  user.password = newPassword;
  await user.save();

  await logAction(req, { action: 'update', module: 'auth', description: 'Đổi mật khẩu tài khoản' });

  res.clearCookie('refreshToken', { path: '/api/auth' });
  ok(res, null, 'Đổi mật khẩu thành công. Vui lòng đăng nhập lại.');
});

module.exports = { login, refresh, logout, me, changePassword };
