const fs = require('node:fs/promises');
const path = require('node:path');
const ApiError = require('./ApiError');

const privateRoot = path.resolve(process.env.PRIVATE_UPLOAD_DIR || path.join(__dirname, '..', 'private-uploads'));
const publicRoot = path.join(__dirname, '..', 'uploads');
if (privateRoot === publicRoot || privateRoot.startsWith(publicRoot + path.sep)) throw new Error('PRIVATE_UPLOAD_DIR must not be inside public uploads');
const privateDocuments = path.join(privateRoot, 'documents');
const legacyDocuments = path.join(__dirname, '..', 'uploads', 'documents');

// Old records remain usable through the authorized endpoint, but never static.
function storedDocumentPath(value) {
  if (typeof value !== 'string') throw new ApiError(404, 'Không tìm thấy tệp.');
  const match = /^\/(private-uploads|uploads)\/documents\/([a-zA-Z0-9_-]+\.[a-zA-Z0-9]+)$/.exec(value);
  if (!match) throw new ApiError(404, 'Không tìm thấy tệp.');
  return path.join(match[1] === 'private-uploads' ? privateDocuments : legacyDocuments, match[2]);
}

async function sendDocument(res, value, originalName) {
  const filename = storedDocumentPath(value);
  try {
    const stat = await fs.lstat(filename);
    if (!stat.isFile() || stat.isSymbolicLink()) throw new Error('not a file');
  } catch { throw new ApiError(404, 'Không tìm thấy tệp.'); }
  res.set({
    'Cache-Control': 'private, no-store',
    'Content-Type': 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Content-Security-Policy': "sandbox; default-src 'none'",
  });
  res.download(filename, path.basename(String(originalName || 'download')), { dotfiles: 'deny' });
}

function documentView(item, isPublic = false) {
  const obj = item.toObject ? item.toObject() : { ...item };
  if (obj.fileUrl) obj.fileUrl = '/api/' + (isPublic ? 'public/' : '') + 'documents/' + obj._id + '/file';
  return obj;
}

function feedbackView(item) {
  const obj = item.toObject ? item.toObject() : { ...item };
  delete obj.lookupPinHash;
  if (obj.attachments) obj.attachments = obj.attachments.map((file, i) => ({
    name: file.name,
    size: file.size,
    url: '/api/feedback/' + obj._id + '/attachments/' + i,
  }));
  return obj;
}

module.exports = { privateRoot, privateDocuments, storedDocumentPath, sendDocument, documentView, feedbackView };
