/* Система афиши для главной: фильтры «месяц» + «тип» и два способа показа —
   по датам (data-mode="date") и по спектаклям (data-mode="show"). */
/* Всплывающая афиша при наведении на строку с data-show (только мышь).
   KVPop(контейнер, селектор строки, доля ширины строки — левее неё афиша не заходит) */
window.KVPop = function (box, rowSel, minR) {
  if (!box || !matchMedia('(hover: hover) and (pointer: fine)').matches) return;
  var H = window.KVH, S = KV.shows;
  var pop = document.createElement('div'); pop.className = 'afs-pop'; pop.setAttribute('aria-hidden', 'true'); document.body.appendChild(pop);
  var cur = '', tx = 0, ty = 0, x = 0, y = 0, raf = 0;
  function fill(k) {
    var s = S[k], i = 0, seed = 0; for (; i < k.length; i++) seed += k.charCodeAt(i);
    if (!s || !s.photo) { pop.innerHTML = ''; return; }
    var edge = window.KVStrip ? window.KVStrip(seed * 37, 30) : '';
    pop.style.setProperty('--rot', ((seed % 7) - 3) * .8 + 'deg');
    pop.innerHTML = '<div class="card"><span class="tape"></span><img src="photos/' + s.photo + '" alt=""><div class="edge">' + edge + '</div></div>' +
      '<span class="tag">' + H.esc(s.genre) + (s.age ? ' · ' + s.age : '') + '</span>';
  }
  function hide() { pop.classList.remove('on'); cur = ''; }
  function loop() { x += (tx - x) * .22; y += (ty - y) * .22; pop.style.transform = 'translate(' + x + 'px,' + y + 'px)'; raf = (Math.abs(tx - x) + Math.abs(ty - y) > .5) ? requestAnimationFrame(loop) : 0; }
  box.addEventListener('mousemove', function (e) {
    var row = e.target.closest(rowSel);
    if (!row || !row.dataset.show || e.target.closest('button')) { hide(); return; }
    if (row.dataset.show !== cur) { cur = row.dataset.show; fill(cur); }
    var w = pop.offsetWidth || 340, h = pop.offsetHeight || 260, r = row.getBoundingClientRect();
    tx = Math.min(Math.max(e.clientX + 40, r.left + r.width * (minR || 0)), innerWidth - w - 16);
    ty = Math.max(16, Math.min(e.clientY - h / 2, innerHeight - h - 16));
    if (!pop.classList.contains('on')) { x = tx; y = ty; pop.classList.add('on'); }
    if (!raf) raf = requestAnimationFrame(loop);
  });
  box.addEventListener('mouseleave', hide);
  addEventListener('scroll', hide, { passive: true });
};

