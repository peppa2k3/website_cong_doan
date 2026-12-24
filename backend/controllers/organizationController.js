const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const { ok } = require('../utils/response');
const { logAction } = require('../middleware/auditLogger');
const Organization = require('../models/Organization');

let organizationWrite = Promise.resolve();
function serializeWrite(fn) {
  return (req, res, next) => {
    const work = organizationWrite.then(() => fn(req, res));
    organizationWrite = work.catch(() => {});
    work.catch(next);
  };
}

async function validateParent(parent, id) {
  const seen = new Set(id ? [String(id)] : []);
  let cursor = parent;
  while (cursor) {
    const key = String(cursor);
    if (seen.has(key)) throw new ApiError(400, 'Cơ cấu tổ chức không được tạo vòng lặp.');
    seen.add(key);
    if (seen.size > 1000) throw new ApiError(400, 'Cơ cấu tổ chức vượt độ sâu cho phép.');
    const node = await Organization.findById(cursor).select('parent');
    if (!node) throw new ApiError(400, 'Cấp trên không tồn tại.');
    cursor = node.parent;
  }
}

function buildTree(flatList) {
  const map = new Map();
  flatList.forEach((item) => map.set(String(item._id), { ...item.toObject(), children: [] }));

  const roots = [];
  map.forEach((node) => {
    const seen = new Set([String(node._id)]);
    let cursor = node.parent;
    let cyclic = false;
    while (cursor && map.has(String(cursor))) {
      if (seen.has(String(cursor))) { cyclic = true; break; }
      seen.add(String(cursor));
      cursor = map.get(String(cursor)).parent;
    }
    if (!cyclic && node.parent && map.has(String(node.parent))) {
      map.get(String(node.parent)).children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

// GET /api/organizations (admin - danh sách phẳng)
const adminList = asyncHandler(async (req, res) => {
  const items = await Organization.find().sort({ unit: 1, order: 1 });
  ok(res, items);
});

// GET /api/public/organizations (cây tổ chức công khai)
const publicTree = asyncHandler(async (req, res) => {
  const items = await Organization.find({ isActive: true }).sort({ unit: 1, order: 1 });
  ok(res, buildTree(items));
});

const create = serializeWrite(async (req, res) => {
  const { fullName, position, unit, parent, avatar, email, phone, bio, order } = req.body;
  if (!fullName || !position) throw new ApiError(400, 'Vui lòng nhập họ tên và chức vụ.');

  await validateParent(parent);
  const item = await Organization.create({
    fullName,
    position,
    unit,
    parent: parent || null,
    avatar,
    email,
    phone,
    bio,
    order,
  });

  await logAction(req, {
    action: 'create',
    module: 'organization',
    targetId: item._id,
    description: `Thêm nhân sự "${fullName}" vào cơ cấu tổ chức`,
  });
  ok(res, item, 'Thêm thành công.', 201);
});

const update = serializeWrite(async (req, res) => {
  const item = await Organization.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Không tìm thấy.');

  if (req.body.parent !== undefined) await validateParent(req.body.parent, item._id);

  const fields = ['fullName', 'position', 'unit', 'parent', 'avatar', 'email', 'phone', 'bio', 'order', 'isActive'];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) {
      if (f === 'avatar') item.avatar = req.body.avatar ?? '';
      else if (f === 'parent') item.parent = req.body.parent || null;
      else item[f] = req.body[f];
    }
  });

  await item.save();
  await logAction(req, {
    action: 'update',
    module: 'organization',
    targetId: item._id,
    description: `Cập nhật nhân sự "${item.fullName}"`,
  });
  ok(res, item, 'Cập nhật thành công.');
});

const remove = serializeWrite(async (req, res) => {
  const item = await Organization.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Không tìm thấy.');

  const childCount = await Organization.countDocuments({ parent: item._id });
  if (childCount > 0) {
    throw new ApiError(400, 'Vui lòng xoá hoặc chuyển cấp dưới trước khi xoá mục này.');
  }

  await item.deleteOne();
  await logAction(req, {
    action: 'delete',
    module: 'organization',
    targetId: req.params.id,
    description: `Xoá nhân sự "${item.fullName}"`,
  });
  ok(res, null, 'Đã xoá.');
});

module.exports = { adminList, publicTree, create, update, remove };
