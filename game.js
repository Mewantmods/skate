const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const ui = {
  mapSelect: document.getElementById('mapSelect'),
  boardSkinSelect: document.getElementById('boardSkinSelect'),
  riderSkinSelect: document.getElementById('riderSkinSelect'),
  wheelColor: document.getElementById('wheelColor'),
  resetRun: document.getElementById('resetRun'),
  score: document.getElementById('score'),
  combo: document.getElementById('combo'),
  state: document.getElementById('state'),
  lastTrick: document.getElementById('lastTrick'),
  flow: document.getElementById('flow')
};

const boardSkins = [
  { name: 'Neon Flux', deckTop: '#151515', deckBottom: '#53f7ff', stripe: '#ff4fe1' },
  { name: 'Urban Rust', deckTop: '#2e241d', deckBottom: '#d27b3d', stripe: '#ffe0a8' },
  { name: 'Night Ops', deckTop: '#06080d', deckBottom: '#5d6d8f', stripe: '#d6f3ff' },
  { name: 'Sunburst', deckTop: '#42220e', deckBottom: '#ff9b42', stripe: '#f8ff66' }
];

const riderSkins = [
  { name: 'Classic', line: '#101010', shirt: '#22d3ff', pants: '#30334f' },
  { name: 'Street Gold', line: '#111', shirt: '#ffd54c', pants: '#4a4031' },
  { name: 'Synth Rider', line: '#0d1024', shirt: '#f156ff', pants: '#2e2552' },
  { name: 'Mint Wave', line: '#0a1f1f', shirt: '#5affc7', pants: '#294747' }
];

const maps = [
  {
    name: 'Metro Plaza',
    sky: ['#77b9ff', '#d9efff'],
    deco: 'city',
    segments: [
      [0, 570], [180, 560], [320, 555], [420, 515], [500, 515], [680, 570], [760, 570], [840, 520], [930, 520], [1040, 570], [1260, 570], [1400, 540], [1580, 540], [1780, 570], [2200, 570], [2400, 610]
    ],
    rails: [
      { x1: 350, y1: 520, x2: 505, y2: 520 },
      { x1: 845, y1: 525, x2: 925, y2: 525 },
      { x1: 1420, y1: 545, x2: 1565, y2: 545 }
    ],
    props: [
      { x: 280, y: 555, w: 30, h: 36, type: 'bin' },
      { x: 745, y: 570, w: 16, h: 65, type: 'lamp' },
      { x: 1160, y: 570, w: 50, h: 22, type: 'bench' },
      { x: 1700, y: 570, w: 22, h: 56, type: 'lamp' }
    ]
  },
  {
    name: 'Harbor Grindline',
    sky: ['#8ad8ff', '#f2f7ff'],
    deco: 'harbor',
    segments: [
      [0, 600], [220, 600], [330, 570], [490, 570], [620, 615], [750, 615], [860, 555], [980, 555], [1120, 610], [1240, 610], [1360, 540], [1490, 540], [1630, 600], [1880, 600], [2080, 565], [2300, 565], [2520, 600]
    ],
    rails: [
      { x1: 336, y1: 574, x2: 485, y2: 574 },
      { x1: 868, y1: 559, x2: 970, y2: 559 },
      { x1: 1370, y1: 545, x2: 1478, y2: 545 },
      { x1: 2090, y1: 570, x2: 2290, y2: 570 }
    ],
    props: [
      { x: 560, y: 615, w: 80, h: 28, type: 'crate' },
      { x: 1020, y: 555, w: 100, h: 45, type: 'ship' },
      { x: 1750, y: 600, w: 50, h: 18, type: 'bench' },
      { x: 2330, y: 565, w: 18, h: 72, type: 'lamp' }
    ]
  },
  {
    name: 'Temple Ridge',
    sky: ['#c091ff', '#ffe9b9'],
    deco: 'temple',
    segments: [
      [0, 620], [200, 610], [380, 595], [520, 510], [640, 510], [780, 600], [980, 600], [1140, 500], [1280, 500], [1430, 590], [1600, 590], [1770, 470], [1920, 470], [2100, 560], [2400, 560], [2620, 620]
    ],
    rails: [
      { x1: 525, y1: 515, x2: 635, y2: 515 },
      { x1: 1147, y1: 505, x2: 1273, y2: 505 },
      { x1: 1778, y1: 475, x2: 1912, y2: 475 }
    ],
    props: [
      { x: 450, y: 595, w: 20, h: 65, type: 'pillar' },
      { x: 1020, y: 600, w: 24, h: 80, type: 'pillar' },
      { x: 1660, y: 590, w: 26, h: 85, type: 'pillar' },
      { x: 2220, y: 560, w: 120, h: 40, type: 'shrine' }
    ]
  }
];

