// Drawn illustrations. Each is an 800x600 SVG in one of five colour grounds, so every article has art without stock photos.
const INKS = {
  ink: { bg: '#0d0d4a', a: '#6f82e6', b: '#dfe6fb', c: '#ff4a2e', d: '#f3bd5b', s: '#07072e' },
  pale: { bg: '#cfdbf8', a: '#4450c4', b: '#0d0d4a', c: '#e8381f', d: '#d98a1c', s: '#b3c3ef' },
  cream: { bg: '#ffe3b0', a: '#c98a2b', b: '#0d0d4a', c: '#e8381f', d: '#a35f0e', s: '#f7d08a' },
  red: { bg: '#e8381f', a: '#ff9c86', b: '#fff0e2', c: '#0d0d4a', d: '#ffd28a', s: '#c52a13' },
  teal: { bg: '#0f5f57', a: '#58b8aa', b: '#e4f6f1', c: '#ff6a4a', d: '#f3bd5b', s: '#0a4640' }
};
const ARTS = {
  // Dilution refrigerator: the gold chandelier that keeps a superconducting chip cold.
  fridge(k) {
    const plates = [[90, 300], [190, 262], [290, 216], [378, 172], [452, 128]];
    let o = `<g fill="none" stroke="${k.a}" stroke-opacity=".34" stroke-width="1.6">${Array.from({ length: 15 }, (_, i) => `<circle cx="400" cy="520" r="${50 + i * 46}"/>`).join('')}</g>`;
    o += `<path d="M330 0h140v90H330z" fill="${k.s}"/>`;
    plates.forEach(([y, w], i) => {
      const n = plates[i + 1]; if (!n) return; const [y2, w2] = n;
      for (let j = 0; j < 7; j++) { const x = 400 + (j - 3) * w2 / 3.35; o += `<path d="M${x} ${y}V${y2}" stroke="${j % 3 ? k.d : k.b}" stroke-width="${j % 3 ? 7 : 4}"/><path d="M${x + 3} ${y}V${y2}" stroke="${k.s}" stroke-opacity=".45" stroke-width="2"/>`; }
      for (let j = 0; j < 5; j++) { const x = 400 + (j - 2) * w2 / 2.5; o += `<path d="M${x} ${y + 10}c26 14 26 26 0 34s-26 20 0 34" fill="none" stroke="${k.b}" stroke-opacity=".75" stroke-width="3"/>`; }
    });
    plates.forEach(([y, w]) => { o += `<path d="M${400 - w} ${y}v16a${w} ${w * .1} 0 0 0 ${2 * w} 0v-16z" fill="#a86f1d"/><ellipse cx="400" cy="${y}" rx="${w}" ry="${w * .1}" fill="${k.d}"/><path d="M${400 - w} ${y}a${w} ${w * .1} 0 0 1 ${w * 1.1} ${-w * .1}" fill="none" stroke="#fff1c9" stroke-width="3"/>`; });
    o += `<path d="M352 462h96l-10 62h-76z" fill="${k.d}"/><path d="M400 462h48l-10 62h-38z" fill="#a86f1d"/><path d="M362 524h76v34h-76z" fill="${k.b}"/><circle cx="400" cy="541" r="13" fill="${k.c}"/>`;
    return o;
  },
  // Two-source interference; the red dot is where the particle lands.
  fringe(k, s) {
    const x = 210 + s % 60; let o = '';
    for (let i = 1; i < 27; i++) o += `<circle cx="${x}" cy="300" r="${i * 27}"/><circle cx="${800 - x}" cy="300" r="${i * 27}"/>`;
    return `<g fill="none" stroke="${k.a}" stroke-width="7" stroke-opacity=".6">${o}</g><circle cx="${x}" cy="300" r="15" fill="${k.b}"/><circle cx="${800 - x}" cy="300" r="15" fill="${k.b}"/><circle cx="400" cy="${190 + s % 50}" r="32" fill="${k.c}"/>`;
  },
  // A lattice with one short vector: the hard problem behind ML-KEM.
  lattice(k) {
    let o = '';
    for (let i = -9; i < 14; i++) for (let j = -3; j < 12; j++) { const x = 70 + i * 78 + j * 34, y = 40 + j * 62 + i * 13; if (x > -20 && x < 820 && y > -20 && y < 620) o += `<circle cx="${x}" cy="${y}" r="${7 + (i + j + 20) % 3 * 2}"/>`; }
    return `<path d="M172 226 638 303 740 489 274 412z" fill="${k.a}" fill-opacity=".28"/><g fill="${k.b}">${o}</g><path d="M308 214l78 13" stroke="${k.c}" stroke-width="13" stroke-linecap="round"/><circle cx="308" cy="214" r="20" fill="${k.c}"/><circle cx="386" cy="227" r="20" fill="${k.c}"/>`;
  },
  bloch(k) {
    let o = '';[.35, .7, 1].forEach(r => o += `<ellipse cx="400" cy="300" rx="${230 * r}" ry="230"/>`);[-140, -70, 0, 70, 140].forEach(y => { const r = Math.sqrt(230 * 230 - y * y); o += `<ellipse cx="400" cy="${300 + y}" rx="${r}" ry="${r * .24}"/>`; });
    return `<circle cx="400" cy="300" r="230" fill="${k.s}"/><path d="M400 70a230 230 0 0 1 0 460 330 330 0 0 0 0-460" fill="${k.a}" fill-opacity=".35"/><g fill="none" stroke="${k.b}" stroke-opacity=".6" stroke-width="2.5">${o}</g><path d="M400 34V566" stroke="${k.b}" stroke-width="4"/><path d="M400 300 540 152" stroke="${k.c}" stroke-width="13" stroke-linecap="round"/><circle cx="540" cy="152" r="25" fill="${k.c}"/>`;
  },
  circuit(k, s) {
    let o = '';
    for (let i = 0; i < 6; i++) { const y = 75 + i * 90; o += `<path d="M0 ${y}H800" stroke="${k.a}" stroke-width="5"/>`; for (let j = 0; j < 4; j++) { const x = 95 + j * 165 + (i * 47 + s * 13) % 70, t = (i * 3 + j * 5 + s) % 4; if (t === 0) o += `<path d="M${x - 31} ${y - 31}h62v62h-62z" fill="${k.b}"/>`; else if (t === 1 && i < 5) o += `<path d="M${x} ${y}v90" stroke="${k.b}" stroke-width="5"/><circle cx="${x}" cy="${y}" r="12" fill="${k.b}"/><circle cx="${x}" cy="${y + 90}" r="23" fill="${k.bg}" stroke="${k.b}" stroke-width="5"/><path d="M${x - 23} ${y + 90}h46M${x} ${y + 67}v46" stroke="${k.b}" stroke-width="5"/>`; else if (t === 2) o += `<path d="M${x - 31} ${y - 31}h62v62h-62z" fill="${k.d}"/>`; } }
    return o + `<path d="M694 214h82v82h-82z" fill="${k.c}"/><path d="M712 272a23 23 0 0 1 46 0M735 272l17-32" fill="none" stroke="${k.bg}" stroke-width="6"/>`;
  },
  // A key coming apart.
  key(k) {
    let o = ''; for (let i = 0; i < 90; i++) { const x = 455 + (i * 73 % 340), y = 215 + (i * 131 % 180) - (x - 455) * .28 * ((i % 5) - 2) * .5, r = Math.max(3, 17 - (x - 455) / 24); o += `<path d="M${x} ${y}h${r}v${r}h-${r}z" fill="${i % 9 ? k.b : k.c}"/>`; }
    return `<circle cx="212" cy="320" r="132" fill="${k.s}"/><circle cx="200" cy="300" r="132" fill="${k.b}"/><circle cx="168" cy="300" r="50" fill="${k.bg}"/><path d="M318 266h176v68h-30v44h-38v-44h-32v62h-38v-62h-38z" fill="${k.b}"/>${o}`;
  },
  clock(k) {
    let o = ''; for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, r = i % 5 ? 214 : 190; o += `<path d="M${400 + Math.sin(a) * r} ${300 - Math.cos(a) * r}L${400 + Math.sin(a) * 232} ${300 - Math.cos(a) * 232}" stroke-width="${i % 5 ? 4 : 11}"/>`; }
    return `<circle cx="418" cy="320" r="258" fill="${k.s}"/><circle cx="400" cy="300" r="258" fill="${k.b}"/><g stroke="${k.bg}">${o}</g><path d="M400 300 282 226" stroke="${k.bg}" stroke-width="20" stroke-linecap="round"/><path d="M400 300 378 104" stroke="${k.c}" stroke-width="13" stroke-linecap="round"/><circle cx="400" cy="300" r="21" fill="${k.c}"/>`;
  },
  wave(k, s) {
    let o = ''; for (let i = 0; i < 17; i++) { const y = 60 + i * 30; let p = `M-10 ${y}`; for (let x = 0; x <= 820; x += 20) { const g = Math.exp(-(((x - 400 - (i - 8) * 16) / 150) ** 2)); p += `L${x} ${(y - Math.sin(x / 26 + i * .7 + s) * 40 * g).toFixed(1)}`; } o += `<path d="${p}" stroke="${i === 8 ? k.c : i % 4 ? k.a : k.b}" stroke-width="${i === 8 ? 10 : 6}"/>`; }
    return `<g fill="none" stroke-linejoin="round">${o}</g>`;
  },
  bars(k, s) {
    let o = ''; for (let i = 0; i < 9; i++) { const h = 70 + (i * 97 + s * 31) % 90 + (8 - i) * 44; o += `<path d="M${64 + i * 76} ${540 - h}h52v${h}h-52z" fill="${i === 8 ? k.c : i % 2 ? k.a : k.b}"/>`; }
    return o + `<path d="M40 542h720" stroke="${k.b}" stroke-width="5"/>`;
  },
  orbit(k) {
    return `<circle cx="250" cy="720" r="470" fill="${k.a}" fill-opacity=".5"/><path d="M250 250a470 470 0 0 1 470 470H560C560 480 450 330 250 250" fill="${k.s}"/><path d="M-60 120C220 20 640 70 860 330" fill="none" stroke="${k.b}" stroke-width="3" stroke-dasharray="3 13"/><path d="M556 178 300 430M556 178 430 520" stroke="${k.c}" stroke-width="5" stroke-dasharray="17 11"/><g transform="rotate(24 556 160)"><path d="M516 134h80v54h-80z" fill="${k.d}"/><path d="M400 138h106v46H400zM606 138h106v46H606z" fill="${k.b}"/><path d="M427 138v46m27-46v46m27-46v46m152-46v46m27-46v46m27-46v46" stroke="${k.bg}" stroke-width="3"/></g><circle cx="300" cy="430" r="13" fill="${k.b}"/><circle cx="430" cy="520" r="13" fill="${k.b}"/>`;
  }
};
const ART_NAMES = { fridge: 'Quantum computer', fringe: 'Interference', lattice: 'Lattice', bloch: 'Qubit sphere', circuit: 'Quantum circuit', key: 'Broken key', clock: 'Clock', wave: 'Wave packet', bars: 'Bars', orbit: 'Satellite link' };
function art(c = {}, label = '') {
  if (c.image && safeUrl(c.image)) return `<img src="${esc(c.image)}" alt="${esc(label)}" loading="lazy">`;
  const kind = ARTS[c.art] ? c.art : 'fringe', k = INKS[c.ink] || INKS.ink;
  return `<svg viewBox="0 0 800 600" preserveAspectRatio="xMidYMid slice" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'}><path d="M0 0h800v600H0z" fill="${k.bg}"/>${ARTS[kind](k, Number(c.seed) || 0)}</svg>`;
}

