const asyncHandler = require('../middleware/asyncHandler');
const { ok } = require('../utils/response');
const News = require('../models/News');
const Document = require('../models/Document');
const Feedback = require('../models/Feedback');
const Faq = require('../models/Faq');
const User = require('../models/User');
const Media = require('../models/Media');
const AuditLog = require('../models/AuditLog');
const { PERMISSIONS } = require('../config/permissions');

const stats = asyncHandler(async (req, res) => {
  const has = (...permissions) => permissions.some(p => req.userPermissions.includes(p));
  const canFeedback = has(PERMISSIONS.FEEDBACK_VIEW, PERMISSIONS.FEEDBACK_MANAGE);
  const canAudit = has(PERMISSIONS.AUDITLOG_VIEW);
  const canUsers = req.user.role?.key === 'superadmin' && has(PERMISSIONS.USER_VIEW, PERMISSIONS.USER_MANAGE);
  const canNews = has(PERMISSIONS.NEWS_VIEW, PERMISSIONS.NEWS_MANAGE);
  const canDocs = has(PERMISSIONS.DOCUMENT_VIEW, PERMISSIONS.DOCUMENT_MANAGE);
  const canFaq = has(PERMISSIONS.FAQ_MANAGE);
  const canMedia = has(PERMISSIONS.MEDIA_MANAGE);
  const [
    newsPublished,
    newsDraft,
    documentCount,
    feedbackByStatus,
    feedbackByType,
    faqPending,
    userCount,
    mediaCount,
    recentFeedback,
    recentLogs,
    newsViewsAgg,
  ] = await Promise.all([
    News.countDocuments({ status: 'published' }),
    canNews ? News.countDocuments({ status: 'draft' }) : null,
    canDocs ? Document.countDocuments() : null,
    canFeedback ? Feedback.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }]) : [],
    canFeedback ? Feedback.aggregate([{ $group: { _id: '$type', count: { $sum: 1 } } }]) : [],
    canFaq ? Faq.countDocuments({ status: 'cho_duyet' }) : null,
    canUsers ? User.countDocuments() : null,
    canMedia ? Media.countDocuments() : null,
    canFeedback ? Feedback.find().sort({ createdAt: -1 }).limit(6).select('type title status createdAt') : [],
    canAudit ? AuditLog.find().sort({ createdAt: -1 }).limit(10).select('userName description action module createdAt') : [],
    News.aggregate([{ $group: { _id: null, totalViews: { $sum: '$views' } } }]),
  ]);

  const feedbackStatusMap = { moi: 0, dang_xu_ly: 0, da_xu_ly: 0, da_dong: 0 };
  feedbackByStatus.forEach((s) => {
    feedbackStatusMap[s._id] = s.count;
  });

  const feedbackTypeMap = { gop_y: 0, phan_anh: 0, to_cao: 0 };
  feedbackByType.forEach((s) => {
    feedbackTypeMap[s._id] = s.count;
  });

  ok(res, {
    news: { published: newsPublished, draft: newsDraft },
    documentCount,
    feedback: canFeedback ? { byStatus: feedbackStatusMap, byType: feedbackTypeMap, total: Object.values(feedbackStatusMap).reduce((a, b) => a + b, 0) } : null,
    faqPending,
    userCount,
    mediaCount,
    totalNewsViews: newsViewsAgg[0]?.totalViews || 0,
    recentFeedback: canFeedback ? recentFeedback : null,
    recentLogs: canAudit ? recentLogs : null,
  });
});

module.exports = { stats };
