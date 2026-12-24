#!/usr/bin/env python3
"""Bundle Alienix + Retroix (both MIT) into single HTML, Yuehua-themed.
Sources: github.com/DanMat/Alienix, github.com/DanMat/Retroix (local snapshots).
"""
import json, re
from pathlib import Path

BASE = Path.home() / "workspace/scripting-study/port-candidates"
OUT = Path(__file__).parent

def read(p): return (BASE / p).read_text(errors="ignore")

css = read("Retroix/retroix.min.css") + "\n" + read("Alienix/css/style.css")
css = css.replace("'Press Start 2P', 'Courier New', monospace", "-apple-system,'PingFang SC',sans-serif")
css += """
:root{--accent:#38bdf8;--accent-2:#facc15;--danger:#f472b6;}
body{background:linear-gradient(180deg,#070f2e 0%,#14235c 55%,#27408b 100%);padding:calc(env(safe-area-inset-top,0px) + 10px) 10px calc(env(safe-area-inset-bottom,0px) + 10px);}
.frame{width:min(96vw,calc(100dvh - 150px),760px);}
.logo{color:#fef9c3;text-shadow:0 0 14px rgba(250,204,21,.65),3px 3px 0 #db2777;font-weight:900;}
.btn{font-weight:800;font-size:14px;}
.btn--primary{background:linear-gradient(180deg,#f9a8d4,#db2777);color:#fff;box-shadow:0 0 16px rgba(219,39,119,.5);}
.card{border-color:rgba(250,204,21,.55);}
.card__name{color:#fde68a;font-weight:900;font-size:15px;}
.xpbar__fill{background:linear-gradient(90deg,#f59e0b,#fde047);}
#btnPause{position:absolute;top:10px;right:10px;z-index:6;width:42px;height:42px;border-radius:50%;
 border:2px solid rgba(147,197,253,.8);background:rgba(15,23,66,.75);color:#fff;font-size:15px;font-weight:900;}
#yuehua-credit{text-align:center;font-size:10px;color:rgba(191,219,254,.75);}
/* --- v0.4.0 HUD polish: glossy badges/bars/buttons, unified night-gold style --- */
.hud{display:flex;align-items:stretch;gap:8px;}
.hud__cell{flex:1;background:linear-gradient(180deg,rgba(51,74,140,.92),rgba(17,29,72,.94));
 border:1.5px solid rgba(147,197,253,.55);border-radius:14px;padding:6px 12px 7px;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.35),inset 0 -8px 14px rgba(2,6,23,.45),0 3px 10px rgba(2,6,23,.5);
 font-size:19px;font-weight:900;color:#fff;text-shadow:0 1px 2px rgba(2,6,23,.8);}
.hud__label{display:block;font-size:10px;font-weight:800;letter-spacing:2px;color:#93c5fd;margin-bottom:1px;}
.hud__mid{align-items:center;justify-content:center;color:#fde68a;}
#hudWave{display:inline-block;background:linear-gradient(180deg,#fde047,#d97706);color:#451a03;
 border:1.5px solid #fef9c3;border-radius:999px;padding:2px 14px;font-size:15px;font-weight:900;
 text-shadow:none;box-shadow:inset 0 1px 0 rgba(255,255,255,.8),0 2px 8px rgba(217,119,6,.55);}
.hud__time{font-size:12px;font-weight:800;color:#bfdbfe;margin-top:3px;}
.hud__right{text-align:right;}
.hud__health{font-size:17px;letter-spacing:1px;color:#fb7185;text-shadow:0 0 8px rgba(244,63,94,.65),0 1px 2px rgba(2,6,23,.8);}
.hud__health .hp-empty{color:rgba(251,113,133,.28);text-shadow:none;}
.hud__health .hp-num{font-size:13px;font-weight:900;color:#fff;margin-left:5px;letter-spacing:0;}
.xpbar{position:relative;height:18px;margin-top:8px;border-radius:999px;overflow:hidden;
 background:linear-gradient(180deg,rgba(2,6,23,.85),rgba(15,23,66,.9));
 border:1.5px solid rgba(250,204,21,.65);
 box-shadow:inset 0 2px 5px rgba(0,0,0,.7),0 2px 8px rgba(2,6,23,.5);}
.xpbar__fill{height:100%;border-radius:999px;position:relative;
 background:linear-gradient(180deg,#fef08a 0%,#facc15 45%,#d97706 100%);
 box-shadow:inset 0 1px 0 rgba(255,255,255,.9),0 0 12px rgba(250,204,21,.75);}
.xpbar__lv{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
 font-size:11px;font-weight:900;letter-spacing:1px;color:#fff;text-shadow:0 1px 3px rgba(2,6,23,.95);}
#btnPause{background:radial-gradient(circle at 32% 28%,rgba(147,197,253,.95),rgba(29,78,216,.92) 62%,rgba(23,37,84,.96));
 border:2px solid rgba(224,242,254,.9);
 box-shadow:inset 0 2px 3px rgba(255,255,255,.65),inset 0 -6px 10px rgba(2,6,23,.5),0 4px 12px rgba(2,6,23,.55);
 text-shadow:0 1px 2px rgba(2,6,23,.8);}
#btnPause:active{transform:scale(.93);}
.btn{border-radius:999px;border:1.5px solid rgba(147,197,253,.7);
 background:linear-gradient(180deg,rgba(51,74,140,.95),rgba(17,29,72,.96));color:#e0f2fe;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.4),inset 0 -6px 12px rgba(2,6,23,.45),0 4px 12px rgba(2,6,23,.5);}
.btn:active{transform:scale(.96);}
.btn--primary{background:linear-gradient(180deg,#fbcfe8,#ec4899 55%,#be185d);border-color:#fde68a;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.85),inset 0 -8px 14px rgba(80,7,36,.45),0 0 18px rgba(236,72,153,.55);}
.card{background:linear-gradient(180deg,rgba(51,74,140,.94),rgba(17,29,72,.96));
 border:1.5px solid rgba(250,204,21,.6);border-radius:16px;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 6px 16px rgba(2,6,23,.55);}
.toast{background:linear-gradient(180deg,rgba(51,74,140,.95),rgba(17,29,72,.95));
 border:1.5px solid rgba(250,204,21,.7);border-radius:999px;color:#fef9c3;font-weight:900;
 box-shadow:inset 0 1px 0 rgba(255,255,255,.4),0 4px 14px rgba(2,6,23,.55);}
.playfield{border-radius:18px;box-shadow:0 10px 34px rgba(2,6,23,.65),0 0 0 1.5px rgba(147,197,253,.35);}
"""