// Figures an editor can drop into any article with {{qubits}}, {{survey}} or {{mosca}}.
const figures = {
  bars(rows) { return `<div class="bars">${rows.map(r => `<div class="${r[3] ? 'hot' : ''}"><span>${r[0]}</span><b>${r[1]}</b><i style="--w:${r[2]}%"></i></div>`).join('')}</div>`; },
  surveyRows: () => figures.bars([['Know both terms, Q-Day and harvest now, decrypt later', '72%', 72], ['Are still planning a strategy', '47%', 47], ['Have a strategy in place', '31%', 31], ['Report extensive training', '19%', 19], ['Hold a complete cryptographic inventory', '13%', 13, 1]]),
  survey: () => `<figure class="fig"><h3>Awareness is not the bottleneck</h3>${figures.surveyRows()}<figcaption class="cap">QdayReady Quantum Risk Readiness Survey, November 2026. 32 responses to most questions; describes respondents, not Indian organisations at large.</figcaption></figure>`,
  qubits() {
    const w = n => (Math.log10(n / 1000) / Math.log10(20000) * 100).toFixed(1);
    return `<figure class="fig"><h3>Physical qubits thought necessary to run Shor’s algorithm at cryptographic scale</h3>${figures.bars([['2019, Gidney and Ekerå, superconducting', '20 million', w(2e7)], ['May 2025, Gidney, superconducting', 'under 1 million', w(1e6)], ['March 2026, Cain and others, neutral atoms', 'from 10,000', w(1e4), 1], ['October 2026, Alice &amp; Bob, cat qubits', '22,593', w(22593), 1]])}<figcaption class="cap">Bars use a logarithmic scale starting at 1,000. These are paper estimates for different hardware and run times, so they show a direction, not a like-for-like race. No machine has done this.</figcaption></figure>`;
  },
  moscaInner: () => `<div><h2>How late are you already?</h2><p>Add the years your data must stay secret to the years migration will take. If the total runs past Q-Day, some of it is exposed. This is Mosca’s inequality; the Q-Day year is your assumption, not a forecast.</p>
<label for="mo-s">Data must stay secret for <output id="mo-so"></output></label><input type="range" id="mo-s" min="1" max="30" value="10">
<label for="mo-m">Migration will take <output id="mo-mo"></output></label><input type="range" id="mo-m" min="1" max="15" value="5">
<label for="mo-q">Assume Q-Day arrives in <output id="mo-qo"></output></label><input type="range" id="mo-q" min="2028" max="2045" value="2035"></div>
<div><div class="tl" id="mo-tl"></div><p class="verdict" id="mo-v" aria-live="polite"></p></div>`,
  mosca: () => `<figure class="fig"><div class="mosca" style="grid-template-columns:minmax(0,1fr)">${figures.moscaInner()}</div></figure>`
};
function drawMosca() {
  if (!$('#mo-s')) return;
  const s = +$('#mo-s').value, m = +$('#mo-m').value, q = +$('#mo-q').value, now = new Date().getFullYear(), end = now + m + s, span = Math.max(end, q) - now + 1, pc = y => Math.max(0, y / span * 100).toFixed(2) + '%';
  const yr = n => n + (n === 1 ? ' year' : ' years'), late = end - q;
  $('#mo-so').textContent = yr(s); $('#mo-mo').textContent = yr(m); $('#mo-qo').textContent = q;
  $('#mo-tl').innerHTML = `<div>Migrating, ${now} to ${now + m}<div class="t"><i class="m" style="--l:0%;--w:${pc(m)}"></i><i class="q" style="--l:${pc(q - now)}"></i></div></div><div>Last vulnerable data must stay secret until ${end}<div class="t"><i class="s" style="--l:${pc(m)};--w:${pc(s)}"></i>${late > 0 ? `<i class="x" style="--l:${pc(Math.max(q - now, m))};--w:${pc(end - Math.max(q, now + m))}"></i>` : ''}<i class="q" style="--l:${pc(q - now)}"></i></div></div><div class="soft">Red line: your assumed Q-Day, ${q}</div>`;
  $('#mo-v').textContent = late > 0 ? `Exposed for ${yr(late)}. To avoid it, migration had to begin in ${q - s - m}.` : late === 0 ? 'Exactly on the line. Any slip in the migration leaves data exposed.' : `Covered, with ${yr(-late)} to spare, if you start this year.`;
}
