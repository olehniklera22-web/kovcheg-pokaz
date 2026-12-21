/* Витрина: 3 ближайших спектакля из афиши, крупные сценические фото. Главная и «Афиша» (правка 04.12) */
(function () {
  /* витрина сама берёт 3 ближайших спектакля из афиши (решение 30.11): театру не нужно менять её вручную.
     Кадр — из сценических фото спектакля; у спектаклей без фото в витрину не попадаем, берём следующий */
  var H = window.KVH, S = window.KV.shows, cur = -1, timer, ph = document.getElementById('kh-ph');
  if (!ph) return;
  var HT = document.querySelector('.kh').dataset.h || 'h1'; /* на «Афише» заголовок страницы — h1 «Афиша», в витрине — h2 */
  var HD = { otets: ['07', '62% 30%'], volsh: ['03', '60% 40%'], zoykina: ['07', '55% 35%'], boris: ['01', '55% 40%'], dury: ['01', '55% 40%'], garnir: ['01', '55% 40%'], iskusstvo: ['01', '55% 40%'], magiya: ['01', '55% 40%'], pokrovsk: ['01', '55% 40%'], promamu: ['01', '55% 40%'], vishnevy: ['01', '55% 40%'], volki: ['01', '55% 40%'] };
  var MAIN = ['dury-my-dury', 'iudushka-strasti', 'ivanov', 'magiya-novogodney-nochi', 'morozko', 'olesya', 'ostrov-sokrovisch', 'pokrovskie-vorota', 'revizor', 'steklyannyy-zverinets', 'telegramma', 'trevozhnye-lyudi', 'vlastelin-mira', 'volki-i-ovtsy', 'volshebnik-izumrudnogo-goroda'];
  /* по горизонтали — к лицам (данные face-focus): на телефоне видна треть кадра, на компьютере кадр целиком по ширине */
  var OV = { 'olesya.jpg': '80% 35%' }; /* где лица дают неудачный кадр — вручную */
  function fpos(slug) {
    if (OV[slug]) return OV[slug];
    var f = (window.KV_FOCUS || {})['photos/rep/' + slug]; if (!f || !f.f || !f.f.length) return '55% 35%';
    var c = f.f.reduce(function (a, r) { return a + r[0] + r[2] / 2; }, 0) / f.f.length, v = .34;
    return Math.round(Math.max(0, Math.min(1, (c - v / 2) / (1 - v))) * 100) + '% 35%';
  }
  var SL = [], seen = {};
  H.upcoming.forEach(function (e) {
    var s = S[e.show], rep = /^rep\//.test(s.photo || ''); if (SL.length >= 3 || seen[e.show] || !(rep || HD[e.show]) || e.status === 'sold') return; seen[e.show] = 1;
    /* правка 21.12: в витрине главное фото спектакля (то же, что в репертуаре), большие версии — photos/hd/main */
    var slug = rep ? s.photo.replace(/^rep\/|\?.*$/g, '') : '';
    var src = rep ? (MAIN.indexOf(slug.replace('.jpg', '')) > -1 ? 'hd/main/' : 'rep/') + slug : 'hd/' + e.show + '/' + HD[e.show][0] + '.jpg';
    var d = H.pd(e.date);
    SL.push({ k: (e.prem ? 'Премьера' : s.type === 'kids' ? 'Для всей семьи' : 'Ближайший показ') + ' · ' + window.KV.scenes[e.scene], t: s.title,
      w: d.getDate() + ' ' + H.MG[d.getMonth()] + ', ' + H.WS[d.getDay()] + ', ' + e.time + (s.age ? ' · ' + s.age : ''), ph: src, pos: rep ? fpos(slug) : HD[e.show][1], buy: e.id, id: e.show });
  });
  ph.innerHTML = SL.map(function (s, i) { return '<img src="photos/' + s.ph + '" alt="Сцена из спектакля «' + s.t + '»" data-nofocus style="--pos:' + s.pos + '"' + (i ? ' loading="lazy"' : '') + '>'; }).join('');
  document.getElementById('kh-dots').innerHTML = SL.map(function (s, i) { return '<button type="button" data-g="' + i + '" aria-label="' + s.t + '"></button>'; }).join('');
  function show(i) {
    cur = (i + SL.length) % SL.length; var s = SL[cur];
    document.getElementById('kh-txt').innerHTML = '<div class="kh-in"><span class="eyebrow">' + s.k + '</span><' + HT + ' class="h-xl">' + s.t + '</' + HT + '><p class="when">' + s.w + '</p><div class="acts">' +
      (s.buy ? '<button class="btn btn-buy" data-buy="' + s.buy + '">Купить билет</button>' : '<a class="btn btn-buy" href="#afisha">Выбрать дату</a>') +
      '<a class="link-arrow" href="' + H.showUrl(s.id) + '">О спектакле</a></div></div>';
    ph.querySelectorAll('img').forEach(function (im, j) { im.classList.toggle('on', j === cur); });
    document.querySelectorAll('#kh-dots button').forEach(function (b, j) { b.setAttribute('aria-current', j === cur); });
    clearTimeout(timer); if (!paused && !(window.KV_A11Y && window.KV_A11Y())) timer = setTimeout(function () { show(cur + 1); }, 9000);
  }
  var hero = document.querySelector('.kh'), paused = false;
  /* ГОСТ Р 52872-2019: автоматически меняющийся контент можно остановить. Пауза — кнопкой; в версии для слабовидящих витрина не листается сама */
  var pb = document.createElement('button'); pb.type = 'button'; pb.className = 'ar kh-pause'; pb.setAttribute('aria-label', 'Остановить автоматическую смену'); pb.textContent = '❚❚';
  hero.querySelector('.kh-nav').appendChild(pb);
  pb.addEventListener('click', function () { paused = !paused; pb.textContent = paused ? '▶' : '❚❚'; pb.setAttribute('aria-label', paused ? 'Включить автоматическую смену' : 'Остановить автоматическую смену'); show(cur); });
  hero.addEventListener('focusin', function () { clearTimeout(timer); });
  hero.addEventListener('click', function (e) { var b = e.target.closest('[data-s]'), g = e.target.closest('[data-g]'); if (b) show(cur + +b.dataset.s); if (g) show(+g.dataset.g); });
  hero.addEventListener('mouseenter', function () { clearTimeout(timer); });
  show(0);
})();