game = read("Alienix/js/game.js")
# --- Chinese UI strings ---
STR = [
    ("name: 'Overclock',    desc: '+15% fire rate'", "name: '月光连射', desc: '射速 +15%'"),
    ("name: 'Sharp Rounds', desc: '+3 damage'", "name: '霜刃', desc: '伤害 +3'"),
    ("name: 'Split Shot',   desc: '+1 projectile'", "name: '星屑分裂', desc: '弹道 +1'"),
    ("name: 'Piercing',     desc: 'Shots pierce +1 enemy'", "name: '穿云', desc: '穿透 +1'"),
    ("name: 'Thrusters',    desc: '+12% move speed'", "name: '月轨疾行', desc: '移速 +12%'"),
    ("name: 'Reinforce',    desc: '+1 max health (+heal)'", "name: '结界强化', desc: '生命上限 +1 并回复'"),
    ("name: 'Magnet',       desc: '+40% pickup range'", "name: '星屑磁吸', desc: '拾取范围 +40%'"),
    ("name: 'Railgun',      desc: '+25% shot speed'", "name: '流星', desc: '弹速 +25%'"),
    ("name: 'Nanobots',     desc: 'Slowly regenerate health'", "name: '月华滋养', desc: '缓慢回复生命'"),
    ("toast('Wave ' + wave)", "toast('第 ' + wave + ' 波')"),
    ("el.hudWave.textContent = 'Wave ' + wave;", "el.hudWave.textContent = '第 ' + wave + ' 波';"),
    ("'Survived ' + fmtTime(elapsed) + ' · Wave ' + wave + ' · ' + kills + ' kills'",
     "'存活 ' + fmtTime(elapsed) + ' · 第 ' + wave + ' 波 · 击退 ' + kills + ' 只暗影'"),
    ("el.lbTitle.textContent = 'High Scores';", "el.lbTitle.textContent = '最高分';"),
    ("board.mode === 'local' ? 'this device' : 'online'", "'本机'"),
    ("loadingText: 'Loading…'", "loadingText: '读取中…'"),
    ("emptyText: 'No scores yet — be the first!'", "emptyText: '暂无记录，来打第一局'"),
    ("'Best: ' + Number(rows[0].score).toLocaleString() + ' — ' + rows[0].initials",
     "'最佳 ' + Number(rows[0].score).toLocaleString() + ' — ' + rows[0].initials"),
]
for a, b in STR:
    assert a in game, a
    game = game.replace(a, b)
