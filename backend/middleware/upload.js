const multer = require('multer');
const path = require('node:path');
const fs = require('node:fs');
const fsp = require('node:fs/promises');
const crypto = require('node:crypto');
const ApiError = require('../utils/ApiError');
const { privateRoot, privateDocuments } = require('../utils/privateFiles');
const { maxUploadBytes } = require('../config/upload');

const BASE_UPLOAD_DIR = path.join(__dirname, '..', 'uploads');
const IMAGE_TYPES = ['.jpg', '.jpeg', '.png', '.webp', '.gif'];
const DOCUMENT_TYPES = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.zip', '.rar'];
const VIDEO_TYPES = ['.mp4', '.mov', '.webm'];
const staging = path.join(privateRoot, 'staging');
fs.mkdirSync(staging, { recursive: true });
for (const dir of [privateDocuments, path.join(BASE_UPLOAD_DIR, 'images'), path.join(BASE_UPLOAD_DIR, 'media')]) fs.mkdirSync(dir, { recursive: true });
const storage = multer.diskStorage({
  destination: staging,
  filename: (_req, file, cb) => cb(null, Date.now() + '-' + crypto.randomBytes(12).toString('hex') + path.extname(file.originalname).toLowerCase()),
});

function matchesSignature(ext, b) {
  const hex = b.toString('hex');
  const ascii = (start, end) => b.toString('ascii', start, end);
  if (ext === '.jpg' || ext === '.jpeg') return hex.startsWith('ffd8ff');
  if (ext === '.png') return hex.startsWith('89504e470d0a1a0a');
  if (ext === '.gif') return ['GIF87a', 'GIF89a'].includes(ascii(0, 6));
  if (ext === '.webp') return ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP';
  if (ext === '.pdf') return ascii(0, 5) === '%PDF-';
  if (['.doc', '.xls', '.ppt'].includes(ext)) return hex.startsWith('d0cf11e0a1b11ae1');
  if (['.docx', '.xlsx', '.pptx', '.zip'].includes(ext)) return /^504b(?:0304|0506|0708)/.test(hex);
  if (ext === '.rar') return hex.startsWith('526172211a0700') || hex.startsWith('526172211a070100');
  if (ext === '.webm') return hex.startsWith('1a45dfa3');
  if (ext === '.mp4' || ext === '.mov') return ascii(4, 8) === 'ftyp';
  return false;
}

async function cleanup(files) { await Promise.all(files.map(f => fsp.unlink(f.path).catch(() => {}))); }

function makeUploader(exts, destination, maxSize) {
  const upload = multer({
    storage,
    fileFilter: (_req, file, cb) => {
      const ext = path.extname(file.originalname).toLowerCase();
      if (!exts.includes(ext)) return cb(new ApiError(400, 'Định dạng file không được hỗ trợ.'));
      cb(null, true);
    },
    limits: { fileSize: maxSize, files: 5, fields: 30, fieldSize: 2 * 1024 * 1024, parts: 40 },
  });
  function wrap(middleware) {
    return (req, res, next) => middleware(req, res, async err => {
      const files = req.file ? [req.file] : (req.files || []);
      if (err) { await cleanup(files); return next(err); }
      try {
        for (const f of files) {
          const handle = await fsp.open(f.path, 'r');
          const bytes = Buffer.alloc(32);
          let read;
          try { read = await handle.read(bytes, 0, bytes.length, 0); } finally { await handle.close(); }
          if (!matchesSignature(path.extname(f.filename), bytes.subarray(0, read.bytesRead))) {
            throw new ApiError(400, 'Nội dung tệp không khớp định dạng.');
          }
        }
        for (const f of files) {
          const target = path.join(destination, f.filename);
          // The two Docker volumes can be on different filesystems.
          try { await fsp.rename(f.path, target); }
          catch (moveError) {
            if (moveError.code !== 'EXDEV') throw moveError;
            await fsp.copyFile(f.path, target, fs.constants.COPYFILE_EXCL);
            await fsp.unlink(f.path).catch(() => {});
          }
          f.path = target;
          f.destination = destination;
        }
        res.once('finish', () => { if (res.statusCode >= 400) void cleanup(files); });
        next();
      } catch (e) { await cleanup(files); next(e); }
    });
  }
  return { single: field => wrap(upload.single(field)), array: (field, max) => wrap(upload.array(field, max)) };
}

const uploadImage = makeUploader(IMAGE_TYPES, path.join(BASE_UPLOAD_DIR, 'images'), maxUploadBytes);
const uploadDocument = makeUploader([...DOCUMENT_TYPES, ...IMAGE_TYPES], privateDocuments, maxUploadBytes);
const uploadMedia = makeUploader(IMAGE_TYPES, path.join(BASE_UPLOAD_DIR, 'media'), maxUploadBytes);
const uploadVideo = makeUploader(VIDEO_TYPES, path.join(BASE_UPLOAD_DIR, 'media'), maxUploadBytes * 4);

module.exports = { uploadImage, uploadDocument, uploadMedia, uploadVideo, BASE_UPLOAD_DIR, matchesSignature };
