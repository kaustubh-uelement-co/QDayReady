// Routing, events and every write.
const App = {
  route: '', q: '',
  go() {
    const r = decodeURIComponent(location.hash.slice(1)) || (location.pathname.startsWith('/read/') ? 'a-' + location.pathname.slice(6) : 'home');
    if (r === 'view' || r.startsWith('comments-')) return;
    const same = r === this.route; this.route = r; C.reply = C.mnew = C.is = C.se = null; this.dirty = false;
    if (!r.startsWith('c-edit')) C.ed = null;
    this.draw(); if (!same) { scrollTo(0, 0); $('.sections a[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); $('.cside a[aria-current]')?.scrollIntoView({ inline: 'center', block: 'nearest' }); }
  },
  draw() {
    const r = this.route, con = r.startsWith('c-');
    $('#site').hidden = con; $('#console').hidden = !con; this.stale = false;
    if (con) { $('#console').innerHTML = drawConsole(r); document.title = 'Nexus Console'; return; }
    chrome(r); const v = $('#view'), [p, ...rest] = r.split('-'), id = rest.join('-');
    v.innerHTML = p === 'a' ? V.article(id) : p === 's' ? V.section(id) : p === 't' ? V.tag(id) : id || !['home', 'latest', 'blog', 'saved', 'search', 'issues', 'report', 'library', 'about', 'contact', 'feedback', 'join'].includes(p) ? V.missing() : V[p]();
    document.title = p === 'a' && D.articles[id] ? D.articles[id].title : 'QDayReady magazine'; drawMosca();
  },
  // New data arrived. Never redraw under someone who is typing.
  data(c) {
    if (this.dirty || (this.route.startsWith('c-edit') && C.ed)) {
      this.stale = true;
      const m = this.route.match(/^a-(.+)/); if (m && c === 'mine' && $('#useful')) $('#useful').innerHTML = V.useful(m[1]);
      return;
    }
    clearTimeout(this.t); this.t = setTimeout(() => { if (this.dirty) return; const y = scrollY, f = document.activeElement?.id, pos = document.activeElement?.selectionStart; this.draw(); scrollTo(0, y); if (f && $('#' + CSS.escape(f))) { const e = $('#' + CSS.escape(f)); e.focus({ preventScroll: true }); try { e.setSelectionRange(pos, pos); } catch { } } }, 60);
    if (c === 'drafts' || c === 'articles') promoteDue();
  }
};
const fail = e => toast(e?.message === 'signin' ? 'Sign in to Claude to send this.' : e?.message === 'read-only' ? 'This copy is read-only, so nothing can be sent from it.' : e?.code === 'invalid_argument' ? 'Your access to this page is view-only, so that wasn’t saved.' : e?.code === 'quota_exceeded' ? 'Storage is full. Remove some items and try again.' : e?.message && Store.mode === 'server' ? e.message : e?.message && !e.code ? e.message : 'That didn’t save. Check your connection and try again.');
const busy = new WeakSet();
const run = async (el, fn) => { if (busy.has(el)) return; busy.add(el); try { await fn(); } catch (e) { console.error(e); fail(e); } finally { busy.delete(el); } };
const redraw = () => { App.dirty = false; App.draw(); };
const item = id => allItems().find(i => i.id === id);
async function removeItem(uid, id) { const d = structuredClone(D.submissions[uid] || {}); if (d.items) delete d.items[id]; await Store.put('submissions/' + uid, d); if (D.desk[id]) await Store.del('desk/' + id); }
async function publishComment(i) { await Store.put('comments/' + i.id, { articleId: i.articleId, name: i.name, body: i.body, at: i.at, ...(i.parent ? { parent: i.parent } : {}) }); await Store.merge('desk/' + i.id, { status: 'approved' }); }

let promoting = false;
async function promoteDue() { // scheduled stories go live when an editor's page is open; the self-hosted server does this by itself
  if (!Store.canEdit || Store.mode === 'server' || promoting) return; promoting = true;
  try { for (const [id, a] of Object.entries(D.drafts)) if (a.status === 'scheduled' && a.publishedAt <= now() && C.ed?.id !== id) { await Store.put('articles/' + id, { ...a, status: 'published' }); await Store.del('drafts/' + id); logIt(`Published “${a.title}” on schedule`); } } catch (e) { console.error(e); } promoting = false;
}
setInterval(promoteDue, 30000);

async function saveStory(status) {
  const e = C.ed, wasLive = !!D.articles[e.id], title = (e.title || '').trim();
  if (!title) return toast('Give the story a headline first.');
  if (status !== 'draft' && !(e.body || '').trim()) return toast('The story has no text yet.');
  let id = e.id; const want = slugify(e.slug || title);
  if (id === 'new' || (!wasLive && e.slug && want !== id)) { let s = want, n = 2; while (D.articles[s] || D.drafts[s]) s = want + '-' + n++; id = s; }
  let at = e.when ? new Date(e.when).toISOString() : e.publishedAt || now();
  if (status === 'scheduled' && at <= now()) return toast('Pick a date and time in the future to schedule.');
  if (status === 'published' && at > now()) at = now();
  const doc = { title, standfirst: (e.standfirst || '').trim(), body: e.body || '', section: e.section, kind: e.kind, author: (e.author || '').trim() || 'QDayReady Desk', tags: [...new Set((e.tagText || '').split(',').map(t => t.trim()).filter(Boolean))].slice(0, 8), cover: e.cover, placement: e.placement || '', allowComments: e.allowComments !== false, status, publishedAt: at, updatedAt: now() };
  if (status === 'published') {
    const old = D.articles[id]; if (old && old.body !== doc.body) await Store.put('revisions/' + id, { list: [{ at: old.updatedAt || old.publishedAt, title: old.title, standfirst: old.standfirst, body: old.body }, ...(D.revisions[id]?.list || [])].slice(0, 5) });
    if (doc.placement === 'lead') for (const [k, a] of Object.entries(D.articles)) if (k !== id && a.placement === 'lead') await Store.merge('articles/' + k, { placement: 'pick' });
    await Store.put('articles/' + id, doc); if (D.drafts[id]) await Store.del('drafts/' + id);
  } else await Store.put('drafts/' + id, doc);
  if (e.id !== id && e.id !== 'new' && D.drafts[e.id]) await Store.del('drafts/' + e.id);
  mem.set('ed:' + e.id, null); logIt(`${{ published: wasLive ? 'Updated' : 'Published', scheduled: 'Scheduled', review: 'Sent for review', draft: 'Saved draft' }[status]} “${title}”`);
  toast({ published: wasLive ? 'Live story updated.' : 'Published. It’s on the magazine now.', scheduled: 'Scheduled for ' + stamp(at) + '.', review: 'Marked for review.', draft: 'Draft saved.' }[status]);
  C.ed = null; if (App.route === 'c-edit-' + id) redraw(); else location.hash = 'c-edit-' + id;
}
const keepEd = () => { clearTimeout(keepEd.t); keepEd.t = setTimeout(() => { if (C.ed) { const { id, title, standfirst, body, section, kind, author, tagText, slug, when, placement, allowComments, cover } = C.ed; mem.set('ed:' + id, { title, standfirst, body, section, kind, author, tagText, slug, when, placement, allowComments, cover }); } }, 400); };
const artRefresh = () => { $('#e-pic').innerHTML = art(C.ed.cover); $('#e-arts').innerHTML = CV.arts(C.ed); $$('.sw button').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === C.ed.cover.ink)); keepEd(); };
async function uploadPic(f) { if (!/^image\/(png|jpeg|webp|gif)$/.test(f.type)) throw Error('Use a PNG, JPEG, WebP or GIF picture.'); if (f.size > 8e6) throw Error('That picture is over 8 MB. Save a smaller copy and try again.'); const u = await Store.upload(f); await Store.put('media/' + newId(), { name: f.name.replace(/[[\]()]/g, '').slice(0, 120), url: u.url, at: now(), ...(u.assetId ? { assetId: u.assetId } : {}) }); return u.url; }
const exportCsv = (name, rows) => Store.save(name + '.csv', csv(rows));

