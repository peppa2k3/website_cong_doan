const mongoose = require('mongoose');
const { sanitizeHtml } = require('../utils/sanitizeHtml');
const { webUrl } = require('../utils/newsLink');

const thumbnailLayoutSchema = new mongoose.Schema({
  fit: { type: String, enum: ['contain', 'cover'], default: 'contain', required: true },
  x: { type: Number, min: 0, max: 100, default: 50, required: true },
  y: { type: Number, min: 0, max: 100, default: 50, required: true },
  zoom: { type: Number, min: 100, max: 250, default: 100, required: true },
  showInArticle: { type: Boolean, default: true, required: true },
}, { _id: false });

const newsSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, index: true },
    previousSlugs: { type: [String], default: [], index: true },
    summary: { type: String, default: '', maxlength: 500 },
    content: { type: String, set: sanitizeHtml, default: '', required() { return !this.sourceUrl && !this.facebookEmbed; } },
    facebookEmbed: { type: String, trim: true, maxlength: 8192 },
    sourceName: { type: String, trim: true },
    sourceUrl: { type: String, trim: true, validate: { validator: v => !v || !!webUrl(v), message: 'Liên kết nguồn không hợp lệ.' } },
    sourcePublishedAt: { type: Date },
    thumbnail: { type: String, default: '' },
    thumbnailLayout: { type: thumbnailLayoutSchema, default: () => ({}), required: true },
    // Gộp 3 mục menu (Tin tức / Thông báo nổi bật / Hoạt động truyền thông) vào 1 collection
    category: {
      type: String,
      enum: ['tin_tuc', 'thong_bao', 'hoat_dong', 'tuyen_truyen', 'cham_lo', 'the_thao', 'thi_dua'],
      default: 'tin_tuc',
      index: true,
    },
    tags: [{ type: String, trim: true }],
    status: { type: String, enum: ['draft', 'published'], default: 'draft', index: true },
    displayOrder: {
      type: Number,
      default: null,
      validate: {
        validator: (value) => value === null || (Number.isSafeInteger(value) && value > 0),
        message: 'Thứ tự hiển thị phải là số nguyên dương.',
      },
    },
    isPinned: { type: Boolean, default: false }, // ghim ở trang chủ / "thông báo mới"
    isFeatured: { type: Boolean, default: false }, // tin nổi bật
    attachments: [
      {
        name: String,
        url: String,
        size: Number,
      },
    ],
    galleryImages: [{ type: String }], // ảnh minh hoạ cho hoạt động truyền thông
    views: { type: Number, default: 0 },
    author: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    publishedAt: { type: Date },
  },
  { timestamps: true }
);

newsSchema.index({ title: 'text', summary: 'text', content: 'text', tags: 'text' });
newsSchema.index({ status: 1, displayOrder: -1, publishedAt: -1, _id: -1 });

module.exports = mongoose.model('News', newsSchema);
