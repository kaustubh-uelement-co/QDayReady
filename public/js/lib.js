// Small helpers shared by the magazine and the console.
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const slugify = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 70) || 'post-' + newId();
const day = t => t ? new Date(t).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }) : '';
const stamp = t => t ? new Date(t).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
const localInput = t => { const d = new Date(t || Date.now()); return new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16); };
const words = s => (String(s || '').match(/\S+/g) || []).length;
const minutes = s => Math.max(1, Math.round(words(s) / 220));
const safeUrl = u => /^https:\/\//i.test(u) || /^\/(_blob|media)\/[\w.-]+$/.test(u) || /^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(u) || /^#[a-z0-9-]+$/i.test(u) ? u : '';
const num = n => Number(n).toLocaleString('en-IN');
let toastT;
const toast = m => { const t = $('#toast'); t.textContent = m; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 4200); };
const mem = {
  get(k, d) { try { return JSON.parse(localStorage.getItem('qdr:' + k)) ?? d; } catch { return d; } },
  set(k, v) { try { v === null ? localStorage.removeItem('qdr:' + k) : localStorage.setItem('qdr:' + k, JSON.stringify(v)); } catch { } }
};
const formData = f => { const o = {}; for (const e of f.elements) { if (!e.name || (e.type === 'radio' && !e.checked)) continue; o[e.name] = e.type === 'checkbox' ? e.checked : e.value.trim(); } return o; };
const csv = rows => { const cell = v => { v = String(v ?? ''); if (/^[=+\-@\t]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; }; return '\ufeff' + rows.map(r => r.map(cell).join(',')).join('\r\n'); };

// Markdown: text is escaped first, so nothing a writer or reader types can become live HTML.
function md(src) {
  const inline = s => esc(s)
    .replace(/`([^`]+)`/g, '<code>$1</code>')
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, t, u) => { const x = safeUrl(u.replace(/&amp;/g, '&')); return x ? `<a href="${esc(x)}">${t}</a>` : t; })
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>').replace(/\*([^*]+)\*/g, '<em>$1</em>');
  return String(src || '').replace(/\r/g, '').split(/\n{2,}/).map(b => {
    b = b.trim(); if (!b) return '';
    let m;
    if ((m = b.match(/^\{\{(qubits|survey|mosca)\}\}$/))) return figures[m[1]]();
    if ((m = b.match(/^!\[([^\]]*)\]\(([^)\s]+)\)$/))) { const u = safeUrl(m[2]); return u ? `<img src="${esc(u)}" alt="${esc(m[1])}">` : ''; }
    if (/^### /.test(b)) return `<h3>${inline(b.slice(4))}</h3>`;
    if (/^## /.test(b)) return `<h2>${inline(b.slice(3))}</h2>`;
    if (/^---+$/.test(b)) return '<hr>';
    const L = b.split('\n');
    if (/^>> /.test(b)) return `<p class="pull">${inline(L.map(l => l.replace(/^>> ?/, '')).join(' '))}</p>`;
    if (/^!! /.test(b)) return `<div class="box"><p>${inline(L.map(l => l.replace(/^!! ?/, '')).join(' '))}</p></div>`;
    if (/^> /.test(b)) return `<blockquote>${inline(L.map(l => l.replace(/^> ?/, '')).join(' '))}</blockquote>`;
    if (L.every(l => /^[-*] /.test(l))) return `<ul>${L.map(l => `<li>${inline(l.slice(2))}</li>`).join('')}</ul>`;
    if (L.every(l => /^\d+\. /.test(l))) return `<ol>${L.map(l => `<li>${inline(l.replace(/^\d+\. /, ''))}</li>`).join('')}</ol>`;
    return `<p>${inline(L.join(' '))}</p>`;
  }).join('\n');
}