const A = {
  slide(el) { const s = el.closest('section').querySelector('.strip'); s.scrollBy({ left: el.dataset.d * s.clientWidth * .8, behavior: 'smooth' }); },
  theme() {
    const next = currentTheme() === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = next;
    mem.set('theme', next);
    const html = themeBtn(), cHtml = themeBtn('ctheme');
    $$('.theme-btn').forEach(b => { b.outerHTML = b.classList.contains('ctheme') ? cHtml : html; });
  },
  save(el) { const l = mem.get('saved', []), i = l.indexOf(el.dataset.id); i < 0 ? l.unshift(el.dataset.id) : l.splice(i, 1); mem.set('saved', l); el.textContent = i < 0 ? 'Saved. Remove?' : 'Save for later'; },
  async copylink(el) { const u = Store.mode === 'server' ? location.origin + '/read/' + el.dataset.id : location.href.split('#')[0] + '#a-' + el.dataset.id; await navigator.clipboard.writeText(u); toast('Link copied.'); },
  async copy(el) { await navigator.clipboard.writeText(el.dataset.v); toast('Copied.'); },
  tocomments(el, e) { e.preventDefault(); $('#cbox').scrollIntoView({ behavior: 'smooth', block: 'start' }); },
  reply(el) { $('#cm-parent').value = el.dataset.id; const r = $('#replying'); r.hidden = false; r.textContent = 'Replying to ' + el.dataset.n; $('#cm-body').focus(); },
  async useful(el) { await Store.send('feedback', { rating: +el.dataset.r, articleId: el.dataset.id }); $('#useful').textContent = 'Thank you. The editors will see that.'; },
  async leave(el) { if (!el.dataset.sure) { el.dataset.sure = 1; el.textContent = 'Press again to delete everything'; return; } await Store.del('submissions/' + Store.uid); D.mine = {}; toast('Your membership and submissions are deleted.'); redraw(); },
  signout: () => window.Accounts?.signout(),
  confirm(el, e) { if (el.dataset.sure) return A[el.dataset.do](el, e); const t = el.textContent; el.dataset.sure = 1; el.textContent = 'Press again to confirm'; setTimeout(() => { if (el.isConnected) { delete el.dataset.sure; el.textContent = t; } }, 4000); },
  ctab(el) { C.tab[el.dataset.k] = el.dataset.v; redraw(); },
  // stories
  edsave: el => saveStory(el.dataset.s),
  edpreview() { C.pv = !C.pv; App.draw(); drawMosca(); },
  eddiscard() { mem.set('ed:' + C.ed.id, null); C.ed = null; redraw(); },
  edart(el) { C.ed.cover = { art: el.dataset.v, ink: C.ed.cover.ink, seed: Math.floor(Math.random() * 90) }; artRefresh(); },
  edink(el) { C.ed.cover = { ...C.ed.cover, ink: el.dataset.v }; artRefresh(); },
  ednophoto() { C.ed.cover = { art: C.ed.cover.art || 'fringe', ink: C.ed.cover.ink || 'ink', seed: 7 }; App.draw(); keepEd(); },
  edrev(el) { const r = D.revisions[C.ed.id].list[el.dataset.i]; Object.assign(C.ed, { title: r.title, standfirst: r.standfirst, body: r.body }); keepEd(); App.draw(); toast('Restored into the editor. Press Update to make it live.'); },
  async edunpub() { const id = C.ed.id, a = D.articles[id]; await Store.put('drafts/' + id, { ...a, ...D.drafts[id], status: 'draft', updatedAt: now() }); await Store.del('articles/' + id); logIt(`Unpublished “${a.title}”`); toast('Taken off the magazine and kept as a draft.'); C.ed = null; location.hash = 'c-articles'; },
  async eddelete() { const { id, title } = C.ed; if (D.articles[id]) await Store.del('articles/' + id); if (D.drafts[id]) await Store.del('drafts/' + id); if (D.revisions[id]) await Store.del('revisions/' + id); mem.set('ed:' + id, null); logIt(`Deleted “${title}”`); toast('Story deleted.'); C.ed = null; location.hash = 'c-articles'; },
  fmt(el) {
    const t = $('#e-body'), m = el.dataset.m, a = t.selectionStart, b = t.selectionEnd, s = t.value.slice(a, b); let r;
    if (m === '**' || m === '*') r = m + (s || 'text') + m;
    else if (m === 'link') r = `[${s || 'link text'}](https://)`; else if (m === 'image') { const f = Object.values(D.media).sort((x, y) => y.at.localeCompare(x.at))[0]; r = f ? `\n\n![${f.name}](${f.url})\n\n` : ''; if (!f) return toast('Upload a picture in the Media library first.'); }
    else { const gap = a && !/\n\n$/.test(t.value.slice(0, a)) ? '\n\n' : ''; r = gap + (s || 'text').split('\n').map((l, i) => (m === '1. ' ? i + 1 + '. ' : m) + l).join('\n') + '\n\n'; }
    t.focus(); t.setRangeText(r, a, b, 'end'); t.dispatchEvent(new Event('input', { bubbles: true }));
  },
  exportposts: () => exportCsv('qdayready-stories', [['Title', 'Status', 'Section', 'Type', 'Author', 'Published', 'Words', 'Tags', 'Address'], ...posts().map(a => [a.title, a.state, secName(a.section), a.kind, a.author, a.publishedAt, words(a.body), (a.tags || []).join('; '), a.id])]),
  // comments
  async cmok(el) { const i = item(el.dataset.id); if (D.memberships[i.uid]?.status === 'suspended') return toast('This member is suspended. Reinstate them first.'); await publishComment(i); logIt(`Published a comment by ${i.name}`); toast('Comment published.'); },
  async cmset(el) { const { id, s } = el.dataset; if (D.comments[id]) await Store.del('comments/' + id); await Store.merge('desk/' + id, { status: s }); logIt(`Marked a comment by ${item(id)?.name} as ${s}`); toast(s === 'spam' ? 'Marked as spam.' : 'Not shown on the magazine.'); },
  cmreply(el) { C.reply = C.reply === el.dataset.id ? null : el.dataset.id; redraw(); $('#cr-body')?.focus(); },
  async cmdel(el) { const i = item(el.dataset.id); if (D.comments[i.id]) await Store.del('comments/' + i.id); await removeItem(i.uid, i.id); logIt(`Deleted a comment by ${i.name}`); toast('Comment deleted.'); },
  // inbox
  async dset(el) { await Store.merge('desk/' + el.dataset.id, { status: el.dataset.s }); toast('Moved.'); },
  async idel(el) { const i = item(el.dataset.id); await removeItem(i.uid, i.id); logIt(`Deleted a ${i.type === 'contact' ? 'contact message' : 'feedback entry'}`); toast('Deleted.'); },
  exportcontact: () => exportCsv('qdayready-contact', [['Date', 'Status', 'Name', 'Email', 'Organisation', 'Topic', 'Message', 'Note'], ...items('contact').map(i => [i.at, stat(i), i.name, i.email, i.org, i.topic, i.message, i.desk.note])]),
  exportfeedback: () => exportCsv('qdayready-feedback', [['Date', 'Rating', 'About', 'Level', 'Message', 'Email'], ...items('feedback').map(i => [i.at, i.rating, i.articleId || i.area, i.level, i.message, i.email])]),
  exportsubs: () => exportCsv('qdayready-subscribers', [['Email', 'Name', 'Since', 'Source'], ...subscribers().map(s => [s.email, s.name, s.at, s.from])]),
  async subdel(el) { const { uid, id } = el.dataset, d = structuredClone(D.submissions[uid] || {}), mail = (id ? d.items?.[id]?.email : d.profile?.email || '').toLowerCase(); for (const [k, i] of Object.entries(d.items || {})) if (i.type === 'subscribe' && i.email.toLowerCase() === mail) delete d.items[k]; if (d.profile?.email?.toLowerCase() === mail) d.profile.newsletter = false; await Store.put('submissions/' + uid, d); logIt('Unsubscribed a reader'); toast('Unsubscribed.'); },
  // members
  mnew() { C.mnew = !C.mnew; redraw(); $('#mn-name')?.focus(); },
  async mstat(el) { await Store.merge('memberships/' + el.dataset.id, { status: el.dataset.s }); logIt(`${el.dataset.s === 'suspended' ? 'Suspended' : 'Reinstated'} ${members().find(m => m.uid === el.dataset.id)?.name}`); toast(el.dataset.s === 'suspended' ? 'Suspended.' : 'Reinstated.'); },
  async mdel(el) { const id = el.dataset.id, n = members().find(m => m.uid === id)?.name; for (const k of Object.keys(D.submissions[id]?.items || {})) { if (D.comments[k]) await Store.del('comments/' + k); if (D.desk[k]) await Store.del('desk/' + k); } if (D.submissions[id]) await Store.del('submissions/' + id); if (D.memberships[id]) await Store.del('memberships/' + id); logIt(`Removed ${n}`); toast('Member and everything they sent are removed.'); },
  exportmembers: () => exportCsv('qdayready-members', [['Name', 'Email', 'Organisation', 'Kind', 'Role', 'Status', 'Since', 'Comments', 'Newsletter'], ...members().map(m => [m.name, m.email, m.org, m.job, m.role || 'Reader', m.status || 'active', m.joined, m.comments, m.newsletter ? 'yes' : 'no'])]),
  // issues, sections, media, library
  isedit(el) { C.is = el.dataset.id || null; redraw(); $('#is-per')?.focus(); scrollTo(0, 0); },
  async isdel(el) { await Store.del('issues/' + el.dataset.id); logIt('Deleted a newsletter issue'); toast('Issue deleted.'); },
  seedit(el) { C.se = el.dataset.id || null; redraw(); $('#se-name')?.focus(); scrollTo(0, 0); },
  async sedel(el) { await Store.del('sections/' + el.dataset.id); logIt('Deleted a section'); toast('Section deleted.'); },
  async mediadel(el) { const m = D.media[el.dataset.id]; await Store.dropFile(m).catch(() => { }); await Store.del('media/' + el.dataset.id); toast('Picture deleted.'); },
  async libdel(el) { const l = [...conf().library]; l.splice(+el.dataset.i, 1); await Store.merge('site/settings', { library: l }); toast('Removed.'); }
};
const done = (f, msg) => { f.outerHTML = `<p class="msg" role="status">${msg}</p>`; App.dirty = true; }; // held until the reader moves on, so the confirmation stays put
const F = {
  none() { },
  async subscribe(f, d) { await Store.send('subscribe', { email: d.email }); done(f, 'You’re on the list. The next letter goes to the address you gave us.'); },
  async comment(f, d) { await Store.send('comment', { articleId: f.dataset.id, name: d.name, body: d.body, ...(d.parent ? { parent: d.parent } : {}) }); App.dirty = false; toast('Thank you. An editor will read it before it appears.'); f.reset(); App.data('mine'); },
  async contact(f, d) { await Store.send('contact', d); done(f, 'Your message is with the editors. They’ll answer at ' + esc(d.email) + '.'); },
  async feedback(f, d) { await Store.send('feedback', { ...d, rating: +d.rating }); done(f, 'Thank you. The editors read every one of these.'); },
  async member(f, d) { const interests = Object.keys(d).filter(k => k.startsWith('i:') && d[k]).map(k => k.slice(2)); if (!Store.uid) throw Error('signin'); await Store.merge('submissions/' + Store.uid, { profile: { name: d.name, email: d.email, org: d.org, job: d.job, newsletter: d.newsletter, interests, joinedAt: D.mine.profile?.joinedAt || now() } }); toast('Saved. Welcome to QDayReady.'); App.dirty = false; App.data('mine'); },
  async cmreply(f, d) { const i = item(f.dataset.id); if (!D.comments[i.id]) await publishComment(i); await Store.put('comments/' + newId(), { articleId: i.articleId, parent: i.parent && D.comments[i.parent] ? i.parent : i.id, name: Store.account?.name || 'QDayReady Desk', body: d.body, at: now(), staff: true }); C.reply = null; logIt(`Replied to ${i.name}`); toast('Reply published.'); redraw(); },
  async mnew(f, d) { await Store.put('memberships/m-' + newId(), { ...d, status: 'active', manual: true, joined: now() }); C.mnew = false; logIt(`Added ${d.name} as a member`); toast('Member added.'); redraw(); },
  async issue(f, d) { if (d.url && !safeUrl(d.url)) return toast('The link must start with https://'); const id = C.is === 'new' ? slugify(d.period) + '-' + newId().slice(-4) : C.is; await Store.put('issues/' + id, { ...d, order: D.issues[id]?.order ?? Math.max(0, ...issuesList().map(i => i.order)) + 1 }); C.is = null; logIt(`Saved newsletter issue ${d.period}`); toast('Issue saved.'); redraw(); },
  async section(f, d) { const id = C.se === 'new' ? slugify(d.name) : C.se; if (C.se === 'new' && D.sections[id]) return toast('A section with that name exists.'); await Store.put('sections/' + id, { ...d, order: +d.order }); C.se = null; logIt(`Saved section ${d.name}`); toast('Section saved.'); redraw(); },
  async settings(f, d) { if (d.archive && !safeUrl(d.archive)) return toast('The archive link must start with https://'); await Store.merge('site/settings', { ...d, emails: d.emails.split(',').map(s => s.trim()).filter(Boolean) }); logIt('Changed site settings'); toast('Settings saved.'); redraw(); },
  async lib(f, d) { if (!safeUrl(d.url)) return toast('The link must start with https://'); await Store.merge('site/settings', { library: [...(conf().library || []), d] }); toast('Added.'); redraw(); }
};
const CH = {
  csel(el) { C.sel[el.dataset.k] = el.value; redraw(); },
  async note(el) { await Store.merge('desk/' + el.dataset.id, { note: el.value.trim() }); App.dirty = false; toast('Note saved.'); },
  async mrole(el) { await Store.merge('memberships/' + el.dataset.id, { role: el.value }); App.dirty = false; logIt(`Made ${members().find(m => m.uid === el.dataset.id)?.name} ${el.value}`); toast('Role changed.'); },
  async upload(el) { let n = 0; for (const f of el.files) { await uploadPic(f); n++; } App.dirty = false; toast(n === 1 ? 'Picture uploaded.' : n + ' pictures uploaded.'); App.data('media'); },
  async edphoto(el) { if (!el.files[0]) return; const image = await uploadPic(el.files[0]); C.ed.cover = { ...C.ed.cover, image }; keepEd(); App.draw(); },
  fig(el) { if (!el.value) return; const t = $('#e-body'); t.setRangeText(`\n\n{{${el.value}}}\n\n`, t.selectionStart, t.selectionEnd, 'end'); el.value = ''; t.dispatchEvent(new Event('input', { bubbles: true })); t.focus(); }
};
const start = saved => {
  addEventListener('hashchange', () => App.go());
  document.addEventListener('click', e => { const s = e.target.closest('a.skip'); if (s) { e.preventDefault(); $('#view').focus(); return; } const el = e.target.closest('[data-act]'); if (el && A[el.dataset.act]) run(el, () => A[el.dataset.act](el, e)); });
  document.addEventListener('submit', e => { const f = e.target.closest('form'); e.preventDefault(); const h = F[f.dataset.form] || window.Accounts?.forms[f.dataset.form]; if (h) run(f, () => h(f, formData(f))); });
  document.addEventListener('input', e => {
    const el = e.target;
    if (el.id?.startsWith('mo-')) return drawMosca();
    if (el.dataset.input === 'search') { App.q = el.value; $('#hits').innerHTML = V.hits(); return; }
    if (el.dataset.input === 'cq') { C.q[el.dataset.k] = el.value; App.data('q'); return; }
    if (el.dataset.ed && C.ed) { C.ed[el.dataset.ed] = el.type === 'checkbox' ? el.checked : el.value; if (el.dataset.ed === 'body') $('#e-count').textContent = `${words(el.value)} words, ${minutes(el.value)} min read`; keepEd(); return; }
    if (el.closest('form') || el.dataset.change === 'note') App.dirty = true;
  });
  document.addEventListener('change', e => { const h = CH[e.target.dataset.change]; if (h) run(e.target, () => h(e.target)); });
  document.addEventListener('keydown', e => { if ((e.ctrlKey || e.metaKey) && e.key === 's' && C.ed) { e.preventDefault(); saveStory('draft').catch(fail); } if (e.target.classList?.contains('strip') && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); e.target.scrollBy({ left: (e.key === 'ArrowLeft' ? -1 : 1) * 300, behavior: 'smooth' }); } });
  Store.onchange = c => App.data(c);
  App.go();
  // After a new version loads, put back the form someone was filling in.
  window.claude?.hot?.snapshot?.(() => ({ route: App.route, dirty: App.dirty, f: App.dirty ? $$('#site input[id],#site textarea[id],#site select[id]').filter(e => !/file|password/.test(e.type)).map(e => [e.id, /checkbox|radio/.test(e.type) ? e.checked : e.value]) : [] }));
  if (saved?.dirty && saved.route === App.route) { let n = 0; const put = () => { let ok = 0; for (const [id, v] of saved.f) { const e = document.getElementById(id); if (!e) continue; ok++; typeof v === 'boolean' ? e.checked = v : e.value = v; } if (ok) App.dirty = true; else if (n++ < 40) setTimeout(put, 250); }; put(); }
  Store.start().catch(e => { console.error(e); Store.readOnly(); });
};
window.claude?.hot?.ready ? window.claude.hot.ready(start) : start(window.claude?.hot?.data);
