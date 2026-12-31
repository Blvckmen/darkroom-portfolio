/* Darkroom portfolio template. Copyright (c) 2026 Daniel Obeng, danielobeng.dev. MIT licence. */
/* Everything over the room: words, buttons, links, and the ordinary page people get when 3D isn't possible. */
(() => {
  const me = window.PORTFOLIO, $ = id => document.getElementById(id), root = document.documentElement;
  function help(text) { document.body.append(Object.assign(document.createElement('p'), { className: 'help', textContent: text })); root.classList.add('ready'); }
  if (!me) return help("content.js has a mistake in it, so the page can't read it. Look at the last line you changed: it's usually a missing comma or quote.");
  const list = v => Array.isArray(v) ? v : v ? [v] : []; me.series = list(me.series).map(s => ({ ...s, photos: list(s?.photos).filter(p => p?.file) })).filter(s => s.id && s.name && s.photos.length);
  if (!me.series.length) return help('content.js needs a list called series, with at least one group that has an id, a name and a photo.');
  // Words are always added as plain text, never as code
  function el(tag, props = {}, ...kids) { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) if (v !== undefined && v !== null && v !== false) k.startsWith('on') ? e.addEventListener(k.slice(2), v) : e.setAttribute(k, v === true ? '' : v); e.append(...kids.filter(c => c !== null && c !== undefined && c !== false)); return e; }
  const ICON = { left: 'M14.500 5.500 8 12l6.500 6.500', right: 'M9.500 5.500 16 12l-6.500 6.500', close: 'm6.500 6.500 11 11M17.500 6.500l-11 11' }, icon = n => { const s = el('span', { class: 'icon', 'aria-hidden': 'true' }); s.innerHTML = `<svg viewBox="0 0 24 24"><path d="${ICON[n]}"/></svg>`; return s; };
  const full = String(me.name || 'Your name'), rows = (full.includes('|') ? full.split('|') : full.split(' ')).map(r => r.trim()).filter(Boolean), name = rows.join(' '), calm = matchMedia('(prefers-reduced-motion: reduce)'), ask = new URLSearchParams(location.search);
  const keep = { get(k) { try { return localStorage.getItem('darkroom-' + k); } catch { return null; } }, set(k, v) { try { localStorage.setItem('darkroom-' + k, v); } catch { /* private window */ } } }, say = t => { $('says').textContent = ''; setTimeout(() => $('says').textContent = t, 40); };
  const all = me.series.flatMap((s, g) => s.photos.map((p, i) => ({ ...p, g, link: `${s.id}-${i + 1}` })));
  let still = keep.get('still') ? keep.get('still') === 'yes' : calm.matches, room = null, plain = false, view = 'name', at = -1, lit = false;

  $('hello').querySelector('h1').append(...rows.map((r, i) => el('span', {}, r + (i < rows.length - 1 ? ' ' : '')))); $('home').textContent = name; $('intro').textContent = me.intro || ''; $('start').textContent = me.start || 'See the prints';
  $('hint').textContent = matchMedia('(pointer: coarse)').matches ? 'Rub the paper with your finger to develop it faster' : 'Move over the paper to develop it faster';
  $('back').append(icon('left')); $('next').append(icon('right')); for (const b of document.querySelectorAll('.shut')) { b.append(icon('close')); b.onclick = () => b.closest('dialog').close(); } for (const d of document.querySelectorAll('dialog')) d.addEventListener('click', e => { if (e.target === d) d.close(); });
  const tabs = me.series.map((s, g) => { const b = el('a', { href: '#' + s.id }, s.name); $('groups').append(b); return b; });
  $('groups').addEventListener('click', e => { const b = e.target.closest('a'); if (b && !e.metaKey && !e.ctrlKey) { e.preventDefault(); go('#' + me.series[tabs.indexOf(b)].id); } });

  // ---- Where you are: the name, the line (#water) or one print (#water-2) -------------------------
  function read(hash) { let h = ''; try { h = decodeURIComponent(hash.replace(/^#/, '')); } catch { /* not one of ours */ } const g = me.series.findIndex(s => s.id === h), i = all.findIndex(p => p.link === h); return i >= 0 ? ['print', i] : g >= 0 ? ['line', g] : ['name', -1]; }
  function go(hash) { if (location.hash !== hash) history.pushState(null, '', hash || location.pathname + location.search); show(); }
  function mark(g) { tabs.forEach((t, k) => k === g ? t.setAttribute('aria-current', 'true') : t.removeAttribute('aria-current')); }
  function show({ focus = true } = {}) {
    const [v, i] = read(location.hash), was = at; view = v; at = i; for (const c of ['name', 'line', 'print']) root.classList.toggle('at-' + c, c === v); $('card').hidden = v !== 'print'; $('tag').textContent = '';
    if (v === 'name') { room.toName(was === -1 && false); if (focus) $('start').focus({ preventScroll: true }); }
    if (v === 'line') { room.toLine(room.groups[i].x + (innerWidth / innerHeight < .85 ? 0 : 1.9)); mark(i); if (focus) say(me.series[i].name); }
    if (v === 'print') { const p = all[i]; room.toPrint(i); mark(p.g); $('words').replaceChildren(el('h2', { tabindex: '-1' }, p.title || me.series[p.g].name), el('p', {}, [me.series[p.g].name, p.note].filter(Boolean).join(', ')), p.credit ? el('p', { class: 'by' }, 'Photo by ' + p.credit) : '', el('p', { class: 'unseen' }, p.alt || '')); $('count').textContent = `${i + 1} of ${all.length}`; if (focus) $('words').querySelector('h2').focus({ preventScroll: true }); }
  }
  const turn = d => { if (view === 'print') go('#' + all[(at + d + all.length) % all.length].link); else if (view === 'line') room.move(d * 2.62); else if (d > 0) go('#' + me.series[0].id); };
  addEventListener('popstate', () => { for (const d of document.querySelectorAll('dialog[open]')) d.close(); if (!plain) show(); });
  $('start').onclick = () => go('#' + me.series[0].id); $('home').onclick = () => plain ? scrollTo(0, 0) : go(''); $('back').onclick = () => turn(-1); $('next').onclick = () => turn(1); $('line').onclick = () => go('#' + me.series[all[at].g].id); $('full').onclick = () => big(all[at]);
  function big(p) { const d = $('big'), i = d.querySelector('img'); i.src = p.file; i.alt = p.alt || ''; d.querySelector('p').textContent = [p.title, p.credit && 'Photo by ' + p.credit].filter(Boolean).join('. '); d.showModal(); }
  function about() { const a = me.about || {}, box = $('about').querySelector('div'); if (!box.childNodes.length) box.append(aboutWords(a)); $('about').showModal(); }
  function aboutWords(a) {
    const w = el('div', { class: 'words' }, el('h2', {}, a.title || 'About')); for (const t of list(a.text)) w.append(el('p', {}, t));
    if (a.email) { const link = el('a', { class: 'address', href: 'mailto:' + a.email }, a.email), copy = el('button', { class: 'button', onclick: async () => { try { await navigator.clipboard.writeText(a.email); copy.textContent = 'Copied'; say('Address copied'); } catch { getSelection().selectAllChildren(link); copy.textContent = 'Press Ctrl+C or ⌘C'; } setTimeout(() => copy.textContent = 'Copy address', 2500); } }, 'Copy address'); w.append(el('div', { class: 'mail' }, link, copy)); }
    if (a.facts) { const dl = el('dl'); for (const [k, v] of Object.entries(a.facts)) dl.append(el('div', {}, el('dt', {}, k), el('dd', {}, v))); w.append(dl); } if (list(a.links).length) w.append(el('div', { class: 'links' }, ...a.links.map(l => el('a', { class: 'button', href: l.url, target: '_blank', rel: 'noopener' }, l.name, el('span', { class: 'unseen' }, ' (opens a new tab)'))))); return w;
  }

  // ---- Wheel, keys and light ---------------------------------------------------------------------------
  /* On a phone, a swipe goes on or back: sideways, or up and down, starting anywhere, however short. taken() says when a swipe on the picture already means something else */
  function swipes(move, taken = () => false) {
    let s = null; const scrolls = b => { for (; b && b !== document.body; b = b.parentElement) if (b.scrollHeight > b.clientHeight + 2 && /auto|scroll/.test(getComputedStyle(b).overflowY)) return true; return false; };
    addEventListener('touchstart', e => { const t = e.touches[0]; s = e.touches.length > 1 || root.classList.contains('plain') || document.querySelector('dialog[open]') || e.target.closest('input, textarea, select, #top, #menu') ? null : { x: t.clientX, y: t.clientY, t: e.timeStamp, picture: e.target.matches('canvas'), long: scrolls(e.target) }; }, { passive: true }); addEventListener('touchcancel', () => { s = null; });
    addEventListener('touchend', e => { const h = s; s = null; if (!h) return; const x = e.changedTouches[0].clientX - h.x, y = e.changedTouches[0].clientY - h.y, side = Math.abs(x) > Math.abs(y), far = side ? x : y; if (Math.abs(far) < 32 || (!side && h.long) || (h.picture && taken({ side, quick: e.timeStamp - h.t < 320 }))) return; move(-Math.sign(far)); });
  }
  swipes(turn, w => view === 'line' ? w.side : view === 'name' ? w.side || !w.quick : !room.ready);   // rubbing the paper and pulling the line come first
  let rest = 0; addEventListener('wheel', e => { if (plain || e.ctrlKey || document.querySelector('dialog[open]') || e.target.closest('#menu')) return; const d = Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX, t = performance.now(); if (view === 'line') { if (t > rest) room.move(d * .0062 * (e.deltaMode ? 30 : 1)); } else if (Math.abs(d) > 18 && t > rest) { rest = t + 900; turn(Math.sign(d)); } }, { passive: true });
  addEventListener('keydown', e => { if (plain || document.querySelector('dialog[open]') || e.altKey || e.ctrlKey || e.metaKey) return; if (e.key === 'ArrowRight') turn(1); else if (e.key === 'ArrowLeft') turn(-1); else if (e.key === 'Escape') { if (!$('menu').hidden) { menu(false); $('menu-button').focus(); } else if (view === 'print') $('line').click(); else if (view === 'line') go(''); } });
  $('lamp').onclick = () => { lit = !lit; root.classList.toggle('lit', lit); $('lamp').textContent = lit ? 'Turn off the light' : 'Turn on the light'; $('lamp').setAttribute('aria-pressed', lit); room?.light(lit); };

  // ---- Menu -------------------------------------------------------------------------------------------------
  const M = $('menu'), item = (t, f) => el('button', { onclick: f }, t), jump = f => () => { menu(false); f(); };
  M.append(el('div', {}, ...me.series.map(s => item(s.name, jump(() => plain ? document.getElementById('group-' + s.id).scrollIntoView() : go('#' + s.id)))), me.about && item('About and contact', jump(() => plain ? document.getElementById('group-about').scrollIntoView() : about()))));
  const motion = item('', () => { still = !still; keep.set('still', still ? 'yes' : 'no'); motion.textContent = still ? 'Turn motion on' : 'Turn motion off'; room?.run(); }), page = item('See as a page', jump(() => plain ? toRoom() : toPage())); motion.textContent = still ? 'Turn motion on' : 'Turn motion off'; M.append(el('div', { class: 'ways' }, page, motion)); if (me.credit) M.append(el('p', {}, 'Design by ', el('a', { href: 'https://danielobeng.dev', target: '_blank', rel: 'noopener' }, 'Daniel Obeng')));
  function menu(v) { M.hidden = !v; $('menu-button').setAttribute('aria-expanded', v); if (v) M.querySelector('button').focus(); } $('menu-button').onclick = () => menu(M.hidden); addEventListener('pointerdown', e => { if (!M.hidden && !e.target.closest('#menu, #menu-button')) menu(false); }, true); M.addEventListener('focusout', e => { if (e.relatedTarget && !e.relatedTarget.closest('#menu, #menu-button')) menu(false); });

  // ---- The same photos as an ordinary page ----------------------------------------------------------------------
  function toPage() {
    plain = true; root.classList.add('plain', 'ready'); room?.pause(true); const P = $('page'); P.hidden = false; $('card').hidden = true;
    if (!P.childNodes.length) { for (const s of me.series) P.append(el('section', { id: 'group-' + s.id }, el('header', {}, el('h2', {}, s.name), s.text && el('p', {}, s.text)), el('div', { class: 'grid' }, ...s.photos.map(p => el('figure', {}, el('button', { onclick: () => big(p), 'aria-label': 'See ' + (p.title || 'this photo') + ' full size' }, el('img', { src: p.file, alt: p.alt || '', loading: 'lazy' })), el('figcaption', {}, el('b', {}, p.title || ''), p.credit && ' Photo by ' + p.credit)))))); if (me.about) P.append(el('section', { id: 'group-about' }, aboutWords(me.about))); }
    page.textContent = 'Back to the darkroom'; page.hidden = motion.hidden = $('lamp').hidden = !room; if (room) $('lamp').hidden = true; const [v, i] = read(location.hash); if (v !== 'name') document.getElementById('group-' + me.series[v === 'line' ? i : all[i].g].id).scrollIntoView(); else scrollTo(0, 0);
  }
  function toRoom() { plain = false; root.classList.remove('plain'); $('page').hidden = true; $('lamp').hidden = false; page.textContent = 'See as a page'; room.pause(false); show({ focus: false }); }

  // ---- Start ---------------------------------------------------------------------------------------------------------
  function begin() {
    try {
      if (ask.has('page')) throw null; if (location.protocol === 'file:') throw new Error('Browsers do not let 3D scenes read photos from a folder. Put the site online, or run a local server, to see the darkroom.');
      const q = ask.get('quality'), tag = $('tag'); let shown = -1;
      room = makeRoom({ canvas: $('room'), me, name: rows, still: () => still, quality: q === null ? undefined : Math.min(2, Math.max(0, +q || 0)), onPick: i => go('#' + all[i].link), onOver: i => { shown = i; tag.textContent = i >= 0 ? all[i].title || '' : ''; }, onMove: g => { if (view === 'line') { mark(g); history.replaceState(null, '', '#' + me.series[g].id); } }, onDeveloped: () => root.classList.add('developed'), onLost: () => { room = null; toPage(); } });
      (function follow() { requestAnimationFrame(follow); if (shown < 0 || plain || view !== 'line' || !room) return; const [x, y] = room.spot(shown); tag.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, 0)`; })();
    } catch (error) { if (error) console.warn('This is the page version. ' + error.message); return toPage(); }
    const first = read(location.hash)[0] !== 'name'; root.classList.add('at-name'); room.start(first ? () => show({ focus: false }) : null).then(() => { root.classList.add('ready'); if (ask.has('test')) window.ROOM = room; });
  }
  requestAnimationFrame(() => setTimeout(begin, 30));
})();
