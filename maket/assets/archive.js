/* Архив спектаклей: сетка карточек и страница снятого спектакля (arhiv.html#id) — описание, состав, награды.
   Просьба театра: при переносе спектакля в архив сохранять его страницу и материалы */
(function () {
  var H = window.KVH, A = (window.KV_ARCHIVE || []).slice().sort(function (a, b) { return (b.y || 0) - (a.y || 0); });
  var grid = document.getElementById('ar-grid'), one = document.getElementById('ar-one'), list = document.getElementById('ar-list'), flt = document.getElementById('ar-flt');
  var cur = 'all';
  function img(a) { return a.ph ? '<img src="photos/archive/' + a.ph + '" alt="" loading="lazy">' : '<span class="ar-noph">' + H.esc(a.t) + '</span>'; }
  function years(a) { return (a.y || '') + (a.off ? '–' + a.off : ''); }
  function drawList() {
    flt.innerHTML = [['all', 'Все'], ['adult', 'Для взрослых'], ['kids', 'Детские и семейные']].map(function (f) { return '<button type="button" class="afs-chip" data-f="' + f[0] + '" aria-pressed="' + (f[0] === cur) + '">' + f[1] + '</button>'; }).join('');
    var L = A.filter(function (a) { return cur === 'all' || a.sec === cur; });
    document.getElementById('ar-n').textContent = L.length + ' спектаклей';
    grid.innerHTML = L.map(function (a) {
      return '<a class="in-card" href="#' + a.id + '"><div class="ph">' + img(a) + '</div><div class="bd"><h3>' + H.esc(a.t) + '</h3><div class="meta">' + H.esc(a.a) + '</div><div class="dates"><span>' + years(a) + '</span></div></div></a>';
    }).join('');
  }
  function list2(t, arr) { return arr.length ? '<div><h3 class="ar-h3">' + t + '</h3><ul class="pg-list">' + arr.map(function (x) { return '<li>' + H.esc(x) + '</li>'; }).join('') + '</ul></div>' : ''; }
  function drawOne(a) {
    one.innerHTML = '<a class="link-arrow" href="#" data-back>← Все спектакли архива</a>' +
      '<div class="in-split" style="margin-top:24px"><div><span class="eyebrow">' + (a.sec === 'kids' ? 'Детский и семейный репертуар' : 'Взрослый репертуар') + ' · в архиве</span>' +
      '<h2 class="h-l" style="margin-top:10px">' + H.esc(a.t) + '</h2><p class="soft" style="margin-top:8px">' + H.esc(a.a) + '</p>' +
      '<p class="in-note">' + [a.prem, a.off ? 'Снят с репертуара в ' + a.off + ' году' : '', a.dur, a.age].filter(Boolean).map(H.esc).join(' · ') + '</p>' +
      '<div class="in-prose" style="margin-top:20px">' + a.d.map(function (p) { return '<p>' + H.esc(p) + '</p>'; }).join('') + '</div></div>' +
      '<figure>' + (a.ph ? '<img src="photos/archive/' + a.ph + '" alt="' + H.esc(a.t) + '" style="width:auto;max-width:100%">' : '<div class="in-card"><div class="ph">' + img(a) + '</div></div><figcaption>Фото спектакля пришлёт театр</figcaption>') + '</figure></div>' +
      '<div class="pg-cols" style="margin-top:36px;display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:28px">' + list2('Действующие лица и исполнители', a.cast) + list2('Над спектаклем работали', a.crew) + list2('Награды', a.aw) + '</div>';
  }
  function route() {
    var id = location.hash.slice(1), a = A.filter(function (x) { return x.id === id; })[0];
    list.hidden = !!a; one.hidden = !a;
    document.title = (a ? a.t + ' — Архив спектаклей' : 'Архив спектаклей') + ' — Театральный ковчег в Дубраве';
    if (a) { drawOne(a); window.scrollTo(0, document.getElementById('ar-top').offsetTop - 80); } else drawList();
  }
  flt.addEventListener('click', function (e) { var b = e.target.closest('[data-f]'); if (b) { cur = b.dataset.f; drawList(); } });
  one.addEventListener('click', function (e) { if (e.target.closest('[data-back]')) { e.preventDefault(); history.pushState('', '', location.pathname); route(); } });
  window.addEventListener('hashchange', route);
  route();
})();
