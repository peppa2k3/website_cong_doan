const http = require('node:http');
const https = require('node:https');
const dns = require('node:dns');
const net = require('node:net');
const ipaddr = require('ipaddr.js');
const { Parser } = require('htmlparser2');
const ApiError = require('./ApiError');

function webUrl(value, base) {
  if (typeof value !== 'string' || !value.trim()) return null;
  try {
    const url = new URL(value, base);
    if (['https:', 'http:'].includes(url.protocol) && !url.username && !url.password) return url;
  } catch { /* Invalid or incomplete URL. */ }
  return null;
}

function isPublic(address) {
  const ip = ipaddr.parse(address);
  if (ip.kind() === 'ipv6' && !ip.match(ipaddr.parse('2000::'), 3)) return false;
  return ip.range() === 'unicast';
}

// Return the checked address directly to the socket, including on redirects.
function lookup(host, options, callback) {
  dns.lookup(host, { all: true, verbatim: false }, (err, records) => {
    if (err) return callback(err);
    const addresses = records.filter(r => !options.family || r.family === options.family);
    if (!addresses.length || !records.every(r => isPublic(r.address))) {
      return callback(new ApiError(400, 'Chỉ hỗ trợ địa chỉ web công khai.'));
    }
    if (options.all) return callback(null, addresses);
    callback(null, addresses[0].address, addresses[0].family);
  });
}

async function fetchArticle(value) {
  let url = webUrl(value);
  const signal = AbortSignal.timeout(12000);
  for (let hop = 0; hop <= 5; hop++) {
    const host = url?.hostname.replace(/^\[|\]$/g, '');
    if (!url || url.port || (net.isIP(host) && !isPublic(host))) {
      throw new ApiError(400, 'Vui lòng nhập URL HTTP hoặc HTTPS công khai dùng cổng chuẩn.');
    }
    const client = url.protocol === 'https:' ? https : http;
    const res = await new Promise((resolve, reject) => {
      client.get(url, { agent: false, lookup, signal, headers: { Accept: 'text/html, application/xhtml+xml' } }, resolve)
        .on('error', reject);
    });
    try {
      if ([301, 302, 303, 307, 308].includes(res.statusCode)) {
        url = webUrl(res.headers.location, url);
        continue;
      }
      const type = res.headers['content-type'] || '';
      if (res.statusCode !== 200 || !/^(text\/html|application\/xhtml\+xml)\b/i.test(type)) {
        throw new ApiError(422, 'Trang nguồn không trả về bài viết HTML.');
      }
      const chunks = [];
      let size = 0;
      for await (const chunk of res) {
        size += chunk.length;
        if (size > 3 * 1024 * 1024) throw new ApiError(422, 'Trang nguồn quá lớn.');
        chunks.push(chunk);
      }
      const charset = /charset=["']?([\w-]+)/i.exec(type)?.[1] || 'utf-8';
      return extractMetadata(new TextDecoder(charset).decode(Buffer.concat(chunks)), url);
    } finally {
      res.destroy();
    }
  }
  throw new ApiError(422, 'Trang nguồn chuyển hướng quá nhiều lần.');
}

function extractMetadata(html, url) {
  const meta = new Map();
  let title = '', inTitle = false, published = '';
  const parser = new Parser({
    onopentag(tag, attrs) {
      if (tag === 'title') inTitle = true;
      const key = (attrs.property || attrs.name || attrs.itemprop || '').toLowerCase();
      if (tag === 'meta' && key && attrs.content?.trim() && !meta.has(key)) meta.set(key, attrs.content.trim());
      if (tag === 'time' && !published && (!key || key === 'datepublished')) published = attrs.datetime || '';
    },
    ontext(text) { if (inTitle) title += text; },
    onclosetag(tag) { if (tag === 'title') inTitle = false; },
  });
  parser.end(html);
  const date = meta.get('article:published_time') || meta.get('datepublished') || published;
  const originalDate = /^\d{4}-\d{2}-\d{2}/.exec(date)?.[0];
  return {
    title: meta.get('og:title') || meta.get('twitter:title') || title.trim(),
    summary: (meta.get('og:description') || meta.get('description') || meta.get('twitter:description') || '').slice(0, 500),
    thumbnail: webUrl(meta.get('og:image') || meta.get('twitter:image'), url)?.href || '',
    sourceName: meta.get('og:site_name') || url.hostname,
    sourceUrl: url.href,
    sourcePublishedAt: originalDate && Number.isFinite(Date.parse(originalDate)) ? originalDate : '',
  };
}

module.exports = { fetchArticle, extractMetadata, webUrl };
