const { sanitizeHtml, safeNews } = require('../utils/sanitizeHtml');
const { pagination, textQuery } = require('../utils/validation');
const asyncHandler = require('../middleware/asyncHandler');
const ApiError = require('../utils/ApiError');
const { ok, paginated, uniqueSlug } = require('../utils/response');
const { logAction } = require('../middleware/auditLogger');
const News = require('../models/News');
const { fetchArticle } = require('../utils/newsLink');

const linkPreview = asyncHandler(async (req, res) => {
  try {
    ok(res, await fetchArticle(req.body.url));
  } catch (err) {
    if (err instanceof ApiError) throw err;
    throw new ApiError(422, 'Không thể đọc trang nguồn. Vui lòng kiểm tra liên kết và thử lại.');
  }
});

// ---------- ADMIN ----------

// GET /api/news (admin - xem cả draft)
const adminList = asyncHandler(async (req, res) => {
  const { page, limit } = pagination(req.query, 20);
  const { search = '', category = '', status = '' } = req.query;
  const query = {};
  if (search) query.$text = { $search: textQuery(search) };
  if (category) query.category = category;
  if (status) query.status = status;

  const [items, total] = await Promise.all([
    News.find(query)
      .populate('author', 'fullName')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    News.countDocuments(query),
  ]);

  paginated(res, { items: items.map(safeNews), total, page, limit });
});

const adminGet = asyncHandler(async (req, res) => {
  const item = await News.findById(req.params.id).populate('author', 'fullName');
  if (!item) throw new ApiError(404, 'Không tìm thấy tin.');
  ok(res, safeNews(item));
});

const create = asyncHandler(async (req, res) => {
  const { title, summary, content, thumbnail, category, tags, status, isPinned, isFeatured, galleryImages } =
    req.body;
  const { sourceName, sourceUrl, sourcePublishedAt } = req.body;
  const { facebookEmbed, displayOrder } = req.body;
  if (!title || (!content && !sourceUrl && !facebookEmbed)) throw new ApiError(400, 'Vui lòng nhập tiêu đề và nội dung, mã nhúng hoặc liên kết nguồn.');

  const slug = await uniqueSlug(News, title);

  const item = await News.create({
    title,
    slug,
    facebookEmbed,
    displayOrder,
    summary,
    sourceName,
    sourceUrl,
    sourcePublishedAt,
    content: sanitizeHtml(content),
    thumbnail,
    thumbnailLayout: req.body.thumbnailLayout,
    category,
    tags,
    status: status || 'draft',
    isPinned: !!isPinned,
    isFeatured: !!isFeatured,
    galleryImages,
    author: req.user._id,
    publishedAt: status === 'published' ? new Date() : null,
  });

  await logAction(req, { action: 'create', module: 'news', targetId: item._id, description: `Tạo tin "${title}"` });
  ok(res, safeNews(item), 'Tạo tin thành công.', 201);
});

const update = asyncHandler(async (req, res) => {
  const item = await News.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Không tìm thấy tin.');

  const previousTitle = item.title;
  const fields = [
    'title',
    'summary',
    'sourceName',
    'sourceUrl',
    'sourcePublishedAt',
    'content',
    'facebookEmbed',
    'displayOrder',
    'thumbnail',
    'thumbnailLayout',
    'category',
    'tags',
    'status',
    'isPinned',
    'isFeatured',
    'galleryImages',
  ];
  fields.forEach((f) => {
    if (req.body[f] !== undefined) item[f] = f === 'content' ? sanitizeHtml(req.body[f]) : req.body[f];
  });

  if (req.body.title && req.body.title !== previousTitle) {
    const nextSlug = await uniqueSlug(News, req.body.title, item._id);
    if (nextSlug !== item.slug) {
      item.previousSlugs = [...new Set([...(item.previousSlugs || []), item.slug])].filter(s => s !== nextSlug);
      item.slug = nextSlug;
    }
  }

  if (req.body.status === 'published' && !item.publishedAt) {
    item.publishedAt = new Date();
  }

  await item.save();

  await logAction(req, { action: 'update', module: 'news', targetId: item._id, description: `Cập nhật tin "${item.title}"` });
  ok(res, safeNews(item), 'Cập nhật thành công.');
});

const remove = asyncHandler(async (req, res) => {
  const item = await News.findById(req.params.id);
  if (!item) throw new ApiError(404, 'Không tìm thấy tin.');
  await item.deleteOne();
  await logAction(req, { action: 'delete', module: 'news', targetId: req.params.id, description: `Xoá tin "${item.title}"` });
  ok(res, null, 'Đã xoá tin.');
});

// ---------- PUBLIC ----------

// GET /api/public/news
const publicList = asyncHandler(async (req, res) => {
  const { page, limit } = pagination(req.query, 8);
  const { category = '', search = '' } = req.query;
  const query = { status: 'published' };
  if (category) query.category = category;
  if (search) query.$text = { $search: textQuery(search) };

  const [items, total] = await Promise.all([
    News.find(query)
      .select('-content')
      .sort({ displayOrder: -1, publishedAt: -1, _id: -1 })
      .skip((page - 1) * limit)
      .limit(Number(limit)),
    News.countDocuments(query),
  ]);

  paginated(res, { items: items.map(safeNews), total, page, limit });
});

// GET /api/public/news/stats/summary
const publicStats = asyncHandler(async (_req, res) => {
  const viewsAgg = await News.aggregate([
    { $group: { _id: null, totalViews: { $sum: '$views' } } },
  ]);

  ok(res, { totalViews: viewsAgg[0]?.totalViews || 0 });
});
// GET /api/public/news/highlights (dùng cho trang chủ)
const publicHighlights = asyncHandler(async (req, res) => {
  const [pinned, featured, latestByCategory] = await Promise.all([
    News.find({ status: 'published', isPinned: true }).select('-content').sort({ publishedAt: -1 }).limit(5),
    News.find({ status: 'published', isFeatured: true }).select('-content').sort({ publishedAt: -1 }).limit(6),
    News.aggregate([
      { $match: { status: 'published' } },
      { $project: { content: 0, previousSlugs: 0 } },
      { $group: { _id: '$category', items: { $topN: { n: 4, sortBy: { publishedAt: -1, _id: -1 }, output: '$$ROOT' } } } },
      { $project: { category: '$_id', items: 1 } },
    ]),
  ]);

  ok(res, { pinned, featured, byCategory: latestByCategory.map(group => ({ ...group, items: group.items.map(safeNews) })) });
});

// GET /api/public/news/:slug
const publicGetBySlug = asyncHandler(async (req, res) => {
  const item = await News.findOneAndUpdate(
    { $or: [{ slug: req.params.slug }, { previousSlugs: req.params.slug }], status: 'published' },
    { $inc: { views: 1 } },
    { returnDocument: 'after' }
  ).populate('author', 'fullName');
  if (!item) throw new ApiError(404, 'Không tìm thấy tin tức.');

  const related = await News.find({
    category: item.category,
    _id: { $ne: item._id },
    status: 'published',
  })
    .select('-content')
    .sort({ publishedAt: -1 })
    .limit(4);

  ok(res, { item: safeNews(item), related: related.map(safeNews) });
});

module.exports = {
  linkPreview,
  adminList,
  adminGet,
  create,
  update,
  remove,
  publicList,
  publicHighlights,
  publicStats,
  publicGetBySlug,
};
