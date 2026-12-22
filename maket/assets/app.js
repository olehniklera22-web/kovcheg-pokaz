(function () {
  var KV = window.KV, S = KV.shows, root = document.documentElement;
  /* текущий репертуар театра (rep-data.js, файл театра 02.12): связываем со спектаклями афиши по названию;
     спектакли, которых сейчас нет в афише, тоже получают свою страницу */
  KV.rep = {};
  if (window.KV_REP) {
    var nt = function (t) { return String(t).toLowerCase().replace(/ё/g, 'е').replace(/[«»"„“.,!?…()]/g, '').replace(/\s+/g, ' ').trim(); };
    var byT = {}; Object.keys(S).forEach(function (k) { byT[nt(S[k].title)] = k; });
    window.KV_REP.forEach(function (r) {
      var n = nt(r.t), k = byT[n] || Object.keys(byT).filter(function (t) { return n.indexOf(t) === 0 || t.indexOf(n) === 0; }).map(function (t) { return byT[t]; })[0];
      if (!k) { k = r.id; S[k] = { title: r.t, author: r.a, genre: r.g || 'Спектакль', age: r.age, type: parseInt(r.age, 10) <= 7 ? 'kids' : 'drama', photo: r.ph || '', desc: r.d[0] || '' }; }
      else if (r.ph) S[k].photo = r.ph;
      if (r.sub) S[k].sub = r.sub; /* подзаголовок спектакля (замечание 08.12: «Бабы» — «История одной раковины») */ /* фото из папки театра (1600 px) вместо фото со старого сайта (500 px) и афиш с надписями */
      r.key = k; KV.rep[k] = r;
    });
    /* сцена спектакля — из файла театра (03.12): показы в афише берут её оттуда */
    var SK = {}; Object.keys(KV.scenes).forEach(function (k) { SK[KV.scenes[k]] = k; });
    KV.events.forEach(function (e) { var r = KV.rep[e.show]; if (r && r.scene && SK[r.scene]) e.scene = SK[r.scene]; });
  }
  root.classList.add('js');

  /* ---------- helpers ---------- */
  var MG = ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  var MN = ['Январь','Февраль','Март','Апрель','Май','Июнь','Июль','Август','Сентябрь','Октябрь','Ноябрь','Декабрь'];
  var WD = ['воскресенье','понедельник','вторник','среда','четверг','пятница','суббота'];
  var WS = ['вс','пн','вт','ср','чт','пт','сб'];
  function pd(s) { var a = s.split('-'); return new Date(+a[0], a[1] - 1, +a[2]); }
  function iso(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function store(k, v) { try { if (v === undefined) return JSON.parse(localStorage.getItem(k)); localStorage.setItem(k, JSON.stringify(v)); } catch (e) { return null; } }
  var qs = new URLSearchParams(location.search);
  var TODAY = qs.get('today') ? pd(qs.get('today')) : new Date();
  TODAY.setHours(0, 0, 0, 0);
  var upcoming = KV.events.filter(function (e) { return pd(e.date) >= TODAY; });
  if (!upcoming.length) upcoming = KV.events.slice();
  function ageNum(a) { return parseInt(a, 10) || 0; }
  function title(s) { return s.short || s.title; }
  function photo(s, cls) {
    return s.photo
      ? '<div class="ph ' + (cls || '') + '"><img src="photos/' + s.photo + '" alt="' + esc(s.title) + '" loading="lazy"></div>'
      : '<div class="ph ph-none ' + (cls || '') + '" aria-hidden="true"><span>' + esc(title(s)) + '</span></div>';
  }
  function tags(e, s) {
    var t = [];
    if (e.prem) t.push('<span class="tag tag-prem">Премьера</span>');
    if (s.age) t.push('<span class="tag tag-age">' + s.age + '</span>');
    if (s.pk && e.status !== 'group' && e.status !== 'info') t.push('<span class="tag tag-pk">Пушкинская карта</span>');
    if (e.status === 'few') t.push('<span class="tag tag-few">Осталось мало билетов</span>');
    if (e.status === 'sold') t.push('<span class="tag tag-sold">Все билеты проданы</span>');
    if (e.status === 'soon') t.push('<span class="tag tag-few">Скоро в продаже</span>');
    if (e.status === 'group') t.push('<span class="tag tag-group">Только по заявке</span>');
    return t.join('');
  }
  function action(e) {
    if (e.status === 'sold') return '<button class="btn btn-sm is-off" disabled>Все билеты проданы</button><span class="st">Следите за возвратами</span>';
    if (e.status === 'soon') return '<button class="btn btn-sm is-off" disabled>Скоро в продаже</button>';
    if (e.status === 'group') return '<button class="btn btn-sm btn-line" data-buy="' + e.id + '">Оставить заявку</button><span class="st">Для школ и групп</span>';
    if (e.status === 'info') return '<a class="btn btn-sm btn-line" href="#">Программа</a><span class="st">Под открытым небом</span>';
    return '<button class="btn btn-sm btn-buy" data-buy="' + e.id + '">Купить</button>';
  }
  function evRow(e, mode) {
    var s = S[e.show], d = pd(e.date);
    var date = mode === 'day'
      ? '<div class="date"><b>' + e.time + '</b></div>'
      : '<div class="date"><b>' + d.getDate() + '</b><span>' + MG[d.getMonth()].slice(0, 3) + '<br>' + WS[d.getDay()] + '</span></div>';
    var meta = (mode === 'day' ? '' : '<span class="time">' + e.time + (e.end ? '-' + e.end : '') + '</span> · ') +
      KV.scenes[e.scene] + ' · ' + esc(s.author) + (s.dir ? ', реж. ' + esc(s.dir) : '');
    return '<article class="ev">' + date +
      '<a class="thumb" href="#" tabindex="-1" aria-hidden="true">' + photo(s) + '</a>' +
      '<div class="info"><h3 class="title"><a href="#">' + esc(s.title) + '</a></h3>' +
      '<div class="meta">' + (e.note ? esc(e.note) + ' · ' : '') + esc(s.genre) + ' · ' + meta + '</div>' +
      '<div class="tags">' + tags(e, s) + '</div></div>' +
      '<div class="act">' + action(e) + '</div></article>';
  }
  /* вариант 2 (своя гамма) переносится между страницами параметром ?v=2 */
  var V2 = qs.get('v') === '2' || document.body.classList.contains('pal-sage');
  if (V2) document.body.classList.add('pal-sage');
  function withV(u) { return V2 ? u + (u.indexOf('?') < 0 ? '?' : '&') + 'v=2' : u; }
  /* концерты филармонии — без своей страницы: ведём к строке концерта на странице «Филармония» (решение 01.12) */
  function showUrl(k) { return S[k] && S[k].type === 'excursion' ? withV('zritelyam.html') + '#ekskursiya' : S[k] && S[k].type === 'concert' ? withV('filarmoniya.html') + '#' + k : withV('spektakl.html?id=' + k); }
  function artistUrl(id) { return withV('artist.html?id=' + id); }
  /* фото человека: портрет театра (без вырезания фона — просьба театра 26.11), иначе прежнее фото, иначе инициалы */
  function face(id, name) {
    var F = window.KV_FACES || {};
    if (F[id]) return '<img class="is-photo" src="photos/portraits/' + F[id] + '" alt="" loading="lazy">';
    if (/^\d+$/.test(id) && +id < 28) return '<img src="photos/artists/' + id + '.png" alt="" loading="lazy">';
    return '<span class="ini">' + esc((name || '').split(' ').map(function (w) { return w[0]; }).join('')) + '</span>';
  }

  /* замечание 08.12 (п. 2): кнопка «Наверх» на длинных страницах */
  (function () {
    var b = document.createElement('button'); b.type = 'button'; b.className = 'to-top'; b.setAttribute('aria-label', 'Наверх');
    b.innerHTML = '<i aria-hidden="true">↑</i><span>Наверх</span>';
    b.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' }); });
    document.body.appendChild(b);
    var f = function () { b.classList.toggle('on', window.scrollY > window.innerHeight * 1.2); };
    window.addEventListener('scroll', f, { passive: true }); f();
  })();
  window.KVH = { pd: pd, iso: iso, esc: esc, MG: MG, MN: MN, WD: WD, WS: WS, TODAY: TODAY, upcoming: upcoming, evRow: evRow, ageNum: ageNum, title: title, photo: photo, V2: V2, withV: withV, showUrl: showUrl, artistUrl: artistUrl, face: face };

  /* ---------- header & footer ---------- */
  var page = document.body.dataset.page;
  var eye = '<svg viewBox="0 0 24 14" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M1 7s4-6 11-6 11 6 11 6-4 6-11 6S1 7 1 7z"/><circle cx="12" cy="7" r="3"/></svg>';
  /* меню макета 04.12: страница спектакля в меню не выносится, «Спектакли» как раздела нет */
  /* структура сайта от заказчика (03.12): Филармония — внутри Репертуара, Контакты — отдельным пунктом */
  var NAV = [['afisha', 'Афиша', 'afisha.html'], ['repertuar', 'Репертуар', 'repertuar.html'], ['troupe', 'Лица театра', 'truppa.html'], ['teatr', 'Театр', 'teatr.html'], ['festivali', 'Фестивали', 'festivali.html'], ['zritelyam', 'Зрителям', 'zritelyam.html'], ['kontakty', 'Контакты', 'kontakty.html']];
  var MAX = 'https://max.ru/join/q4mXmf1zBhMo9gT-FpJSCpZHBrP0lI-954RdatDHlOc';
  var hdr = document.getElementById('site-header');
  if (hdr) hdr.outerHTML =
    '<a class="sr" href="#main">Перейти к содержанию</a>' +
    /* версия для слабовидящих — по приказу Минкомсвязи № 483 и ГОСТ Р 52872-2019 (правка 04.12):
       текст до 200 %, шрифт, интервалы, 5 цветовых схем с текстовыми подписями, изображения, сброс настроек */
    '<div class="a11y-panel" id="a11y" role="region" aria-label="Настройки версии для слабовидящих"><div class="wrap">' +
      '<div class="grp a11y-tgl"><button type="button" class="a11y-more" aria-expanded="false" aria-controls="a11y-opts">Настройки</button><button type="button" data-off="1">Обычная версия сайта</button></div>' +
      '<div class="a11y-opts" id="a11y-opts">' +
      '<div class="grp" role="group" aria-label="Размер шрифта"><span>Размер шрифта</span><button data-fz="0" aria-label="Обычный размер шрифта">А <small>100%</small></button><button data-fz="1" aria-label="Крупный шрифт, 150 процентов">А <small>150%</small></button><button data-fz="2" aria-label="Очень крупный шрифт, 200 процентов">А <small>200%</small></button></div>' +
      '<div class="grp" role="group" aria-label="Цветовая схема"><span>Цвета</span><button data-cl="wb" class="cs cs-wb">Белым по чёрному</button><button data-cl="bw" class="cs cs-bw">Чёрным по белому</button><button data-cl="bl" class="cs cs-bl">Синим по голубому</button><button data-cl="br" class="cs cs-br">Коричневым по бежевому</button><button data-cl="gr" class="cs cs-gr">Зелёным по коричневому</button></div>' +
      '<div class="grp" role="group" aria-label="Изображения"><span>Изображения</span><button data-img="1">Включить</button><button data-img="0">Выключить</button><button data-img="2">Чёрно-белые</button></div>' +
      '<div class="grp" role="group" aria-label="Шрифт"><span>Шрифт</span><button data-ff="0">Без засечек</button><button data-ff="1" style="font-family:Georgia,serif">С засечками</button></div>' +
      '<div class="grp" role="group" aria-label="Интервал между буквами"><span>Между буквами</span><button data-ls="0">Обычный</button><button data-ls="1">Средний</button><button data-ls="2">Большой</button></div>' +
      '<div class="grp" role="group" aria-label="Интервал между строками"><span>Между строками</span><button data-lh="0">Обычный</button><button data-lh="1">Полуторный</button><button data-lh="2">Двойной</button></div>' +
      '<div class="grp"><button data-reset="1">Сбросить настройки</button><button data-off="1" class="a11y-off2">Обычная версия сайта</button></div>' +
    '</div></div></div>' +
    '<header class="hdr"><div class="wrap">' +
      '<a class="logo" href="main-1.html"><img src="assets/logo.png?v=3" alt="Театральный ковчег в Дубраве — на главную" width="703" height="300"></a>' +
      '<nav class="nav" id="nav" aria-label="Основное меню">' +
        NAV.map(function (n) { return '<a href="' + n[2] + '"' + (page === n[0] ? ' aria-current="page"' : '') + '>' + n[1] + '</a>'; }).join('') +
        '<div class="nav-x"><a class="a11y-link" href="#a11y">Версия для слабовидящих</a><a class="tel" href="tel:+74965457575">+7 496 545-75-75</a><span>Касса: ср-пт 12:00-19:00, сб-вс 13:00-19:00</span>' +
          '<div class="soc"><a href="https://t.me/teatralnykovcheg">Telegram</a><a href="https://vk.ru/teatralnykovcheg">ВКонтакте</a><a href="' + MAX + '">MAX</a></div></div>' +
      '</nav>' +
      '<div class="hdr-r">' +
        '<button class="a11y-btn" type="button" aria-expanded="false" aria-controls="a11y" aria-label="Версия для слабовидящих" title="Версия для слабовидящих">' + eye + '</button>' +
        '<a class="btn btn-buy" href="afisha.html">Купить билет</a>' +
        '<button class="burger" type="button" aria-label="Меню" aria-expanded="false" aria-controls="nav"><span></span></button>' +
      '</div>' +
    '</div></header>';

  var ftr = document.getElementById('site-footer');
  if (ftr) ftr.outerHTML =
    '<footer class="ftr" id="contacts"><div class="wrap">' +
      '<div class="ftr-top">' +
        '<div class="help"><span class="eyebrow">Касса театра — поможем</span>' +
          '<a class="tel" href="tel:+74965457575">+7 496 545-75-75</a>' +
          '<p>Касса: ср-пт 12:00-19:00, сб-вс 13:00-19:00, пн и вт — выходные. Онлайн — круглосуточно.</p>' +
          '<p>Сергиев Посад, мкр. Семхоз, Парковая ул., 16</p>' +
          '<div class="btns"><a class="btn btn-sm btn-line" href="kontakty.html#doroga">Как добраться</a><a class="btn btn-sm btn-line" href="zritelyam.html#kassa">Покупка и возврат билетов</a></div>' +
        '</div>' +
        '<div><h2>Зрителям</h2><ul><li><a href="afisha.html">Афиша</a></li><li><a href="repertuar.html">Репертуар</a></li><li><a href="filarmoniya.html">Филармония</a></li><li><a href="zritelyam.html#kassa">Касса</a></li><li><a href="zritelyam.html#lgoty">Льготы</a></li><li><a href="zritelyam.html#pushkin">Пушкинская карта</a></li><li><a href="zritelyam.html#sertifikat">Подарочный сертификат</a></li><li><a href="zritelyam.html#pravila">Правила посещения театра</a></li></ul></div>' +
        '<div><h2>Театр</h2><ul><li><a href="istoriya.html">О театре</a></li><li><a href="truppa.html">Лица театра</a></li><li><a href="proekty.html">Проекты</a></li><li><a href="ploshchadki.html">Площадки</a></li><li><a href="park.html">Парк «Дубрава»</a></li><li><a href="festivali.html">Фестивали</a></li><li><a href="vakansii.html">Вакансии</a></li></ul></div>' +
        '<div><h2>Связь</h2><ul><li><a href="kontakty.html">Контакты</a></li><li><a href="https://t.me/teatralnykovcheg">Telegram</a></li><li><a href="https://vk.ru/teatralnykovcheg">ВКонтакте</a></li><li><a href="' + MAX + '">MAX</a></li><li><a href="mailto:nashkovchegsp@yandex.ru">nashkovchegsp@yandex.ru</a></li></ul></div>' +
      '</div>' +
      /* Минкульт: документы — в два клика с любой страницы */
      '<div class="ftr-gov">' +
        '<a class="gov a11y-link" href="#a11y">Версия для слабовидящих</a><a class="gov" href="dokumenty.html"><i></i>Документы</a><a class="gov" href="dokumenty.html#svedeniya"><i></i>Сведения об организации</a><a class="gov" href="#"><i></i>Независимая оценка качества</a><a class="gov" href="#"><i></i>Решаем вместе — Госуслуги</a><a class="gov" href="#"><i></i>PRO.Культура.РФ</a>' +
      '</div>' +
      '<div class="ftr-bot"><span>© 2004-2027 МБУК Драматический театр «Театральный ковчег в Дубраве» · ИНН 5042075504 · ОГРН 1045008350276</span><span><a href="kontakty.html#rekvizity">Реквизиты</a> · <a href="karta-sayta.html">Карта сайта</a> · <a href="#">Политика конфиденциальности</a></span></div>' +
    '</div></footer>' +
    '<dialog id="buy" aria-labelledby="buy-t"><div class="dlg"><button class="x" type="button" aria-label="Закрыть">×</button>' +
      '<span class="eyebrow" id="buy-k">Покупка билета</span><h2 class="h-m" id="buy-t"></h2><p class="soft" id="buy-m"></p>' +
      '<div class="box">Здесь откроется виджет QuickTickets: схема зала, выбор мест и оплата — не уходя с сайта театра.</div>' +
      '<p class="small">Можно оплатить Пушкинской картой, если у спектакля есть метка. <a href="#">Правила возврата билетов</a> — здесь же, рядом с покупкой.</p>' +
    '</div></dialog><div class="toast" role="status" aria-live="polite"></div>';

  /* ---------- menu ---------- */
  var burger = document.querySelector('.burger'), nav = document.getElementById('nav');
  if (burger) burger.addEventListener('click', function () {
    var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
  });

  /* ---------- a11y: версия для слабовидящих ---------- */
  var A0 = { on: false, fz: 0, cl: 'wb', img: 1, ff: 0, ls: 0, lh: 0 };
  var A = store('kv-a11y2') || JSON.parse(JSON.stringify(A0));
  var panel = document.getElementById('a11y'), abtn = document.querySelector('.a11y-btn');
  var CLS = ['a11y', 'fz1', 'fz2', 'cs-wb', 'cs-bw', 'cs-bl', 'cs-br', 'cs-gr', 'img0', 'img2', 'ff1', 'ls1', 'ls2', 'lh1', 'lh2', 'hc', 'light', 'noimg'];
  function applyA() {
    CLS.forEach(function (c) { root.classList.remove(c); });
    if (A.on) {
      root.classList.add('a11y', 'cs-' + A.cl);
      if (A.fz) root.classList.add('fz' + A.fz);
      if (A.img === 0) root.classList.add('img0');
      if (A.img === 2) root.classList.add('img2');
      if (A.ff) root.classList.add('ff1');
      if (A.ls) root.classList.add('ls' + A.ls);
      if (A.lh) root.classList.add('lh' + A.lh);
    }
    if (panel) {
      panel.classList.toggle('open', A.on);
      ['fz', 'cl', 'img', 'ff', 'ls', 'lh'].forEach(function (k) {
        panel.querySelectorAll('[data-' + k + ']').forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset[k]) === String(A[k])); });
      });
    }
    if (abtn) { abtn.setAttribute('aria-expanded', A.on); var l = A.on ? 'Обычная версия сайта' : 'Версия для слабовидящих'; abtn.setAttribute('aria-label', l); abtn.title = l; }
    document.querySelectorAll('.a11y-link').forEach(function (a) { a.textContent = A.on ? 'Обычная версия сайта' : 'Версия для слабовидящих'; });
    store('kv-a11y2', A);
    document.dispatchEvent(new CustomEvent('kv-a11y', { detail: A }));
  }
  function toggleA() { A.on = !A.on; applyA(); if (A.on && panel) panel.scrollIntoView({ block: 'start' }); }
  if (abtn) abtn.addEventListener('click', toggleA);
  document.addEventListener('click', function (ev) { var a = ev.target.closest('.a11y-link'); if (a) { ev.preventDefault(); toggleA(); window.scrollTo(0, 0); } });
  if (panel) panel.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.classList.contains('a11y-more')) { var o = panel.classList.toggle('more'); b.setAttribute('aria-expanded', o); b.textContent = o ? 'Скрыть настройки' : 'Настройки'; return; }
    ['fz', 'img', 'ff', 'ls', 'lh'].forEach(function (k) { if (b.dataset[k] !== undefined) A[k] = +b.dataset[k]; });
    if (b.dataset.cl) A.cl = b.dataset.cl;
    if (b.dataset.reset) { A = JSON.parse(JSON.stringify(A0)); A.on = true; }
    if (b.dataset.off) A.on = false;
    applyA();
  });
  window.KV_A11Y = function () { return A.on; };
  applyA();

  /* ---------- buy dialog ---------- */
  var dlg = document.getElementById('buy');
  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('[data-buy]');
    if (b) {
      var e = KV.events.find(function (x) { return x.id === b.dataset.buy; }), s = S[e.show], d = pd(e.date);
      document.getElementById('buy-k').textContent = e.status === 'group' ? 'Заявка на групповой показ' : 'Покупка билета';
      document.getElementById('buy-t').textContent = s.title;
      document.getElementById('buy-m').textContent = d.getDate() + ' ' + MG[d.getMonth()] + ', ' + WD[d.getDay()] + ', ' + e.time + ' · ' + KV.scenes[e.scene] + (s.age ? ' · ' + s.age : '');
      if (dlg.showModal) dlg.showModal(); else dlg.setAttribute('open', '');
      return;
    }
    if (ev.target.closest('.dlg .x') || ev.target === dlg) dlg.close();
    var a = ev.target.closest('a[href="#"]');
    if (a) { ev.preventDefault(); toast('В концепции этот раздел не свёрстан'); }
  });
  var tt;
  function toast(m) { var t = document.querySelector('.toast'); t.textContent = m; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(function () { t.classList.remove('on'); }, 2200); }

  /* логотип ведёт на главную своего варианта; внутренние страницы сохраняют вариант */
  var lg = document.querySelector('.hdr .logo'); if (lg) lg.setAttribute('href', V2 ? 'main-2.html' : 'main-1.html');
  /* на новых страницах (главные 1/2, спектакль, артист, труппа) «Афиша» и «Купить билет» ведут к афише своей главной, а не в старую концепцию */
  if (/(main-\d|spektakl|artist|truppa)\.html/.test(location.pathname)) {
    var home = (V2 ? 'main-2.html' : 'main-1.html'), here = location.pathname.indexOf(home) >= 0;
    document.querySelectorAll('a[href="afisha.html"]').forEach(function (a) { a.setAttribute('href', here ? '#afisha' : home + '#afisha'); });
  }
  document.querySelectorAll('a[href^="truppa.html"],a[href^="spektakl.html"],a[href^="artist.html"]').forEach(function (a) { if (V2 && a.getAttribute('href').indexOf('v=2') < 0) a.setAttribute('href', withV(a.getAttribute('href'))); });
  if (page !== 'home') document.querySelectorAll('a[href^="index.html#"]').forEach(function (a) { a.setAttribute('href', (V2 ? 'main-2.html#' : 'main-1.html#') + a.getAttribute('href').split('#')[1]); });

  /* ссылки шапки вида index.html#блок ведут в блок этой же страницы, если он здесь есть */
  document.querySelectorAll('a[href^="index.html#"]').forEach(function (a) { var id = a.getAttribute('href').split('#')[1]; if (document.getElementById(id) && page !== 'troupe') a.setAttribute('href', '#' + id); });

  /* ---------- reveal ---------- */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) { x.target.classList.add('in'); io.unobserve(x.target); } }); }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.rv').forEach(function (el) { io.observe(el); });
  } else document.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
  /* ---------- доступность по гайду «Со-единения» ---------- */
  /* английская страница: шапка и подвал остаются русскими — помечаем язык, чтобы экранный диктор читал правильно */
  if (document.documentElement.lang === 'en') { if (hdr) hdr.setAttribute('lang', 'ru'); if (ftr) ftr.setAttribute('lang', 'ru'); }
  /* сокращения: расшифровка в <abbr title> — и в разметке, и в текстах из данных театра */
  var ABBR = { 'СТД РФ': 'Союз театральных деятелей Российской Федерации', 'МБУК': 'Муниципальное бюджетное учреждение культуры',
    'МТФ': 'Международный театральный фестиваль', 'ГИТИС': 'Российский институт театрального искусства', 'ВГИК': 'Всероссийский государственный институт кинематографии',
    'РАМТ': 'Российский академический молодёжный театр', 'ЯГТИ': 'Ярославский государственный театральный институт', 'РСФСР': 'Российская Советская Федеративная Социалистическая Республика',
    'ИНН': 'Идентификационный номер налогоплательщика', 'ОГРН': 'Основной государственный регистрационный номер', 'СПГО': 'Сергиево-Посадский городской округ' };
  var AB_RE = new RegExp('(^|[^А-ЯЁа-яё])(' + Object.keys(ABBR).join('|') + ')(?![А-ЯЁа-яё])', 'g');
  function abbrify(root) {
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentNode; if (!p || p.closest('abbr,script,style,a.logo,.a11y-panel,button,title,option,textarea')) return NodeFilter.FILTER_REJECT;
      AB_RE.lastIndex = 0; return AB_RE.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(function (n) {
      var f = document.createDocumentFragment(), s = n.nodeValue, last = 0, m; AB_RE.lastIndex = 0;
      while ((m = AB_RE.exec(s))) {
        var at = m.index + m[1].length; f.appendChild(document.createTextNode(s.slice(last, at)));
        var ab = document.createElement('abbr'); ab.title = ABBR[m[2]]; ab.textContent = m[2]; f.appendChild(ab); last = at + m[2].length;
      }
      f.appendChild(document.createTextNode(s.slice(last))); n.parentNode.replaceChild(f, n);
    });
  }
  /* п. 6: текст на другом языке — в <span lang>; п. 4: число с разрядами — видимое скрыто от диктора, для диктора слитно */
  var FR = /Septembre Musical Montreux-Vevey/;
  var LAT_RE = /[A-Za-z][A-Za-z'’&\-]*(?:[ .][A-Za-z][A-Za-z'’&\-]*)*/g, NUM_RE = /(^|[^\d+\-–])(\d{1,3}(?:[  ]\d{3})+)(?![\d\-–])/g;
  function langify(root) {
    if (document.documentElement.lang !== 'ru') return;
    var w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, { acceptNode: function (n) {
      var p = n.parentNode; if (!p || p.closest('[lang]:not(html),[aria-hidden="true"],.sr,svg,script,style,a[href^="mailto"],a[href^="tel"],.a11y-panel,abbr,title,option,textarea,[class*="rn-"]')) return NodeFilter.FILTER_REJECT;
      var v = n.nodeValue; if (/@|https?:|\.ru\b|\.рф\b/i.test(v)) return NodeFilter.FILTER_REJECT;
      LAT_RE.lastIndex = 0; NUM_RE.lastIndex = 0; return (LAT_RE.test(v) || NUM_RE.test(v)) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_REJECT; } });
    var list = []; while (w.nextNode()) list.push(w.currentNode);
    list.forEach(function (n) {
      var s = n.nodeValue, parts = [], m;
      LAT_RE.lastIndex = 0;
      while ((m = LAT_RE.exec(s))) { if (m[0].length < 2 || /^[IVXLCDM]+$/.test(m[0])) continue; parts.push({ a: m.index, b: m.index + m[0].length, t: 'l', v: m[0] }); }
      NUM_RE.lastIndex = 0;
      while ((m = NUM_RE.exec(s))) { var at = m.index + m[1].length; parts.push({ a: at, b: at + m[2].length, t: 'n', v: m[2] }); }
      if (!parts.length) return;
      parts.sort(function (x, y) { return x.a - y.a; });
      var f = document.createDocumentFragment(), last = 0;
      parts.forEach(function (p) {
        if (p.a < last) return;
        f.appendChild(document.createTextNode(s.slice(last, p.a)));
        if (p.t === 'l') { var sp = document.createElement('span'); sp.lang = FR.test(p.v) ? 'fr' : 'en'; sp.textContent = p.v; f.appendChild(sp); }
        else { var vis = document.createElement('span'); vis.setAttribute('aria-hidden', 'true'); vis.textContent = p.v; var sr = document.createElement('span'); sr.className = 'sr'; sr.textContent = p.v.replace(/\D/g, ''); f.appendChild(vis); f.appendChild(sr); }
        last = p.b;
      });
      f.appendChild(document.createTextNode(s.slice(last))); n.parentNode.replaceChild(f, n);
    });
    /* п. 3: у ссылок на другие сайты — атрибут rel */
    root.querySelectorAll('a[href^="http"]').forEach(function (a) { if (a.host !== location.host && !a.rel) a.rel = 'external noopener'; });
  }
  var abT; function abRun() { clearTimeout(abT); abT = setTimeout(function () { abrObs.disconnect(); abbrify(document.body); langify(document.body); abrObs.observe(document.body, { childList: true, subtree: true }); }, 250); }
  var abrObs = new MutationObserver(abRun); abRun();
})();

