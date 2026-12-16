/* كرانش لاب — كل كيس مرسوم بالكود. مفيش صور. */
(function (global) {
  'use strict';

  var W = 760, H = 1040;

  function rnd(seed) {
    var a = seed >>> 0;
    return function () {
      a += 0x6D2B79F5;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  function cv(w, h) {
    var c = document.createElement('canvas');
    c.width = w; c.height = h;
    return c;
  }
  function shade(hex, amt) {
    var n = parseInt(hex.slice(1), 16);
    var r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
    r = Math.max(0, Math.min(255, Math.round(r + amt)));
    g = Math.max(0, Math.min(255, Math.round(g + amt)));
    b = Math.max(0, Math.min(255, Math.round(b + amt)));
    return 'rgb(' + r + ',' + g + ',' + b + ')';
  }

  /* ---------- خامة الفويل ---------- */
  function foil(ctx, path, colour, seed) {
    var g = ctx.createLinearGradient(0, 0, W, H);
    g.addColorStop(0, shade(colour, -46));
    g.addColorStop(0.22, shade(colour, 6));
    g.addColorStop(0.46, shade(colour, -18));
    g.addColorStop(0.62, shade(colour, 30));
    g.addColorStop(0.82, shade(colour, -34));
    g.addColorStop(1, shade(colour, -58));
    ctx.save();
    ctx.fillStyle = g;
    ctx.fill(path);
    ctx.clip(path);

    /* لمعة قصدير */
    ctx.globalCompositeOperation = 'screen';
    var s = ctx.createLinearGradient(W * 0.1, 0, W * 0.55, H);
    s.addColorStop(0, 'rgba(255,255,255,.30)');
    s.addColorStop(0.35, 'rgba(255,255,255,.02)');
    s.addColorStop(0.55, 'rgba(255,255,255,.22)');
    s.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = s;
    ctx.fillRect(0, 0, W, H);

    /* نقط معدنية */
    var r = rnd(seed);
    for (var i = 0; i < 2600; i++) {
      ctx.fillStyle = r() > 0.5 ? 'rgba(255,255,255,.07)' : 'rgba(0,0,0,.09)';
      ctx.fillRect(r() * W, r() * H, 1.6, 1.6);
    }
    ctx.globalCompositeOperation = 'source-over';
    /* تجاعيد */
    ctx.globalCompositeOperation = 'multiply';
    for (var k = 0; k < 5; k++) {
      var y0 = H * (0.15 + k * 0.16);
      ctx.strokeStyle = 'rgba(0,0,0,.045)';
      ctx.lineWidth = 40;
      ctx.beginPath();
      ctx.moveTo(-20, y0);
      ctx.quadraticCurveTo(W * 0.5, y0 + (k % 2 ? 40 : -40), W + 20, y0 + 12);
      ctx.stroke();
    }
    ctx.globalCompositeOperation = 'source-over';
    /* سواد على الجناب */
    for (var w = 60; w >= 4; w -= 4) {
      ctx.globalAlpha = 0.016;
      ctx.strokeStyle = '#000';
      ctx.lineWidth = w;
      ctx.stroke(path);
    }
    ctx.globalAlpha = 1;
    ctx.restore();
  }

  /* ---------- حواف الكيس ---------- */
  function crimp(ctx, y, h, colour, seed) {
    var r = rnd(seed);
    ctx.save();
    var g = ctx.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, shade(colour, -52));
    g.addColorStop(0.5, shade(colour, -26));
    g.addColorStop(1, shade(colour, -58));
    ctx.fillStyle = g;
    ctx.fillRect(74, y, W - 148, h);
    ctx.strokeStyle = 'rgba(0,0,0,.35)';
    ctx.lineWidth = 1.4;
    for (var x = 80; x < W - 78; x += 9) {
      ctx.beginPath();
      ctx.moveTo(x, y + 3);
      ctx.lineTo(x + 2, y + h - 3);
      ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.10)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(74, y + h * 0.42);
    ctx.lineTo(W - 74, y + h * 0.42);
    ctx.stroke();
    ctx.restore();
  }

  function bagPath() {
    var p = new Path2D();
    p.moveTo(96, 150);
    p.bezierCurveTo(70, 300, 58, 560, 62, 800);
    p.lineTo(72, 906);
    p.lineTo(W - 72, 906);
    p.lineTo(W - 62, 800);
    p.bezierCurveTo(W - 58, 560, W - 70, 300, W - 96, 150);
    p.closePath();
    return p;
  }

  /* ---------- رسم كيس ---------- */
  function bag(fl, side, s) {
    s = s || 1;
    var c = cv(Math.round(W * s), Math.round(H * s)), ctx = c.getContext('2d');
    ctx.scale(s, s);
    var path = bagPath();
    var back = side === 'back';

    foil(ctx, path, fl.colour, fl.seed || 7);
    ctx.save();
    ctx.clip(path);

    /* شريط علوي */
    ctx.fillStyle = 'rgba(0,0,0,.16)';
    ctx.fillRect(0, 150, W, 96);
    ctx.fillStyle = '#f6f2e8';
    ctx.font = '800 40px Almarai, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('CRUNCH LAB', W / 2, 214);
    ctx.fillStyle = 'rgba(246,242,232,.75)';
    ctx.font = '700 22px Almarai, sans-serif';
    ctx.fillText(fl.latin, W / 2, 244);

    if (!back) {
      /* اسم النكهة */
      ctx.save();
      ctx.translate(W / 2, 470);
      ctx.rotate(-0.045);
      ctx.fillStyle = 'rgba(0,0,0,.28)';
      ctx.font = '800 96px Almarai, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fl.name, 4, 6);
      ctx.fillStyle = '#fbf7ee';
      ctx.fillText(fl.name, 0, 0);
      ctx.restore();

      /* سطر تحت الاسم */
      ctx.fillStyle = 'rgba(251,247,238,.82)';
      ctx.font = '400 26px Almarai, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(fl.note, W / 2, 520);

      /* شرائح */
      chips(ctx, W / 2, 690, fl.colour, fl.seed || 3);

      /* الوزن */
      ctx.fillStyle = 'rgba(0,0,0,.22)';
      ctx.fillRect(W / 2 - 78, 840, 156, 44);
      ctx.fillStyle = '#fbf7ee';
      ctx.font = '700 24px Almarai, sans-serif';
      ctx.fillText('٤٠ جم', W / 2, 872);
    } else {
      /* ظهر: المكونات والجدول */
      ctx.fillStyle = 'rgba(0,0,0,.20)';
      ctx.fillRect(120, 300, W - 240, 430);
      ctx.fillStyle = '#fbf7ee';
      ctx.font = '700 26px Almarai, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('المكونات', W - 150, 344);
      ctx.font = '400 19px Almarai, sans-serif';
      ctx.fillStyle = 'rgba(251,247,238,.82)';
      wrapText(ctx, fl.ing, W - 150, 384, W - 300, 28);

      ctx.fillStyle = '#fbf7ee';
      ctx.font = '700 24px Almarai, sans-serif';
      ctx.textAlign = 'right';
      ctx.fillText('لكل ١٠٠ جم', W - 150, 560);
      var rows = [['طاقة', '٥٢٠ ك.ك'], ['دهون', '٣١ جم'], ['صوديوم', '٦٤٠ مجم']];
      ctx.font = '400 19px Almarai, sans-serif';
      ctx.fillStyle = 'rgba(251,247,238,.78)';
      rows.forEach(function (r, i) {
        ctx.fillText(r[0] + '  ' + r[1], W - 150, 600 + i * 34);
      });

      /* باركود */
      var rr = rnd(fl.seed || 11);
      var x = 150, bw = 0;
      while (x < 330) {
        bw = 3 + Math.floor(rr() * 7);
        ctx.fillStyle = rr() > 0.35 ? 'rgba(251,247,238,.9)' : 'rgba(0,0,0,.55)';
        ctx.fillRect(x, 620, bw, 84);
        x += bw + 3 + Math.floor(rr() * 5);
      }
      ctx.fillStyle = 'rgba(251,247,238,.8)';
      ctx.font = '400 15px Almarai, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText('6 219000 4' + (fl.seed || 1) + '17', 150, 730);

      ctx.fillStyle = 'rgba(251,247,238,.7)';
      ctx.font = '400 18px Almarai, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('كرانش لاب — أكياس مقرمشة', W / 2, 800);
      ctx.fillText('اتفتح واتقفل تاني', W / 2, 830);
    }
    ctx.restore();

    crimp(ctx, 96, 60, fl.colour, (fl.seed || 1) + 1);
    crimp(ctx, 900, 60, fl.colour, (fl.seed || 1) + 2);
    return c;
  }

  function wrapText(ctx, text, x, y, maxW, lh) {
    var words = text.split(' ');
    var line = '';
    for (var i = 0; i < words.length; i++) {
      var test = line ? line + ' ' + words[i] : words[i];
      if (ctx.measureText(test).width > maxW && line) {
        ctx.fillText(line, x, y);
        line = words[i];
        y += lh;
      } else {
        line = test;
      }
    }
    if (line) ctx.fillText(line, x, y);
  }

  function chips(ctx, cx, cy, colour, seed) {
    var r = rnd(seed);
    for (var i = 0; i < 7; i++) {
      var x = cx + (r() - 0.5) * 320;
      var y = cy + (r() - 0.5) * 120;
      var s = 44 + r() * 26;
      var a = r() * 6.28;
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(a);
      var g = ctx.createLinearGradient(-s, -s, s, s);
      g.addColorStop(0, '#f7d79a');
      g.addColorStop(0.5, '#e0a95c');
      g.addColorStop(1, '#b97a34');
      ctx.beginPath();
      ctx.moveTo(-s, -s * 0.5);
      ctx.quadraticCurveTo(0, -s * 0.95, s, -s * 0.4);
      ctx.quadraticCurveTo(s * 0.8, s * 0.7, 0, s * 0.6);
      ctx.quadraticCurveTo(-s * 0.9, s * 0.5, -s, -s * 0.5);
      ctx.closePath();
      ctx.fillStyle = g;
      ctx.fill();
      ctx.strokeStyle = 'rgba(120,70,20,.45)';
      ctx.lineWidth = 2;
      ctx.stroke();
      /* نقط البهار */
      for (var k = 0; k < 14; k++) {
        ctx.fillStyle = 'rgba(120,60,20,.35)';
        ctx.beginPath();
        ctx.arc((r() - 0.5) * s * 1.4, (r() - 0.5) * s, 1.6 + r() * 2, 0, 6.3);
        ctx.fill();
      }
      ctx.restore();
    }
  }

  global.CrunchBags = { bag: bag, W: W, H: H };
})(window);
