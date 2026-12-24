/* Yuehua pixel sprites: princess (16-direction) + shadow enemies (2-frame).
   Pre-rendered to offscreen canvases; drawn with imageSmoothing off. */
(function () {
  'use strict';
  function makeCanvas(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  function hexRgb(hex) {
    var n = parseInt(hex.slice(1), 16);
    return [n >> 16 & 255, n >> 8 & 255, n & 255];
  }
  function shade(hex, f) { // f>1 lighten, f<1 darken
    var c = hexRgb(hex);
    function cl(v) { return Math.max(0, Math.min(255, Math.round(v))); }
    if (f >= 1) { return 'rgb(' + cl(c[0] + (255 - c[0]) * (f - 1)) + ',' + cl(c[1] + (255 - c[1]) * (f - 1)) + ',' + cl(c[2] + (255 - c[2]) * (f - 1)) + ')'; }
    return 'rgb(' + cl(c[0] * f) + ',' + cl(c[1] * f) + ',' + cl(c[2] * f) + ')';
  }
  var _gradCache = {};
  function cellGrad(ctx, hex, px) {
    var key = hex + '|' + px;
    if (!_gradCache[key]) {
      var g = ctx.createLinearGradient(0, 0, 0, px);
      g.addColorStop(0, shade(hex, 1.15));
      g.addColorStop(0.45, hex);
      g.addColorStop(1, shade(hex, 0.85));
      _gradCache[key] = g;
    }
    return _gradCache[key];
  }
  /* HD pixel cell: vertical bevel gradient + top highlight + bottom shade,
     edge-aware (exposed edges get rim light / AO) for a hand-painted feel. */
  function drawMap(ctx, rows, palette, px) {
    for (var y = 0; y < rows.length; y++) {
      var row = rows[y];
      for (var x = 0; x < row.length; x++) {
        var ch = row[x], col = palette[ch];
        if (!col) continue;
        ctx.save();
        ctx.translate(x * px, y * px);
        ctx.fillStyle = cellGrad(ctx, col, px);
        ctx.fillRect(0, 0, px, px);
        var above = y > 0 ? rows[y - 1][x] : '.';
        var below = y < rows.length - 1 ? rows[y + 1][x] : '.';
        var left = x > 0 ? row[x - 1] : '.';
        if (!palette[above]) { // top rim light
          ctx.fillStyle = 'rgba(255,255,255,.34)';
          ctx.fillRect(0, 0, px, Math.max(1, px * 0.22));
        }
        if (!palette[below]) { // bottom AO
          ctx.fillStyle = 'rgba(2,6,23,.26)';
          ctx.fillRect(0, px * 0.78, px, px * 0.22);
        }
        if (!palette[left]) { // left rim
          ctx.fillStyle = 'rgba(255,255,255,.20)';
          ctx.fillRect(0, 0, Math.max(1, px * 0.16), px);
        }
        // deterministic speckle for texture
        var hsh = (x * 73856093 ^ y * 19349663) >>> 0;
        if (hsh % 5 === 0) {
          ctx.fillStyle = hsh % 10 === 0 ? 'rgba(255,255,255,.16)' : 'rgba(2,6,23,.14)';
          ctx.fillRect((hsh >> 3) % px, (hsh >> 6) % px, Math.max(1, px * 0.18), Math.max(1, px * 0.18));
        }
        ctx.restore();
      }
    }
  }
  /* Wrap a sprite with a dark silhouette outline + soft top light. */
  function finishSprite(img, outlineCol) {
    var pad = 5;
    var c = makeCanvas(img.width + pad * 2, img.height + pad * 2);
    var ctx = c.getContext('2d');
    var sil = makeCanvas(img.width, img.height);
    var sctx = sil.getContext('2d');
    sctx.drawImage(img, 0, 0);
    sctx.globalCompositeOperation = 'source-in';
    sctx.fillStyle = outlineCol; sctx.fillRect(0, 0, sil.width, sil.height);
    for (var a = 0; a < 12; a++) {
      ctx.drawImage(sil, pad + Math.round(Math.cos(a * Math.PI / 6) * 3),
                         pad + Math.round(Math.sin(a * Math.PI / 6) * 3));
    }
    ctx.drawImage(img, pad, pad);
    // moonlight wash from top, clipped to sprite alpha
    ctx.globalCompositeOperation = 'source-atop';
    var g = ctx.createLinearGradient(0, 0, 0, c.height);
    g.addColorStop(0, 'rgba(224,242,254,.20)');
    g.addColorStop(0.5, 'rgba(224,242,254,0)');
    g.addColorStop(1, 'rgba(2,6,23,.22)');
    ctx.fillStyle = g; ctx.fillRect(0, 0, c.width, c.height);
    ctx.globalCompositeOperation = 'source-over';
    return c;
  }

  /* ---------------- Princess: Disney-style pixel, 22x28 ---------------- */
  var PRINCESS = [
    '.......WWWWWW.......',
    '......WWWWWWWW......',
    '.....HHWWWWWWHH.....',
    '....HHHHHHHHHHHH....',
    '...HHhhHHHHHHhhHH...',
    '..HHhhSSSSSSSShhHH..',
    '..HHSSSSSSSSSSSSH...',
    '..HHSEESSSEESSHHH...',
    '..HHSEESSSEESSHHH...',
    '..HHSSPPSSPPSHHH....',
    '...HSSSSPPSSSHH.....',
    '..HHHSSSSSSHHHH.....',
    '.HHHHHWWWWWWHHHHH...',
    '.HHHHWWBBBBWWHHHH...',
    'HHHHHWWBBBBWWHHHHH..',
    'HHHHWWWWWWWWWHHHH...',
    'HHHWWBBBBBBBBWHHH...',
    'HHWWBBBBBBBBBBWWHH..',
    'HHWBBBBBBBBBBBBWH...',
    '.HWBBBBBBBBBBBBWH...',
    '.HBBBBBBBBBBBBBBH...',
    '.BBBBBBBBBBBBBBBB...',
    'BBBBBBBBBBBBBBBBBB..',
    'BBBBBBBBBBBBBBBBBB..',
    '.BBBBBBBBBBBBBBBB...',
    '..SS....SS..........',
    '..SS....SS....TT....',
    '.DDD....DDD..TTTT...'
  ];
  var PRINCESS_PAL = {
    H: '#2563eb', h: '#7dd3fc', S: '#ffe9dc', E: '#1d4ed8', P: '#f9a8d4',
    W: '#ffffff', w: '#ffffff', B: '#1e40af', D: '#172554', T: '#38bdf8'
  };
  // Back view: hair covers face/dress front
  var PRINCESS_BACK = PRINCESS.map(function (row, i) {
    if (i < 6) return row;
    return row.replace(/[SEP]/g, 'H').replace(/W/g, 'H').replace(/B/g, 'H');
  });

  function princessSprite(dir16, frame) {
    // dir16: 0=east, counter-clockwise in screen coords (angle = dir16 * PI/8, y down)
    var angle = dir16 * Math.PI / 8;
    var dx = Math.cos(angle), dy = Math.sin(angle);
    var back = dy < -0.55;              // moving up: back of head
    var flip = dx < -0.2;               // facing left
    var px = 6, w = 22 * px, h = 28 * px;
    var c = makeCanvas(w, h), ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (flip) { ctx.translate(w, 0); ctx.scale(-1, 1); }
    var bob = frame ? 1 : 0;
    ctx.save(); ctx.translate(0, bob * px * 0.5);
    drawMap(ctx, back ? PRINCESS_BACK : PRINCESS, PRINCESS_PAL, px);
    ctx.restore();
    if (!back) {
      // eyes glance toward facing direction (16-direction look)
      var ex = Math.round(dx * px * 0.9), ey = Math.round(Math.max(0, dy) * px * 0.5);
      ctx.fillStyle = '#ffffff';
      ctx.fillRect((7 * px) + ex + (flip ? -2 * ex : 0), 8 * px + ey, px * 0.6, px * 0.6);
      ctx.fillRect((13 * px) + ex + (flip ? -2 * ex : 0), 8 * px + ey, px * 0.6, px * 0.6);
    }
    // sparkle hairpin (4-point star with glow core)
    var sx = (flip ? 4.5 : 17.5) * px, sy = 5.5 * px;
    ctx.fillStyle = 'rgba(254,249,195,.35)';
    ctx.beginPath(); ctx.arc(sx, sy, px * 1.1, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#fef9c3';
    ctx.beginPath();
    ctx.moveTo(sx, sy - px); ctx.lineTo(sx + px * 0.28, sy - px * 0.28);
    ctx.lineTo(sx + px, sy); ctx.lineTo(sx + px * 0.28, sy + px * 0.28);
    ctx.lineTo(sx, sy + px); ctx.lineTo(sx - px * 0.28, sy + px * 0.28);
    ctx.lineTo(sx - px, sy); ctx.lineTo(sx - px * 0.28, sy - px * 0.28);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(sx, sy, px * 0.22, 0, 6.28); ctx.fill();
    return finishSprite(c, 'rgba(10,18,48,.92)');
  }

  /* ---------------- Enemies: pixel shadows, 2-frame ---------------- */
  var ENEMY_MAPS = {
    grunt: { // 乌云
      pal: { D: '#334155', d: '#475569', E: '#f87171', M: '#1e293b' },
      rows: [
        '.....DDDDDD.....',
        '...DDddddddDD...',
        '..DddddddddddD..',
        '.DddddddddddddD.',
        'DdddEEddddEEdddD',
        'DdddEEddddEEdddD',
        'DddddddMMddddddD',
        '.DddddMMMMddddD.',
        '..DDddddddddDD..',
        '...DDD.DD.DDD...'
      ]
    },
    swift: { // 暗影蝙蝠
      pal: { D: '#312e4f', d: '#4c4570', E: '#f472b6', F: '#ffffff' },
      rows: [
        'DD............DD',
        'DDD..........DDD',
        'DDDD..DDDD..DDDD',
        '.DDDDDDDDDDDDDD.',
        '..DDdEEddEEdDD..',
        '...DDddddddDD...',
        '....DDdFFdDD....',
        '.....DDDDDD.....'
      ]
    },
    shooter: { // 幽眼
      pal: { D: '#713f12', d: '#a16207', W: '#fef9c3', E: '#dc2626', P: '#1e293b' },
      rows: [
        '.....DDDDDD.....',
        '...DDddddddDD...',
        '..DdWWWWWWWWdD..',
        '.DdWWWWEEWWWWdD.',
        'DdWWWWEEPWWWWdD.',
        'DdWWWWEEWWWWdD.',
        '.DdWWWWWWWWdD...',
        '..DdWWWWWWdD....',
        '...DDddddDD.....',
        '.....DDDD.......'
      ]
    },
    tank: { // 石像
      pal: { D: '#4c1d95', d: '#7c3aed', L: '#c4b5fd', E: '#fde047' },
      rows: [
        '....DDDDDDDD....',
        '..DDddddddddDD..',
        '.DddLLddddLLddD.',
        'DddddddddddddddD',
        'DdEEddddddddEEdD',
        'DdEEddddddddEEdD',
        'DddddddLLddddddD',
        'DddddddddddddddD',
        '.DddDDddddDDddD.',
        '..DDD.DDDD.DDD..'
      ]
    },
    splitter: { // 幽灵水母
      pal: { D: '#0369a1', d: '#38bdf8', L: '#bae6fd', E: '#0c4a6e' },
      rows: [
        '.....DDDDDD.....',
        '...DDddddddDD...',
        '..DdLLddddddDD..',
        '.DddddddddddddD.',
        'DdddEEddddEEdddD',
        'DddddddddddddddD',
        'DddddddLLddddddD',
        '.DD.DD.DD.DD.DD.',
        '.D..D..D..D..D..'
      ]
    },
    boss: { // 暗影魔王
      pal: { D: '#4c0519', d: '#881337', R: '#e11d48', E: '#fde047', H: '#facc15' },
      rows: [
        'HH..............HH',
        'HHH............HHH',
        '.HHH..DDDDDD..HHH.',
        '..HDDDDddddddDDH..',
        '...DddddddddddD...',
        '..DdEEddddddEEdD..',
        '..DdEEddddddEEdD..',
        '..DddddRRRRddddD..',
        '...DddRFFFFRddD...',
        '....DddddddddD....',
        '.....DDD..DDD.....'
      ]
    }
  };
  ENEMY_MAPS.boss.pal.F = '#ffffff';

  function enemySprite(type, frame) {
    var def = ENEMY_MAPS[type] || ENEMY_MAPS.grunt;
    var px = 8, w = def.rows[0].length * px, h = def.rows.length * px;
    var c = makeCanvas(w, h), ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    if (frame) { ctx.translate(0, px * 0.6); ctx.scale(1, 0.96); }
    drawMap(ctx, def.rows, def.pal, px);
    ctx.restore();
    return finishSprite(c, 'rgba(5,8,24,.94)');
  }


  var OUTLINE_COLORS = { grunt: '#e2e8f0', swift: '#f472b6', shooter: '#facc15',
                         tank: '#c4b5fd', splitter: '#67e8f9', boss: '#fb7185' };
  function outlineSprite(img, color) {
    var pad = 10;
    var c = makeCanvas(img.width + pad * 2, img.height + pad * 2);
    var ctx = c.getContext('2d');
    for (var a = 0; a < 8; a++) {
      var ox = pad + Math.round(Math.cos(a * Math.PI / 4) * 5);
      var oy = pad + Math.round(Math.sin(a * Math.PI / 4) * 5);
      ctx.drawImage(img, ox, oy);
    }
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color; ctx.fillRect(0, 0, c.width, c.height);
    return c;
  }

  /* ---------------- Background: hand-painted moon-stone arena ----------------
     Procedural flagstone floor (like a commercial TD game's stone tiles,
     re-themed to deep-blue moon stone): each slab has bevel highlight,
     AO seams, speckles and cracks. Pre-rendered once, pattern-tiled. */
  function stoneTile(size) {
    var c = makeCanvas(size, size), ctx = c.getContext('2d');
    var seed = 20261224;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    // grout base
    ctx.fillStyle = '#0b1533'; ctx.fillRect(0, 0, size, size);
    var cols = 4, rowsN = 4, cw = size / cols, ch = size / rowsN;
    var tones = ['#2b3f74', '#31497f', '#273a6e', '#354f86', '#2e4478', '#26386a'];
    function stone(cx, cy, w, h, tone) {
      var r = Math.min(w, h) * 0.15;
      function path(ox, oy, ww, hh, rr) {
        ctx.beginPath();
        ctx.moveTo(ox + rr, oy);
        ctx.lineTo(ox + ww - rr, oy); ctx.quadraticCurveTo(ox + ww, oy, ox + ww, oy + rr);
        ctx.lineTo(ox + ww, oy + hh - rr); ctx.quadraticCurveTo(ox + ww, oy + hh, ox + ww - rr, oy + hh);
        ctx.lineTo(ox + rr, oy + hh); ctx.quadraticCurveTo(ox, oy + hh, ox, oy + hh - rr);
        ctx.lineTo(ox, oy + rr); ctx.quadraticCurveTo(ox, oy, ox + rr, oy);
        ctx.closePath();
      }
      // drop shadow into grout
      ctx.fillStyle = 'rgba(2,6,23,.55)';
      path(cx + 2, cy + 4, w, h, r); ctx.fill();
      // body gradient (light from top-left, moonlit)
      var g = ctx.createLinearGradient(cx, cy, cx + w * 0.7, cy + h);
      g.addColorStop(0, shade(tone, 1.30));
      g.addColorStop(0.45, tone);
      g.addColorStop(1, shade(tone, 0.62));
      ctx.fillStyle = g; path(cx, cy, w, h, r); ctx.fill();
      ctx.save(); path(cx, cy, w, h, r); ctx.clip();
      // inner mottling
      for (var i = 0; i < 26; i++) {
        var mx = cx + rnd() * w, my = cy + rnd() * h, mr = 4 + rnd() * 16;
        var mg = ctx.createRadialGradient(mx, my, 0, mx, my, mr);
        var light = rnd() < 0.5;
        mg.addColorStop(0, light ? 'rgba(191,219,254,.10)' : 'rgba(2,6,23,.16)');
        mg.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, mr, 0, 6.28); ctx.fill();
      }
      // speckles
      for (var j = 0; j < 36; j++) {
        ctx.fillStyle = rnd() < 0.4 ? 'rgba(224,242,254,.13)' : 'rgba(2,6,23,.18)';
        ctx.fillRect(cx + rnd() * w, cy + rnd() * h, 1.6, 1.6);
      }
      // star-dust glints
      for (var k = 0; k < 5; k++) {
        ctx.fillStyle = 'rgba(253,230,138,.75)';
        ctx.beginPath(); ctx.arc(cx + rnd() * w, cy + rnd() * h, 1.3, 0, 6.28); ctx.fill();
      }
      // crack
      if (rnd() < 0.55) {
        ctx.strokeStyle = 'rgba(2,6,23,.45)'; ctx.lineWidth = 1.4;
        ctx.beginPath();
        var px0 = cx + rnd() * w, py0 = cy + rnd() * h * 0.4;
        ctx.moveTo(px0, py0);
        for (var s2 = 0; s2 < 4; s2++) { px0 += (rnd() - 0.5) * 26; py0 += h * 0.16; ctx.lineTo(px0, py0); }
        ctx.stroke();
        ctx.strokeStyle = 'rgba(191,219,254,.18)'; ctx.lineWidth = 1;
        ctx.beginPath(); ctx.moveTo(px0 + 1.5, py0); ctx.lineTo(px0 + 8, py0 + 10); ctx.stroke();
      }
      ctx.restore();
      // bevel: top/left highlight, bottom/right shade
      ctx.strokeStyle = 'rgba(224,242,254,.38)'; ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(cx + r * 0.6, cy + h - r);
      ctx.lineTo(cx + r * 0.6, cy + r * 0.7);
      ctx.quadraticCurveTo(cx + r * 0.6, cy + 1.5, cx + r, cy + 1.5);
      ctx.lineTo(cx + w - r, cy + 1.5);
      ctx.stroke();
      ctx.strokeStyle = 'rgba(2,6,23,.55)'; ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(cx + w - 1.5, cy + r);
      ctx.lineTo(cx + w - 1.5, cy + h - r);
      ctx.quadraticCurveTo(cx + w - 1.5, cy + h - 1.5, cx + w - r, cy + h - 1.5);
      ctx.lineTo(cx + r, cy + h - 1.5);
      ctx.stroke();
    }
    for (var gy = -1; gy <= rowsN; gy++) {
      for (var gx = -1; gx <= cols; gx++) {
        var jx = (rnd() - 0.5) * 10, jy = (rnd() - 0.5) * 10;
        var inset = 2.5 + rnd() * 2;
        stone(gx * cw + inset + jx, gy * ch + inset + jy,
              cw - inset * 2 + (rnd() - 0.5) * 6, ch - inset * 2 + (rnd() - 0.5) * 6,
              tones[Math.floor(rnd() * tones.length)]);
      }
    }
    return c;
  }

  function background(W, H) {
    var c = makeCanvas(W, H), ctx = c.getContext('2d');
    var seed = 42;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    // 1) flagstone floor, pattern-tiled
    var tile = stoneTile(340);
    ctx.fillStyle = ctx.createPattern(tile, 'repeat');
    ctx.fillRect(0, 0, W, H);
    // 2) large-scale tonal variation so tiling doesn't read as a grid
    [[W * 0.2, H * 0.18, 300, 'rgba(124,58,237,.13)'], [W * 0.82, H * 0.36, 320, 'rgba(219,39,119,.09)'],
     [W * 0.5, H * 0.78, 360, 'rgba(56,189,248,.10)'], [W * 0.12, H * 0.85, 260, 'rgba(2,6,23,.22)']].forEach(function (n) {
      var g = ctx.createRadialGradient(n[0], n[1], 10, n[0], n[1], n[2]);
      g.addColorStop(0, n[3]); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n[0], n[1], n[2], 0, 6.28); ctx.fill();
    });
    // 3) moonlight pool from top-right + moon with halo & craters
    var mx = W - 96, my = 96;
    var pool = ctx.createRadialGradient(mx, my, 40, mx, my, 520);
    pool.addColorStop(0, 'rgba(254,249,195,.16)'); pool.addColorStop(1, 'rgba(254,249,195,0)');
    ctx.fillStyle = pool; ctx.fillRect(0, 0, W, H);
    var mg = ctx.createRadialGradient(mx, my, 12, mx, my, 140);
    mg.addColorStop(0, 'rgba(254,249,195,.45)'); mg.addColorStop(1, 'rgba(254,249,195,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 140, 0, 6.28); ctx.fill();
    var moonG = ctx.createRadialGradient(mx - 18, my - 18, 8, mx, my, 56);
    moonG.addColorStop(0, '#fffbeb'); moonG.addColorStop(0.75, '#fef9c3'); moonG.addColorStop(1, '#e7d68f');
    ctx.fillStyle = moonG; ctx.beginPath(); ctx.arc(mx, my, 52, 0, 6.28); ctx.fill();
    ctx.fillStyle = 'rgba(190,165,105,.5)';
    [[-16, -10, 9], [14, 12, 12], [20, -20, 7], [-4, 26, 8], [-28, 16, 6]].forEach(function (s) {
      ctx.beginPath(); ctx.arc(mx + s[0], my + s[1], s[2], 0, 6.28); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(mx + s[0], my + s[1], s[2], Math.PI * 0.9, Math.PI * 1.7); ctx.stroke();
    });
    // 4) aurora ribbons (faint, above floor)
    for (var band = 0; band < 3; band++) {
      ctx.beginPath();
      var baseY = 54 + band * 44;
      ctx.moveTo(0, baseY);
      for (var ax = 0; ax <= W; ax += 32) { ctx.lineTo(ax, baseY + Math.sin(ax / 130 + band * 1.7) * 32); }
      ctx.lineTo(W, baseY - 90); ctx.lineTo(0, baseY - 90); ctx.closePath();
      var ag = ctx.createLinearGradient(0, baseY - 90, 0, baseY + 40);
      var cols = ['rgba(52,211,153,.16)', 'rgba(56,189,248,.13)', 'rgba(167,139,250,.12)'];
      ag.addColorStop(0, 'rgba(0,0,0,0)'); ag.addColorStop(1, cols[band]);
      ctx.fillStyle = ag; ctx.fill();
    }
    // 5) edge decorations: crystal clusters + glowing grass (baked, like TD trees)
    function crystal(x, y, s, hue) {
      ctx.fillStyle = 'rgba(2,6,23,.4)';
      ctx.beginPath(); ctx.ellipse(x, y + s * 0.12, s * 0.95, s * 0.26, 0, 0, 6.28); ctx.fill();
      [[0, 1, 0], [-0.55, 0.62, -0.35], [0.55, 0.72, 0.3]].forEach(function (sh) {
        var bx = x + sh[0] * s, hh = s * sh[1], lean = sh[2] * s;
        var cg = ctx.createLinearGradient(bx, y - hh, bx, y);
        cg.addColorStop(0, hue[0]); cg.addColorStop(1, hue[1]);
        ctx.fillStyle = cg;
        ctx.beginPath();
        ctx.moveTo(bx - s * 0.26, y); ctx.lineTo(bx + lean, y - hh); ctx.lineTo(bx + s * 0.26, y);
        ctx.closePath(); ctx.fill();
        ctx.fillStyle = 'rgba(255,255,255,.5)';
        ctx.beginPath();
        ctx.moveTo(bx - s * 0.26, y); ctx.lineTo(bx + lean, y - hh); ctx.lineTo(bx + lean * 0.4, y);
        ctx.closePath(); ctx.fill();
      });
      var gl = ctx.createRadialGradient(x, y - s * 0.4, 2, x, y - s * 0.4, s * 1.7);
      gl.addColorStop(0, hue[2]); gl.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = gl; ctx.beginPath(); ctx.arc(x, y - s * 0.4, s * 1.7, 0, 6.28); ctx.fill();
    }
    function grass(x, y, s) {
      for (var i = 0; i < 9; i++) {
        var gx = x + (rnd() - 0.5) * s * 1.6, lean = (rnd() - 0.5) * s * 0.7, hh = s * (0.55 + rnd() * 0.6);
        ctx.strokeStyle = i % 3 ? 'rgba(52,211,153,.75)' : 'rgba(125,211,252,.8)';
        ctx.lineWidth = 2.4; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(gx, y);
        ctx.quadraticCurveTo(gx + lean * 0.4, y - hh * 0.6, gx + lean, y - hh); ctx.stroke();
      }
      ctx.fillStyle = 'rgba(253,230,138,.9)';
      for (var j = 0; j < 4; j++) { ctx.beginPath(); ctx.arc(x + (rnd() - 0.5) * s * 1.5, y - rnd() * s * 0.5, 1.8, 0, 6.28); ctx.fill(); }
    }
    var CYAN = ['#a5f3fc', '#0369a1', 'rgba(56,189,248,.20)'];
    var VIOLET = ['#ddd6fe', '#5b21b6', 'rgba(167,139,250,.20)'];
    crystal(52, 150, 46, CYAN); crystal(W - 46, 300, 38, VIOLET);
    crystal(48, H - 210, 40, VIOLET); crystal(W - 54, H - 150, 50, CYAN);
    crystal(W * 0.5, 58, 30, CYAN);
    grass(96, 210, 34); grass(W - 100, 190, 30); grass(84, H - 120, 36);
    grass(W - 92, H - 240, 32); grass(W * 0.24, H - 54, 30); grass(W * 0.78, 84, 28);
    // 6) moon palace silhouette along the bottom, lit windows + lanterns
    ctx.fillStyle = 'rgba(10,18,48,.88)';
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H - 46);
    ctx.quadraticCurveTo(W * 0.2, H - 88, W * 0.42, H - 52);
    ctx.quadraticCurveTo(W * 0.64, H - 96, W * 0.84, H - 56);
    ctx.lineTo(W, H - 66); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    var bx = W * 0.5;
    ctx.fillStyle = 'rgba(16,30,76,.96)';
    ctx.fillRect(bx - 66, H - 92, 132, 50);
    ctx.beginPath(); ctx.moveTo(bx - 86, H - 92); ctx.lineTo(bx, H - 138); ctx.lineTo(bx + 86, H - 92); ctx.closePath(); ctx.fill();
    ctx.fillRect(bx - 8, H - 164, 16, 30);
    ctx.beginPath(); ctx.moveTo(bx - 19, H - 162); ctx.lineTo(bx, H - 188); ctx.lineTo(bx + 19, H - 162); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(147,197,253,.5)'; ctx.lineWidth = 1.6;
    ctx.beginPath(); ctx.moveTo(bx - 86, H - 92); ctx.lineTo(bx, H - 138); ctx.lineTo(bx + 86, H - 92); ctx.stroke();
    ctx.fillStyle = '#fde68a';
    [-44, -16, 14, 42].forEach(function (off) {
      ctx.fillRect(bx + off - 5, H - 72, 10, 15);
      ctx.fillStyle = 'rgba(253,230,138,.22)';
      ctx.beginPath(); ctx.arc(bx + off, H - 64, 16, 0, 6.28); ctx.fill();
      ctx.fillStyle = '#fde68a';
    });
    [-96, 96].forEach(function (off) {
      ctx.fillStyle = 'rgba(253,164,175,.25)';
      ctx.beginPath(); ctx.arc(bx + off, H - 104, 28, 0, 6.28); ctx.fill();
      var lg = ctx.createRadialGradient(bx + off - 3, H - 108, 2, bx + off, H - 104, 13);
      lg.addColorStop(0, '#ffe4e6'); lg.addColorStop(1, '#f43f5e');
      ctx.fillStyle = lg;
      ctx.beginPath(); ctx.ellipse(bx + off, H - 104, 9, 12, 0, 0, 6.28); ctx.fill();
    });
    // 7) vignette + double gold border with corner ornaments
    var vg = ctx.createRadialGradient(W / 2, H / 2, H * 0.42, W / 2, H / 2, H * 0.86);
    vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(2,6,23,.42)');
    ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
    ctx.strokeStyle = 'rgba(250,204,21,.55)'; ctx.lineWidth = 3; ctx.strokeRect(2, 2, W - 4, H - 4);
    ctx.strokeStyle = 'rgba(250,204,21,.22)'; ctx.lineWidth = 1.4; ctx.strokeRect(9, 9, W - 18, H - 18);
    ctx.fillStyle = '#facc15';
    [[9, 9], [W - 9, 9], [9, H - 9], [W - 9, H - 9]].forEach(function (pt) {
      ctx.save(); ctx.translate(pt[0], pt[1]); ctx.rotate(Math.PI / 4);
      ctx.fillRect(-5, -5, 10, 10); ctx.restore();
    });
    return c;
  }

  /* Soft elliptical ground shadow + radial glows (pre-rendered, no realtime blur) */
  function shadowSprite() {
    var c = makeCanvas(96, 40), ctx = c.getContext('2d');
    var g = ctx.createRadialGradient(48, 20, 4, 48, 20, 46);
    g.addColorStop(0, 'rgba(2,6,23,.52)'); g.addColorStop(0.65, 'rgba(2,6,23,.30)');
    g.addColorStop(1, 'rgba(2,6,23,0)');
    ctx.save(); ctx.translate(48, 20); ctx.scale(1, 40 / 96); ctx.translate(-48, -20);
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(48, 20, 47, 0, 6.28); ctx.fill();
    ctx.restore();
    return c;
  }
  function glowSprite(r, gcol, b) {
    var c = makeCanvas(64, 64), ctx = c.getContext('2d');
    var gr = ctx.createRadialGradient(32, 32, 1, 32, 32, 32);
    gr.addColorStop(0, 'rgba(255,255,255,.95)');
    gr.addColorStop(0.28, 'rgba(' + r + ',' + gcol + ',' + b + ',.85)');
    gr.addColorStop(0.62, 'rgba(' + r + ',' + gcol + ',' + b + ',.28)');
    gr.addColorStop(1, 'rgba(' + r + ',' + gcol + ',' + b + ',0)');
    ctx.fillStyle = gr; ctx.fillRect(0, 0, 64, 64);
    return c;
  }

  /* ---------------- Build all sprites ---------------- */
  var princess = [], enemies = {};
  for (var d = 0; d < 16; d++) { princess.push([princessSprite(d, 0), princessSprite(d, 1)]); }
  var outlines = {};
  Object.keys(ENEMY_MAPS).forEach(function (t) {
    enemies[t] = [enemySprite(t, 0), enemySprite(t, 1)];
    outlines[t] = [outlineSprite(enemies[t][0], OUTLINE_COLORS[t]), outlineSprite(enemies[t][1], OUTLINE_COLORS[t])];
  });

  window.__YH_SPRITES = {
    princess: princess,
    enemies: enemies,
    outlines: outlines,
    background: background,
    shadow: shadowSprite(),
    glowBlue: glowSprite(56, 189, 248),
    glowPink: glowSprite(244, 114, 182),
    glowGold: glowSprite(253, 224, 71),
    dir16: function (angle) {
      var d = Math.round(angle / (Math.PI / 8)) % 16;
      return d < 0 ? d + 16 : d;
    }
  };
})();
