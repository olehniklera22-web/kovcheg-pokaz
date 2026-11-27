/* Плашка для показа: переход между страницами концепции. Внутри превью на странице показа скрыта. */
(function () {
  if (window.self !== window.top) return;
  var path = location.pathname, qs = new URLSearchParams(location.search);
  var page = /spektakl\.html/.test(path) ? 'show' : /truppa\.html|artist\.html/.test(path) ? 'troupe' : 'home';
  var show = qs.get('id') && /spektakl/.test(path) ? qs.get('id') : 'zoykina';
  function a(href, text, on) { return '<a href="' + href + '"' + (on ? ' class="on" aria-current="true"' : '') + '>' + text + '</a>'; }
  var bar = document.createElement('nav');
  bar.className = 'mbar';
  bar.setAttribute('aria-label', 'Страницы концепции');
  bar.innerHTML = '<span>Концепция</span>' + a('main-1.html', 'Главная', page === 'home') + a('spektakl.html?id=' + show, 'Спектакль', page === 'show') + a('truppa.html', 'Лица театра', page === 'troupe');
  document.body.appendChild(bar);
})();
