/* Плашка для показа макета 04.12: кнопка «Все страницы макета» и список страниц по разделам.
   На живом сайте её не будет. Внутри превью на странице показа скрыта. */
(function () {
  if (window.self !== window.top) return;
  var here = location.pathname.split('/').pop() || 'index.html';
  var G = [
    ['Основное', [['main-1.html', 'Главная'], ['afisha.html', 'Афиша']]],
    ['Репертуар', [['repertuar.html', 'Спектакли'], ['spektakl.html?id=vishnevy', 'Страница спектакля'], ['filarmoniya.html', 'Филармония']]],
    ['Лица театра', [['truppa.html', 'Лица театра'], ['artist.html', 'Страница артиста']]],
    ['Театр', [['teatr.html', 'Раздел «Театр»'], ['istoriya.html', 'История и основатель'], ['dokumenty.html', 'Официальные документы'], ['proekty.html', 'Проекты театра'], ['ploshchadki.html', 'Техника площадок'], ['park.html', 'Парк «Дубрава»'], ['nagrady.html', 'Награды и достижения'], ['gastroli.html', 'Гастроли'], ['arhiv.html', 'Архив спектаклей'], ['vakansii.html', 'Вакансии']]],
    ['Фестивали', [['festivali.html', 'Раздел «Фестивали»'], ['u-troitsy.html', '«У Троицы»'], ['dubrava-muzyka.html', '«Дубрава. Музыка»'], ['vne-formata.html', '«Вне формата»']]],
    ['Зрителям', [['zritelyam.html', 'Зрителям']]],
    ['Контакты', [['kontakty.html', 'Контакты']]]
  ];
  var css = '.mb-l{position:fixed;left:50%;bottom:72px;transform:translateX(-50%);z-index:9999;width:min(860px,calc(100vw - 24px));max-height:calc(100vh - 110px);overflow:auto;padding:20px 22px;border-radius:16px;background:rgba(18,18,16,.97);border:1px solid rgba(255,255,255,.16);box-shadow:0 20px 60px rgba(0,0,0,.55);font:400 14px/1.35 system-ui,sans-serif;color:#ddd;display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:16px 22px}' +
    '.mb-l[hidden]{display:none}.mb-l b{display:block;font-size:0.6875rem;letter-spacing:.12em;text-transform:uppercase;color:#999;margin-bottom:8px;font-weight:500}.mb-l a{display:block;padding:4px 0;color:#ddd;text-decoration:none}.mb-l a:hover{color:#fff;text-decoration:underline}.mb-l a.on{color:#d4b27c}' +
    '.mbar button{padding:9px 14px;border-radius:999px;color:#141210;background:#f1e9da;font:500 13px/1.2 system-ui,sans-serif;border:0;cursor:pointer;white-space:nowrap}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var list = document.createElement('div');
  list.className = 'mb-l'; list.id = 'mb-l'; list.hidden = true;
  list.innerHTML = G.map(function (g) {
    return '<div><b>' + g[0] + '</b>' + g[1].map(function (p) { var on = p[0].split('?')[0] === here; return '<a href="' + p[0] + '"' + (on ? ' class="on" aria-current="page"' : '') + '>' + p[1] + '</a>'; }).join('') + '</div>';
  }).join('');
  var bar = document.createElement('nav');
  bar.className = 'mbar';
  bar.setAttribute('aria-label', 'Страницы макета');
  bar.innerHTML = '<span>Макет 04.12</span><button type="button" aria-expanded="false" aria-controls="mb-l">Все страницы макета</button>';
  document.body.appendChild(list);
  document.body.appendChild(bar);
  var btn = bar.querySelector('button');
  btn.addEventListener('click', function () { list.hidden = !list.hidden; btn.setAttribute('aria-expanded', String(!list.hidden)); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !list.hidden) { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); btn.focus(); } });
  document.addEventListener('click', function (e) { if (!list.hidden && !list.contains(e.target) && !bar.contains(e.target)) { list.hidden = true; btn.setAttribute('aria-expanded', 'false'); } });
})();
