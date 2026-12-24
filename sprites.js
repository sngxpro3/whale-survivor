/* Yuehua pixel sprites: princess (16-direction) + shadow enemies (2-frame).
   Pre-rendered to offscreen canvases; drawn with imageSmoothing off. */
(function () {
  'use strict';
  function makeCanvas(w, h) {
    var c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  function drawMap(ctx, rows, palette, px) {
    for (var y = 0; y < rows.length; y++) {
      var row = rows[y];
      for (var x = 0; x < row.length; x++) {
        var col = palette[row[x]];
        if (col) { ctx.fillStyle = col; ctx.fillRect(x * px, y * px, px, px); }
      }
    }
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
    var px = 3, w = 22 * px, h = 28 * px;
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
    // sparkle hairpin
    ctx.fillStyle = '#fef9c3';
    var sx = flip ? 4 * px : 17 * px;
    ctx.fillRect(sx, 5 * px, px, px);
    ctx.fillRect(sx - px * 0.5, 5 * px + px * 0.4, px * 2, px * 0.4);
    return c;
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
    var px = 4, w = def.rows[0].length * px, h = def.rows.length * px;
    var c = makeCanvas(w, h), ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    if (frame) { ctx.translate(0, px * 0.6); ctx.scale(1, 0.96); }
    drawMap(ctx, def.rows, def.pal, px);
    ctx.restore();
    return c;
  }


  var OUTLINE_COLORS = { grunt: '#e2e8f0', swift: '#f472b6', shooter: '#facc15',
                         tank: '#c4b5fd', splitter: '#67e8f9', boss: '#fb7185' };
  function outlineSprite(img, color) {
    var pad = 6;
    var c = makeCanvas(img.width + pad * 2, img.height + pad * 2);
    var ctx = c.getContext('2d');
    for (var a = 0; a < 8; a++) {
      var ox = pad + Math.round(Math.cos(a * Math.PI / 4) * 3);
      var oy = pad + Math.round(Math.sin(a * Math.PI / 4) * 3);
      ctx.drawImage(img, ox, oy);
    }
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = color; ctx.fillRect(0, 0, c.width, c.height);
    return c;
  }

  /* ---------------- Background: pre-rendered night palace ---------------- */
  function background(W, H) {
    var c = makeCanvas(W, H), ctx = c.getContext('2d');
    var sky = ctx.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, '#070f2e'); sky.addColorStop(0.55, '#14235c'); sky.addColorStop(1, '#1e3a8a');
    ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
    // nebula blobs
    [[W * 0.22, H * 0.2, 190, 'rgba(124,58,237,.20)'], [W * 0.8, H * 0.34, 220, 'rgba(219,39,119,.14)'],
     [W * 0.55, H * 0.72, 260, 'rgba(56,189,248,.13)']].forEach(function (n) {
      var g = ctx.createRadialGradient(n[0], n[1], 10, n[0], n[1], n[2]);
      g.addColorStop(0, n[3]); g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(n[0], n[1], n[2], 0, 6.28); ctx.fill();
    });
    // stars (deterministic)
    var seed = 42;
    function rnd() { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; }
    for (var i = 0; i < 240; i++) {
      var x = rnd() * W, y = rnd() * H, r = rnd() * 1.8 + 0.4;
      ctx.globalAlpha = 0.35 + rnd() * 0.65;
      ctx.fillStyle = rnd() < 0.18 ? '#fde68a' : '#e0f2fe';
      ctx.beginPath(); ctx.arc(x, y, r, 0, 6.28); ctx.fill();
      if (r > 1.7) { ctx.fillRect(x - r * 3, y - 0.5, r * 6, 1); ctx.fillRect(x - 0.5, y - r * 3, 1, r * 6); }
    }
    ctx.globalAlpha = 1;
    // big moon top-right
    var mx = W - 92, my = 92;
    var mg = ctx.createRadialGradient(mx, my, 12, mx, my, 130);
    mg.addColorStop(0, 'rgba(254,249,195,.42)'); mg.addColorStop(1, 'rgba(254,249,195,0)');
    ctx.fillStyle = mg; ctx.beginPath(); ctx.arc(mx, my, 130, 0, 6.28); ctx.fill();
    ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(mx, my, 52, 0, 6.28); ctx.fill();
    ctx.fillStyle = 'rgba(217,199,140,.55)';
    [[-16, -10, 9], [14, 12, 12], [20, -20, 7], [-4, 26, 8]].forEach(function (s) {
      ctx.beginPath(); ctx.arc(mx + s[0], my + s[1], s[2], 0, 6.28); ctx.fill();
    });
    // distant mountains + moon palace silhouette
    ctx.fillStyle = 'rgba(13,24,64,.92)';
    ctx.beginPath(); ctx.moveTo(0, H); ctx.lineTo(0, H - 70);
    ctx.quadraticCurveTo(W * 0.2, H - 130, W * 0.42, H - 78);
    ctx.quadraticCurveTo(W * 0.64, H - 140, W * 0.84, H - 82);
    ctx.lineTo(W, H - 100); ctx.lineTo(W, H); ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(30,58,138,.95)';
    var bx = W * 0.5;
    ctx.fillRect(bx - 66, H - 118, 132, 62);
    ctx.beginPath(); ctx.moveTo(bx - 84, H - 118); ctx.lineTo(bx, H - 164); ctx.lineTo(bx + 84, H - 118); ctx.closePath(); ctx.fill();
    ctx.fillRect(bx - 8, H - 190, 16, 30);
    ctx.beginPath(); ctx.moveTo(bx - 18, H - 188); ctx.lineTo(bx, H - 212); ctx.lineTo(bx + 18, H - 188); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#fde68a';
    [-44, -16, 14, 42].forEach(function (off) { ctx.fillRect(bx + off - 5, H - 96, 10, 15); });

    // aurora ribbons
    for (var band = 0; band < 3; band++) {
      ctx.beginPath();
      var baseY = 60 + band * 46;
      ctx.moveTo(0, baseY);
      for (var ax = 0; ax <= W; ax += 32) {
        ctx.lineTo(ax, baseY + Math.sin(ax / 130 + band * 1.7) * 34);
      }
      ctx.lineTo(W, baseY - 90); ctx.lineTo(0, baseY - 90); ctx.closePath();
      var ag = ctx.createLinearGradient(0, baseY - 90, 0, baseY + 40);
      var cols = ['rgba(52,211,153,.20)', 'rgba(56,189,248,.16)', 'rgba(167,139,250,.15)'];
      ag.addColorStop(0, 'rgba(0,0,0,0)'); ag.addColorStop(1, cols[band]);
      ctx.fillStyle = ag; ctx.fill();
    }
    // drifting cloud silhouettes
    ctx.fillStyle = 'rgba(30,41,90,.55)';
    [[120, 150, 90], [560, 110, 120], [330, 210, 70], [680, 300, 80], [80, 380, 66]].forEach(function (cl) {
      ctx.beginPath();
      ctx.ellipse(cl[0], cl[1], cl[2], cl[2] * 0.32, 0, 0, 6.28);
      ctx.ellipse(cl[0] + cl[2] * 0.5, cl[1] + 8, cl[2] * 0.7, cl[2] * 0.26, 0, 0, 6.28);
      ctx.fill();
    });
    // constellations
    ctx.strokeStyle = 'rgba(191,219,254,.35)'; ctx.lineWidth = 1;
    [[90, 90], [150, 130], [215, 105], [275, 150], [340, 120]].forEach(function (pt, i, arr) {
      if (i) { ctx.beginPath(); ctx.moveTo(arr[i - 1][0], arr[i - 1][1]); ctx.lineTo(pt[0], pt[1]); ctx.stroke(); }
      ctx.fillStyle = '#fef9c3'; ctx.beginPath(); ctx.arc(pt[0], pt[1], 2.6, 0, 6.28); ctx.fill();
    });
    // lanterns on palace
    ctx.fillStyle = '#fda4af';
    [-92, 92].forEach(function (off) {
      ctx.beginPath(); ctx.ellipse(bx + off, H - 128, 9, 12, 0, 0, 6.28); ctx.fill();
      ctx.fillStyle = 'rgba(253,164,175,.25)';
      ctx.beginPath(); ctx.arc(bx + off, H - 128, 26, 0, 6.28); ctx.fill();
      ctx.fillStyle = '#fda4af';
    });
    // lake reflection strip at bottom
    var lake = ctx.createLinearGradient(0, H - 56, 0, H);
    lake.addColorStop(0, 'rgba(56,189,248,.20)'); lake.addColorStop(1, 'rgba(30,58,138,.05)');
    ctx.fillStyle = lake; ctx.fillRect(0, H - 56, W, 56);
    ctx.fillStyle = 'rgba(254,249,195,.5)';
    for (var li = 0; li < 26; li++) {
      ctx.fillRect(W - 150 + rnd() * 110, H - 50 + rnd() * 44, 8 + rnd() * 22, 2);
    }
    // subtle arena grid + border
    ctx.strokeStyle = 'rgba(147,197,253,.07)'; ctx.lineWidth = 1; ctx.beginPath();
    for (var gx = 0; gx <= W; gx += 40) { ctx.moveTo(gx, 0); ctx.lineTo(gx, H); }
    for (var gy = 0; gy <= H; gy += 40) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
    ctx.stroke();
    ctx.strokeStyle = 'rgba(250,204,21,.4)'; ctx.lineWidth = 3; ctx.strokeRect(2, 2, W - 4, H - 4);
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
    dir16: function (angle) {
      var d = Math.round(angle / (Math.PI / 8)) % 16;
      return d < 0 ? d + 16 : d;
    }
  };
})();
