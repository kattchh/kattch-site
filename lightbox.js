/* Art page: a piece set to "match neighbor" is cropped to fill the height of the tallest piece in its row (rows depend on the screen width, so this runs in the browser). */
(function () {
  var g = document.querySelector('.gal.artg'); if (!g) return;
  function rows(figs) { var m = {}; figs.forEach(function (f) { var k = Math.round(f.getBoundingClientRect().top); (m[k] = m[k] || []).push(f); }); return m; }
  function mates(f, figs) { var t = Math.round(f.getBoundingClientRect().top); return figs.filter(function (x) { return x !== f && Math.abs(x.getBoundingClientRect().top - t) < 3; }); }
  function run() {
    var figs = [].slice.call(g.querySelectorAll('figure.gi'));
    figs.forEach(function (f) { f.classList.remove('m-ok'); });
    var ok = figs.filter(function (f) { return f.dataset.r === 'match' && mates(f, figs).some(function (x) { return x.dataset.r !== 'match'; }); });
    ok.forEach(function (f) { f.classList.add('m-ok'); });
  }
  window.__artMatch = run;
  window.__artPartner = function (f) {   // tallest non-match piece sharing this piece's row
    var figs = [].slice.call(g.querySelectorAll('figure.gi')), best = null;
    mates(f, figs).forEach(function (x) { if (x.dataset.r !== 'match' && (!best || x.getBoundingClientRect().height > best.getBoundingClientRect().height)) best = x; });
    return best;
  };
  var t; function soon() { clearTimeout(t); t = setTimeout(run, 60); }
  run(); window.addEventListener('load', run); window.addEventListener('resize', soon);
})();
/* Shared gallery pop-up: click an image in a gallery to view it large, with a strip of all pieces. */
(function () {
  var groups = [].slice.call(document.querySelectorAll('.gal, .artg, .story'));
  if (!groups.length) return;
  var lb, vid, side, grp, big, cap, count, strip, closeB, prevB, nextB, items = [], cur = -1, last, tx = null;
  function collect(g) { return [].slice.call(g.querySelectorAll('figure.gi')).filter(function (f) { return f.querySelector('img,video') && !f.classList.contains('pr'); }); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; }
  function build() {
    if (lb) return;
    lb = el('div', ''); lb.id = 'lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image viewer');
    closeB = el('button', 'lbc', '&times;'); closeB.type = 'button'; closeB.setAttribute('aria-label', 'Close'); closeB.style.fontSize = '32px'; closeB.style.lineHeight = '1'; closeB.style.padding = '4px 12px';
    prevB = el('button', 'lbn lbp', '&larr;'); prevB.type = 'button'; prevB.setAttribute('aria-label', 'Previous');
    nextB = el('button', 'lbn lbx', '&rarr;'); nextB.type = 'button'; nextB.setAttribute('aria-label', 'Next');
    var stage = el('div', 'lbs'); big = el('img'); big.alt = ''; stage.appendChild(big);
    vid = el('video'); vid.muted = true; vid.loop = true; vid.autoplay = true; vid.playsInline = true; vid.controls = true; vid.hidden = true; vid.style.cssText = 'max-width:100%;max-height:100%;display:block;border:1px solid var(--ink)'; stage.appendChild(vid);
    cap = el('div', 'lbcap'); count = el('div', 'lbcount'); strip = el('div', 'lbstrip');
    side = el('div', 'lbside'); var css = document.createElement('style');
    css.textContent = '.lbside{position:absolute;right:20px;top:50%;transform:translateY(-50%);display:flex;flex-direction:column;gap:8px;max-height:80vh;overflow-y:auto;z-index:2}.lbside[hidden]{display:none}.lbside button{width:56px;height:70px;padding:0;border:1px solid var(--ink);background:#ddd;opacity:.5;cursor:pointer;flex:0 0 auto}.lbside button img,.lbside button video{width:100%;height:100%;object-fit:cover;display:block}.lbside button.on,.lbside button:hover{opacity:1}.lbside button.on{outline:2px solid var(--ink);outline-offset:1px}@media(max-width:700px){.lbside{right:0;left:0;top:auto;bottom:8px;transform:none;flex-direction:row;justify-content:center;max-height:none;overflow-x:auto}.lbside button{width:44px;height:56px}}';
    document.head.appendChild(css); lb.appendChild(side);
    lb.tabIndex = -1; lb.style.outline = 'none'; lb.appendChild(closeB); lb.appendChild(stage); lb.appendChild(cap);
    document.body.appendChild(lb);
    closeB.onclick = close; prevB.onclick = function () { show(cur - 1); }; nextB.onclick = function () { show(cur + 1); };
    lb.addEventListener('click', function (e) { if (e.target !== big && e.target !== vid && !e.target.closest('.lbside')) close(); });
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (tx === null) return; var d = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'Tab') e.preventDefault();
    });
  }
  function isV(f) { return !!f.querySelector('video'); }
  function src(f) { var i = f.querySelector('img,video'); return i.currentSrc || i.src; }
  function thumb(f) {   // small preview: the picture, or a still frame of the clip
    if (isV(f)) { var v = document.createElement('video'); v.src = src(f); v.muted = true; v.preload = 'metadata'; v.playsInline = true; return v; }
    var im = new Image(); im.src = src(f); im.alt = ''; return im;
  }
  function setBig(f) {   // the big view is an <img> for pictures and a looping <video> for clips
    var a = f.querySelector('img,video');
    if (isV(f)) { vid.src = src(f); vid.hidden = false; big.hidden = true; vid.play().catch(function () {}); }
    else { vid.pause(); vid.removeAttribute('src'); vid.hidden = true; big.hidden = false; big.src = a.dataset.full ? new URL(a.dataset.full, location.href).href : src(f); big.alt = a.alt || ''; }
  }
  function show(i) {
    i = (i + items.length) % items.length; cur = i;
    var f = items[i], fc = f.querySelector('figcaption');
    setBig(f);
    cap.innerHTML = fc ? fc.innerHTML : '';
    var subs = [f].concat([].filter.call(grp.querySelectorAll('figure.gi.pr'), function (k) { return k.dataset['for'] === f.dataset.src && k.querySelector('img,video'); }));
    side.innerHTML = ''; side.hidden = subs.length < 2;
    if (subs.length > 1) subs.forEach(function (sf, k) {
      var b = el('button'); b.type = 'button'; b.setAttribute('aria-label', k ? 'Progress shot ' + k : 'Finished piece'); if (!k) b.className = 'on';
      b.appendChild(thumb(sf));
      b.onclick = function (ev) {
        ev.stopPropagation(); setBig(sf);
        var c2 = sf.querySelector('figcaption'); cap.innerHTML = (c2 ? c2.innerHTML : '') || (fc ? fc.innerHTML : '');
        [].forEach.call(side.children, function (x, j) { x.classList.toggle('on', j === k); });
      };
      side.appendChild(b);
    }); count.textContent = (i + 1) + ' / ' + items.length;
    [].forEach.call(strip.children, function (t, k) { t.classList.toggle('on', k === i); });
    var on = strip.children[i]; if (on && on.scrollIntoView) { strip.scrollLeft = on.offsetLeft - strip.clientWidth / 2 + on.clientWidth / 2; }
    history.replaceState(null, '', '#p' + (i + 1));
    [i - 1, i + 1].forEach(function (k) { var n = items[(k + items.length) % items.length]; if (n && !isV(n)) { var p = new Image(); p.src = src(n); } });
  }
  function open(g, i) {
    build(); grp = g; items = collect(g); last = document.activeElement;
    strip.innerHTML = '';
    items.forEach(function (f, k) { var t = el('button', 'lbt'); t.type = 'button'; t.setAttribute('aria-label', 'Show image ' + (k + 1)); t.appendChild(thumb(f)); t.onclick = function () { show(k); }; strip.appendChild(t); });
    lb.hidden = false; document.body.classList.add('lb-open'); show(i); lb.focus();
  }
  function close() {
    lb.hidden = true; document.body.classList.remove('lb-open'); vid.pause();
    history.replaceState(null, '', location.pathname + location.search);
    if (last && last.focus) last.focus();
  }
  var pd = null;
  document.addEventListener('pointerdown', function (e) { pd = [e.clientX, e.clientY]; }, true);
  groups.forEach(function (g) {
    g.addEventListener('click', function (e) {
      var f = e.target.closest ? e.target.closest('figure.gi') : null;
      if (!f || !g.contains(f)) return;
      if (document.body.classList.contains('ed-on')) {   // edit mode: only a plain click on the picture itself (not a button, text, crop, or a drag)
        if (e.target.closest('button, [contenteditable], .ed-pan') || f.classList.contains('txt') || f.classList.contains('cap')) return;
        if (pd && Math.abs(e.clientX - pd[0]) + Math.abs(e.clientY - pd[1]) > 5) return;
      }
      var its = collect(g), i = its.indexOf(f); if (i < 0) return;
      e.preventDefault(); open(g, i);
    });
  });
  var m = location.hash.match(/^#p(\d+)$/);
  if (m) { var its0 = collect(groups[0]), k = +m[1] - 1; if (its0[k]) open(groups[0], k); }
})();

/* gallery clips: start loading about a screen before they appear, play while on screen, pause when off it.
   Also covers browsers that skip or block autoplay: ask again on a click / key / tap. */
(function () {
  var vids = [].slice.call(document.querySelectorAll('video[autoplay], video[data-auto]'));
  if (!vids.length) return;
  function play(v) { if (!v.paused) return; v.muted = true; var p = v.play(); if (p) p.catch(function () {}); }
  function inView(v) { var r = v.getBoundingClientRect(); return r.bottom > 0 && r.top < innerHeight; }
  function load(v) { if (v.preload === 'auto') return; v.preload = 'auto'; if (v.readyState === 0) v.load(); }
  if (window.IntersectionObserver) {
    var near = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { load(e.target); near.unobserve(e.target); } }); }, { rootMargin: '100% 0px' });
    var seen = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) play(e.target); else e.target.pause(); }); });
    vids.forEach(function (v) { near.observe(v); seen.observe(v); v.addEventListener('canplay', function () { if (inView(v)) play(v); }, { once: true }); });
  } else vids.forEach(play);
  ['pointerdown', 'keydown', 'touchend'].forEach(function (t) { addEventListener(t, function () { vids.filter(inView).forEach(play); }, { capture: true, passive: true }); });
})();