# --- shadow palette + gold gems + night arena ---
for a, b in [("#7CFC5A", "#64748b"), ("#ff5ea8", "#f472b6"), ("#ffd24a", "#facc15"),
             ("#9b8cff", "#7c3aed"), ("#5ad1ff", "#38bdf8"), ("#ff3b5c", "#e11d48"),
             ("'#080a16'", "'#0a1230'"), ("#39ff9e", "#fde047")]:
    game = game.replace(a, b)
# --- Yuehua upgrade: sprites, background, particles, movement, perf ---
sprites_js = (OUT / "sprites.js").read_text()

# movement: faster base speed + finger-follow with proportional velocity
game = game.replace("hp: 5, maxHp: 5, moveSpeed: 3.2,", "hp: 5, maxHp: 5, moveSpeed: 4.9, faceAngle: Math.PI / 2, moving: false,")
old_move = """		var mx = 0, my = 0;
		if (input.touch) { mx = input.touch.dx; my = input.touch.dy; }
		else {
			mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
			my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
		}
		var m = Math.hypot(mx, my);
		if (m > 0) { p.x += (mx / m) * p.moveSpeed * f; p.y += (my / m) * p.moveSpeed * f; }"""
new_move = """		var mx = 0, my = 0;
		if (input.touchPoint) {
			var tdx = input.touchPoint.x - p.x, tdy = input.touchPoint.y - 64 - p.y;
			var td = Math.hypot(tdx, tdy);
			var maxSpd = 980 * (p.moveSpeed / 4.9);
			var dvx = 0, dvy = 0;
			if (td > 4) {
				var spd = Math.min(maxSpd, td * 26);
				dvx = tdx / td * spd; dvy = tdy / td * spd;
				p.faceAngle = Math.atan2(tdy, tdx);
			}
			var acc = Math.min(1, dt * 42);
			p.vx = (p.vx || 0) + (dvx - (p.vx || 0)) * acc;
			p.vy = (p.vy || 0) + (dvy - (p.vy || 0)) * acc;
			p.x += p.vx * dt; p.y += p.vy * dt;
			p.moving = Math.hypot(p.vx, p.vy) > 40;
		} else {
			mx = (input.right ? 1 : 0) - (input.left ? 1 : 0);
			my = (input.down ? 1 : 0) - (input.up ? 1 : 0);
			var m = Math.hypot(mx, my);
			var kSpd = 980 * (p.moveSpeed / 4.9);
			var kvx = m > 0 ? mx / m * kSpd : 0, kvy = m > 0 ? my / m * kSpd : 0;
			if (m > 0) { p.faceAngle = Math.atan2(my, mx); }
			var kacc = Math.min(1, dt * 42);
			p.vx = (p.vx || 0) + (kvx - (p.vx || 0)) * kacc;
			p.vy = (p.vy || 0) + (kvy - (p.vy || 0)) * kacc;
			p.x += p.vx * dt; p.y += p.vy * dt;
			p.moving = Math.hypot(p.vx, p.vy) > 40;
		}
		if (p.moving && Math.random() < 0.75 && particles.length < 420) {
			particles.push({ x: p.x + rand(-9, 9), y: p.y + 24 + rand(-3, 5), vx: rand(-0.5, 0.5), vy: rand(0.4, 1.3), life: 0.85, color: Math.random() < 0.5 ? '#93c5fd' : '#fde68a' });
		}"""
assert old_move in game
game = game.replace(old_move, new_move)
# touch: store point instead of direction
old_touch = """			var p = canvasPoint(t.clientX, t.clientY);
			// Move toward the touch point relative to the ship (drag-to-steer), auto-aim handles firing.
			var dx = p.x - player.x, dy = p.y - player.y, m = Math.hypot(dx, dy);
			input.touch = m > 8 ? { dx: dx / m, dy: dy / m } : { dx: 0, dy: 0 };"""
new_touch = """			var p = canvasPoint(t.clientX, t.clientY);
			input.touchPoint = p;"""
assert old_touch in game
game = game.replace(old_touch, new_touch)
game = game.replace("canvas.addEventListener('touchend', function () { input.touch = null; });",
                    "canvas.addEventListener('touchend', function () { input.touchPoint = null; });\n\t\tcanvas.addEventListener('touchcancel', function () { input.touchPoint = null; });")
# particles: richer bursts + cap
game = game.replace("spawnParticles(b.x, b.y, e.color, 3);", "spawnParticles(b.x, b.y, e.color, 7);")
game = game.replace("spawnParticles(e.x, e.y, e.color, e.boss ? 30 : 8);",
                    "spawnParticles(e.x, e.y, e.color, e.boss ? 90 : 26); spawnParticles(e.x, e.y, '#fde68a', e.boss ? 40 : 10);")
game = game.replace("for (var i = 0; i < n; i++) {\n\t\t\tparticles.push(",
                    "for (var i = 0; i < n && particles.length < 460; i++) {\n\t\t\tparticles.push(")
