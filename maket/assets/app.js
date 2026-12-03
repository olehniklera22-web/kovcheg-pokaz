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
      else if (r.ph) S[k].photo = r.ph; /* фото из папки театра (1600 px) вместо фото со старого сайта (500 px) и афиш с надписями */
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
    if (e.status === 'few') t.push('<span class="tag tag-few">Мало мест</span>');
    if (e.status === 'sold') t.push('<span class="tag tag-sold">Аншлаг</span>');
    if (e.status === 'group') t.push('<span class="tag tag-group">Только по заявке</span>');
    return t.join('');
  }
  function action(e) {
    if (e.status === 'sold') return '<button class="btn btn-sm is-off" disabled>Билетов нет</button><span class="st">Следите за возвратами</span>';
    if (e.status === 'group') return '<button class="btn btn-sm btn-line" data-buy="' + e.id + '">Оставить заявку</button><span class="st">Для школ и групп</span>';
    if (e.status === 'info') return '<a class="btn btn-sm btn-line" href="#">Программа</a><span class="st">Под открытым небом</span>';
    return '<button class="btn btn-sm btn-buy" data-buy="' + e.id + '">Купить</button>';
  }
  function evRow(e, mode) {
    var s = S[e.show], d = pd(e.date);
    var date = mode === 'day'
      ? '<div class="date"><b>' + e.time + '</b></div>'
      : '<div class="date"><b>' + d.getDate() + '</b><span>' + MG[d.getMonth()].slice(0, 3) + '<br>' + WS[d.getDay()] + '</span></div>';
    var meta = (mode === 'day' ? '' : '<span class="time">' + e.time + (e.end ? '–' + e.end : '') + '</span> · ') +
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
  function showUrl(k) { return S[k] && S[k].type === 'concert' ? withV('filarmoniya.html') + '#' + k : withV('spektakl.html?id=' + k); }
  function artistUrl(id) { return withV('artist.html?id=' + id); }
  /* фото человека: портрет театра (без вырезания фона — просьба театра 26.11), иначе прежнее фото, иначе инициалы */
  function face(id, name) {
    var F = window.KV_FACES || {};
    if (F[id]) return '<img class="is-photo" src="photos/portraits/' + F[id] + '" alt="" loading="lazy">';
    if (/^\d+$/.test(id) && +id < 28) return '<img src="photos/artists/' + id + '.png" alt="" loading="lazy">';
    return '<span class="ini">' + esc((name || '').split(' ').map(function (w) { return w[0]; }).join('')) + '</span>';
  }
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
    '<div class="a11y-panel" id="a11y"><div class="wrap">' +
      '<div class="grp" role="group" aria-label="Размер текста"><span>Шрифт</span><button data-fz="0">A</button><button data-fz="1">A+</button><button data-fz="2">A++</button></div>' +
      '<div class="grp" role="group" aria-label="Цвета"><span>Цвета</span><button data-cl="hc">Чёрный фон</button><button data-cl="light">Белый фон</button></div>' +
      '<div class="grp" role="group" aria-label="Изображения"><span>Картинки</span><button data-img="1">Показывать</button><button data-img="0">Скрыть</button></div>' +
      '<button data-off="1">Обычная версия</button>' +
    '</div></div>' +
    '<header class="hdr"><div class="wrap">' +
      '<a class="logo" href="main-1.html"><img src="assets/logo.svg" alt="Театральный ковчег в Дубраве — на главную" width="353" height="206"></a>' +
      '<nav class="nav" id="nav" aria-label="Основное меню">' +
        NAV.map(function (n) { return '<a href="' + n[2] + '"' + (page === n[0] ? ' aria-current="page"' : '') + '>' + n[1] + '</a>'; }).join('') +
        '<div class="nav-x"><a class="tel" href="tel:+74965457575">+7 496 545-75-75</a><span>Касса: ср–пт 12:00–19:00, сб–вс 13:00–19:00</span>' +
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
          '<p>Касса: ср–пт 12:00–19:00, сб–вс 13:00–19:00, пн и вт — выходные. Онлайн — круглосуточно.</p>' +
          '<p>Сергиев Посад, мкр. Семхоз, Парковая ул., 16</p>' +
          '<div class="btns"><a class="btn btn-sm btn-line" href="kontakty.html#doroga">Как добраться</a><a class="btn btn-sm btn-line" href="zritelyam.html#kassa">Покупка и возврат билетов</a></div>' +
        '</div>' +
        '<div><h4>Зрителям</h4><ul><li><a href="afisha.html">Афиша</a></li><li><a href="repertuar.html">Репертуар</a></li><li><a href="filarmoniya.html">Филармония</a></li><li><a href="zritelyam.html#kassa">Касса</a></li><li><a href="zritelyam.html#lgoty">Льготы</a></li><li><a href="zritelyam.html#sertifikat">Подарочный сертификат</a></li><li><a href="zritelyam.html#pravila">Правила посещения</a></li></ul></div>' +
        '<div><h4>Театр</h4><ul><li><a href="istoriya.html">История</a></li><li><a href="truppa.html">Лица театра</a></li><li><a href="proekty.html">Проекты</a></li><li><a href="ploshchadki.html">Площадки</a></li><li><a href="park.html">Парк «Дубрава»</a></li><li><a href="festivali.html">Фестивали</a></li><li><a href="vakansii.html">Вакансии</a></li></ul></div>' +
        '<div><h4>Связь</h4><ul><li><a href="kontakty.html">Контакты</a></li><li><a href="https://t.me/teatralnykovcheg">Telegram</a></li><li><a href="https://vk.ru/teatralnykovcheg">ВКонтакте</a></li><li><a href="' + MAX + '">MAX</a></li><li><a href="mailto:nashkovchegsp@yandex.ru">nashkovchegsp@yandex.ru</a></li></ul></div>' +
      '</div>' +
      /* Минкульт: документы — в два клика с любой страницы */
      '<div class="ftr-gov">' +
        '<a class="gov" href="dokumenty.html"><i></i>Документы</a><a class="gov" href="dokumenty.html#svedeniya"><i></i>Сведения об организации</a><a class="gov" href="#"><i></i>Независимая оценка качества</a><a class="gov" href="#"><i></i>Решаем вместе — Госуслуги</a><a class="gov" href="#"><i></i>PRO.Культура.РФ</a>' +
      '</div>' +
      '<div class="ftr-bot"><span>© 2004–2027 МБУК Драматический театр «Театральный ковчег в Дубраве» имени протоиерея Александра Меня · ИНН 5042075504 · ОГРН 1045008350276</span><span><a href="kontakty.html#rekvizity">Реквизиты</a> · <a href="#">Политика конфиденциальности</a></span></div>' +
    '</div></footer>' +
    '<dialog id="buy" aria-labelledby="buy-t"><div class="dlg"><button class="x" type="button" aria-label="Закрыть">×</button>' +
      '<span class="eyebrow" id="buy-k">Покупка билета</span><h2 class="h-m" id="buy-t"></h2><p class="soft" id="buy-m"></p>' +
      '<div class="box">Здесь откроется виджет QuickTickets: схема зала, выбор мест и оплата — не уходя с сайта театра.</div>' +
      '<p class="small">Можно оплатить Пушкинской картой, если у спектакля есть метка. <a href="#">Правила возврата</a> — здесь же, рядом с покупкой.</p>' +
    '</div></dialog><div class="toast" role="status" aria-live="polite"></div>';

  /* ---------- menu ---------- */
  var burger = document.querySelector('.burger'), nav = document.getElementById('nav');
  if (burger) burger.addEventListener('click', function () {
    var o = nav.classList.toggle('open'); burger.setAttribute('aria-expanded', o);
  });

  /* ---------- a11y ---------- */
  var A = store('kv-a11y') || { on: false, fz: 0, cl: '', img: 1 };
  var panel = document.getElementById('a11y'), abtn = document.querySelector('.a11y-btn');
  function applyA() {
    root.classList.toggle('a11y', A.on);
    root.classList.toggle('fz1', A.on && A.fz === 1);
    root.classList.toggle('fz2', A.on && A.fz === 2);
    root.classList.toggle('hc', A.on && A.cl === 'hc');
    root.classList.toggle('light', A.on && A.cl === 'light');
    root.classList.toggle('noimg', A.on && !A.img);
    if (panel) {
      panel.classList.toggle('open', A.on);
      panel.querySelectorAll('[data-fz]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.fz === A.fz); });
      panel.querySelectorAll('[data-cl]').forEach(function (b) { b.setAttribute('aria-pressed', b.dataset.cl === A.cl); });
      panel.querySelectorAll('[data-img]').forEach(function (b) { b.setAttribute('aria-pressed', +b.dataset.img === +A.img); });
    }
    if (abtn) { abtn.setAttribute('aria-expanded', A.on); var l = A.on ? 'Обычная версия' : 'Версия для слабовидящих'; abtn.setAttribute('aria-label', l); abtn.title = l; }
    store('kv-a11y', A);
  }
  if (abtn) abtn.addEventListener('click', function () { A.on = !A.on; if (A.on && !A.cl) A.cl = 'hc'; if (A.on && !A.fz) A.fz = 1; applyA(); });
  if (panel) panel.addEventListener('click', function (ev) {
    var b = ev.target.closest('button'); if (!b) return;
    if (b.dataset.fz) A.fz = +b.dataset.fz;
    if (b.dataset.cl) A.cl = b.dataset.cl;
    if (b.dataset.img) A.img = +b.dataset.img;
    if (b.dataset.off) A.on = false;
    applyA();
  });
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
})();