(function () {
  var host = document.getElementById('afs');
  if (!host) return;
  var H = window.KVH, S = KV.shows, SC = KV.scenes, MODE = host.dataset.mode;
  var PRICE = { drama: 1000, kids: 700, concert: 400, excursion: 500 }; /* цены театра 08.12 */
  var TYPES = [['all', 'Всё'], ['drama', 'Спектакли'], ['kids', 'Детям'], ['concert', 'Концерты'], ['excursion', 'Экскурсия']];
  var months = []; H.upcoming.forEach(function (e) { var m = e.date.slice(0, 7); if (months.indexOf(m) < 0) months.push(m); });
  var st = { m: 'all', t: 'all', s: 'all', n: MODE === 'date' ? 10 : 6, open: {} };
  /* итоговая концепция: data-switch — переключатель «По датам / По спектаклям», data-scenes — фильтр по площадкам, месяц списком */
  var SW = host.hasAttribute('data-switch'), ONE = host.dataset.switch === 'off'; /* data-switch="off" — только «По датам», без переключателя */
  var SCN = [['all', 'Все площадки']].concat(['main', 'small', 'hall'].map(function (k) { return [k, SC[k]]; }));
  function N() { return MODE === 'date' ? 10 : 6; }

  host.innerHTML = SW ?
    '<div class="afs-top">' + (ONE ? '' : '<div class="afs-sw" role="group" aria-label="Как показать афишу" id="afs-sw"></div>') + '<div class="afs-msel" id="afs-ms"></div></div>' +
    '<div class="afs-f"><div class="afs-row" role="group" aria-label="Что" id="afs-t"></div></div>' +
    '<div class="afs-sum" id="afs-sum" aria-live="polite"></div><div id="afs-out"></div><div class="afs-more" id="afs-more"></div>' :
    '<div class="afs-f"><div class="afs-row" role="group" aria-label="Месяц" id="afs-m"></div>' +
    '<div class="afs-row" role="group" aria-label="Что" id="afs-t"></div></div>' +
    '<div class="afs-sum" id="afs-sum" aria-live="polite"></div><div id="afs-out"></div><div class="afs-more" id="afs-more"></div>';

  function plural(n, a, b, c) { var x = n % 10, y = n % 100; return x === 1 && y !== 11 ? a : x >= 2 && x <= 4 && (y < 10 || y >= 20) ? b : c; }
  function ok(e) { var s = S[e.show]; if (s.type === 'fest') return false; if (st.m !== 'all' && e.date.slice(0, 7) !== st.m) return false; if (st.t !== 'all' && s.type !== st.t) return false; if (st.s !== 'all' && e.scene !== st.s) return false; return true; }
  function act(e, small) {
    /* статусы (замечание 08.12, п. 9): «Скоро в продаже», «Все билеты проданы», «Осталось мало билетов» */
    if (e.status === 'sold') return '<span class="afs-no">Все билеты проданы</span>';
    if (e.status === 'soon') return '<span class="afs-no soon">Скоро в продаже</span>';
    if (e.status === 'group') return '<button class="afs-btn ghost" type="button" data-buy="' + e.id + '">Заявка</button>';
    return '<button class="afs-btn" type="button" data-buy="' + e.id + '">' + (small ? 'Купить' : 'Купить билет') + '</button>';
  }
  function chipsRow(arr, cur, key) {
    return arr.map(function (o) { return '<button type="button" class="afs-chip" data-' + key + '="' + o[0] + '" aria-pressed="' + (o[0] === cur) + '">' + o[1] + '</button>'; }).join('');
  }

  /* обрывок бумаги: рваные верх и низ, у каждого показа свой (зерно — id показа) */
  function rnd(seed) { var x = 0, i = 0; for (; i < seed.length; i++) x = (x * 31 + seed.charCodeAt(i)) % 2147483647; return function () { x = (x * 16807) % 2147483647; return x / 2147483647; }; }
  function torn(id) {
    var r = rnd('t' + id), top = [], bot = [], x;
    for (x = 0; x < 100; x += 7 + r() * 6) top.push(x.toFixed(1) + '% ' + (r() * 7).toFixed(1) + '%');
    top.push('100% ' + (r() * 6).toFixed(1) + '%');
    for (x = 100; x > 0; x -= 7 + r() * 6) bot.push(x.toFixed(1) + '% ' + (93 + r() * 7).toFixed(1) + '%');
    bot.push('0% ' + (94 + r() * 6).toFixed(1) + '%');
    return 'polygon(' + top.concat(bot).join(',') + ')';
  }
  function tilt(id) { return ((rnd('r' + id)() - .5) * 5).toFixed(1); }
  function byDate(list) {
    var h = '', cd = '', cm = '';
    list.slice(0, st.n).forEach(function (e) {
      var s = S[e.show], d = H.pd(e.date), m = e.date.slice(0, 7), first = e.date !== cd, we = d.getDay() === 0 || d.getDay() === 6;
      if (m !== cm && st.m === 'all') { h += '<div class="afs-mh">' + H.MN[d.getMonth()] + '</div>'; }
      cm = m; cd = e.date;
      h += '<div class="afs-ev' + (first ? ' first' : '') + (first && h ? ' newday' : '') + '" data-show="' + e.show + '">' +
        '<span class="afs-d' + (we ? ' we' : '') + '" style="--r:' + tilt(e.id) + 'deg"><span class="pp" style="clip-path:' + torn(e.id) + '"><b>' + d.getDate() + '</b> ' + H.MG[d.getMonth()].slice(0, 3) + '<small>' + H.WD[d.getDay()] + '</small></span></span>' +
        '<span class="afs-tm">' + e.time + '</span>' +
        '<span class="afs-th">' + (s.photo ? '<img src="photos/' + s.photo + '" alt="" loading="lazy">' : '') + '</span>' +
        '<span class="afs-ti"><a href="' + H.showUrl(e.show) + '">' + H.esc(s.title) + '</a>' + (e.prem ? '<em>премьера</em>' : '') +
        '<small>' + H.esc(s.genre) + (s.age ? ' · ' + s.age : '') + ' · ' + SC[e.scene] + (s.pk ? ' · Пушкинская карта' : '') + '</small></span>' +
        '<span class="afs-pr">' + (PRICE[s.type] ? 'от ' + PRICE[s.type] + ' ₽' : '') + (e.status === 'few' ? '<small>осталось мало билетов</small>' : '') + '</span>' +
        '<span class="afs-ac">' + act(e) + '</span></div>';
    });
    return h;
  }

  function byShow(list) {
    var g = [], map = {}; list.forEach(function (e) { if (!map[e.show]) { map[e.show] = []; g.push(e.show); } map[e.show].push(e); });
    return { total: g.length, html: '<div class="afs-grid">' + g.slice(0, st.n).map(function (k) {
      var s = S[k], ev = map[k], lim = st.open[k] ? 99 : 4, prem = ev.some(function (e) { return e.prem; });
      return '<article class="afs-card"><a class="afs-ph" href="' + H.showUrl(k) + '" tabindex="-1">' + (s.photo ? '<img src="photos/' + s.photo + '" alt="" loading="lazy">' : '<span>' + H.esc(s.short || s.title) + '</span>') + (prem ? '<em>премьера</em>' : '') + '</a>' +
        '<div class="afs-cb"><h3><a href="' + H.showUrl(k) + '">' + H.esc(s.title) + '</a></h3><p>' + H.esc(s.genre) + (s.age ? ' · ' + s.age : '') + (PRICE[s.type] ? ' · от ' + PRICE[s.type] + ' ₽' : '') + '</p>' +
        '<div class="afs-dates">' + ev.slice(0, lim).map(function (e) {
          var d = H.pd(e.date), l = '<b>' + d.getDate() + ' ' + H.MG[d.getMonth()].slice(0, 3) + '</b><span>' + H.WS[d.getDay()] + ', ' + e.time + '</span>';
          return e.status === 'sold' ? '<span class="afs-dt sold" title="Все билеты проданы">' + l + '</span>' : e.status === 'soon' ? '<span class="afs-dt soon" title="Скоро в продаже">' + l + '<i>скоро в продаже</i></span>' : '<button type="button" class="afs-dt' + (e.status === 'few' ? ' few' : '') + '" data-buy="' + e.id + '">' + l + '</button>';
        }).join('') + (ev.length > lim ? '<button type="button" class="afs-dt more" data-open="' + k + '"><b>ещё ' + (ev.length - lim) + '</b><span>' + plural(ev.length - lim, 'дата', 'даты', 'дат') + '</span></button>' : '') + '</div></div></article>';
    }).join('') + '</div>' };
  }

  function render() {
    var MS = [['all', 'Все даты']].concat(months.map(function (m) { return [m, H.MN[+m.split('-')[1] - 1]]; }));
    if (SW) {
      if (!ONE) document.getElementById('afs-sw').innerHTML = [['date', 'По датам'], ['show', 'По спектаклям']].map(function (o) { return '<button type="button" data-mode="' + o[0] + '" aria-pressed="' + (o[0] === MODE) + '">' + o[1] + '</button>'; }).join('');
      /* месяц — свой выпадающий список в стиле сайта (системный выбивался) */
      var cur = MS.filter(function (o) { return o[0] === st.m; })[0] || MS[0];
      document.getElementById('afs-ms').innerHTML = '<button type="button" class="afs-mbtn" aria-haspopup="listbox" aria-expanded="false" aria-label="Месяц: ' + cur[1] + '">' + cur[1] + '</button>' +
        '<ul class="afs-mlist" role="listbox" aria-label="Месяц" hidden>' + MS.map(function (o) { return '<li role="option" aria-selected="' + (o[0] === st.m) + '"><button type="button" data-mv="' + o[0] + '">' + o[1] + '</button></li>'; }).join('') + '</ul>';
      /* фильтр по площадкам убран по просьбе театра (01.12): площадка указана в описании показа */
    } else document.getElementById('afs-m').innerHTML = chipsRow(MS, st.m, 'm');
    /* замечание театра 01.12: «Сертификат» в ряду фильтров — ссылка вниз к блоку подарка, не фильтр */
    var GIFT = document.getElementById('gift');
    document.getElementById('afs-t').innerHTML = chipsRow(TYPES, st.t, 't') + '<a class="afs-chip afs-cert" href="' + (GIFT ? '#gift' : 'zritelyam.html#sertifikat') + '">Сертификат</a>';
    var list = H.upcoming.filter(ok), out = document.getElementById('afs-out'), more = document.getElementById('afs-more');
    var shows = {}; list.forEach(function (e) { shows[e.show] = 1; });
    var ns = Object.keys(shows).length;
    document.getElementById('afs-sum').textContent = list.length + ' ' + plural(list.length, 'показ', 'показа', 'показов') + ' · ' + ns + ' ' + plural(ns, 'спектакль', 'спектакля', 'спектаклей');
    if (!list.length) { out.innerHTML = '<p class="afs-empty">В этом месяце таких событий нет.</p>'; more.innerHTML = ''; return; }
    if (MODE === 'date') {
      out.innerHTML = byDate(list);
      var rest = list.length - st.n;
      more.innerHTML = rest > 0 ? '<button type="button" class="afs-btn ghost" data-more>Показать ещё ' + Math.min(rest, 10) + ' из ' + rest + '</button>' : '';
    } else {
      var r = byShow(list); out.innerHTML = r.html;
      more.innerHTML = r.total > st.n ? '<button type="button" class="afs-btn ghost" data-more>Показать все спектакли — ' + r.total + '</button>' : '';
    }
  }
  host.addEventListener('click', function (ev) {
    var t = ev.target, b;
    if ((b = t.closest('.afs-sw [data-mode]'))) { MODE = b.dataset.mode; host.dataset.mode = MODE; st.n = N(); render(); return; }
    if ((b = t.closest('[data-s]'))) { st.s = b.dataset.s; st.n = N(); render(); return; }
    if ((b = t.closest('[data-m]'))) { st.m = b.dataset.m; st.n = MODE === 'date' ? 10 : 6; render(); return; }
    if ((b = t.closest('[data-t]'))) { st.t = b.dataset.t; st.n = MODE === 'date' ? 10 : 6; render(); return; }
    if (t.closest('[data-more]')) { st.n += MODE === 'date' ? 10 : 99; render(); return; }
    if ((b = t.closest('[data-open]'))) { st.open[b.dataset.open] = true; render(); }
  });

  function mclose(focus) { var b = host.querySelector('.afs-mbtn'), l = host.querySelector('.afs-mlist'); if (!l || l.hidden) return; l.hidden = true; b.setAttribute('aria-expanded', 'false'); if (focus) b.focus(); }
  host.addEventListener('click', function (ev) {
    var b = ev.target.closest('.afs-mbtn'), v = ev.target.closest('[data-mv]');
    if (b) { var l = host.querySelector('.afs-mlist'), open = l.hidden; l.hidden = !open; b.setAttribute('aria-expanded', open); if (open) (l.querySelector('[aria-selected="true"] button') || l.querySelector('button')).focus(); ev.stopPropagation(); return; }
    if (v) { st.m = v.dataset.mv; st.n = N(); render(); var nb = host.querySelector('.afs-mbtn'); if (nb) nb.focus(); }
  });
  document.addEventListener('click', function (ev) { if (!ev.target.closest('#afs-ms')) mclose(); });
  host.addEventListener('keydown', function (ev) {
    if (!ev.target.closest('#afs-ms')) return;
    if (ev.key === 'Escape') { mclose(true); return; }
    if (ev.key === 'ArrowDown' || ev.key === 'ArrowUp') {
      var bs = [].slice.call(host.querySelectorAll('.afs-mlist button')), i = bs.indexOf(document.activeElement);
      if (i < 0) return; ev.preventDefault(); bs[(i + (ev.key === 'ArrowDown' ? 1 : -1) + bs.length) % bs.length].focus();
    }
  });
  /* ссылки с других блоков страницы сразу ставят фильтр афиши: data-af="месяц|тип" */
  document.addEventListener('click', function (ev) {
    var a = ev.target.closest('[data-af]'); if (!a) return;
    ev.preventDefault(); document.getElementById('afisha').scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    var p = a.dataset.af.split('|');
    st.m = months.indexOf(p[0]) >= 0 ? p[0] : 'all'; st.t = p[1] || 'all'; st.n = MODE === 'date' ? 10 : 6; render();
  });
  if (MODE === 'date' && host.hasAttribute('data-hover')) window.KVPop(host, '.afs-ev', .5);
  render();
})();
