const { test, before, after } = require('node:test');
const assert = require('node:assert/strict');
const crypto = require('node:crypto');
const os = require('node:os');
const path = require('node:path');
const fs = require('node:fs/promises');
const mongoose = require('mongoose');

const uri = process.env.TEST_MONGO_URI;
// A dedicated disposable database is always used, never the app's database.
if (!uri || !/^mongodb:\/\/(127\.0\.0\.1|localhost)(:\d+)?(?:\/)?$/.test(uri)) {
  throw new Error('Set TEST_MONGO_URI to a local test server, e.g. mongodb://127.0.0.1:27017');
}
process.env.JWT_ACCESS_SECRET = crypto.randomBytes(32).toString('hex');
process.env.JWT_REFRESH_SECRET = crypto.randomBytes(32).toString('hex');
process.env.NODE_ENV = 'test';
const Role = require('../models/Role');
const User = require('../models/User');
const Document = require('../models/Document');
const Feedback = require('../models/Feedback');
const News = require('../models/News');
const Banner = require('../models/Banner');
const Organization = require('../models/Organization');
const { DEFAULT_ROLES } = require('../config/permissions');
const password = 'DummyReview123!';
const roles = {}, accounts = {}, tokens = {}, cookies = {};
let server, base, temp, app, oldFiles = [];
let feedbackId, feedbackCode, draftId, oldDocumentId, newsId, oldNewsId;

async function call(method, route, who, body, headers = {}) {
  const h = { ...headers };
  if (who) h.Authorization = 'Bearer ' + tokens[who];
  let payload = body;
  if (body !== undefined && !(body instanceof FormData)) {
    h['Content-Type'] = 'application/json'; payload = JSON.stringify(body);
  }
  const response = await fetch(base + route, { method, headers: h, body: payload });
  const raw = await response.text();
  let json; try { json = JSON.parse(raw); } catch { json = raw; }
  return { status: response.status, json, cookie: response.headers.get('set-cookie')?.split(';')[0], headers: response.headers };
}
async function login(who, pass = password) {
  const r = await call('POST', '/api/auth/login', null, { username: who, password: pass });
  assert.equal(r.status, 200, JSON.stringify(r.json));
  tokens[who] = r.json.data.accessToken; cookies[who] = r.cookie;
  assert.ok(!r.json.data.user.sessionId && !r.json.data.user.refreshTokenHash && !r.json.data.user.password);
  return r;
}
function multipart(fields, key, name, type, content) {
  const f = new FormData(); Object.entries(fields).forEach(([k,v]) => f.append(k, v));
  if (key) f.append(key, new Blob([content], { type }), name);
  return f;
}
function status(r, expected) { assert.equal(r.status, expected, JSON.stringify(r.json)); return r.json.data; }
const pdf = '%PDF-1.4\n% Dummy test file\n';
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+l5r0AAAAASUVORK5CYII=', 'base64');

before(async () => {
  temp = await fs.mkdtemp(path.join(os.tmpdir(), 'union-security-'));
  process.env.PRIVATE_UPLOAD_DIR = temp;
  app = require('../app');
  await mongoose.connect(uri, { dbName: 'union_test_' + crypto.randomBytes(10).toString('hex'), serverSelectionTimeoutMS: 5000 });
  await Promise.all([Role.init(), User.init(), Document.init(), Feedback.init(), News.init(), Organization.init()]);
  for (const definition of DEFAULT_ROLES) roles[definition.key] = await Role.create(definition);
  for (const k of Object.keys(roles)) accounts[k] = await User.create({
    fullName: k, username: k, email: k + '@test.invalid', password, role: roles[k]._id
  });
  // Simulate a stale role in an existing database (seed wasn't run).
  await Role.updateOne({ _id: roles.union_admin._id }, { $addToSet: { permissions: { $each: ['user.view','user.manage'] } } });
  server = app.listen(0, '127.0.0.1');
  await new Promise(resolve => server.once('listening', resolve));
  base = 'http://127.0.0.1:' + server.address().port;
  for (const who of Object.keys(accounts)) await login(who);
});

after(async () => {
  if (server) await new Promise(resolve => server.close(resolve));
  if (mongoose.connection.readyState === 1) {
    assert.match(mongoose.connection.name, /^union_test_[a-f0-9]{20}$/);
    await mongoose.connection.dropDatabase();
  }
  await mongoose.disconnect();
  for (const file of oldFiles) await fs.unlink(file).catch(() => {});
  if (temp) await fs.rm(temp, { recursive: true, force: true });
});