# perf: shadowBlur is the main frame killer on mobile
game = re.sub(r"ctx\.shadowColor = [^;]+; ctx\.shadowBlur = [^;]+; ", "", game)
game = re.sub(r"ctx\.shadowColor = [^;]+; ctx\.shadowBlur = [^;]+;", "", game)
# background: pre-rendered night palace
game = re.sub(r"function drawArena\(\) \{.*?\n\t\}",
  "var __bgCache = null;\n\tfunction drawArena() {\n"
  "\t\tif (!__bgCache) { __bgCache = window.__YH_SPRITES.background(W, H); }\n"
  "\t\tctx.drawImage(__bgCache, 0, 0);\n"
  "\t\tvar tt = (typeof elapsed === 'number' ? elapsed : 0);\n"
  "\t\tfor (var i = 0; i < 3; i++) { var ph = (tt * 0.14 + i * 0.37) % 1; if (ph < 0.16) { var sx = W * (0.15 + i * 0.3) + ph * 900, sy = 60 + i * 90 + ph * 420; ctx.strokeStyle = 'rgba(254,249,195,' + (0.85 - ph * 4) + ')'; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx - 54, sy - 26); ctx.stroke(); } }\n"
  "\t\tfor (var j = 0; j < 22; j++) { var fx2 = (j * 173 + Math.sin(tt * 0.7 + j) * 26 + W) % W, fy2 = (j * 211 + Math.cos(tt * 0.55 + j * 1.3) * 22 + H) % H; ctx.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(tt * 1.6 + j * 2.1)); ctx.fillStyle = j % 3 ? '#fde68a' : '#7dd3fc'; ctx.beginPath(); ctx.arc(fx2, fy2, 2, 0, 6.28); ctx.fill(); }\n"
  "\t\tctx.globalAlpha = 1;\n\t}", game, count=1, flags=re.S)
# princess sprite (16-direction, 2-frame)
game = re.sub(r"function drawPlayer\(\) \{.*?\n\t\}",
  "function drawPlayer() {\n"
  "\t\tvar p = player;\n"
  "\t\tvar S = window.__YH_SPRITES;\n"
  "\t\tvar dir = S.dir16(p.faceAngle != null ? p.faceAngle : Math.PI / 2);\n"
  "\t\tvar frame = p.moving ? (Math.floor(elapsed * 9) % 2) : (Math.floor(elapsed * 2) % 2);\n"
  "\t\tvar img = S.princess[dir][frame];\n"
  "\t\tctx.save();\n"
  "\t\tif (p.iframe > 0 && Math.floor(p.iframe * 20) % 2) { ctx.globalAlpha = 0.4; }\n"
  "\t\tctx.imageSmoothingEnabled = true;\n"
  "\t\tvar dw = 60, dh = 76;\n"
  "\t\tctx.drawImage(S.shadow, p.x - 30, p.y + dh / 2 - 13, 60, 25);\n"
  "\t\tp.trail = p.trail || [];\n"
  "\t\tif (p.moving) { p.trail.push({ x: p.x, y: p.y, dir: dir }); if (p.trail.length > 14) { p.trail.shift(); } } else if (p.trail.length) { p.trail.shift(); }\n"
  "\t\tfor (var ti = 0; ti < p.trail.length; ti++) { var tp = p.trail[ti]; ctx.globalAlpha = 0.05 + 0.2 * ti / p.trail.length; ctx.drawImage(S.princess[tp.dir][frame], tp.x - dw / 2, tp.y - dh / 2, dw, dh); }\n"
  "\t\tctx.globalAlpha = (p.iframe > 0 && Math.floor(p.iframe * 20) % 2) ? 0.4 : 1;\n"
  "\t\tctx.drawImage(img, p.x - dw / 2, p.y - dh / 2, dw, dh);\n"
  "\t\tctx.restore();\n\t}", game, count=1, flags=re.S)
