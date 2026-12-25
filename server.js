// QDayReady backend. Node 22.13+ and nothing else: no packages to install.
// Stores everything in one SQLite file, checks every read and write, and serves search-friendly pages.
const http = require('node:http'), fs = require('node:fs'), path = require('node:path'), crypto = require('node:crypto');
const { DatabaseSync } = require('node:sqlite');
const PORT = +process.env.PORT || 8080, DATA = process.env.DATA_DIR || path.join(__dirname, 'data'), PUB = path.join(__dirname, 'public'), MEDIA = path.join(DATA, 'media');
const SITE = (process.env.SITE_URL || `http://localhost:${PORT}`).replace(/\/$/, ''), HTTPS = SITE.startsWith('https:'), PROXY = process.env.TRUST_PROXY === '1';
fs.mkdirSync(MEDIA, { recursive: true });
const db = new DatabaseSync(path.join(DATA, 'qdayready.db'));
db.exec(`PRAGMA journal_mode=WAL; PRAGMA busy_timeout=4000;
CREATE TABLE IF NOT EXISTS docs(col TEXT, id TEXT, data TEXT NOT NULL, PRIMARY KEY(col,id));
CREATE TABLE IF NOT EXISTS users(uid TEXT PRIMARY KEY, email TEXT UNIQUE NOT NULL, name TEXT NOT NULL, salt TEXT NOT NULL, hash TEXT NOT NULL, created TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS sessions(token TEXT PRIMARY KEY, uid TEXT NOT NULL, expires INTEGER NOT NULL);`);
const q = Object.fromEntries(Object.entries({
  list: 'SELECT id,data FROM docs WHERE col=?', get: 'SELECT data FROM docs WHERE col=? AND id=?', put: 'INSERT INTO docs VALUES(?,?,?) ON CONFLICT(col,id) DO UPDATE SET data=excluded.data', del: 'DELETE FROM docs WHERE col=? AND id=?', count: 'SELECT count(*) n FROM docs WHERE col=?',
  userByEmail: 'SELECT * FROM users WHERE email=?', user: 'SELECT * FROM users WHERE uid=?', addUser: 'INSERT INTO users VALUES(?,?,?,?,?,?)', delUser: 'DELETE FROM users WHERE uid=?',
  addSess: 'INSERT INTO sessions VALUES(?,?,?)', sess: 'SELECT uid FROM sessions WHERE token=? AND expires>?', delSess: 'DELETE FROM sessions WHERE token=?', delSessAll: 'DELETE FROM sessions WHERE uid=?', prune: 'DELETE FROM sessions WHERE expires<?'
}).map(([k, s]) => [k, db.prepare(s)]));
const get = (c, id) => { const r = q.get.get(c, id); return r ? JSON.parse(r.data) : null; };
const list = c => Object.fromEntries(q.list.all(c).map(r => [r.id, JSON.parse(r.data)]));
const put = (c, id, d) => q.put.run(c, id, JSON.stringify(d));
const sha = s => crypto.createHash('sha256').update(s).digest('hex');
const scrypt = (p, salt) => new Promise((ok, no) => crypto.scrypt(p, salt, 64, { N: 32768, r: 8, p: 1, maxmem: 96 << 20 }, (e, h) => e ? no(e) : ok(h.toString('hex'))));
const err = (code, m) => Object.assign(Error(m), { code });
const nowIso = () => new Date().toISOString();

// First run: launch edition and the first administrator.
if (!q.count.get('sections').n) { const s = JSON.parse(fs.readFileSync(path.join(PUB, 'seed.json'))); for (const c in s) for (const id in s[c]) put(c, id, s[c][id]); console.log('Loaded the launch edition.'); }
async function firstAdmin() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase(), pass = process.env.ADMIN_PASSWORD || '';
  if (!email) { if (!Object.values(list('memberships')).some(m => m.role === 'Administrator')) console.log('No administrator yet. Set ADMIN_EMAIL and ADMIN_PASSWORD, then restart.'); return; }
  if (q.userByEmail.get(email)) return; if (pass.length < 12) { console.error('ADMIN_PASSWORD must be at least 12 characters.'); process.exit(1); }
  const uid = await addUser(email, process.env.ADMIN_NAME || 'Administrator', pass); put('memberships', uid, { role: 'Administrator', status: 'active' }); console.log('Created administrator ' + email);
}
async function addUser(email, name, pass) { const uid = 'u' + crypto.randomBytes(9).toString('hex'), salt = crypto.randomBytes(16).toString('hex'); q.addUser.run(uid, email, name, salt, await scrypt(pass, salt), nowIso()); put('submissions', uid, { profile: { name, email, joinedAt: nowIso(), newsletter: false } }); return uid; }