const trickSequences = {
  JKL: { name: 'Kickflip', score: 160 },
  JLK: { name: 'Heelflip', score: 175 },
  KJL: { name: 'Varial Kickflip', score: 220 },
  KLJ: { name: 'Hardflip', score: 260 },
  LJK: { name: 'Tre Flip', score: 320 },
  LKJ: { name: 'Laser Flip', score: 360 },
  IJK: { name: 'Indy Grab', score: 140 },
  IKJ: { name: 'Melon Grab', score: 140 },
  JIK: { name: 'Nose Grab', score: 140 },
  JKI: { name: 'Method Air', score: 220 },
  KIJ: { name: 'Christ Air', score: 330 },
  KJI: { name: 'Impossible', score: 280 },
  LIJ: { name: 'Bigspin', score: 300 },
  LJI: { name: 'Pop Shove-it', score: 130 },
  ILJ: { name: 'Late Flip', score: 240 },
  IJL: { name: 'Hospital Flip', score: 280 }
};

const keys = {};
const game = {
  gravity: 0.8,
  friction: 0.985,
  cameraX: 0,
  score: 0,
  combo: 1,
  currentMapIndex: 0,
  boardSkinIndex: 0,
  riderSkinIndex: 0,
  wheelColor: '#f7f7f7',
  flowKeys: [],
  flowExpiresAt: 0,
  lastFrameTime: 0,
  currentTrick: 'None'
};

const player = {
  x: 120,
  y: 0,
  vx: 0,
  vy: 0,
  width: 62,
  height: 18,
  boardAngle: 0,
  bodyLean: 0,
  onGround: false,
  crouch: 0,
  spin: 0,
  spinDir: 0,
  grinding: false,
  manualMode: '',
  animTick: 0
};

function populateOptions() {
  maps.forEach((map, i) => ui.mapSelect.add(new Option(map.name, i)));
  boardSkins.forEach((skin, i) => ui.boardSkinSelect.add(new Option(skin.name, i)));
  riderSkins.forEach((skin, i) => ui.riderSkinSelect.add(new Option(skin.name, i)));
}

function resetRun() {
  player.x = 120;
  player.y = 100;
  player.vx = 4;
  player.vy = 0;
  player.spin = 0;
  player.spinDir = 0;
  player.grinding = false;
  player.manualMode = '';
  game.cameraX = 0;
  game.score = 0;
  game.combo = 1;
  game.currentTrick = 'None';
  game.flowKeys = [];
}