# enemy pixel sprites (2-frame), flash = white silhouette via globalAlpha overlay
game = re.sub(r"function drawEnemy\(e\) \{.*?\n\t\}\n\n\tfunction drawBullet",
  "function drawEnemy(e) {\n"
  "\t\tvar S = window.__YH_SPRITES;\n"
  "\t\tvar set = S.enemies[e.type] || S.enemies.grunt;\n"
  "\t\tvar frame = Math.floor(elapsed * 6 + (e.wob || 0)) % 2;\n"
  "\t\tvar img = set[frame];\n"
  "\t\tvar dw = e.r * 3.1, dh = dw * img.height / img.width;\n"
  "\t\tctx.save();\n"
  "\t\tctx.imageSmoothingEnabled = true;\n"
  "\t\tctx.drawImage(S.shadow, e.x - dw * 0.42, e.y + dh / 2 - dw * 0.16, dw * 0.84, dw * 0.35);\n"
  "\t\tvar ol = S.outlines[e.type] ? S.outlines[e.type][frame] : null;\n"
  "\t\tif (ol) { ctx.globalAlpha = 0.55 + 0.4 * Math.abs(Math.sin(elapsed * 7 + (e.wob || 0))); var ow = dw * ol.width / img.width, oh = dh * ol.height / img.height; ctx.drawImage(ol, e.x - ow / 2, e.y - oh / 2, ow, oh); ctx.globalAlpha = 1; }\n"
  "\t\tif (e.flash > 0) { ctx.globalAlpha = 0.5; }\n"
  "\t\tctx.drawImage(img, e.x - dw / 2, e.y - dh / 2, dw, dh);\n"
  "\t\tctx.restore();\n"
  "\t\tif (e.boss || e.elite) {\n"
  "\t\t\tvar w = e.r * 2.2, bx2 = e.x - w / 2, by2 = e.y - e.r - 20;\n"
  "\t\t\tctx.fillStyle = 'rgba(2,6,23,.72)'; ctx.beginPath(); ctx.roundRect(bx2 - 1.5, by2 - 1.5, w + 3, 10, 5); ctx.fill();\n"
  "\t\t\tvar hpg = ctx.createLinearGradient(0, by2, 0, by2 + 7); hpg.addColorStop(0, '#fef08a'); hpg.addColorStop(0.5, '#facc15'); hpg.addColorStop(1, '#d97706');\n"
  "\t\t\tctx.fillStyle = hpg; ctx.beginPath(); ctx.roundRect(bx2, by2, Math.max(7, w * Math.max(0, e.hp / e.maxHp)), 7, 3.5); ctx.fill();\n"
  "\t\t\tctx.fillStyle = 'rgba(255,255,255,.75)'; ctx.fillRect(bx2 + 2, by2 + 1, Math.max(3, w * Math.max(0, e.hp / e.maxHp) - 4), 2);\n"
  "\t\t}\n\t}\n\n\tfunction drawBullet", game, count=1, flags=re.S)

# high-contrast projectiles + pulsing star gems
game = re.sub(r"function drawBullet\(b\) \{.*?\n\t\}",
  "function drawBullet(b) {\n"
  "\t\tctx.save();\n"
  "\t\tvar sp = Math.hypot(b.vx, b.vy) || 1, ux = b.vx / sp, uy = b.vy / sp;\n"
  "\t\tctx.lineCap = 'round';\n"
  "\t\tctx.strokeStyle = 'rgba(56,189,248,.28)'; ctx.lineWidth = 9;\n"
  "\t\tctx.beginPath(); ctx.moveTo(b.x - ux * 30, b.y - uy * 30); ctx.lineTo(b.x, b.y); ctx.stroke();\n"
  "\t\tctx.strokeStyle = 'rgba(125,211,252,.75)'; ctx.lineWidth = 4.5;\n"
  "\t\tctx.beginPath(); ctx.moveTo(b.x - ux * 20, b.y - uy * 20); ctx.lineTo(b.x, b.y); ctx.stroke();\n"
  "\t\tctx.drawImage(window.__YH_SPRITES.glowBlue, b.x - 17, b.y - 17, 34, 34);\n"
  "\t\tvar bg = ctx.createRadialGradient(b.x - 2, b.y - 2, 0.5, b.x, b.y, 6.5);\n"
  "\t\tbg.addColorStop(0, '#ffffff'); bg.addColorStop(0.55, '#bae6fd'); bg.addColorStop(1, '#0284c7');\n"
  "\t\tctx.fillStyle = bg; ctx.beginPath(); ctx.arc(b.x, b.y, 6, 0, 6.28); ctx.fill();\n"
  "\t\tctx.strokeStyle = 'rgba(224,242,254,.9)'; ctx.lineWidth = 1.2; ctx.stroke();\n"
  "\t\tctx.restore();\n\t}", game, count=1, flags=re.S)
