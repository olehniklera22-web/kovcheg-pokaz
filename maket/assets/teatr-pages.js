/* Гастроли и награды: таблица по годам с фильтром периода. Название спектакля — ссылка на его страницу,
   если спектакль есть в репертуаре или архиве (просьба театра: «активными только название спектакля»). */
(function () {
  var H = window.KVH, S = window.KV.shows;
  function norm(t) { return String(t).toLowerCase().replace(/ё/g, 'е').replace(/[«»"„“.,!?…]/g, '').replace(/\s+/g, ' ').trim(); }
  var BY = {};
  Object.keys(S).forEach(function (k) { BY[norm(S[k].title)] = k; if (S[k].short) BY[norm(S[k].short)] = k; });
  (window.KV_ARCHIVE || []).forEach(function (a) { if (!BY[norm(a.t)]) BY[norm(a.t)] = 'arh:' + a.id; });
  function show(t) {
    var k = BY[norm(t)] || BY[norm(t.split('.')[0])];
    var label = '«' + H.esc(t) + '»';
    if (!k) return label;
    return '<a href="' + (k.indexOf('arh:') === 0 ? 'arhiv.html#' + k.slice(4) : H.showUrl(k)) + '">' + label + '</a>';
  }
  var P = [['all', 'Все годы'], ['2026', '2026'], ['2025', '2025'], ['2024', '2024'], ['2023', '2023'], ['2016-2022', '2016–2022'], ['2006-2015', '2006–2015']];
  function inP(y, p) { if (p === 'all') return true; var a = p.split('-'); return a.length === 1 ? y === +a[0] : y >= +a[0] && y <= +a[1]; }

  function table(host, rows, head, cells) {
    var flt = document.createElement('div'); flt.className = 'in-flt'; flt.setAttribute('role', 'group'); flt.setAttribute('aria-label', 'Период');
    var tb = document.createElement('table'); tb.className = 'in-tbl';
    host.appendChild(flt); host.appendChild(tb);
    var cur = 'all';
    function draw() {
      flt.innerHTML = P.map(function (p) { return '<button type="button" class="afs-chip" data-p="' + p[0] + '" aria-pressed="' + (p[0] === cur) + '">' + p[1] + '</button>'; }).join('');
      var list = rows.filter(function (r) { return inP(r[0], cur); }).sort(function (a, b) { return b[0] - a[0]; });
      var last = null;
      tb.innerHTML = (host.dataset.cap ? '<caption class="sr">' + host.dataset.cap + '</caption>' : '') + '<thead><tr>' + head.map(function (h) { return '<th scope="col">' + h + '</th>'; }).join('') + '</tr></thead><tbody>' +
        list.map(function (r) { var y = r[0] !== last ? r[0] : ''; last = r[0]; return '<tr><td class="yr">' + y + '</td>' + cells(r).map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody>';
    }
    flt.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) { cur = b.dataset.p; draw(); } });
    draw();
  }

  var t = document.getElementById('tours'); if (t) t.dataset.cap = 'Гастроли театра по годам';
  if (t) {
    var n = {}; window.KV_TOURS.forEach(function (r) { n[r[1]] = 1; });
    document.getElementById('tours-n').textContent = window.KV_TOURS.length + ' гастрольных показов · ' + Object.keys(n).length + ' городов';
    table(t, window.KV_TOURS, ['Год', 'Город', 'Спектакль'], function (r) { return [H.esc(r[1]), show(r[2])]; });
  }
  var a = document.getElementById('awards'); if (a) a.dataset.cap = 'Фестивальные награды театра по годам';
  if (a) {
    document.getElementById('awards-n').textContent = window.KV_AWARDS.length + ' фестивальных наград и участий с 2006 года';
    table(a, window.KV_AWARDS, ['Год', 'Спектакль', 'Фестиваль', 'Награда'], function (r) { return [show(r[1]), H.esc(r[2]), H.esc(r[3])]; });
  }
})();
