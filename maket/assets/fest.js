/* Архив фестиваля по годам: раскрывающиеся строки. Награды «Театрального ковчега» подтягиваются из реестра наград театра */
(function () {
  var host = document.getElementById('fest-arh'); if (!host) return;
  var H = window.KVH, key = host.dataset.fest, Y = JSON.parse(host.dataset.years);
  var AW = (window.KV_AWARDS || []).filter(function (a) { return a[2].indexOf(key) >= 0; });
  /* шаблон года (замечание 08.12, п. 48): афиша и итоги — свёрнутыми блоками, тексты из файлов театра */
  var DOCS = key === '«У Троицы»' ? (window.KV_UT_YEARS || {}) : {};
  function lines(L) {
    return L.map(function (l) {
      if (/^[А-ЯЁ\s«»\-–—]+$/.test(l) && l.length < 60) return '<h4>' + H.esc(l) + '</h4>';
      if (/^\d{1,2}\s+(мая|июня|июля|августа)/.test(l)) return '<p class="fa-day">' + H.esc(l) + '</p>';
      return '<p>' + H.esc(l) + '</p>';
    }).join('');
  }
  function docs(year) {
    var d = DOCS[year]; if (!d) return '';
    return '<div class="fa-docs">' + (d.afisha ? '<details class="fa-sub"><summary>Афиша фестиваля</summary><div class="fa-txt">' + lines(d.afisha) + '</div></details>' : '') +
      (d.itogi ? '<details class="fa-sub"><summary>Итоги и победители</summary><div class="fa-txt">' + lines(d.itogi) + '</div></details>' : '') + '</div>';
  }
  host.innerHTML = Y.map(function (y, i) {
    var aw = AW.filter(function (a) { return a[0] === y[0]; });
    return '<details' + (i === 0 ? ' open' : '') + '><summary>' + y[0] + (y[1] ? ' · ' + y[1] : '') + '</summary><div class="bd">' +
      (y[2] ? '<p>' + y[2] + '</p>' : '') +
      (aw.length ? '<p><b style="color:var(--ink)">Спектакли «Театрального ковчега»:</b></p>' + aw.map(function (a) { return '<p>«' + H.esc(a[1]) + '» — ' + H.esc(a[3]) + '</p>'; }).join('') : '') +
      (y[3] && y[3].length ? '<div class="fa-gal">' + y[3].map(function (ph) { return '<figure><a href="' + ph[0] + '"><img src="' + ph[0] + '" alt="' + H.esc(ph[1] || ('Фестиваль ' + y[0] + ' года')) + '" loading="lazy"></a>' + (ph[1] ? '<figcaption>' + H.esc(ph[1]) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div>' : '') +
      docs(y[0]) +
      (y[3] && y[3].length || DOCS[y[0]] ? '' : '<p class="in-note">Фото, афишу и итоги этого года театр добавит по тому же шаблону.</p>') + '</div></details>';
  }).join('');
})();