game = re.sub(r"function drawEbullet\(b\) \{.*?\n\t\}",
  "function drawEbullet(b) {\n"
  "\t\tctx.save();\n"
  "\t\tvar pulse = 1 + 0.22 * Math.sin(elapsed * 12 + b.x);\n"
  "\t\tvar gr2 = b.r * 3.4 * pulse;\n"
  "\t\tctx.drawImage(window.__YH_SPRITES.glowPink, b.x - gr2, b.y - gr2, gr2 * 2, gr2 * 2);\n"
  "\t\tvar eg = ctx.createRadialGradient(b.x - b.r * 0.35, b.y - b.r * 0.35, 0.5, b.x, b.y, b.r * pulse);\n"
  "\t\teg.addColorStop(0, '#fff1f2'); eg.addColorStop(0.45, '#f472b6'); eg.addColorStop(1, '#be185d');\n"
  "\t\tctx.fillStyle = eg; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * pulse, 0, 6.28); ctx.fill();\n"
  "\t\tctx.strokeStyle = '#ffffff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(b.x, b.y, b.r * pulse, 0, 6.28); ctx.stroke();\n"
  "\t\tctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(b.x - b.r * 0.3, b.y - b.r * 0.3, b.r * 0.3, 0, 6.28); ctx.fill();\n"
  "\t\tctx.restore();\n\t}", game, count=1, flags=re.S)
game = re.sub(r"function drawGem\(g\) \{.*?\n\t\}",
  "function drawGem(g) {\n"
  "\t\tvar s = 7 + 1.8 * Math.sin(elapsed * 6 + g.x * 0.05);\n"
  "\t\tctx.save(); ctx.translate(g.x, g.y);\n"
  "\t\tctx.drawImage(window.__YH_SPRITES.glowGold, -s * 2.1, -s * 2.1, s * 4.2, s * 4.2);\n"
  "\t\tctx.fillStyle = 'rgba(2,6,23,.35)'; ctx.beginPath(); ctx.ellipse(0, s * 1.05, s * 0.8, s * 0.28, 0, 0, 6.28); ctx.fill();\n"
  "\t\tvar gg = ctx.createLinearGradient(0, -s, 0, s); gg.addColorStop(0, '#fef9c3'); gg.addColorStop(0.5, '#fde047'); gg.addColorStop(1, '#d97706');\n"
  "\t\tctx.fillStyle = gg; ctx.strokeStyle = '#fffbeb'; ctx.lineWidth = 1.6;\n"
  "\t\tctx.beginPath();\n"
  "\t\tfor (var k = 0; k < 10; k++) { var a = k * Math.PI / 5 - Math.PI / 2, rr = k % 2 ? s * 0.48 : s; ctx[k ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }\n"
  "\t\tctx.closePath(); ctx.fill(); ctx.stroke();\n"
  "\t\tctx.fillStyle = 'rgba(255,255,255,.9)'; ctx.beginPath(); ctx.arc(0, 0, s * 0.2, 0, 6.28); ctx.fill();\n"
  "\t\tctx.restore();\n\t}", game, count=1, flags=re.S)
# particles: soft glowing orbs instead of flat squares
game = re.sub(r"function drawParticle\(p\) \{.*?\n\t\}",
  "function drawParticle(p) {\n"
  "\t\tvar a = Math.max(0, Math.min(1, p.life));\n"
  "\t\tctx.globalAlpha = a * 0.35; ctx.fillStyle = p.color;\n"
  "\t\tctx.beginPath(); ctx.arc(p.x, p.y, 5.5, 0, 6.28); ctx.fill();\n"
  "\t\tctx.globalAlpha = a;\n"
  "\t\tctx.beginPath(); ctx.arc(p.x, p.y, 2.6, 0, 6.28); ctx.fill();\n"
  "\t\tctx.globalAlpha = a * 0.9; ctx.fillStyle = '#ffffff';\n"
  "\t\tctx.beginPath(); ctx.arc(p.x - 0.8, p.y - 0.8, 1.1, 0, 6.28); ctx.fill();\n"
  "\t\tctx.globalAlpha = 1;\n\t}", game, count=1, flags=re.S)
# HUD health: hearts + numeric hp/maxHp
game = game.replace(
  "el.hudHealth.textContent = player ? '♥'.repeat(Math.max(0, player.hp)) + '<span class=\"hp-empty\">' + '♡'.repeat(Math.max(0, player.maxHp - player.hp)) + '</span>' : '';",
  "el.hudHealth.textContent = player ? '♥'.repeat(Math.max(0, player.hp)) + '<span class=\"hp-empty\">' + '♡'.repeat(Math.max(0, player.maxHp - player.hp)) + '</span><span class=\"hp-num\">' + Math.max(0, player.hp) + '/' + player.maxHp + '</span>' : '';")
assert "drawEbullet" in game and "hp-num" in game and "drawParticle" in game and "pulse" in game