function getMap() {
  return maps[game.currentMapIndex];
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function getGroundY(worldX) {
  const segments = getMap().segments;
  for (let i = 0; i < segments.length - 1; i++) {
    const [x1, y1] = segments[i];
    const [x2, y2] = segments[i + 1];
    if (worldX >= x1 && worldX <= x2) {
      const t = (worldX - x1) / (x2 - x1);
      return lerp(y1, y2, t);
    }
  }
  return segments[segments.length - 1][1];
}

function nearestRail() {
  const px = player.x + player.width * 0.5;
  return getMap().rails.find((rail) => {
    const minX = Math.min(rail.x1, rail.x2) - 8;
    const maxX = Math.max(rail.x1, rail.x2) + 8;
    const y = lerp(rail.y1, rail.y2, (px - rail.x1) / (rail.x2 - rail.x1 || 1));
    return px >= minX && px <= maxX && Math.abs((player.y + 6) - y) < 16;
  });
}

function triggerTrick(name, baseScore) {
  game.currentTrick = name;
  game.score += Math.round(baseScore * game.combo);
  game.combo += 0.25;
}

function handleFlowInput(k) {
  if (!player.onGround) {
    game.flowKeys.push(k);
    if (game.flowKeys.length > 3) game.flowKeys.shift();
    game.flowExpiresAt = performance.now() + 1300;
    if (game.flowKeys.length === 3) {
      const key = game.flowKeys.join('');
      if (trickSequences[key]) {
        const t = trickSequences[key];
        triggerTrick(t.name, t.score);
        game.flowKeys = [];
      }
    }
  }
}

window.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = true;

  if (['j', 'k', 'l', 'i'].includes(k)) handleFlowInput(k.toUpperCase());

  if (k === 'g') {
    const rail = nearestRail();
    if (rail && !player.onGround) {
      player.grinding = true;
      player.vy = 0;
      player.y = lerp(rail.y1, rail.y2, ((player.x + player.width * 0.5) - rail.x1) / (rail.x2 - rail.x1 || 1)) - 6;
      triggerTrick('50-50 Grind', 180);
    }
  }

  if (k === 'm' && player.onGround) {
    player.manualMode = 'manual';
    triggerTrick('Manual', 85);
  }
  if (k === 'n' && player.onGround) {
    player.manualMode = 'nose';
    triggerTrick('Nose Manual', 95);
  }
});

window.addEventListener('keyup', (e) => {
  const k = e.key.toLowerCase();
  keys[k] = false;
  if (k === 'arrowdown' && player.onGround) {
    player.vy = -8.5 - player.crouch * 9;
    player.onGround = false;
    player.crouch = 0;
    triggerTrick('Ollie', 90);
  }
});

ui.mapSelect.addEventListener('change', () => {
  game.currentMapIndex = Number(ui.mapSelect.value);
  resetRun();
});
ui.boardSkinSelect.addEventListener('change', () => game.boardSkinIndex = Number(ui.boardSkinSelect.value));
ui.riderSkinSelect.addEventListener('change', () => game.riderSkinIndex = Number(ui.riderSkinSelect.value));
ui.wheelColor.addEventListener('input', () => game.wheelColor = ui.wheelColor.value);
ui.resetRun.addEventListener('click', resetRun);

function updatePhysics(dt) {
  const accel = 0.2 * dt;
  if (keys.arrowright) {
    player.vx += accel;
    player.bodyLean = Math.min(0.3, player.bodyLean + 0.03);
  }
  if (keys.arrowleft) {
    player.vx -= accel;
    player.bodyLean = Math.max(-0.3, player.bodyLean - 0.03);
  }
  if (!keys.arrowright && !keys.arrowleft) player.bodyLean *= 0.92;

  if (keys.arrowdown && player.onGround) {
    player.crouch = Math.min(1, player.crouch + 0.03 * dt);
    player.vx += 0.04 * dt;
  }

  if (!player.grinding) player.vy += game.gravity * dt;

  if (!player.onGround) {
    if (keys.a) player.spinDir = -1;
    if (keys.d) player.spinDir = 1;
    player.spin += player.spinDir * 3.2 * dt;
    player.spinDir *= 0.95;
  } else {
    player.spin *= 0.85;
  }

  player.vx *= Math.pow(game.friction, dt);
  player.x += player.vx * dt;
  player.y += player.vy * dt;

  const boardCenterX = player.x + player.width * 0.5;
  const groundY = getGroundY(boardCenterX);

  const frontY = getGroundY(boardCenterX + 12);
  const rearY = getGroundY(boardCenterX - 12);
  player.boardAngle = Math.atan2(frontY - rearY, 24);

  if (player.grinding) {
    const rail = nearestRail();
    if (!rail || !keys.g) {
      player.grinding = false;
      player.vy = -2;
    } else {
      const t = (boardCenterX - rail.x1) / (rail.x2 - rail.x1 || 1);
      player.y = lerp(rail.y1, rail.y2, t) - 6;
      player.vy = 0;
      player.vx = Math.max(player.vx, 4.6);
      game.score += 1;
    }
  }

  if (player.y >= groundY - 8) {
    if (!player.onGround && Math.abs(player.vy) > 13.5) {
      game.currentTrick = 'Bail';
      game.combo = 1;
      player.vx *= 0.6;
    }
    player.y = groundY - 8;
    player.vy = 0;
    player.onGround = true;
    player.spinDir = 0;
  } else {
    player.onGround = false;
    player.manualMode = '';
  }

  if (player.manualMode) {
    game.score += 0.3;
    if ((player.manualMode === 'manual' && keys.n) || (player.manualMode === 'nose' && keys.m)) {
      triggerTrick('Manual Switch', 120);
      player.manualMode = '';
    }
  }

  game.cameraX = Math.max(0, player.x - canvas.width * 0.32);
  player.animTick += dt * (2 + Math.abs(player.vx) * 0.06);

  if (performance.now() > game.flowExpiresAt) game.flowKeys = [];
}