// Scheduled stories go live on time, whether or not anyone is logged in.
setInterval(() => { try { q.prune.run(Date.now()); for (const [id, a] of Object.entries(list('drafts'))) if (a.status === 'scheduled' && a.publishedAt <= nowIso()) { put('articles', id, { ...a, status: 'published' }); q.del.run('drafts', id); } } catch (e) { console.error(e); } }, 20000).unref();

// Who may do what. Visitors and members only ever touch their own submissions document.
const PUBLIC = ['articles', 'sections', 'issues', 'site', 'comments'], STAFF = ['drafts', 'submissions', 'desk', 'memberships', 'media', 'revisions', 'log'];
const secret = (() => { const f = path.join(DATA, 'secret'); if (!fs.existsSync(f)) fs.writeFileSync(f, crypto.randomBytes(32).toString('hex'), { mode: 0o600 }); return fs.readFileSync(f, 'utf8'); })();
const sign = v => v + '.' + crypto.createHmac('sha256', secret).update(v).digest('hex').slice(0, 40);
const unsign = s => { const v = String(s || '').split('.')[0], a = Buffer.from(sign(v)), b = Buffer.from(String(s || '')); return v && a.length === b.length && crypto.timingSafeEqual(a, b) ? v : null; };
const cookies = r => Object.fromEntries((r.headers.cookie || '').split(/;\s*/).filter(Boolean).map(c => { const i = c.indexOf('='); return [c.slice(0, i), c.slice(i + 1)]; }));
const cookie = (n, v, age) => `${n}=${v}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${age}${HTTPS ? '; Secure' : ''}`;
function whoIs(req, res) {
  const c = cookies(req), s = c.qs && q.sess.get(sha(c.qs), Date.now()), u = s && q.user.get(s.uid);
  if (u) { const m = get('memberships', u.uid) || {}; const ok = m.status !== 'suspended'; return { uid: u.uid, account: { name: u.name, email: u.email }, blocked: !ok, isAdmin: ok && m.role === 'Administrator', canEdit: ok && ['Administrator', 'Editor'].includes(m.role) }; }
  let v = unsign(c.qv); if (!v) { v = 'v' + crypto.randomBytes(12).toString('hex'); res.appendHeader('set-cookie', cookie('qv', sign(v), 31536000)); }
  return { uid: v, account: null, isAdmin: false, canEdit: false };
}
const hits = new Map(); setInterval(() => hits.clear(), 3600e3).unref();
const limit = (req, k, n) => { const ip = PROXY ? String(req.headers['x-forwarded-for'] || '').split(',').pop().trim() || req.socket.remoteAddress : req.socket.remoteAddress; const key = k + ip, c = (hits.get(key) || 0) + 1; hits.set(key, c); if (c > n) throw err(429, 'Too many tries. Please wait an hour and try again.'); };

// Shape checks. Anything not listed here is dropped.
const T = n => v => { if (typeof v !== 'string') throw err(400, 'Unexpected value.'); return v.replace(/\u0000/g, '').slice(0, n); };
const Mail = v => { v = T(160)(v).trim(); if (v && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) throw err(400, 'That email address doesn’t look right.'); return v; };
const Rate = v => { if (![1, 2, 3, 4, 5].includes(v)) throw err(400, 'Ratings run from 1 to 5.'); return v; };
const KINDS = { comment: [{ articleId: T(80), name: T(80), body: T(3000) }, { parent: T(40) }], contact: [{ name: T(100), email: Mail, topic: T(60), message: T(5000) }, { org: T(120) }], feedback: [{ rating: Rate }, { articleId: T(80), area: T(60), level: T(30), message: T(3000), email: Mail }], subscribe: [{ email: Mail }, {}] };
const PROFILE = { name: T(80), email: Mail, org: T(120), job: T(60), newsletter: v => !!v, interests: v => (Array.isArray(v) ? v : []).slice(0, 20).map(T(40)), joinedAt: T(30) };
const shape = (o, need, may = {}) => { const r = {}; for (const k in need) { if (o[k] === undefined || o[k] === '') throw err(400, 'Please fill in every required field.'); r[k] = need[k](o[k]); } for (const k in may) if (o[k] !== undefined) r[k] = may[k](o[k]); return r; };
function visitorWrite(me, body, method) {
  if (me.blocked) throw err(403, 'This account is suspended.');
  const cur = get('submissions', me.uid) || {}, out = { ...cur, items: { ...cur.items } };
  if (method === 'DELETE') { q.del.run('submissions', me.uid); if (me.account) { q.delSessAll.run(me.uid); q.delUser.run(me.uid); q.del.run('memberships', me.uid); } return; }
  if (method !== 'PATCH') throw err(403, 'Not allowed.');
  if (body.profile) { if (!me.account) throw err(403, 'Sign in first.'); out.profile = { ...cur.profile, ...shape(body.profile, { name: PROFILE.name }, PROFILE), email: me.account.email, joinedAt: cur.profile?.joinedAt || nowIso() }; }
  for (const [id, i] of Object.entries(body.items || {})) {
    if (!/^[a-z0-9]{8,40}$/.test(id) || cur.items?.[id]) throw err(400, 'Could not accept that.'); const k = Object.hasOwn(KINDS, i?.type) && KINDS[i.type]; if (!k) throw err(400, 'Could not accept that.');
    const d = shape(i, ...k); if (i.type === 'comment') { const a = get('articles', d.articleId); if (!a || a.allowComments === false) throw err(400, 'Comments are closed on this story.'); }
    out.items[id] = { ...d, type: i.type, at: nowIso() };
  }
  if (Object.keys(out.items).length > 500) throw err(429, 'That’s a lot of messages. Please email the editors instead.');
  put('submissions', me.uid, out);
}
const merge = (a, b) => { const o = { ...a }; for (const k of Object.keys(b)) if (k !== '__proto__') o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? merge(o[k], b[k]) : b[k]; return o; };

