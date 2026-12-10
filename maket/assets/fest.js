/* Архив фестиваля по годам: раскрывающиеся строки. Награды «Театрального ковчега» подтягиваются из реестра наград театра */
(function () {
  var host = document.getElementById('fest-arh'); if (!host) return;
  var H = window.KVH, key = host.dataset.fest, Y = JSON.parse(host.dataset.years);
  var AW = (window.KV_AWARDS || []).filter(function (a) { return a[2].indexOf(key) >= 0; });
  host.innerHTML = Y.map(function (y, i) {
    var aw = AW.filter(function (a) { return a[0] === y[0]; });
    return '<details' + (i === 0 ? ' open' : '') + '><summary>' + y[0] + (y[1] ? ' · ' + y[1] : '') + '</summary><div class="bd">' +
      (y[2] ? '<p>' + y[2] + '</p>' : '') +
      (aw.length ? '<p><b style="color:var(--ink)">Спектакли «Театрального ковчега»:</b></p>' + aw.map(function (a) { return '<p>«' + H.esc(a[1]) + '» — ' + H.esc(a[3]) + '</p>'; }).join('') : '') +
      (y[3] && y[3].length ? '<div class="fa-gal">' + y[3].map(function (ph) { return '<figure><a href="' + ph[0] + '"><img src="' + ph[0] + '" alt="' + H.esc(ph[1] || ('Фестиваль ' + y[0] + ' года')) + '" loading="lazy"></a>' + (ph[1] ? '<figcaption>' + H.esc(ph[1]) + '</figcaption>' : '') + '</figure>'; }).join('') + '</div>' : '') +
      (y[3] && y[3].length ? '' : '<p class="in-note">Программа, участники и фото года — перенесём из архива театра.</p>') + '</div></details>';
  }).join('');
})();