function drawBackground(map) {
  const grad = ctx.createLinearGradient(0, 0, 0, canvas.height);
  grad.addColorStop(0, map.sky[0]);
  grad.addColorStop(1, map.sky[1]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const parallax = game.cameraX * 0.25;
  ctx.globalAlpha = 0.3;
  for (let i = 0; i < 8; i++) {
    const x = ((i * 260 - parallax) % (canvas.width + 260)) - 100;
    const h = 120 + ((i * 33) % 180);
    ctx.fillStyle = map.deco === 'city' ? '#20335e' : map.deco === 'harbor' ? '#2b4f7a' : '#5a3974';
    ctx.fillRect(x, canvas.height - 220 - h, 130, h);
  }
  ctx.globalAlpha = 1;

  if (map.deco === 'harbor') {
    ctx.fillStyle = 'rgba(56,120,170,.35)';
    ctx.fillRect(0, canvas.height - 165, canvas.width, 120);
  }
}

function drawTerrain(map) {
  ctx.beginPath();
  ctx.moveTo(-game.cameraX, canvas.height);
  map.segments.forEach(([x, y], i) => {
    const sx = x - game.cameraX;
    if (i === 0) ctx.lineTo(sx, y);
    else ctx.lineTo(sx, y);
  });
  ctx.lineTo(map.segments[map.segments.length - 1][0] - game.cameraX, canvas.height);
  ctx.closePath();

  const g = ctx.createLinearGradient(0, 450, 0, canvas.height);
  g.addColorStop(0, '#6f6f75');
  g.addColorStop(1, '#3a3a42');
  ctx.fillStyle = g;
  ctx.fill();

  ctx.strokeStyle = '#dce7f8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  map.segments.forEach(([x, y], i) => {
    const sx = x - game.cameraX;
    if (i === 0) ctx.moveTo(sx, y);
    else ctx.lineTo(sx, y);
  });
  ctx.stroke();

  map.rails.forEach((rail) => {
    ctx.strokeStyle = '#f6cc5a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(rail.x1 - game.cameraX, rail.y1);
    ctx.lineTo(rail.x2 - game.cameraX, rail.y2);
    ctx.stroke();
  });

  map.props.forEach((prop) => {
    const x = prop.x - game.cameraX;
    if (prop.type === 'lamp') {
      ctx.fillStyle = '#293955';
      ctx.fillRect(x, prop.y - prop.h, 6, prop.h);
      ctx.fillStyle = '#ffd77e';
      ctx.beginPath();
      ctx.arc(x + 3, prop.y - prop.h, 7, 0, Math.PI * 2);
      ctx.fill();
    } else if (prop.type === 'bench') {
      ctx.fillStyle = '#70553d';
      ctx.fillRect(x, prop.y - 14, prop.w, 6);
      ctx.fillRect(x + 4, prop.y - 8, 5, 10);
      ctx.fillRect(x + prop.w - 9, prop.y - 8, 5, 10);
    } else if (prop.type === 'pillar') {
      ctx.fillStyle = '#978ea8';
      ctx.fillRect(x, prop.y - prop.h, prop.w, prop.h);
    } else if (prop.type === 'ship') {
      ctx.fillStyle = '#334f7e';
      ctx.fillRect(x, prop.y - 28, prop.w, 28);
      ctx.fillStyle = '#d4ebff';
      ctx.fillRect(x + 24, prop.y - 44, 20, 16);
    } else if (prop.type === 'crate') {
      ctx.fillStyle = '#84613c';
      ctx.fillRect(x, prop.y - prop.h, prop.w, prop.h);
    } else if (prop.type === 'shrine') {
      ctx.fillStyle = '#b46f5a';
      ctx.fillRect(x, prop.y - prop.h, prop.w, prop.h);
      ctx.fillStyle = '#ffcf89';
      ctx.fillRect(x + 40, prop.y - prop.h - 10, 40, 10);
    } else {
      ctx.fillStyle = '#425060';
      ctx.fillRect(x, prop.y - prop.h, prop.w, prop.h);
    }
  });
}