const read = (req, max) => new Promise((ok, no) => { const b = []; let n = 0; req.on('data', c => { n += c.length; if (n > max) { no(err(413, 'That is too large.')); req.destroy(); } else b.push(c); }); req.on('end', () => ok(Buffer.concat(b))); req.on('error', no); });
const json = async req => { try { const j = JSON.parse(await read(req, 400e3)); if (!j || typeof j !== 'object' || Array.isArray(j)) throw 0; return j; } catch (e) { throw e.code ? e : err(400, 'Could not read that.'); } };
const send = (res, code, body, type = 'application/json', h = {}) => { res.writeHead(code, { 'content-type': type + (/text|json|xml|javascript/.test(type) ? '; charset=utf-8' : ''), ...h }); res.end(typeof body === 'object' && !Buffer.isBuffer(body) ? JSON.stringify(body) : body); };
const MAGIC = [['image/png', 'png', b => b.readUInt32BE(0) === 0x89504e47], ['image/jpeg', 'jpg', b => b[0] === 0xff && b[1] === 0xd8], ['image/gif', 'gif', b => b.toString('latin1', 0, 4) === 'GIF8'], ['image/webp', 'webp', b => b.toString('latin1', 8, 12) === 'WEBP']];
const publicArticles = () => Object.fromEntries(Object.entries(list('articles')).filter(([, a]) => a.status === 'published' && a.publishedAt <= nowIso()));

