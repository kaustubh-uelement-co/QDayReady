// One data layer, four homes: the hosted Claude page (db), the self-hosted server (/api), or an interactive browser demo (seed.json + localStorage).
// Paths are "collection/id". Access is enforced by the store itself, not by this file.
const PUBLIC = ['articles', 'sections', 'issues', 'site', 'comments'];
const PRIVATE = ['drafts', 'submissions', 'desk', 'memberships', 'media', 'revisions', 'log'];
const D = Object.fromEntries([...PUBLIC, ...PRIVATE].map(c => [c, {}])); D.mine = {};
const DEMO_KEY = 'qdr:demo-db:v1';
const demoClone = v => structuredClone(v);
const demoMerge = (a, b) => {
  const o = { ...a };
  for (const k of Object.keys(b)) {
    if (k === '__proto__' || k === 'constructor' || k === 'prototype') continue;
    o[k] = b[k] && typeof b[k] === 'object' && !Array.isArray(b[k]) && o[k] && typeof o[k] === 'object' && !Array.isArray(o[k]) ? demoMerge(o[k], b[k]) : b[k];
  }
  return o;
};
const demoSave = () => {
  try {
    const snap = {};
    for (const c of [...PUBLIC, ...PRIVATE]) snap[c] = D[c];
    localStorage.setItem(DEMO_KEY, JSON.stringify(snap));
  } catch { }
};
const demoSyncMine = () => { D.mine = D.submissions[Store.uid] || {}; };
const Store = {
  mode: 'static', uid: null, canEdit: false, isAdmin: false, account: null, loaded: {}, onchange() { },
  async start() {
    if (window.QDR_SERVER) return Server.start();
    const db = window.claude?.use ? await Promise.race([claude.use('db').catch(() => null), new Promise(r => setTimeout(r, 15000, null))]) : null;
    if (!db) return this.demo();
    this.mode = 'claude'; this.db = db;
    const user = await claude.use('user').catch(() => null);
    this.uid = await user?.id?.().catch(() => null) ?? null;
    this.canEdit = this.isAdmin = (await user?.canEdit?.()) ?? false;
    PUBLIC.forEach(c => this.watch(c));
    if (this.uid) db.doc('submissions/' + this.uid).onSnapshot(s => { D.mine = s.data() || {}; this.onchange('mine'); }, () => { });
    if (this.canEdit) PRIVATE.forEach(c => this.watch(c));
    setTimeout(() => { if (!this.loaded.articles) this.readOnly(); }, 10000);
    claude.use('assets').then(a => { this.assets = a; }).catch(() => { });
    claude.use('downloads').then(d => { this.downloads = d; }).catch(() => { });
  },
  watch(c) {
    this.db.collection(c).onSnapshot(s => {
      D[c] = Object.fromEntries(s.docs.map(d => [d.id, d.data()]));
      if (s.docs.length || !s.metadata.fromCache) this.loaded[c] = true;
      this.onchange(c);
    }, () => { this.loaded[c] = true; this.onchange(c); });
  },
  async demo() { // frontend-only interactive demo backed by seed.json + localStorage
    this.mode = 'demo';
    this.uid = 'demo-editor';
    this.canEdit = true;
    this.isAdmin = true;
    this.account = { name: 'Demo Editor', email: 'demo@qdayready.com' };
    let saved = null;
    try { saved = JSON.parse(localStorage.getItem(DEMO_KEY) || 'null'); } catch { saved = null; }
    if (saved && saved.articles && Object.keys(saved.articles).length) {
      for (const c of [...PUBLIC, ...PRIVATE]) { D[c] = saved[c] || {}; this.loaded[c] = true; }
      if (D.site?.settings?.notice === 'Preview edition: the launch articles are awaiting the editor’s review.') { D.site.settings.notice = ''; demoSave(); }
    } else {
      try {
        const s = await (await fetch('/seed.json')).json();
        for (const c of [...PUBLIC, ...PRIVATE]) { D[c] = demoClone(s[c] || {}); this.loaded[c] = true; }
        D.memberships[this.uid] = { name: this.account.name, email: this.account.email, role: 'Administrator', status: 'active', joined: new Date().toISOString() };
        demoSave();
      } catch {
        this.loaded.articles = true;
      }
    }
    demoSyncMine();
    this.onchange('articles');
  },
  async readOnly() { // nothing live to read: show the launch edition as published
    if (this.loaded.articles) return;
    try { const s = await (await fetch('/seed.json')).json(); if (this.loaded.articles) return; for (const c of PUBLIC) { D[c] = s[c] || {}; this.loaded[c] = true; } } catch { this.loaded.articles = true; }
    this.onchange('articles');
  },
  async put(path, data) {
    if (this.mode === 'server') return Server.write('PUT', path, data);
    if (this.mode === 'demo') { const [c, id] = path.split('/'); D[c][id] = demoClone(data); if (c === 'submissions' && id === this.uid) demoSyncMine(); demoSave(); this.onchange(c); return; }
    if (!this.db) throw Error('read-only');
    await this.db.doc(path).set(data);
  },
  async merge(path, data) {
    if (this.mode === 'server') return Server.write('PATCH', path, data);
    if (this.mode === 'demo') { const [c, id] = path.split('/'); D[c][id] = demoMerge(D[c][id] || {}, demoClone(data)); if (c === 'submissions' && id === this.uid) demoSyncMine(); demoSave(); this.onchange(c); return; }
    if (!this.db) throw Error('read-only');
    const r = this.db.doc(path), s = await r.get(); await (s.exists ? r.update(data) : r.set(data));
  },
  async del(path) {
    if (this.mode === 'server') return Server.write('DELETE', path);
    if (this.mode === 'demo') { const [c, id] = path.split('/'); delete D[c][id]; if (c === 'submissions' && id === this.uid) demoSyncMine(); demoSave(); this.onchange(c); return; }
    if (!this.db) throw Error('read-only');
    await this.db.doc(path).delete();
  },
  // Everything a visitor sends lives in their own document, which only they and the editors can read.
  async send(type, data) {
    if (!this.uid) throw Error('signin');
    const id = newId();
    await this.merge('submissions/' + this.uid, { items: { [id]: { ...data, type, at: new Date().toISOString() } } });
    return id;
  },
  async upload(file) {
    if (this.mode === 'server') return Server.upload(file);
    if (this.mode === 'demo') {
      return await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve({ url: String(reader.result) });
        reader.onerror = () => reject(Error('Could not read that image.'));
        reader.readAsDataURL(file);
      });
    }
    if (!this.assets) throw Error('Uploads are not available in this view.');
    const a = await this.assets.upload(file); return { assetId: a.id, url: '/_blob/' + a.id };
  },
  async dropFile(m) { if (this.mode === 'server') return Server.write('DELETE', 'files/' + m.url.split('/').pop()); if (this.mode === 'demo') return; if (m.assetId && this.assets) await this.assets.delete(m.assetId); },
  async save(filename, text) {
    if (this.mode === 'server' || this.mode === 'demo') { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text])); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000); return; }
    if (!this.downloads) throw Error('Downloads are not available in this view.');
    await this.downloads.save({ filename, data: text });
  }
};
const Server = {
  async call(method, url, body, raw) {
    const r = await fetch(url, { method, credentials: 'same-origin', headers: { 'x-qdr': '1', ...(raw ? { 'content-type': raw } : body ? { 'content-type': 'application/json' } : {}) }, body: raw ? body : body && JSON.stringify(body) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw Error(j.error || 'The server could not do that.'); return j;
  },
  async start() {
    Store.mode = 'server'; await this.session(); await this.pull(PUBLIC); this.pull(['mine', ...(Store.canEdit ? PRIVATE : [])]);
    setInterval(() => { if (!document.hidden) this.pull([...PUBLIC, 'mine', ...(Store.canEdit ? PRIVATE : [])]); }, 30000);
  },
  async session() { const s = await this.call('GET', '/api/session'); Object.assign(Store, { uid: s.uid, account: s.account, canEdit: s.canEdit, isAdmin: s.isAdmin }); },
  async pull(cols) {
    await Promise.all(cols.map(async c => { try { const j = await this.call('GET', '/api/c/' + c); const t = JSON.stringify(j); if (this['_' + c] === t && Store.loaded[c]) return; this['_' + c] = t; D[c] = j; Store.loaded[c] = true; Store.onchange(c); } catch { if (!Store.loaded[c]) { Store.loaded[c] = true; Store.onchange(c); } } }));
  },
  async write(method, path, data) { await this.call(method, '/api/d/' + path, data); const c = path.split('/')[0]; await this.pull(c === 'submissions' ? ['mine', ...(Store.canEdit ? ['submissions'] : [])] : c === 'files' ? [] : [c]); },
  async upload(file) { return this.call('POST', '/api/media', file, file.type); }
};