function drawPlayer() {
  const board = boardSkins[game.boardSkinIndex];
  const rider = riderSkins[game.riderSkinIndex];
  const screenX = player.x - game.cameraX;
  const screenY = player.y;

  ctx.save();
  ctx.translate(screenX + player.width * 0.5, screenY - 3);
  ctx.rotate(player.boardAngle + player.spin * 0.02);

  ctx.fillStyle = board.deckBottom;
  ctx.fillRect(-28, -2, 56, 8);
  ctx.fillStyle = board.stripe;
  ctx.fillRect(-20, 1, 40, 2);

  ctx.fillStyle = '#c8d5f2';
  ctx.fillRect(-20, 4, 3, 5);
  ctx.fillRect(17, 4, 3, 5);

  ctx.fillStyle = game.wheelColor;
  ctx.beginPath();
  ctx.arc(-20, 10, 6, 0, Math.PI * 2);
  ctx.arc(20, 10, 6, 0, Math.PI * 2);
  ctx.fill();

  const bounce = Math.sin(player.animTick) * 3;
  const crouch = player.crouch * 12;
  const torsoTilt = player.bodyLean + (player.manualMode === 'manual' ? -0.35 : player.manualMode === 'nose' ? 0.35 : 0);

  ctx.strokeStyle = rider.line;
  ctx.lineWidth = 4;
  ctx.lineCap = 'round';

  ctx.fillStyle = rider.shirt;
  ctx.beginPath();
  ctx.ellipse(0, -24 - bounce + crouch * 0.2, 10, 14, torsoTilt, 0, Math.PI * 2);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(0, -36 - bounce + crouch * 0.2);
  ctx.lineTo(0 + torsoTilt * 8, -10 - crouch * 0.2);
  ctx.stroke();

  ctx.strokeStyle = rider.line;
  const armSwing = Math.sin(player.animTick * 1.4) * 8;
  ctx.beginPath();
  ctx.moveTo(0, -30 - bounce);
  ctx.lineTo(-16 + armSwing * 0.3, -18 - crouch * 0.4);
  ctx.moveTo(0, -30 - bounce);
  ctx.lineTo(16 - armSwing * 0.3, -19 - crouch * 0.4);
  ctx.stroke();

  ctx.strokeStyle = rider.pants;
  ctx.beginPath();
  ctx.moveTo(0 + torsoTilt * 8, -10 - crouch * 0.2);
  ctx.lineTo(-12, 5);
  ctx.moveTo(0 + torsoTilt * 8, -10 - crouch * 0.2);
  ctx.lineTo(11, 5);
  ctx.stroke();

  ctx.fillStyle = '#ffe6cb';
  ctx.beginPath();
  ctx.arc(0, -47 - bounce + crouch * 0.18, 8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawHUD() {
  ui.score.textContent = Math.floor(game.score);
  ui.combo.textContent = `x${game.combo.toFixed(2)}`;
  ui.state.textContent = player.grinding ? 'Grinding' : player.onGround ? (player.manualMode || 'Cruising') : 'Airborne';
  ui.lastTrick.textContent = game.currentTrick;
  ui.flow.textContent = game.flowKeys.length ? game.flowKeys.join('-') : '---';
}

function loop(ts) {
  const dt = Math.min(2.2, (ts - game.lastFrameTime) / 16.67 || 1);
  game.lastFrameTime = ts;

  updatePhysics(dt);
  drawBackground(getMap());
  drawTerrain(getMap());
  drawPlayer();
  drawHUD();

  requestAnimationFrame(loop);
}

populateOptions();
resetRun();
requestAnimationFrame(loop);