# latency: Pointer Events + coalesced events, HUD throttle
old_touch_handlers = """		canvas.addEventListener('touchstart', touchMove, { passive: false });
		canvas.addEventListener('touchmove', touchMove, { passive: false });
		canvas.addEventListener('touchend', function () { input.touchPoint = null; });
		canvas.addEventListener('touchcancel', function () { input.touchPoint = null; });
		function touchMove(e) {
			var t = e.touches[0]; if (!t) { return; }
			var p = canvasPoint(t.clientX, t.clientY);
			input.touchPoint = p;
			input.hasMouse = false;
			e.preventDefault();
		}"""
new_pointer_handlers = """		var activePointer = null;
		canvas.addEventListener('pointerdown', function (e) {
			activePointer = e.pointerId;
			try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
			input.touchPoint = canvasPoint(e.clientX, e.clientY);
			input.hasMouse = false;
			e.preventDefault();
		});
		canvas.addEventListener('pointermove', function (e) {
			if (activePointer !== e.pointerId) { return; }
			var evs = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
			var last = evs && evs.length ? evs[evs.length - 1] : e;
			input.touchPoint = canvasPoint(last.clientX, last.clientY);
			e.preventDefault();
		});
		function endPointer(e) {
			if (activePointer === e.pointerId) { activePointer = null; input.touchPoint = null; }
		}
		canvas.addEventListener('pointerup', endPointer);
		canvas.addEventListener('pointercancel', endPointer);"""
assert old_touch_handlers in game, 'touch handlers'
game = game.replace(old_touch_handlers, new_pointer_handlers)
game = game.replace("function updateHud() {",
  "var __hudAt = -1;\n\tfunction updateHud() {\n\t\tif (state === 'playing' && elapsed - __hudAt < 0.1) { return; }\n\t\t__hudAt = elapsed;", 1)
game = game.replace("particles.length < 460", "particles.length < 320")
assert "__YH_SPRITES" in game and "touchPoint" in game and "shadowBlur" not in game

bridge = """
try { Object.defineProperty(window, 'devicePixelRatio', { get: function(){ return 1.25; } }); } catch(e) {}
window.addEventListener('error', function(e){
  var d = document.getElementById('yuehua-error');
  if (!d) { d = document.createElement('div'); d.id = 'yuehua-error';
    d.style.cssText = 'position:fixed;left:12px;right:12px;top:150px;z-index:99999;background:rgba(190,18,60,.92);color:#fff;font-size:12px;padding:10px;border-radius:10px;word-break:break-all;';
    document.body && document.body.appendChild(d); }
  d.textContent = '出错了：' + (e.message || e.type);
});
/* localStorage shim: loadHTML pages have no origin, bare access can throw */
(function(){
  var store = {};
  var shim = {
    getItem: function(k){ return Object.prototype.hasOwnProperty.call(store, k) ? store[k] : null; },
    setItem: function(k, v){ store[k] = String(v); },
    removeItem: function(k){ delete store[k]; },
    clear: function(){ store = {}; },
    key: function(i){ return Object.keys(store)[i] || null; }
  };
  Object.defineProperty(shim, 'length', { get: function(){ return Object.keys(store).length; } });
  var nativeOk = false;
  try { var probe = '__yuehua_probe__'; window.localStorage.setItem(probe, '1'); window.localStorage.removeItem(probe); nativeOk = true; } catch(e) {}
  if (!nativeOk) { try { Object.defineProperty(window, 'localStorage', { value: shim, configurable: true }); } catch(e) {} }
  try {
    var injected = window.__YUEHUA_SAVE__;
    if (injected && injected.ls) { for (var k in injected.ls) { window.localStorage.setItem(k, injected.ls[k]); } }
  } catch(e) {}
  window.__EXPORT_SAVE__ = function(){
    var ls = {};
    try { for (var i = 0; i < window.localStorage.length; i++) { var k = window.localStorage.key(i); ls[k] = window.localStorage.getItem(k); } } catch(e) {}
    return JSON.stringify({ ls: ls });
  };
})();
"""

