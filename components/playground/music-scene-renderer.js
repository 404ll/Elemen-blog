import { FONT } from './music-scene-font';
import { getRuneLevel, getAmbientLevel } from './music-scene-timing';

const ROWS = ['ABCDEFGH', 'IJKLMNOPQ', 'RSTUVWXYZ'];
const COLORS = ['#ff4f54', '#62d491', '#5ec9ff', '#ffd76a', '#ffa456', '#eb85d4'];
const LETTER_Y = [0, 3, 6, 9, 11, 14, 17];
const LETTER_H = [3, 3, 3, 2, 3, 3, 3];
const GLASS_ROWS = [[0, 2], [-1, 4], [-2, 5], [-2, 5], [-2, 5], [-1, 3], [0, 1]];
const THEME_TOKENS = ['background', 'ink', 'muted', 'line', 'accent', 'accent-strong', 'accent-tint', 'yellow', 'orange', 'hover-tint'];

function seeded(seed) {
  let value = seed;
  return () => ((value = (value * 16807) % 2147483647) - 1) / 2147483646;
}
function rect(ctx, x, y, width, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.max(1, Math.round(width)), Math.max(1, Math.round(height)));
}
function line(ctx, x0, y0, x1, y1, color, width = 1) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
  const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let error = dx + dy;
  for (let i = 0; i < 3000; i++) {
    rect(ctx, x0, y0, width, width, color);
    if (x0 === x1 && y0 === y1) break;
    const twice = 2 * error;
    if (twice >= dy) { error += dy; x0 += sx; }
    if (twice <= dx) { error += dx; y0 += sy; }
  }
}
function darker(hex, amount) {
  const value = parseInt(hex.slice(1), 16);
  return `rgb(${Math.round((value >> 16) * amount)},${Math.round(((value >> 8) & 255) * amount)},${Math.round((value & 255) * amount)})`;
}
function makeGlow(color) {
  const sprite = document.createElement('canvas');
  sprite.width = sprite.height = 64;
  const context = sprite.getContext('2d');
  if (!context) return sprite;
  const value = parseInt(color.slice(1), 16);
  const rgb = `${value >> 16},${(value >> 8) & 255},${value & 255}`;
  const glow = context.createRadialGradient(32, 32, 0, 32, 32, 32);
  glow.addColorStop(0, 'rgba(255,244,218,.95)');
  glow.addColorStop(0.08, `rgba(${rgb},.85)`);
  glow.addColorStop(0.25, `rgba(${rgb},.32)`);
  glow.addColorStop(0.6, `rgba(${rgb},.07)`);
  glow.addColorStop(1, `rgba(${rgb},0)`);
  context.fillStyle = glow;
  context.fillRect(0, 0, 64, 64);
  return sprite;
}

/**
 * Pixel scenery: wires, alphabet, bulbs, vines, spores and lightning.
 * A shared reveal value grows/retracts the scenery, as in the original demo.
 * No wall or wooden panel is drawn.
 * @param {HTMLCanvasElement} canvas
 * @param {() => number} getPlaybackTime
 * @param {HTMLElement} scene
 * @returns {{ start: () => void, stop: (immediate?: boolean) => void, dispose: () => void }}
 */
