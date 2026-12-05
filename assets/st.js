(function () {
  var ST = window.ST, $ = function (s, r) { return (r || document).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var rub = function (n) { return n.toLocaleString('ru-RU').replace(/,/g, ' ') + ' ₽'; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var ic = function (id) { return '<svg class="ic"><use href="#' + id + '"/></svg>'; };
  var LIVE = /arenda-attrakcionov\.ru$/.test(location.hostname);
  var bag = [];

  function open(d) { if (!d.open) d.showModal(); document.documentElement.style.overflow = 'hidden'; }
  function close(d) { if (d.open) d.close(); }
  $$('dialog').forEach(function (d) {
    d.addEventListener('close', function () { if (!$$('dialog[open]').length) document.documentElement.style.overflow = ''; });
    d.addEventListener('click', function (e) { if (e.target === d || e.target.closest('[data-close]')) close(d); });
  });

  // ---- переходы из хиро
  $$('[data-go]').forEach(function (b) { b.addEventListener('click', function () { $('#' + b.dataset.go).scrollIntoView({ behavior: 'smooth' }); }); });

  // ---- способы
  var WAYS = {
    zastroyka: { img: 'img/tipy/t-makool.webp', h: 'Застройка по проекту', p: 'Индивидуальный стенд под ваш бренд и площадь — от эскиза до демонтажа. Островной, угловой, линейный, двухуровневый или павильон на улице.',
      l: ['Дизайн-проект и 3D-визуализация', 'Производство конструкций и подиумов', 'Печать и брендирование', 'Свет, электрика, LED-экраны', 'Документы для организатора', 'Монтаж до открытия и демонтаж'], price: 'смета по ТЗ', go: 'tipy', goT: 'Смотреть проекты', want: 'Застройка по проекту' },
    arenda: { img: 'img/ways/arenda.webp', h: 'Аренда мобильного стенда', p: 'Готовый комплект со своего склада: поп-ап или пресс-волл, промостойка, свет. Печатаем вашу графику, привозим и собираем за пару часов.',
      l: ['Комплекты от пресс-волла до поп-апа с башней', 'Печать графики под ваш макет', 'Доставка, монтаж и демонтаж', 'Мебель, экраны и стендисты в ту же смету'], price: 'от 21 200 ₽ за мероприятие', go: 'mobil', goT: 'Посчитать комплект', want: 'Аренда мобильного стенда' },
    pokupka: { img: 'img/ways/pokupka.webp', h: 'Покупка стенда', p: 'Если выставок много — выгоднее купить. Комплект с вашей печатью остаётся у вас и ездит на все события.',
      l: ['Те же комплекты, что в аренде', 'Печать включаем в комплект', 'Кейсы для перевозки', 'Ролл-ап — от 2 700 ₽'], price: 'от 83 200 ₽ комплект', go: 'mobil', goT: 'Посчитать покупку', want: 'Покупка стенда', buy: 1 }
  };
  var dWay = $('#way');
  $$('[data-way]').forEach(function (b) {
    b.addEventListener('click', function () {
      var w = WAYS[b.dataset.way];
      $('[data-way-body]', dWay).innerHTML = '<img class="st-wd__img" src="' + w.img + '" alt=""><div class="st-wd"><h3>' + w.h + '</h3><p>' + w.p + '</p><ul>' + w.l.map(function (x) { return '<li>' + x + '</li>'; }).join('') +
        '</ul><div class="st-wd__cta"><em>' + w.price + '</em><button type="button" class="btn btn--primary" data-w-want>Обсудить</button><button type="button" class="btn btn--light" data-w-go>' + w.goT + '</button></div></div>';
      $('[data-w-go]', dWay).onclick = function () { close(dWay); if (w.buy) setMode('b'); $('#' + w.go).scrollIntoView({ behavior: 'smooth' }); };
      $('[data-w-want]', dWay).onclick = function () { close(dWay); lead(w.want, b.dataset.way === 'zastroyka' ? 0 : 1); };
      open(dWay);
    });
  });

  // ---- типовые проекты
  var tf = '', tShown = 6, tList = [];
  var gTipy = $('[data-tipy]'), bTipyMore = $('[data-tipy-more]');
  function drawTipy() {
    tList = ST.tipy.filter(function (t) { return !tf || t.c === tf; });
    gTipy.innerHTML = tList.slice(0, tShown).map(function (t, i) {
      return '<button type="button" class="st-tip" data-i="' + i + '"><img src="img/tipy/' + t.id + '-s.webp" alt="' + esc(t.n) + '" loading="lazy" width="720" height="540"><span class="st-tip__t"><b>' + esc(t.n) + '</b><span' + (t.c === 'ex' ? ' class="is-ex">Эксклюзив' : '>Бизнес') + '</span></span></button>';
    }).join('');
    bTipyMore.hidden = tList.length <= tShown;
  }
  $$('[data-tf] .seg__b').forEach(function (b) {
    b.addEventListener('click', function () { $$('[data-tf] .seg__b').forEach(function (x) { x.classList.toggle('is-on', x === b); }); tf = b.dataset.f; tShown = 6; drawTipy(); });
  });
  bTipyMore.addEventListener('click', function () { tShown += 6; drawTipy(); });
  var dTp = $('#tp'), tpI = 0;
  function showTp(i) {
    tpI = (i + tList.length) % tList.length; var t = tList[tpI];
    $('[data-tp-img]', dTp).src = 'img/tipy/' + t.id + '.webp';
    $('[data-tp-cls]', dTp).textContent = t.c === 'ex' ? 'Эксклюзивная застройка' : 'Застройка бизнес-класса';
    $('[data-tp-name]', dTp).textContent = t.n;
    $('[data-tp-desc]', dTp).textContent = t.d;
    $('[data-tp-list]', dTp).innerHTML = t.l.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('');
  }
  gTipy.addEventListener('click', function (e) { var b = e.target.closest('.st-tip'); if (!b) return; showTp(+b.dataset.i); open(dTp); });
  $$('[data-tp-step]', dTp).forEach(function (b) { b.addEventListener('click', function () { showTp(tpI + +b.dataset.tpStep); }); });
  $('[data-tp-want]', dTp).addEventListener('click', function () { close(dTp); lead('Типовой проект: ' + tList[tpI].n, 0); });
  drawTipy();

  // ---- калькулятор мобильного стенда
  var kit = 0, mode = 'r';
  var gKits = $('[data-kits]');
  gKits.innerHTML = ST.kits.map(function (k, i) {
    return '<button type="button" class="st-kit' + (i ? '' : ' is-on') + '" data-k="' + i + '"><img src="' + k.img + '" alt="" loading="lazy" width="600" height="600"><span class="st-kit__chk">' + ic('i-check') + '</span><span class="st-kit__t"><b>Мобильный стенд №' + k.no + '</b><span>' + esc(k.s) + '</span><i data-kp></i></span></button>';
  }).join('');
  function setMode(m) { mode = m; $$('[data-mode] .seg__b').forEach(function (x) { x.classList.toggle('is-on', x.dataset.m === m); }); calc(); }
  $$('[data-mode] .seg__b').forEach(function (b) { b.addEventListener('click', function () { setMode(b.dataset.m); }); });
  gKits.addEventListener('click', function (e) { var b = e.target.closest('.st-kit'); if (!b) return; kit = +b.dataset.k; $$('.st-kit', gKits).forEach(function (x) { x.classList.toggle('is-on', x === b); }); calc(); });
  var inH = $('[data-hours]');
  $$('[data-h]').forEach(function (b) { b.addEventListener('click', function () { inH.value = Math.max(1, Math.min(24, (+inH.value || 8) + +b.dataset.h)); $('[data-opt=stend]').checked = true; calc(); }); });
  inH.addEventListener('input', calc);
  $$('[data-opt]').forEach(function (x) { x.addEventListener('change', calc); });
  var calcText = '';
  function calc() {
    var k = ST.kits[kit], base = mode === 'r' ? k.r : k.b, rows = [['Стенд №' + k.no + (mode === 'r' ? ', аренда' : ', покупка'), base]];
    $$('.st-kit', gKits).forEach(function (el, i) { $('[data-kp]', el).textContent = (mode === 'r' ? 'аренда от ' : 'покупка от ') + rub(mode === 'r' ? ST.kits[i].r : ST.kits[i].b); });
    if ($('[data-opt=maket]').checked) rows.push(['Макет графики', 5500]);
    var h = Math.max(1, Math.min(24, parseInt(inH.value, 10) || 8));
    if ($('[data-opt=stend]').checked) rows.push(['Стендист, ' + h + ' ч', h * 900]);
    var tot = rows.reduce(function (s, r) { return s + r[1]; }, 0);
    $('[data-r-title]').textContent = 'Мобильный стенд №' + k.no;
    $('[data-r-rows]').innerHTML = rows.map(function (r) { return '<li><span>' + r[0] + '</span><b>' + rub(r[1]) + '</b></li>'; }).join('');
    $('[data-r-total]').textContent = rub(tot);
    calcText = rows.map(function (r) { return r[0] + ' — ' + rub(r[1]); }).join('; ') + '. Итого от ' + rub(tot);
  }
  calc();

  // ---- каталог
  var tab = 0, shown = 12, gGrid = $('[data-grid]'), bMore = $('[data-more]');
  $('[data-tabs]').innerHTML = ST.tabs.map(function (t, i) { return '<button type="button" class="st-tab' + (i ? '' : ' is-on') + '" data-t="' + i + '">' + esc(t.n) + '<i>' + t.it.length + '</i></button>'; }).join('');
  $('[data-tabs]').addEventListener('click', function (e) {
    var b = e.target.closest('.st-tab'); if (!b) return; tab = +b.dataset.t; shown = 12;
    $$('.st-tab').forEach(function (x) { x.classList.toggle('is-on', x === b); });
    $$('[data-tabgo]').forEach(function (x) { if (+x.dataset.tabgo === tab) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); }); drawGrid();
  });
  document.addEventListener('click', function (e) {
    var a = e.target.closest('[data-tabgo]'); if (!a) return; e.preventDefault();
    $$('.st-tab')[+a.dataset.tabgo].click(); $('#katalog').scrollIntoView({ behavior: 'smooth' });
  });
  function inBag(u) { return bag.some(function (x) { return x.u === u; }); }
  function drawGrid() {
    var T = ST.tabs[tab];
    gGrid.innerHTML = T.it.slice(0, shown).map(function (it, i) {
      return '<div class="st-it' + (inBag(it.u) ? ' is-in' : '') + '" role="button" tabindex="0" data-i="' + i + '"><img src="' + it.i[0] + '" alt="' + esc(it.n) + '" loading="lazy" width="294" height="294"><button type="button" class="st-it__add" aria-label="В заявку">' + ic(inBag(it.u) ? 'i-check' : 'i-plus') + '</button><span class="st-it__t"><b>' + esc(it.n) + '</b><span>' + esc(it.pt) + '</span></span></div>';
    }).join('');
    bMore.hidden = T.it.length <= shown;
    $('[data-catlink]').href = 'https://arenda-attrakcionov.ru' + T.u;
  }
  bMore.addEventListener('click', function () { shown += 12; drawGrid(); });
  function toggleBag(it) {
    if (inBag(it.u)) bag = bag.filter(function (x) { return x.u !== it.u; }); else bag.push({ n: it.n, u: it.u, pt: it.pt });
    $('[data-bag]').hidden = !bag.length; $('[data-bag-n]').textContent = bag.length; drawGrid(); setChosen(ctx);
  }
  var dQv = $('#qv'), qvIt;
  function showQv(it) {
    qvIt = it; $('[data-qv-cat]', dQv).textContent = ST.tabs[tab].n; $('[data-qv-name]', dQv).textContent = it.n;
    $('[data-qv-price]', dQv).textContent = it.pt; $('[data-qv-desc]', dQv).textContent = it.d;
    $('[data-qv-link]', dQv).href = 'https://arenda-attrakcionov.ru' + it.u;
    var im = $('[data-qv-img]', dQv); im.src = it.b[0]; im.onerror = function () { im.onerror = null; im.src = it.i[0]; };
    $('[data-qv-th]', dQv).innerHTML = it.b.length > 1 ? it.b.map(function (s, i) { return '<button type="button"' + (i ? '' : ' class="is-on"') + ' data-s="' + s + '"><img src="' + it.i[i] + '" alt=""></button>'; }).join('') : '';
    $('[data-qv-add]', dQv).textContent = inBag(it.u) ? 'Убрать из заявки' : 'Добавить в заявку';
    open(dQv);
  }
  $('[data-qv-th]', dQv).addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return; $('[data-qv-img]', dQv).src = b.dataset.s;
    $$('button', b.parentNode).forEach(function (x) { x.classList.toggle('is-on', x === b); });
  });
  $('[data-qv-add]', dQv).addEventListener('click', function () { toggleBag(qvIt); close(dQv); });
  gGrid.addEventListener('click', function (e) {
    var c = e.target.closest('.st-it'); if (!c) return; var it = ST.tabs[tab].it[+c.dataset.i];
    if (e.target.closest('.st-it__add')) toggleBag(it); else showQv(it);
  });
  gGrid.addEventListener('keydown', function (e) { if (e.key === 'Enter' && e.target.matches('.st-it')) showQv(ST.tabs[tab].it[+e.target.dataset.i]); });
  drawGrid();

  // ---- наши проекты
  var gProj = $('[data-proj]');
  var pShown = 6, bProjMore = $('[data-proj-more]');
  function drawProj() {
  gProj.innerHTML = ST.proj.slice(0, pShown).map(function (p, i) {
    var th = p.ph.slice(1, 4).map(function (f, j) { return '<div><img src="img/proj/' + p.f + '/' + f + '" alt="" loading="lazy">' + (j === 2 && p.ph.length > 4 ? '<em>+' + (p.ph.length - 4) + '</em>' : '') + '</div>'; }).join('');
    return '<button type="button" class="st-pj" data-i="' + i + '"><span class="st-pj__m"><img src="img/proj/' + p.f + '/main.webp" alt="' + esc(p.n) + '" loading="lazy" width="900" height="600"><span>' + esc(p.t) + '</span></span><span class="st-pj__th">' + th + '</span><span class="st-pj__t"><b>' + esc(p.n) + '</b><p>' + esc(p.d) + '</p></span></button>';
  }).join('');
  bProjMore.hidden = ST.proj.length <= pShown;
  }
  drawProj();
  bProjMore.addEventListener('click', function () { pShown = ST.proj.length; drawProj(); });
  var dLb = $('#lb'), lbP, lbI;
  function showLb(i) { lbI = (i + lbP.ph.length) % lbP.ph.length; $('[data-lb-img]', dLb).src = 'img/proj/' + lbP.f + '/' + lbP.ph[lbI]; $('[data-lb-cap]', dLb).textContent = lbP.n + ' · ' + (lbI + 1) + ' из ' + lbP.ph.length; }
  gProj.addEventListener('click', function (e) { var b = e.target.closest('.st-pj'); if (!b) return; lbP = ST.proj[+b.dataset.i]; showLb(0); open(dLb); });
  $$('[data-lb-step]', dLb).forEach(function (b) { b.addEventListener('click', function () { showLb(lbI + +b.dataset.lbStep); }); });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; var d = e.key === 'ArrowLeft' ? -1 : 1;
    if (dLb.open) showLb(lbI + d); else if (dTp.open) showTp(tpI + d);
  });

  // ---- заявка: та же форма в секции и в попапе
  var form = $('[data-form]'), home = form.parentNode, dZf = $('#zf'), what = 0, chosen = '';
  $$('.st-what .seg__b', form).forEach(function (b, i) { b.addEventListener('click', function () { setWhat(i); }); });
  function setWhat(i) { what = i; $$('.st-what .seg__b', form).forEach(function (x, j) { x.classList.toggle('is-on', j === i); x.setAttribute('aria-selected', j === i); }); }
  var ctx = '';
  function setChosen(t) {
    ctx = t; var b = bag.map(function (x) { return x.n + ' (' + x.pt + ')'; }).join('; ');
    chosen = [t, b].filter(Boolean).join('; ');
    var c = $('[data-chosen]', form), L = [t].concat(bag.map(function (x) { return x.n + ' — ' + x.pt; })).filter(Boolean);
    c.hidden = !L.length; c.innerHTML = '<b><svg class="ic"><use href="#i-bag"/></svg>В заявке · ' + L.length + '</b><ul>' + L.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
  }
  function lead(t, w) {
    setChosen(t); if (w != null) setWhat(w);
    $('.form__ok', form).hidden = true; $('.form__send', form).hidden = false;
    dZf.appendChild(form); open(dZf); setTimeout(function () { $('input[name=phone]', form).focus(); }, 50);
  }
  dZf.addEventListener('close', function () { home.appendChild(form); });
  $$('[data-want]').forEach(function (b) {
    b.addEventListener('click', function () {
      var k = b.dataset.want;
      if (k === 'calc') lead(calcText, 1);
      else if (k === 'bag') lead('', 2);
      else if (k === 'kp') lead('Запрос КП', null);
      else lead('', null);
    });
  });
  var tel = $('input[name=phone]', form);
  tel.addEventListener('input', function () {
    var d = tel.value.replace(/\D/g, ''); if (d[0] === '8') d = '7' + d.slice(1); if (d && d[0] !== '7') d = '7' + d; d = d.slice(0, 11);
    var f = '+7'; if (d.length > 1) f += ' (' + d.slice(1, 4); if (d.length >= 4) f += ') ' + d.slice(4, 7); if (d.length >= 7) f += '-' + d.slice(7, 9); if (d.length >= 9) f += '-' + d.slice(9, 11);
    tel.value = d.length ? f : '';
  });
  $('.form__send', form).addEventListener('click', function () {
    var ph = tel.value.replace(/\D/g, '');
    if (ph.length < 11) { tel.classList.add('is-bad'); tel.focus(); return; }
    tel.classList.remove('is-bad');
    var v = function (n) { return $('input[name=' + n + ']', form).value.trim(); };
    var rows = ['Страница: ' + location.pathname, 'Что нужно: ' + $$('.st-what .seg__b', form)[what].textContent, 'Выставка: ' + v('expo'), 'Площадь: ' + v('area'), 'Выбрано: ' + chosen];
    var text = rows.filter(function (r) { return !/: $/.test(r); }).join('\n').replace(/₽/g, 'руб.').replace(/["'<>«»]/g, '');
    var body = { tip: 'phone', name: v('name'), name2: '', subject: document.documentElement.getAttribute('data-subject'), phone: tel.value, text: text, fav: 0 };
    if (LIVE) fetch('/_order.php', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, credentials: 'same-origin',
      body: Object.keys(body).map(function (k) { return encodeURIComponent(k) + '=' + encodeURIComponent(body[k]); }).join('&') }).catch(function () {});
    if (LIVE && window.ym) ym(24366505, 'reachGoal', 'stn_lead', { form: dZf.open ? 'popup' : 'page' });
    $('.form__ok', form).hidden = false; $('.form__send', form).hidden = true;
  });

})();