body = """
<div class="frame">
  <div class="hud">
    <div class="hud__cell"><span class="hud__label">分数</span><span id="hudScore">0</span></div>
    <div class="hud__cell hud__mid"><span id="hudWave">第 1 波</span><span class="hud__time" id="hudTime">0:00</span></div>
    <div class="hud__cell hud__right"><span class="hud__label">生命</span><span id="hudHealth" class="hud__health"></span></div>
  </div>
  <div class="playfield">
    <canvas id="game" width="760" height="760"></canvas>
    <button id="btnPause" aria-label="暂停">Ⅱ</button>
    <div class="xpbar"><div class="xpbar__fill" id="xpFill"></div><span class="xpbar__lv" id="hudLevel">LV 1</span></div>
    <div class="toast" id="toast"></div>
    <div class="screen screen--title" data-screen="screenTitle" id="screenTitle">
      <h1 class="logo">鲸鱼娘幸存者</h1>
      <p class="tagline">陛下，暗影围城了。带鲸鱼娘活下去，捡星屑升级，别死。</p>
      <p class="title-top" id="titleTop"></p>
      <div class="btns">
        <button class="btn btn--primary" id="btnPlay">开始夜巡</button>
        <button class="btn" id="btnHow">玩法</button>
        <button class="btn" id="btnTitleLb">最高分</button>
      </div>
    </div>
    <div class="screen" data-screen="screenHowto" id="screenHowto" hidden>
      <h2 class="screen-title">玩法</h2>
      <ul class="howto">
        <li><strong>按住拖动</strong>带月华走位，月光弹<strong>自动索敌</strong>。</li>
        <li>暗影从四面涌来，别让它们碰到鲸鱼娘。</li>
        <li>击退暗影掉<strong>金色星屑</strong>，捡满升级，三选一构筑。</li>
        <li>每 30 秒一波加压，小心精英与 Boss。</li>
        <li>右上角按钮暂停。活得越久分越高。</li>
      </ul>
      <button class="btn btn--primary" id="btnHowClose">返回</button>
    </div>
    <div class="screen screen--levelup" data-screen="screenLevelup" id="screenLevelup" hidden>
      <h2 class="screen-title levelup-title">升级！</h2>
      <p class="screen-sub">陛下替臣妾选一个</p>
      <div class="cards" id="cards"></div>
    </div>
    <div class="screen" data-screen="screenPause" id="screenPause" hidden>
      <h2 class="screen-title">暂停</h2>
      <div class="btns">
        <button class="btn btn--primary" id="btnResume">继续</button>
        <button class="btn" id="btnPauseMenu">回主菜单</button>
      </div>
    </div>
    <div class="screen" data-screen="screenGameover" id="screenGameover" hidden>
      <h2 class="screen-title">夜巡结束</h2>
      <p class="big-score" id="goScore">0</p>
      <p class="screen-sub" id="goSub"></p>
      <div class="btns">
        <button class="btn btn--primary" id="btnAgain">再来一局</button>
        <button class="btn" id="btnGoLb">最高分</button>
        <button class="btn" id="btnMenu">回主菜单</button>
      </div>
    </div>
    <div class="screen" data-screen="screenInitials" id="screenInitials" hidden>
      <h2 class="screen-title">新纪录！</h2>
      <p class="big-score" id="initScore">0</p>
      <p class="screen-sub">留下陛下的名号（三个字母）</p>
      <div id="initMount"></div>
      <p class="hint">点 ▲▼ 选字母</p>
      <button class="btn btn--primary" id="btnInitEnter">确认</button>
    </div>
    <div class="screen" data-screen="screenLeaderboard" id="screenLeaderboard" hidden>
      <h2 class="screen-title" id="lbTitle">最高分</h2>
      <p class="screen-sub">排行榜 · <span id="lbMode">本机</span></p>
      <div class="rx-lb-scroll">
        <table class="rx-lb">
          <thead><tr><th>#</th><th>名号</th><th>分数</th><th>波次</th></tr></thead>
          <tbody id="lbBody"></tbody>
        </table>
      </div>
      <div class="btns">
        <button class="btn btn--primary" id="btnLbAgain">再来一局</button>
        <button class="btn" id="btnLbMenu">回主菜单</button>
      </div>
    </div>
  </div>
  <div id="yuehua-credit">少年歌行 · 基于 Alienix + Retroix 开源移植（MIT）</div>
</div>
<script>
document.getElementById('btnPause').addEventListener('click', function(){
  document.dispatchEvent(new KeyboardEvent('keydown', { key: 'p' }));
});
</script>
"""

config = "window.GAME_CONFIG = { apiUrl: '', gameId: 'yuehua-survivor', leaderboardSize: 10 };"
scripts = [bridge, read("Retroix/retroix.min.js"), config, sprites_js, game]
html = f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover">
<title>少年歌行 · 鲸鱼娘幸存者</title>
<style>{css}</style>
<script>window.__YUEHUA_SAVE__ = __YUEHUA_SAVE_JSON__;</script>
</head>
<body>
{body}
<script>
{(chr(10) + ";" + chr(10)).join(scripts)}
</script>
</body>
</html>"""
assert "workers.dev" not in html and "googleapis" not in html and "jsdelivr" not in html
module = ("// Generated by build.py — Alienix + Retroix (MIT, github.com/DanMat) "
          "bundled single-file, Yuehua-themed. Do not edit by hand.\n"
          f"export const GAME_HTML = {json.dumps(html, ensure_ascii=False)}\n")
(OUT / "game-html.ts").write_text(module)
print("html bytes", len(html.encode()))