async function api(req, res, url) {
  const m = req.method, parts = url.pathname.split('/').slice(2).map(decodeURIComponent), me = whoIs(req, res);
  if (m !== 'GET' && req.headers['x-qdr'] !== '1') throw err(403, 'Not allowed.'); // a custom header other sites cannot send, so no cross-site posts
  if (parts[0] === 'session') return send(res, 200, me);
  if (parts[0] === 'signup' && m === 'POST') {
    limit(req, 'signup', 10); const b = await json(req), email = Mail(b.email || '').toLowerCase(), name = T(80)(b.name || '').trim(), pass = String(b.password || '');
    if (!email || !name) throw err(400, 'Please fill in every field.'); if (pass.length < 10 || pass.length > 200) throw err(400, 'Use a password of at least 10 characters.');
    if (q.userByEmail.get(email)) throw err(409, 'That email already has an account. Try signing in.');
    return login(res, await addUser(email, name, pass));
  }
  if (parts[0] === 'login' && m === 'POST') {
    limit(req, 'login', 20); const b = await json(req), u = q.userByEmail.get(String(b.email || '').trim().toLowerCase()), h = await scrypt(String(b.password || '').slice(0, 200), u?.salt || 'none');
    if (!u || !crypto.timingSafeEqual(Buffer.from(h), Buffer.from(u.hash))) throw err(401, 'That email and password don’t match.'); return login(res, u.uid);
  }
  if (parts[0] === 'logout' && m === 'POST') { const t = cookies(req).qs; if (t) q.delSess.run(sha(t)); res.appendHeader('set-cookie', cookie('qs', '', 0)); return send(res, 200, {}); }
  if (parts[0] === 'media' && m === 'POST') {
    if (!me.canEdit) throw err(403, 'Editors only.'); const b = await read(req, 8.5e6), k = b.length > 12 && MAGIC.find(x => x[2](b)); if (!k) throw err(400, 'Use a PNG, JPEG, WebP or GIF picture.');
    const f = crypto.randomBytes(12).toString('hex') + '.' + k[1]; fs.writeFileSync(path.join(MEDIA, f), b); return send(res, 200, { url: '/media/' + f });
  }
  if (parts[0] === 'c' && m === 'GET') { const c = parts[1]; if (c === 'mine') return send(res, 200, get('submissions', me.uid) || {}); if (c === 'articles') return send(res, 200, publicArticles()); if (PUBLIC.includes(c) || (me.canEdit && STAFF.includes(c))) return send(res, 200, list(c)); throw err(403, 'Editors only.'); }
  if (parts[0] === 'd' && parts.length === 3 && ['PUT', 'PATCH', 'DELETE'].includes(m)) {
    const [, c, id] = parts; if (!/^[\w.-]{1,120}$/.test(id)) throw err(400, 'Bad address.');
    if (c === 'files' && m === 'DELETE' && me.canEdit) { if (/^[a-f0-9]{24}\.\w+$/.test(id)) fs.rmSync(path.join(MEDIA, id), { force: true }); return send(res, 200, {}); }
    if (c === 'submissions' && id === me.uid && m !== 'PUT') { if (m === 'PATCH') limit(req, 'send', 40); visitorWrite(me, m === 'DELETE' ? {} : await json(req), m); return send(res, 200, {}); }
    if (!me.canEdit || ![...PUBLIC, ...STAFF].includes(c)) throw err(403, 'Editors only.');
    if (c === 'memberships') { const target = get(c, id) || {}; if (!me.isAdmin && target.role === 'Administrator') throw err(403, 'Only an Administrator can do that.'); if (id === me.uid) throw err(403, 'You can’t change your own role or status.'); }
    if (c === 'submissions' && !me.isAdmin && get('memberships', id)?.role === 'Administrator') throw err(403, 'Only an Administrator can do that.');
    if (m === 'DELETE') { q.del.run(c, id); if (c === 'submissions') { q.delSessAll.run(id); q.delUser.run(id); } return send(res, 200, {}); }
    const b = await json(req), old = get(c, id); let d = m === 'PATCH' ? merge(old || {}, b) : b;
    if (c === 'memberships' && !me.isAdmin && (d.role || 'Reader') !== (old?.role || 'Reader') && ['Editor', 'Administrator'].concat(old?.role || []).includes(d.role)) throw err(403, 'Only an Administrator can change roles.');
    put(c, id, d); if (c === 'memberships' && d.status === 'suspended') q.delSessAll.run(id); return send(res, 200, {});
  }
  throw err(404, 'Not found.');
}
function login(res, uid) { const t = crypto.randomBytes(32).toString('hex'); q.addSess.run(sha(t), uid, Date.now() + 30 * 864e5); res.appendHeader('set-cookie', cookie('qs', t, 30 * 86400)); send(res, 200, {}); }

