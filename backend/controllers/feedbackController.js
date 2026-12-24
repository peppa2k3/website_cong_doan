const { feedbackView, sendDocument } = require('../utils/privateFiles');
const bcrypt = require('bcryptjs');
const { pagination } = require('../utils/validation');
const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const { ok, paginated } = require('../utils/response');
const { logAction } = require('../middleware/auditLogger');
const { generateTrackingCode } = require('../utils/tokens');
const Feedback = require('../models/Feedback');

const TYPE_PREFIX = { gop_y: 'GY', phan_anh: 'PA', to_cao: 'TC' };

// ---------- PUBLIC ----------

// POST /api/public/feedback - gửi góp ý / phản ánh / tố cáo
const submit = asyncHandler(async (req, res) => {
  const {
    type,
    title,
    content,
    submitterEmployeeCode,
    lookupPin,
    submitterName,
    submitterEmail,
    submitterPhone,
    submitterDepartment,
  } = req.body;

  if (!type || !['gop_y', 'phan_anh', 'to_cao'].includes(type)) {
    throw new ApiError(400, 'Loại phản ánh không hợp lệ.');
  }
  if (!title || !content) throw new ApiError(400, 'Vui lòng nhập tiêu đề và nội dung.');
  if (typeof submitterName !== 'string' || !submitterName.trim() ||
      typeof submitterEmployeeCode !== 'string' || !submitterEmployeeCode.trim()) {
    throw new ApiError(400, 'Vui lòng nhập họ tên và mã nhân viên.');
  }

  if (typeof lookupPin !== 'string' || !/^\d{6,12}$/.test(lookupPin)) {
    throw new ApiError(400, 'PIN tra cứu phải gồm 6–12 chữ số.');
  }
  let trackingCode;
  let exists = true;
  while (exists) {
    trackingCode = generateTrackingCode(TYPE_PREFIX[type]);
    // eslint-disable-next-line no-await-in-loop
    exists = await Feedback.exists({ trackingCode });
  }

  const attachments = (req.files || []).map((f) => ({
    name: f.originalname,
    url: `/private-uploads/documents/${f.filename}`,
    size: f.size,
  }));

  const item = await Feedback.create({
    type,
    trackingCode,
    title,
    content,
    attachments,
    isAnonymous: false,
    lookupPinHash: await bcrypt.hash(lookupPin, 10),
    submitterName: submitterName.trim(),
    submitterEmployeeCode: submitterEmployeeCode.trim(),
    submitterEmail,
    submitterPhone,
    submitterDepartment,
    ipAddress: req.ip,
  });

  ok(
    res,
    { trackingCode: item.trackingCode },
    'Gửi thành công. Vui lòng lưu lại mã tra cứu để theo dõi trạng thái xử lý.',
    201
  );
});

// POST /api/public/feedback/track - tra cứu trạng thái bằng mã tra cứu
const track = asyncHandler(async (req, res) => {
  const { trackingCode, lookupPin } = req.body;
  if (typeof trackingCode !== 'string' || !trackingCode.trim()) throw new ApiError(400, 'Vui lòng nhập mã tra cứu.');

  if (typeof lookupPin !== 'string' || !lookupPin.trim() || lookupPin.length > 128) throw new ApiError(400, 'Vui lòng nhập PIN hoặc mã nhân viên (hồ sơ cũ).');
  const item = await Feedback.findOne({ trackingCode: trackingCode.toUpperCase().trim() }).select('+lookupPinHash');
  const denied = () => new ApiError(404, 'Mã tra cứu hoặc thông tin xác minh không đúng.');
  if (!item) throw denied();
  // Legacy records have no PIN; require their submitted employee code.
  // Records without either verifier must be handled manually by an administrator.
  const verified = item.lookupPinHash
    ? /^\d{6,12}$/.test(lookupPin) && await bcrypt.compare(lookupPin, item.lookupPinHash)
    : !!item.submitterEmployeeCode && lookupPin.trim() === item.submitterEmployeeCode;
  if (!verified) throw denied();

  ok(res, {
    trackingCode: item.trackingCode,
    type: item.type,
    title: item.title,
    status: item.status,
    createdAt: item.createdAt,
    responses: item.responses.map(r => ({ content: r.content, createdAt: r.createdAt, respondedByName: r.respondedByName })),
  });
});

// ---------- ADMIN ----------

const adminList = asyncHandler(async (req, res) => {
  const { page, limit } = pagination(req.query, 20);
  const { type = '', status = '', priority = '' } = req.query;
  const query = {};
  if (type) query.type = type;
  if (status) query.status = status;
  if (priority) query.priority = priority;

  const [items, total] = await Promise.all([
    Feedback.find(query)
      .populate('assignedTo', 'fullName')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    Feedback.countDocuments(query),
  ]);
  paginated(res, { items: items.map(feedbackView), total, page, limit });
});

const adminGet = asyncHandler(async (req, res) => {
  const item = await Feedback.findById(req.params.id).populate('assignedTo', 'fullName');
  if (!item) throw new ApiError(404, 'Không tìm thấy.');
  ok(res, feedbackView(item));
});

const updateStatus = asyncHandler(async (req, res) => {
  const { status, priority, assignedTo } = req.body;
  const item = await Feedback.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Không tìm thấy.');

  if (status) item.status = status;
  if (priority) item.priority = priority;
  if (assignedTo !== undefined) item.assignedTo = assignedTo || null;

  await item.save();
  await logAction(req, {
    action: 'update',
    module: 'feedback',
    targetId: item._id,
    description: `Cập nhật trạng thái phản ánh "${item.trackingCode}" -> ${item.status}`,
  });
  ok(res, feedbackView(item), 'Cập nhật thành công.');
});

const addResponse = asyncHandler(async (req, res) => {
  const { content } = req.body;
  if (!content) throw new ApiError(400, 'Vui lòng nhập nội dung phản hồi.');

  const item = await Feedback.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Không tìm thấy.');

  item.responses.push({ content, respondedBy: req.user._id, respondedByName: req.user.fullName });
  if (item.status === 'moi') item.status = 'dang_xu_ly';
  await item.save();

  await logAction(req, {
    action: 'update',
    module: 'feedback',
    targetId: item._id,
    description: `Phản hồi phản ánh "${item.trackingCode}"`,
  });
  ok(res, feedbackView(item), 'Đã gửi phản hồi.');
});

const attachment = asyncHandler(async (req, res) => {
  if (!/^\d+$/.test(req.params.index)) throw new ApiError(404, 'Không tìm thấy tệp.');
  const item = await Feedback.findById(req.params.id);
  const file = item?.attachments?.[Number(req.params.index)];
  if (!file) throw new ApiError(404, 'Không tìm thấy tệp.');
  await sendDocument(res, file.url, file.name);
});
module.exports = { submit, track, adminList, adminGet, updateStatus, addResponse, attachment };
