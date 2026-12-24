const xss = require('xss');
const sanitizeHtml = (value) => {
  if (typeof value !== 'string') return value;
  return xss(value, { stripIgnoreTag: true, stripIgnoreTagBody: ['script', 'style', 'iframe', 'object', 'embed', 'svg', 'math'] });
};
function safeNews(item) {
  const obj = item.toObject ? item.toObject() : { ...item };
  if ('content' in obj) obj.content = sanitizeHtml(obj.content);
  return obj;
}
module.exports = { sanitizeHtml, safeNews };