// Pages. Each story also has a plain address with its own title, description and text for search engines and link previews.
const { md, esc } = new Function('location', 'document', fs.readFileSync(path.join(PUB, 'js/lib.js'), 'utf8') + '\nconst figures={qubits:()=>"",survey:()=>"",mosca:()=>""};return{md,esc}')({}, {});
const TYPES = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg', '.gif': 'image/gif', '.webp': 'image/webp' };
const CSP = "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' data: blob:; frame-ancestors 'none'; base-uri 'self'; form-action 'self'";
function page(res, id) {
  let h = fs.readFileSync(path.join(PUB, 'index.html'), 'utf8'); const a = id && publicArticles()[id], s = get('site', 'settings') || {};
  const title = a ? a.title + ' | QDayReady' : 'QDayReady: Q-Day, quantum risk and post-quantum cryptography', desc = a ? a.standfirst : s.footer || s.tagline || '', at = a ? `${SITE}/read/${id}` : SITE + '/', img = a?.cover?.image ? `<meta property="og:image" content="${esc(SITE + a.cover.image)}">` : '';
  const ld = a ? `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', '@type': 'Article', headline: a.title, description: a.standfirst, datePublished: a.publishedAt, dateModified: a.updatedAt, author: { '@type': 'Organization', name: a.author }, mainEntityOfPage: at }).replace(/</g, '\\u003c')}</script>` : '';
  h = h.replace(/<title>.*?<\/title>/, () => `<title>${esc(title)}</title><base href="/"><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(at)}"><meta property="og:title" content="${esc(a ? a.title : 'QDayReady')}"><meta property="og:description" content="${esc(desc)}"><meta property="og:type" content="${a ? 'article' : 'website'}"><meta property="og:url" content="${esc(at)}">${img}<link rel="alternate" type="application/rss+xml" title="QDayReady" href="/feed.xml">${ld}`).replace(/<meta name="claude:search"[^>]*>/, '')
    .replace('<script src="js/lib.js">', '<script src="js/server-flag.js"></script><script src="js/lib.js">').replace('<script src="js/main.js">', '<script src="js/accounts.js"></script><script src="js/main.js">');
  const body = a ? `<article class="wrap prose"><h1>${esc(a.title)}</h1><p>${esc(a.standfirst)}</p>${md(a.body)}</article>` : `<div class="wrap prose"><h1>QDayReady</h1><ul>${Object.entries(publicArticles()).sort((x, y) => y[1].publishedAt.localeCompare(x[1].publishedAt)).slice(0, 60).map(([k, x]) => `<li><a href="/read/${esc(k)}">${esc(x.title)}</a></li>`).join('')}</ul></div>`;
  h = h.replace(/(<main id="view" tabindex="-1">)[\s\S]*?(<\/main>)/, (_, x, y) => x + body + y);
  send(res, id && !a ? 404 : 200, h, 'text/html', { 'content-security-policy': CSP, 'cache-control': 'no-cache' });
}
function feed(res, kind) {
  const l = Object.entries(publicArticles()).sort((x, y) => y[1].publishedAt.localeCompare(x[1].publishedAt));
  if (kind === 'map') return send(res, 200, `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${esc(SITE)}/</loc></url>${l.map(([k, a]) => `<url><loc>${esc(SITE)}/read/${esc(k)}</loc><lastmod>${esc((a.updatedAt || a.publishedAt).slice(0, 10))}</lastmod></url>`).join('')}</urlset>`, 'application/xml');
  send(res, 200, `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>QDayReady</title><link>${esc(SITE)}</link><description>${esc(get('site', 'settings')?.tagline || '')}</description>${l.slice(0, 30).map(([k, a]) => `<item><title>${esc(a.title)}</title><link>${esc(SITE)}/read/${esc(k)}</link><guid>${esc(SITE)}/read/${esc(k)}</guid><pubDate>${new Date(a.publishedAt).toUTCString()}</pubDate><description>${esc(a.standfirst)}</description></item>`).join('')}</channel></rss>`, 'application/rss+xml');
}
http.createServer(async (req, res) => {
  res.setHeader('x-content-type-options', 'nosniff'); res.setHeader('referrer-policy', 'strict-origin-when-cross-origin'); if (HTTPS) res.setHeader('strict-transport-security', 'max-age=31536000');
  try {
    const url = new URL(req.url, 'http://x'), p = decodeURIComponent(url.pathname);
    if (p.startsWith('/api/')) { res.setHeader('cache-control', 'no-store'); return await api(req, res, url); }
    if (!['GET', 'HEAD'].includes(req.method)) throw err(405, 'Not allowed.');
    if (p === '/') return page(res); if (p.startsWith('/read/')) return page(res, p.slice(6)); if (p === '/feed.xml') return feed(res); if (p === '/sitemap.xml') return feed(res, 'map');
    if (p === '/robots.txt') return send(res, 200, `User-agent: *\nAllow: /\nDisallow: /api/\nSitemap: ${SITE}/sitemap.xml\n`, 'text/plain'); if (p === '/health') return send(res, 200, { ok: true });
    const root = p.startsWith('/media/') ? DATA : PUB, f = path.resolve(root, '.' + p);
    if (!f.startsWith(root + path.sep) || !(root === PUB || /^\/media\/[a-f0-9]{24}\.\w+$/.test(p)) || !TYPES[path.extname(f)] || !fs.existsSync(f)) return page(res, 'missing');
    send(res, 200, fs.readFileSync(f), TYPES[path.extname(f)], { 'cache-control': root === PUB ? 'no-cache' : 'public, max-age=31536000, immutable' });
  } catch (e) { if (!e.code || typeof e.code !== 'number') console.error(e); if (!res.headersSent) send(res, typeof e.code === 'number' ? e.code : 500, { error: typeof e.code === 'number' ? e.message : 'Something went wrong on the server.' }); }
}).listen(PORT, async () => { await firstAdmin(); console.log(`QDayReady is running at ${SITE}`); });