/* ---------- кадрирование по лицу (замечание 15.12: «у всех фокус на лицо, лицо не обрезается») ----------
   KV_FOCUS (assets/face-focus.js): лица на фото, найдены автоматически. Кадр сдвигается так, чтобы в него попали
   все главные лица; если вся группа не помещается — главное лицо целиком. Портреты в маленьких аватарках приближаются. */
(function () {
  function cl(v) { return Math.min(1, Math.max(0, v)); }
  function focus(img) {
    var F = window.KV_FOCUS; if (!F || img.hasAttribute('data-nofocus')) return; /* кадр выставлен вручную */
    var src = (img.getAttribute('src') || '').split('?')[0].replace(/^\.\//, ''), e = F[src] || F[src.replace('photos/hd/main/', 'photos/rep/')];
    if (!e) return;
    var go = function () {
      var W = img.clientWidth, H = img.clientHeight, iw = img.naturalWidth, ih = img.naturalHeight;
      if (!W || !H || !iw || getComputedStyle(img).objectFit !== 'cover') return;
      var s = Math.max(W / iw, H / ih), dw = iw * s, dh = ih * s, ox = dw - W, oy = dh - H, fs = e.f, m = fs[0];
      var x0 = 1, y0 = 1, x1 = 0, y1 = 0;
      fs.forEach(function (f) { x0 = Math.min(x0, f[0]); y0 = Math.min(y0, f[1]); x1 = Math.max(x1, f[0] + f[2]); y1 = Math.max(y1, f[1] + f[3]); });
      var cx, cy;
      if ((x1 - x0) * dw <= W * .96) cx = (x0 + x1) / 2; else if (e.p) cx = m[0] + m[2] / 2; else {
        /* группа шире кадра (22.12): выбираем окно, где поместилось больше всего лиц целиком, крупные важнее */
        var win = W * .98 / dw, best = -1;
        fs.forEach(function (a) {
          var L = a[0], R = 0, sum = 0, l = 1;
          fs.forEach(function (f) { if (f[0] >= L && f[0] + f[2] <= L + win) { sum += f[2] + .05; l = Math.min(l, f[0]); R = Math.max(R, f[0] + f[2]); } });
          if (sum > best) { best = sum; cx = (l + R) / 2; }
        });
        if (best <= 0) cx = m[0] + m[2] / 2;
      }
      if ((y1 - y0) * dh <= H * .9) cy = (y0 + y1) / 2; else cy = m[1] + m[3] / 2;
      var px = ox > .5 ? cl((cx * dw - W / 2) / ox) : .5;
      var small = e.p && W <= 340, py = oy > .5 ? cl((cy * dh - H * (small ? .54 : .42)) / oy) : .5;
      /* верх главного лица (с запасом на причёску) не должен уходить за край */
      if (oy > .5) { var top = (m[1] - m[3] * .55) * dh - oy * py; if (top < 0) py = cl(py + top / oy); }
      /* широкое фото на странице спектакля: сверху и снизу режется, поэтому держим верх, чтобы не срезать головы (22.12) */
      if (img.classList.contains('sv-img') && window.innerWidth > 760) py = Math.min(py, .22);
      img.style.objectPosition = (px * 100).toFixed(1) + '% ' + (py * 100).toFixed(1) + '%';
      var want = e.p ? (W < 130 ? .42 : W <= 340 ? .26 : 0) : 0;
      var z = want ? Math.min(W < 130 ? 3.2 : 1.6, Math.max(1, want * H / (m[3] * dh))) : 1;
      if (z > 1) {
        /* приближение не должно срезать макушку: от центра лица до верха головы ≈ 1,15 высоты лица;
           в круглой аватарке верх круга уже, поэтому запас больше */
        var fcy = (m[1] + m[3] / 2) * dh - oy * py, fhp = m[3] * dh, pad = getComputedStyle(img.parentNode).borderRadius.indexOf('50%') > -1 || parseFloat(getComputedStyle(img).borderRadius) >= W / 2.2 ? .1 : .05;
        var zmax = (fcy - pad * H) / (1.1 * fhp);
        z = Math.max(1, Math.min(z, zmax));
      }
      if (z > 1.05) {
        img.style.transformOrigin = ((m[0] + m[2] / 2) * dw - ox * px).toFixed(1) + 'px ' + ((m[1] + m[3] / 2) * dh - oy * py).toFixed(1) + 'px';
        img.style.transform = 'scale(' + z.toFixed(2) + ')';
      } else if (img.style.transform) { img.style.transform = ''; }
    };
    if (img.complete && img.naturalWidth) go(); else img.addEventListener('load', go, { once: true });
  }
  window.KVFocus = function (root) { (root || document).querySelectorAll('img').forEach(focus); };
  function all() { window.KVFocus(); }
  var t; function later() { clearTimeout(t); t = setTimeout(all, 60); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', all); else all();
  new MutationObserver(later).observe(document.documentElement, { childList: true, subtree: true });
  addEventListener('resize', later);
  addEventListener('load', all);
})();

/* ---------- описание сотрудника — во всплывающем окне (замечание 15.12) ---------- */
(function () {
  if (!window.HTMLDialogElement) return;
  var dlg;
  function open(st) {
    if (!dlg) {
      dlg = document.createElement('dialog'); dlg.className = 'st-pop';
      dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
      document.body.appendChild(dlg);
    }
    var head = st.querySelector('summary').cloneNode(true), name = (head.querySelector('b') || head).textContent;
    var body = [].slice.call(st.children).filter(function (x) { return x.tagName !== 'SUMMARY'; }).map(function (x) { return x.outerHTML; }).join('');
    dlg.setAttribute('aria-label', name);
    dlg.innerHTML = '<button type="button" class="pop-x" aria-label="Закрыть">×</button><div class="pop-h">' + head.innerHTML + '</div>' + body;
    dlg.querySelector('.pop-x').addEventListener('click', function () { dlg.close(); });
    dlg.querySelectorAll('img').forEach(function (i) { i.style.transform = ''; i.style.objectPosition = ''; });
    dlg.showModal(); dlg.scrollTop = 0;
  }
  document.addEventListener('click', function (e) {
    var s = e.target.closest && e.target.closest('details.st > summary');
    if (!s) return;
    e.preventDefault(); open(s.parentNode);
  });
})();