export function createMusicSceneRenderer(canvas, getPlaybackTime, scene) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return { start() {}, stop() {}, dispose() {} };
  const wall = document.createElement('canvas');
  const wallContext = wall.getContext('2d');
  if (!wallContext) return { start() {}, stop() {}, dispose() {} };
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  let width = 1, height = 1, frame = 0, previousFrame = 0;
  let running = false, bulbs = [], spores = [], vinePaths = [], bolt = null, nextBolt = 0;
  let reveal = 0, clock = 0, lightOrigin = 0, visual = false, restBackground = '#1d2021';
  let random = seeded(71);
  const glows = new Map([...COLORS, '#ff4c54', '#ffd45c', '#73dbff'].map((color) => [color, makeGlow(color)]));

  function readTheme() {
    // Read outside the temporary dark scene so the user's chosen theme stays intact.
    const theme = getComputedStyle(scene.parentElement || document.body);
    for (const token of THEME_TOKENS) scene.style.setProperty(`--music-rest-${token}`, theme.getPropertyValue(`--site-${token}`).trim());
    restBackground = theme.getPropertyValue('--site-background').trim();
  }
  function show() {
    if (visual) return;
    readTheme();
    visual = true;
    scene.style.setProperty('--music-reveal', `${reveal * 100}%`);
    scene.style.setProperty('--music-depth', reveal.toFixed(3));
    scene.setAttribute('data-music-visual', 'active');
    scene.classList.add('dark');
  }
  function hide() {
    visual = false;
    scene.removeAttribute('data-music-visual');
    scene.classList.remove('dark');
    scene.style.removeProperty('--music-reveal');
    scene.style.removeProperty('--music-depth');
    ctx.clearRect(0, 0, width, height);
  }

  function buildAlphabet() {
    const random = seeded(21);
    bulbs = [];
    ROWS.forEach((row, rowIndex) => {
      const margin = 5;
      const spacing = (width - margin * 2) / row.length;
      const pixel = Math.max(1, Math.min(2, spacing / 13));
      const baseY = height * [0.065, 0.265, 0.75][rowIndex];
      [...row].forEach((letter, index) => {
        const x = Math.round(margin + spacing * (index + 0.5) + (random() - 0.5) * spacing * 0.22);
        const y = Math.round(baseY + Math.sin(index * 0.85 + rowIndex) * 3 + random() * 5);
        const edge = Math.min(1, Math.abs(x / width - 0.5) * 2.2);
        const color = COLORS[Math.floor(random() * COLORS.length)];
        const drop = 2 + Math.floor(random() * 3);
        bulbs.push({ letter, x, y, drop, letterY: y + drop + 13 + random() * 4, pixel, row: rowIndex, edge, color: ({ R: '#ff4c54', U: '#ffd45c', N: '#73dbff' })[letter] || color, tilt: (random() - 0.5) * 0.65, stretch: 0.86 + random() * 0.26, lean: (random() - 0.5) * 0.55, cells: [] });
      });
    });
    wallContext.clearRect(0, 0, width, height);
    for (const bulb of bulbs) {
      const glyph = FONT[bulb.letter];
      const stretch = bulb.pixel * bulb.stretch / 2;
      wallContext.globalAlpha = 0.08 + bulb.edge * 0.17;
      glyph.forEach((row, j) => {
        const jitter = random() < 0.16 ? (random() < 0.5 ? -1 : 1) : 0;
        [...row].forEach((value, i) => {
          if (value !== '#') return;
          const x = bulb.x - bulb.pixel * 2.5 + i * bulb.pixel + jitter + Math.round((j - 3) * bulb.tilt);
          const y = bulb.letterY + LETTER_Y[j] * stretch;
          const cellHeight = Math.max(1, LETTER_H[j] * stretch);
          const cellWidth = Math.max(1, bulb.pixel - (random() < 0.12 ? 0.5 : 0));
          bulb.cells.push({ x, y, width: cellWidth, height: cellHeight });
          rect(wallContext, x, y, cellWidth, cellHeight, '#cbbbad');
          if (j === 6 && random() < 0.3) rect(wallContext, x, y + cellHeight, 1, 1 + random() * 4, '#b08995');
        });
      });
    }
    wallContext.globalAlpha = 0.65;
    ROWS.forEach((_, rowIndex) => {
      const rowBulbs = bulbs.filter((bulb) => bulb.row === rowIndex);
      const points = [{ x: -1, y: rowBulbs[0].y - 3 }, ...rowBulbs.map((bulb) => ({ x: bulb.x, y: bulb.y - 1 })), { x: width, y: rowBulbs.at(-1).y - 4 }];
      for (let i = 1; i < points.length; i++) {
        const a = points[i - 1], b = points[i];
        const sag = 2 + random() * 4;
        const steps = Math.ceil(b.x - a.x) + 1;
        for (let step = 0; step <= steps; step++) {
          const t = step / steps;
          const x = a.x + (b.x - a.x) * t;
          const y = a.y + (b.y - a.y) * t + sag * Math.sin(Math.PI * t);
          rect(wallContext, x, y, 1, 1, '#233b2c');
          if (step % 5 < 2) rect(wallContext, x, y + 1, 1, 1, '#39513a');
        }
      }
    });
    for (const [x, first, last] of [[width - 2, 0, 1], [1, 1, 2]]) {
      const from = bulbs.find((bulb) => bulb.row === first).y;
      const to = bulbs.find((bulb) => bulb.row === last).y;
      for (let y = from; y < to; y++) rect(wallContext, x + Math.sin(y * 0.25), y, 1, 1, '#233b2c');
    }
    wallContext.globalAlpha = 1;
  }

  function buildVines() {
    const random = seeded(9);
    vinePaths = [];
    for (const [originX, originY] of [[0, 0], [width, 0], [0, height], [width, height]]) {
      for (let root = 0; root < 5; root++) {
        let x = originX, y = originY;
        let angle = Math.atan2(height / 2 - originY, width / 2 - originX) + (random() - 0.5) * 1.7;
        const length = Math.min(width, height) * (0.32 + random() * 0.25);
        const points = [[x, y]], branches = [];
        for (let i = 0; i < length; i++) {
          angle += (random() - 0.5) * 0.5;
          const nextX = x + Math.cos(angle), nextY = y + Math.sin(angle);
          x = nextX; y = nextY;
          points.push([x, y]);
          if (i > 5 && i % 13 === 0) {
            let branchX = x, branchY = y;
            const branchAngle = angle + (random() < 0.5 ? -0.85 : 0.85);
            const branch = [[x, y]];
            for (let j = 0; j < 9; j++) {
              const bx = branchX + Math.cos(branchAngle + j * 0.13);
              const by = branchY + Math.sin(branchAngle + j * 0.13);
              branchX = bx; branchY = by;
              branch.push([bx, by]);
            }
            branches.push({ at: i + 1, points: branch });
          }
        }
        vinePaths.push({ points, branches });
      }
    }
  }

  function drawVines(time, still) {
    const growth = Math.min(1, reveal * 1.1);
    ctx.globalAlpha = Math.min(1, reveal * 4) * (still ? 0.9 : 0.85 + Math.sin(time * 0.45) * 0.1);
    for (const vine of vinePaths) {
      const count = Math.floor((vine.points.length - 1) * growth);
      for (let i = 1; i <= count; i++) line(ctx, ...vine.points[i - 1], ...vine.points[i], i % 9 === 0 ? '#8a1a2c' : '#4a0d18', i < vine.points.length * 0.35 ? 2 : 1);
      for (const branch of vine.branches) {
        const length = Math.min(branch.points.length - 1, Math.floor((count - branch.at) * 0.7));
        for (let i = 1; i <= length; i++) line(ctx, ...branch.points[i - 1], ...branch.points[i], '#6b1930');
      }
    }
    ctx.globalAlpha = 1;
  }

  function resize() {
    width = Math.ceil(innerWidth / 3);
    height = Math.ceil(innerHeight / 3);
    for (const layer of [canvas, wall]) { layer.width = width; layer.height = height; }
    ctx.imageSmoothingEnabled = false;
    buildAlphabet();
    buildVines();
    random = seeded(71);
    spores = Array.from({ length: Math.min(96, Math.floor(width * height / 650) + 18) }, () => ({ x: random() * width, y: random() * height, speed: 1.1 + random() * 2.2, phase: random() * Math.PI * 2, size: random() < 0.1 ? 2 : 1 }));
    bolt = null;
    if (visual) paint(clock, motion.matches);
  }

  function drawBulbs(time, still) {
    const presence = Math.min(1, reveal * 1.5);
    const cueTime = Math.max(0, time - lightOrigin);
    bulbs.forEach((bulb, index) => {
      const power = Math.max(0, Math.min(1, (reveal - 0.3) / 0.4));
      const rune = getRuneLevel(bulb.letter, cueTime, still) * power;
      const amount = Math.max(rune, getAmbientLevel(index, cueTime, still) * power);
      const strength = rune > 0 ? 1 : 0.6 + bulb.edge * 0.4;
      const x = bulb.x, y = bulb.y + bulb.drop;
      const glow = glows.get(bulb.color);
      ctx.globalCompositeOperation = 'screen';
      ctx.globalAlpha = presence * strength * amount * 0.7;
      ctx.drawImage(glow, x - 19, y - 13, 38, 38);
      ctx.globalAlpha = presence * strength * amount * 0.65;
      ctx.drawImage(glow, x - 7, y - 1, 14, 14);
      ctx.globalCompositeOperation = 'source-over';
      if (rune > 0) {
        ctx.globalAlpha = presence * rune * 0.12;
        for (const cell of bulb.cells) rect(ctx, cell.x - 1, cell.y - 1, cell.width + 2, cell.height + 2, bulb.color);
        ctx.globalAlpha = presence * rune * 0.78;
        for (const cell of bulb.cells) rect(ctx, cell.x, cell.y, cell.width, cell.height, '#f9e3bd');
      }
      ctx.globalAlpha = presence;
      line(ctx, x, bulb.y - 1, x, y, '#293d2c');
      rect(ctx, x - 1, y, 3, 3, '#233d2a');
      rect(ctx, x - 1, y, 1, 2, '#5c7048');
      const color = darker(bulb.color, 0.28 + amount * 0.72);
      // A fixed, tapered glass silhouette; brightness changes without inflating it.
      for (let row = 0; row < GLASS_ROWS.length; row++) {
        const [left, size] = GLASS_ROWS[row];
        const lean = Math.round(row * bulb.lean);
        rect(ctx, x + left + lean, y + 3 + row, size, 1, color);
        if (size > 2) rect(ctx, x + left + size - 1 + lean, y + 3 + row, 1, 1, darker(bulb.color, 0.18 + amount * 0.4));
      }
      ctx.globalAlpha = presence * (0.12 + amount * 0.7);
      rect(ctx, x - 1 + Math.round(bulb.lean * 2), y + 5, 1, 3, '#fff5da');
      ctx.globalAlpha = presence * amount;
      rect(ctx, x + Math.round(bulb.lean * 3), y + 6, 1, 2, '#fff7e9');
    });
    ctx.globalAlpha = 1;
  }

  function makeBolt(time) {
    const points = [];
    let x = width * (random() < 0.5 ? 0.07 + random() * 0.2 : 0.73 + random() * 0.2);
    let y = 0;
    points.push([x, y]);
    while (y < height * 0.62) {
      y += 2 + random() * 5;
      x += (random() - 0.5) * 9;
      points.push([x, y]);
    }
    const branches = [];
    for (let i = 0; i < 3; i++) {
      const origin = points[Math.floor(random() * points.length * 0.7)];
      const branch = [origin];
      let [bx, by] = origin;
      const direction = random() < 0.5 ? -1 : 1;
      for (let j = 0; j < 9; j++) {
        bx += direction * (1 + random() * 4); by += 1 + random() * 3;
        branch.push([bx, by]);
      }
      branches.push(branch);
    }
    bolt = { points, branches, start: time };
  }
  function drawPath(points, color, width = 1) {
    for (let i = 1; i < points.length; i++) line(ctx, ...points[i - 1], ...points[i], color, width);
  }

  function paint(time, still) {
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = restBackground;
    ctx.fillRect(0, 0, width, height);
    const atmosphere = ctx.createLinearGradient(0, 0, 0, height);
    atmosphere.addColorStop(0, '#0b0c1c');
    atmosphere.addColorStop(0.6, '#1a0b18');
    atmosphere.addColorStop(1, '#3a0a16');
    ctx.globalAlpha = reveal;
    ctx.fillStyle = atmosphere;
    ctx.fillRect(0, 0, width, height);
    const beat = still ? 0.25 : Math.max(0, 1 - ((time * 108 / 60) % 1) * 4);
    const glow = ctx.createLinearGradient(0, height * 0.6, 0, height);
    glow.addColorStop(0, 'rgba(255,30,60,0)');
    glow.addColorStop(1, `rgba(255,30,60,${0.075 + beat * 0.055})`);
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);
    drawVines(time, still);
    ctx.globalAlpha = reveal;
    ctx.drawImage(wall, 0, 0);
    ctx.globalAlpha = 1;
    drawBulbs(time, still);
    for (const spore of spores) {
      const y = still ? spore.y : ((spore.y - time * spore.speed) % height + height) % height;
      const x = spore.x + (still ? 0 : Math.sin(time * 0.5 + spore.phase) * 3);
      ctx.globalAlpha = reveal * (still ? 0.35 : 0.18 + (Math.sin(time * 0.8 + spore.phase) + 1) * 0.15);
      rect(ctx, x, y, spore.size, spore.size, spore.size > 1 ? '#c9b8c8' : '#a591a6');
    }
    ctx.globalAlpha = 1;
    if (!still && running && reveal > 0.6 && time >= nextBolt) { makeBolt(time); nextBolt = time + 5.5 + random() * 4; }
    if (!still && bolt) {
      const age = time - bolt.start;
      if (age > 0.7 || age < 0) bolt = null;
      else {
        // One smooth pulse per bolt, rather than the reference's rapid full-screen flashes.
        const light = reveal * Math.sin(Math.PI * age / 0.7);
        ctx.globalAlpha = light * 0.025;
        ctx.fillStyle = '#ff2346'; ctx.fillRect(0, 0, width, height);
        ctx.globalAlpha = light * 0.4;
        for (const branch of bolt.branches) drawPath(branch, '#be344f');
        drawPath(bolt.points, '#ed3e59', 2);
        ctx.globalAlpha = light * 0.65;
        drawPath(bolt.points, '#ffb7c2');
      }
    }
    ctx.globalAlpha = 1;
  }

  function cancel() { cancelAnimationFrame(frame); frame = 0; previousFrame = 0; }
  function advance(dt) {
    const target = running ? 1 : 0;
    // Original demo rates: a slower takeover, followed by a quicker retraction.
    reveal += (target - reveal) * (1 - Math.exp(-dt * (running ? 0.7 : 1.2)));
    if (Math.abs(target - reveal) < 0.004) reveal = target;
    scene.style.setProperty('--music-reveal', `${(reveal * 100).toFixed(2)}%`);
    scene.style.setProperty('--music-depth', reveal.toFixed(3));
  }
  function tick(now) {
    frame = 0;
    if (document.hidden) return;
    if (!previousFrame || now - previousFrame >= 1000 / 30) {
      const dt = previousFrame ? Math.min(0.05, (now - previousFrame) / 1000) : 1 / 30;
      clock += dt;
      advance(dt);
      previousFrame = now;
      if (!running && reveal === 0) { hide(); cancel(); return; }
      paint(clock, false);
    }
    frame = requestAnimationFrame(tick);
  }
  function resume() {
    cancel();
    if (document.hidden) return;
    if (motion.matches) {
      reveal = running ? 1 : 0;
      scene.style.setProperty('--music-reveal', `${reveal * 100}%`);
      scene.style.setProperty('--music-depth', String(reveal));
    }
    if (!running && reveal === 0) { hide(); return; }
    show();
    paint(clock, motion.matches);
    if (!motion.matches) frame = requestAnimationFrame(tick);
  }
  function onVisibilityChange() { if (document.hidden) cancel(); else resume(); }
  function onMotionChange() { resume(); }
  addEventListener('resize', resize);
  document.addEventListener('visibilitychange', onVisibilityChange);
  motion.addEventListener('change', onMotionChange);
  const themeObserver = new MutationObserver(() => { if (visual) { readTheme(); paint(clock, motion.matches); } });
  themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
  resize();
  return {
    start() {
      if (running) return;
      running = true;
      if (reveal === 0) {
        clock = getPlaybackTime();
        // Let the scenery grow in before spelling the first complete warning.
        lightOrigin = clock + 1.6;
      }
      nextBolt = clock + 2.4; bolt = null; resume();
    },
    stop(immediate = false) {
      running = false;
      if (immediate) reveal = 0;
      resume();
    },
    dispose() {
      running = false; cancel();
      hide();
      themeObserver.disconnect();
      for (const token of THEME_TOKENS) scene.style.removeProperty(`--music-rest-${token}`);
      removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      motion.removeEventListener('change', onMotionChange);
    },
  };
}
