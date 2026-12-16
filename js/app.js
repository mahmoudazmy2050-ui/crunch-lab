/* كرانش لاب — الحالة والسحب */
(function () {
  'use strict';

  var FLAVOURS = [
    { name: 'شطة وليمون', latin: 'CHILLI LIME', note: 'حرّاقة على الآخر مع لمسة ليمون.', price: 30, heat: 3,
      colour: '#c9402a', ing: 'بطاطس، زيت عباد الشمس، بهارات شطة، ملح، مسحوق ليمون، مستخلص بابريكا.', seed: 3 },
    { name: 'جبنة حادقة', latin: 'SHARP CHEESE', note: 'جبنة قديمة وحليب مجفف، مالحة وحادقة.', price: 32, heat: 1,
      colour: '#d9812c', ing: 'بطاطس، زيت عباد الشمس، جبنة شيدر مجففة، حليب مجفف، ملح، مستخلص خميرة.', seed: 5 },
    { name: 'كباب', latin: 'KEBAB SPICE', note: 'بهارات مشوية وكمون، طعم مشاوي بجد.', price: 30, heat: 2,
      colour: '#8c3320', ing: 'بطاطس، زيت عباد الشمس، بهارات كباب، بصل مجفف، ملح، فلفل أسود.', seed: 7 },
    { name: 'بصل وكمون', latin: 'ONION CUMIN', note: 'بصل محمّر وكمون بلدي.', price: 28, heat: 1,
      colour: '#a97b2f', ing: 'بطاطس، زيت عباد الشمس، بصل مجفف، كمون، ملح، كركم.', seed: 11 },
    { name: 'ملح وخل', latin: 'SALT & VINEGAR', note: 'لاذع ومنعش، بيقفل بقّك.', price: 28, heat: 1,
      colour: '#2f7f74', ing: 'بطاطس، زيت عباد الشمس، خل مسحوق، ملح، حمض ستريك، سكر.', seed: 13 },
    { name: 'فلفل أسود', latin: 'BLACK PEPPER', note: 'فلفل مجروش خشنة، حرارة ناشفة.', price: 30, heat: 3,
      colour: '#3b3a44', ing: 'بطاطس، زيت عباد الشمس، فلفل أسود مجروش، ملح، مستخلص خميرة.', seed: 17 },
    { name: 'توم وبارميزان', latin: 'GARLIC PARMESAN', note: 'توم محمّص وجبنة بارميزان.', price: 34, heat: 1,
      colour: '#c9a961', ing: 'بطاطس، زيت عباد الشمس، توم مجفف، جبنة بارميزان، حليب مجفف، ملح، بقدونس.', seed: 19 },
    { name: 'عسل وخردل', latin: 'HONEY MUSTARD', note: 'حلو وحادق في نفس اللقمة.', price: 32, heat: 1,
      colour: '#b8862f', ing: 'بطاطس، زيت عباد الشمس، عسل، مسحوق خردل، ملح، كركم.', seed: 23 },
    { name: 'ملح بحري', latin: 'SEA SALT', note: 'ملح بحري خشن، الطعم الأصلي.', price: 25, heat: 0,
      colour: '#356a8f', ing: 'بطاطس، زيت عباد الشمس، ملح بحري.', seed: 29 }
  ];

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  var cache = {};
  var state = { i: 0 };
  var yaw = 0, vel = 0, drag = false, lastX = 0, idle = 0;

  function bagCanvas(i, side, s) {
    var key = i + '-' + side + '-' + s;
    if (!cache[key]) cache[key] = window.CrunchBags.bag(FLAVOURS[i], side, s);
    return cache[key];
  }

  function paintHero(i) {
    var f = FLAVOURS[i];
    var ff = $('#faceFront'), fb = $('#faceBack');
    ff.innerHTML = ''; fb.innerHTML = '';
    ff.appendChild(bagCanvas(i, 'front', 1));
    fb.appendChild(bagCanvas(i, 'back', 1));
    $('#hIdx').textContent = (i + 1 < 10 ? '0' : '') + (i + 1);
    $('#hName').textContent = f.name;
    $('#hNote').textContent = f.note;
    $('#hPrice').textContent = f.price;
    $('#hHeat').textContent = ['٠ / ٥', '١ / ٥', '٢ / ٥', '٣ / ٥', '٤ / ٥', '٥ / ٥'][f.heat];
    $$('.card').forEach(function (c, n) { c.classList.toggle('is-on', n === i); });
  }

  function buildGrid() {
    var grid = $('#grid');
    FLAVOURS.forEach(function (f, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'card' + (i === 0 ? ' is-on' : '');
      b.setAttribute('aria-label', 'اعرض ' + f.name);
      var pic = document.createElement('div');
      pic.className = 'card__pic';
      pic.appendChild(bagCanvas(i, 'front', 0.4));
      var body = document.createElement('div');
      body.className = 'card__body';
      body.innerHTML = '<span class="card__name">' + f.name + '</span>' +
        '<span class="card__row"><span class="card__price">' + f.price + ' ج.م · ٤٠ جم</span>' +
        '<span class="card__heat">' + (f.heat ? 'حرارة ' + f.heat + '/٥' : 'بدون حرارة') + '</span></span>';
      b.appendChild(pic);
      b.appendChild(body);
      b.addEventListener('click', function () {
        state.i = i;
        yaw = 0; vel = 0;
        paintHero(i);
        $('#stage').scrollIntoView({ block: 'center', behavior: reduce ? 'auto' : 'smooth' });
      });
      grid.appendChild(b);
    });
  }

  /* ---------- السحب ---------- */
  function wireDrag() {
    var stage = $('#stage'), bag3d = $('#bag3d');

    stage.addEventListener('pointerdown', function (e) {
      drag = true; lastX = e.clientX; vel = 0;
      stage.classList.add('is-drag');
      $('#hint').classList.add('is-off');
      try { stage.setPointerCapture(e.pointerId); } catch (err) {}
    });
    stage.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dx = e.clientX - lastX;
      lastX = e.clientX;
      yaw += dx * 0.0095;
      vel = dx * 0.0095;
      e.preventDefault();
    }, { passive: false });
    function end() {
      if (!drag) return;
      drag = false;
      stage.classList.remove('is-drag');
    }
    stage.addEventListener('pointerup', end);
    stage.addEventListener('pointercancel', end);
    stage.addEventListener('pointerleave', end);
    stage.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowLeft') { yaw -= 0.2; vel = -0.008; e.preventDefault(); }
      if (e.key === 'ArrowRight') { yaw += 0.2; vel = 0.008; e.preventDefault(); }
    });

    var last = 0;
    function loop(t) {
      var dt = last ? Math.min((t - last) / 1000, 0.05) : 0.016;
      last = t;
      if (!drag) {
        yaw += vel;
        vel *= 0.94;
        if (Math.abs(vel) < 0.0004) vel = 0;
        idle = Math.min(1, idle + dt * 0.8);
      } else {
        idle = 0;
      }
      var sway = reduce ? 0 : Math.sin(t / 2200) * 0.06 * idle;
      var y = yaw + sway;
      var tilt = Math.sin(y) * -4 * idle;
      bag3d.style.transform = 'rotateY(' + (y * 57.2958).toFixed(2) + 'deg) rotateX(' + tilt.toFixed(2) + 'deg)';
      requestAnimationFrame(loop);
    }
    requestAnimationFrame(loop);
  }

  function boot() {
    buildGrid();
    paintHero(0);
    wireDrag();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
