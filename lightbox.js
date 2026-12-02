/* Shared gallery pop-up: click an image in a gallery to view it large, with a strip of all pieces. */
(function () {
  var groups = [].slice.call(document.querySelectorAll('.gal, .artg, .story'));
  if (!groups.length) return;
  var lb, big, cap, count, strip, closeB, prevB, nextB, items = [], cur = -1, last, tx = null;
  function collect(g) { return [].slice.call(g.querySelectorAll('figure.gi')).filter(function (f) { return f.querySelector('img'); }); }
  function el(t, c, h) { var e = document.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; }
  function build() {
    if (lb) return;
    lb = el('div', ''); lb.id = 'lb'; lb.hidden = true; lb.setAttribute('role', 'dialog'); lb.setAttribute('aria-modal', 'true'); lb.setAttribute('aria-label', 'Image viewer');
    closeB = el('button', 'lbc', 'Close'); closeB.type = 'button';
    prevB = el('button', 'lbn lbp', '&larr;'); prevB.type = 'button'; prevB.setAttribute('aria-label', 'Previous');
    nextB = el('button', 'lbn lbx', '&rarr;'); nextB.type = 'button'; nextB.setAttribute('aria-label', 'Next');
    var stage = el('div', 'lbs'); big = el('img'); big.alt = ''; stage.appendChild(big);
    cap = el('div', 'lbcap'); count = el('div', 'lbcount'); strip = el('div', 'lbstrip');
    lb.appendChild(closeB); lb.appendChild(prevB); lb.appendChild(nextB); lb.appendChild(stage); lb.appendChild(cap); lb.appendChild(count); lb.appendChild(strip);
    document.body.appendChild(lb);
    closeB.onclick = close; prevB.onclick = function () { show(cur - 1); }; nextB.onclick = function () { show(cur + 1); };
    lb.addEventListener('click', function (e) { if (e.target === lb || e.target.classList.contains('lbs')) close(); });
    lb.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; }, { passive: true });
    lb.addEventListener('touchend', function (e) { if (tx === null) return; var d = e.changedTouches[0].clientX - tx; tx = null; if (Math.abs(d) > 50) show(cur + (d < 0 ? 1 : -1)); });
    document.addEventListener('keydown', function (e) {
      if (lb.hidden) return;
      if (e.key === 'Escape') close(); else if (e.key === 'ArrowRight') show(cur + 1); else if (e.key === 'ArrowLeft') show(cur - 1);
      else if (e.key === 'Tab') { var f = [closeB, prevB, nextB]; var i = f.indexOf(document.activeElement); e.preventDefault(); f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); }
    });
  }
  function src(f) { var i = f.querySelector('img'); return i.currentSrc || i.src; }
  function show(i) {
    i = (i + items.length) % items.length; cur = i;
    var f = items[i], fc = f.querySelector('figcaption');
    big.src = src(f); big.alt = f.querySelector('img').alt || '';
    cap.innerHTML = fc ? fc.innerHTML : ''; count.textContent = (i + 1) + ' / ' + items.length;
    [].forEach.call(strip.children, function (t, k) { t.classList.toggle('on', k === i); });
    var on = strip.children[i]; if (on && on.scrollIntoView) { strip.scrollLeft = on.offsetLeft - strip.clientWidth / 2 + on.clientWidth / 2; }
    history.replaceState(null, '', '#p' + (i + 1));
    [i - 1, i + 1].forEach(function (k) { var n = items[(k + items.length) % items.length]; if (n) { var p = new Image(); p.src = src(n); } });
  }
  function open(g, i) {
    build(); items = collect(g); last = document.activeElement;
    strip.innerHTML = '';
    items.forEach(function (f, k) { var t = el('button', 'lbt'); t.type = 'button'; t.setAttribute('aria-label', 'Show image ' + (k + 1)); var im = new Image(); im.src = src(f); im.alt = ''; t.appendChild(im); t.onclick = function () { show(k); }; strip.appendChild(t); });
    lb.hidden = false; document.body.classList.add('lb-open'); show(i); closeB.focus();
  }
  function close() {
    lb.hidden = true; document.body.classList.remove('lb-open');
    history.replaceState(null, '', location.pathname + location.search);
    if (last && last.focus) last.focus();
  }
  groups.forEach(function (g) {
    g.addEventListener('click', function (e) {
      if (document.body.classList.contains('ed-on')) return;
      var f = e.target.closest ? e.target.closest('figure.gi') : null;
      if (!f || !g.contains(f)) return;
      var its = collect(g), i = its.indexOf(f); if (i < 0) return;
      e.preventDefault(); open(g, i);
    });
  });
  var m = location.hash.match(/^#p(\d+)$/);
  if (m) { var its0 = collect(groups[0]), k = +m[1] - 1; if (its0[k]) open(groups[0], k); }
})();