test('RBAC and active superadmin protections', async t => {
  for (const [method, route, body] of [
    ['GET','/api/users'], ['GET','/api/users/roles/all'],
    ['POST','/api/users',{fullName:'unused'}],
    ['PUT','/api/users/' + accounts.union_admin._id,{role: roles.superadmin._id}],
    ['PUT','/api/users/' + accounts.superadmin._id + '/reset-password',{newPassword:'DummyReview456!'}],
    ['DELETE','/api/users/' + accounts.superadmin._id],
  ]) await t.test('stale union_admin denied ' + method + ' ' + route.replace(/[a-f0-9]{24}/g,'ID'), async () => status(await call(method,route,'union_admin',body),403));
  await t.test('editor/member blocked; superadmin allowed', async () => {
    status(await call('GET','/api/users','editor'),403);
    status(await call('GET','/api/users','member'),403);
    status(await call('GET','/api/users','superadmin'),200);
  });
  await t.test('no lock, demotion, deletion of system admin', async () => {
    const route = '/api/users/' + accounts.superadmin._id;
    status(await call('PUT',route,'superadmin',{isActive:false}),409);
    status(await call('PUT',route,'superadmin',{isActive:'false'}),400);
    status(await call('PUT',route,'superadmin',{role:roles.member._id}),409);
    status(await call('DELETE',route,'superadmin'),400);
    status(await call('GET','/api/users','superadmin'),200);
  });
});
test('private files, complaint verification, dashboard isolation', async t => {
  await t.test('new complaint requires PIN; attachment private', async () => {
    const fields = {type:'to_cao',title:'dummy complaint',content:'dummy details',submitterName:'Dummy',submitterEmployeeCode:'EMP01'};
    status(await call('POST','/api/public/feedback',null,fields),400);
    const data = status(await call('POST','/api/public/feedback',null,multipart({...fields,lookupPin:'123456'},'attachments','dummy.pdf','application/pdf',pdf)),201);
    feedbackCode=data.trackingCode;
    const db = await Feedback.findOne({trackingCode:feedbackCode}).select('+lookupPinHash');
    assert.ok(db.lookupPinHash && db.lookupPinHash !== '123456');
    feedbackId=db._id;
    status(await call('GET',db.attachments[0].url,null),404);
    status(await call('GET',db.attachments[0].url.replace('/private-uploads/','/uploads/'),null),404);
    const detail = status(await call('GET','/api/feedback/'+feedbackId,'union_admin'),200);
    assert.ok(!detail.lookupPinHash);
    status(await call('GET',detail.attachments[0].url,null),401);
    status(await call('GET',detail.attachments[0].url,'editor'),403);
    const file = await call('GET',detail.attachments[0].url,'union_admin');
    assert.equal(file.status,200); assert.equal(file.json,pdf);
    assert.match(file.headers.get('cache-control'),/no-store/);
  });
  await t.test('PIN gate, wrong PIN rejected and correct works', async () => {
    status(await call('POST','/api/public/feedback/track',null,{trackingCode:feedbackCode}),400);
    status(await call('POST','/api/public/feedback/track',null,{trackingCode:feedbackCode,lookupPin:'999999'}),404);
    const data = status(await call('POST','/api/public/feedback/track',null,{trackingCode:feedbackCode,lookupPin:'123456'}),200);
    assert.equal(data.title,'dummy complaint'); assert.ok(!data.lookupPinHash && !data.submitterEmployeeCode);
  });
  await t.test('legacy complaint requires employee code', async () => {
    const record=await Feedback.create({type:'gop_y',title:'Old dummy',content:'Old',trackingCode:'OLD-TEST-123456',submitterEmployeeCode:'EMP02'});
    status(await call('POST','/api/public/feedback/track',null,{trackingCode:record.trackingCode,lookupPin:'bad'}),404);
    status(await call('POST','/api/public/feedback/track',null,{trackingCode:record.trackingCode,lookupPin:'EMP02'}),200);
  });
  await t.test('editor dashboard does not leak feedback, audit or user stats', async () => {
    status(await call('GET','/api/feedback','editor'),403);
    const d=status(await call('GET','/api/dashboard/stats','editor'),200);
    assert.equal(d.feedback,null); assert.equal(d.recentFeedback,null); assert.equal(d.recentLogs,null); assert.equal(d.userCount,null);
    const permitted=status(await call('GET','/api/dashboard/stats','union_admin'),200);
    assert.ok(permitted.feedback.total>=1); assert.ok(permitted.recentFeedback.length);
    assert.ok(!JSON.stringify(permitted.recentFeedback).includes(feedbackCode));
  });
  await t.test('draft file blocked; publication enables it; unpublish revokes', async () => {
    const d=status(await call('POST','/api/documents','superadmin',multipart({title:'Draft dummy',status:'draft'},'file','dummy.pdf','application/pdf',pdf)),201);
    draftId=d._id;
    status(await call('GET',d.fileUrl,null),401);
    status(await call('GET',d.fileUrl,'superadmin'),200);
    const url='/api/public/documents/'+draftId+'/file';
    status(await call('GET',url,null),404);
    status(await call('PUT','/api/documents/'+draftId,'superadmin',{status:'published'}),200);
    const file=await call('GET',url,null); assert.equal(file.status,200); assert.equal(file.json,pdf);
    const list=status(await call('GET','/api/public/documents',null),200); assert.ok(list.some(row=>row.fileUrl===url));
    status(await call('PUT','/api/documents/'+draftId,'superadmin',{status:'draft'}),200);
    status(await call('GET',url,null),404);
  });
  await t.test('legacy raw upload link blocked and authorized route still works', async () => {
    const name='legacy-test-'+crypto.randomBytes(8).toString('hex')+'.pdf';
    const f=path.join(__dirname,'../uploads/documents',name); await fs.mkdir(path.dirname(f),{recursive:true}); await fs.writeFile(f,pdf);oldFiles.push(f);
    const d=await Document.create({title:'Legacy dummy',slug:'legacy-dummy',fileUrl:'/uploads/documents/'+name,fileName:name,status:'published'});oldDocumentId=d._id;
    status(await call('GET',d.fileUrl,null),404);
    status(await call('GET','/api/public/documents/'+d._id+'/file',null),200);
    status(await call('DELETE','/api/documents/'+d._id,'superadmin'),200);
    status(await call('GET','/api/public/documents/'+d._id+'/file',null),404);
  });
});
test('uploads, XSS, input checks and hierarchy', async t => {
  await t.test('member cannot upload and mismatched image rejected', async () => {
    const m=()=>multipart({},'image','dummy.png','image/png','not png');
    status(await call('POST','/api/uploads/image','member',m()),403);
    status(await call('POST','/api/uploads/image','editor',m()),400);
    const ok=status(await call('POST','/api/uploads/image','editor',multipart({},'image','dummy.png','image/png',png)),201);
    oldFiles.push(path.join(__dirname,'..',ok.url));
    status(await call('GET',ok.url,null),200);
  });
  await t.test('news image layout persists, defaults to no cropping and rejects invalid crops', async () => {
    const content = '<p><img src="/uploads/images/test.jpg" width="50%"></p>';
    const created = status(await call('POST', '/api/news', 'editor', {
      title: 'Image layout', content, thumbnail: '/uploads/images/test.jpg', status: 'published',
    }), 201);
    assert.equal(created.thumbnailLayout.fit, 'contain');
    const route = '/api/news/' + created._id;
    const layout = { fit: 'cover', x: 0, y: 75, zoom: 125, showInArticle: false };
    status(await call('PUT', route, 'editor', { thumbnailLayout: layout }), 200);
    for (const invalid of [{ x: 101 }, { y: -1 }, { zoom: 99 }, { fit: 'stretch' }]) {
      status(await call('PUT', route, 'editor', { thumbnailLayout: invalid }), 400);
    }
    const { item } = status(await call('GET', '/api/public/news/' + created.slug), 200);
    assert.deepEqual(item.thumbnailLayout, layout);
    assert.match(item.content, /width="50%"/);
    const list = status(await call('GET', '/api/public/news'), 200);
    assert.deepEqual(list.find(row => row._id === created._id).thumbnailLayout, layout);
    status(await call('DELETE', route, 'editor'), 200);
  });
  await t.test('sanitize new and legacy news and retain safe markup', async () => {
    const content='<p onclick="void(0)">Safe <strong>text</strong></p><script>bad()</script>';
    const r=status(await call('POST','/api/news','editor',{title:'Dummy news',content,status:'published'}),201);
    newsId=r._id;
    assert.match(r.content,/<strong>text<\/strong>/); assert.doesNotMatch(r.content,/onclick|<script|bad\(\)/);
    const legacy=await News.collection.insertOne({title:'Legacy XSS',slug:'legacy-xss',content,status:'published',category:'tin_tuc',publishedAt:new Date()}); oldNewsId=legacy.insertedId;
    const body=status(await call('GET','/api/public/news/legacy-xss',null),200); assert.doesNotMatch(body.item.content,/onclick|<script/);
    const edited=status(await call('PUT','/api/news/'+newsId,'editor',{title:'New dummy title'}),200);
    assert.notEqual(edited.slug,r.slug);
    const oldUrl=status(await call('GET','/api/public/news/'+r.slug,null),200); assert.equal(oldUrl.item.slug,edited.slug);
    status(await call('GET','/api/public/news/highlights',null),200);
  });
  await t.test('banner URLs, legacy position and article metadata parser', async () => {
    status(await call('POST','/api/banners','editor',multipart({title:'Bad link',linkUrl:'javascript:void(0)'},'image','pixel.png','image/png',png)),400);
    const b=status(await call('POST','/api/banners','editor',multipart({title:'Valid banner',linkUrl:'/tin-tuc',position:'popup'},'image','pixel.png','image/png',png)),201);
    oldFiles.push(path.join(__dirname,'..',b.imageUrl));
    const updated=status(await call('PUT','/api/banners/'+b._id,'editor',{title:'Legacy banner changed'}),200);
    assert.equal(updated.position,'popup');
    await Banner.updateOne({_id:b._id},{$set:{linkUrl:'javascript:void(0)'}});
    const rows=status(await call('GET','/api/banners','editor'),200);
    assert.equal(rows.find(x=>x._id===b._id).linkUrl,'');
    status(await call('POST','/api/news/link-preview','editor',{url:'http://127.0.0.1:27017/'}),400);
    const { extractMetadata }=require('../utils/newsLink');
    const meta=extractMetadata('<title>Dummy title</title><meta property="og:description" content="Dummy summary"><meta property="og:image" content="/logo.png">',new URL('https://example.invalid/test'));
    assert.equal(meta.title,'Dummy title'); assert.equal(meta.summary,'Dummy summary'); assert.equal(meta.thumbnail,'https://example.invalid/logo.png');
  });
  await t.test('activity category returns only matching articles', async () => {
    status(await call('POST','/api/news','editor',{title:'Activity test',content:'<p>Activity</p>',category:'hoat_dong',status:'published'}),201);
    const rows=status(await call('GET','/api/public/news?category=hoat_dong',null),200);
    assert.ok(rows.length > 0 && rows.every(x=>x.category==='hoat_dong'));
  });
  await t.test('pagination & malformed search', async () => {
    for(const q of ['limit=0','limit=101','limit=-1','page=1.5','page%5B%5D=1'])status(await call('GET','/api/public/news?'+q,null),400);
    status(await call('GET','/api/public/search?q%5B%5D=demo',null),400);
    status(await call('GET','/api/public/news?page=1&limit=2',null),200);
  });
  await t.test('organization rejects indirect cycles and missing parents', async () => {
    const a=status(await call('POST','/api/organizations','union_admin',{fullName:'A',position:'A'}),201);
    const b=status(await call('POST','/api/organizations','union_admin',{fullName:'B',position:'B',parent:a._id}),201);
    status(await call('PUT','/api/organizations/'+a._id,'union_admin',{parent:b._id}),400);
    status(await call('POST','/api/organizations','union_admin',{fullName:'C',position:'C',parent:new mongoose.Types.ObjectId().toString()}),400);
    const tree=status(await call('GET','/api/public/organizations',null),200);
    assert.equal(tree.length,1); assert.equal(tree[0].children.length,1);
  });
});
test('session revocation, rotate and replay protection', async t => {
  await t.test('one-time refresh, concurrent replay rejected', async () => {
    const old=cookies.editor;
    const pair=await Promise.all([call('POST','/api/auth/refresh',null,undefined,{Cookie:old}),call('POST','/api/auth/refresh',null,undefined,{Cookie:old})]);
    assert.deepEqual(pair.map(r=>r.status).sort(),[200,401]);
    const winner=pair.find(r=>r.status===200); cookies.editor=winner.cookie; tokens.editor=winner.json.data.accessToken;
    assert.notEqual(cookies.editor,old);
    status(await call('POST','/api/auth/refresh',null,undefined,{Cookie:old}),401);
  });
  await t.test('change password invalidates all previous tokens', async () => {
    const old=cookies.editor;
    status(await call('PUT','/api/auth/change-password','editor',{currentPassword:password,newPassword:'NewDummyReview456!'}),200);
    status(await call('GET','/api/auth/me','editor'),401);
    status(await call('POST','/api/auth/refresh',null,undefined,{Cookie:old}),401);
    await login('editor','NewDummyReview456!');
  });
  await t.test('admin reset and logout revoke current session', async () => {
    const old=cookies.editor;
    status(await call('PUT','/api/users/'+accounts.editor._id+'/reset-password','superadmin',{newPassword:'ResetDummyReview456!'}),200);
    status(await call('GET','/api/auth/me','editor'),401);
    status(await call('POST','/api/auth/refresh',null,undefined,{Cookie:old}),401);
    await login('editor','ResetDummyReview456!');
    const refreshed=cookies.editor;
    status(await call('POST','/api/auth/logout','editor'),200);
    status(await call('GET','/api/auth/me','editor'),401);
    status(await call('POST','/api/auth/refresh',null,undefined,{Cookie:refreshed}),401);
  });
});
