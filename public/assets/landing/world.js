(function (root) {
  const WORLD_WIDTH = 1800;

  const SECTION_TARGETS = [
    { id: 'heroSection', ashX: 100 },
    { id: 'the-level', ashX: 300 },
    { id: 'enemies', ashX: 550 },
    { id: 'armoury', ashX: 700 },
    { id: 'editions', ashX: 950 },
    { id: 'how-to-play', ashX: 1150 },
    { id: 'team', ashX: 1420 }
  ];

  const WORLD_SLIMES = [
    { id: 'slime-0', x: 250, y: 470, w: 30, h: 30 },
    { id: 'slime-1', x: 450, y: 470, w: 30, h: 30 },
    { id: 'slime-2', x: 550, y: 470, w: 30, h: 30 },
    { id: 'slime-3', x: 850, y: 470, w: 30, h: 30 },
    { id: 'slime-4', x: 950, y: 470, w: 30, h: 30 },
    { id: 'slime-5', x: 350, y: 220, w: 30, h: 30 },
    { id: 'slime-6', x: 1250, y: 470, w: 30, h: 30 },
    { id: 'slime-7', x: 1050, y: 470, w: 30, h: 30 }
  ];

  const WORLD_WOLVES = [
    { id: 'wolf-0', x: 350, y: 460, vx: 2, w: 50, h: 40 },
    { id: 'wolf-1', x: 900, y: 460, vx: -2, w: 50, h: 40 },
    { id: 'wolf-2', x: 1020, y: 160, vx: 1.5, w: 50, h: 40 },
    { id: 'wolf-3', x: 1150, y: 460, vx: 2, w: 50, h: 40 },
    { id: 'wolf-4', x: 1300, y: 460, vx: -2, w: 50, h: 40 },
    { id: 'wolf-5', x: 200, y: 460, vx: 1.5, w: 50, h: 40 }
  ];

  const WORLD_CHESTS = [
    { x: 340, y: 210, w: 30, h: 25 },
    { x: 1020, y: 160, w: 30, h: 25 },
    { x: 200, y: 460, w: 30, h: 25 }
  ];

  const EDITION_PRESETS = {
    se: {
      id: 'se',
      label: 'SE',
      hp: 1000,
      hpText: '1,000 HP',
      coins: 9999,
      coinsText: '9,999',
      swordKey: 'diamond',
      swordName: 'Diamond',
      swordFullName: 'Diamond Sword',
      armorLabel: 'Full Diamond',
      diamondArmor: true,
      chestsOpened: true
    },
    standard: {
      id: 'standard',
      label: 'Standard',
      hp: 100,
      hpText: '100 HP',
      coins: 0,
      coinsText: '0',
      swordKey: 'wooden',
      swordName: 'Wooden',
      swordFullName: 'Wooden Sword',
      armorLabel: 'None',
      diamondArmor: false,
      chestsOpened: false
    }
  };

  function getEditionConfig(edition) {
    return edition === 'standard' ? EDITION_PRESETS.standard : EDITION_PRESETS.se;
  }

  function computeWorldScale(viewW, viewH) {
    return Math.max(0.6, Math.min(viewH / 720, viewW / 520));
  }

  function smoothBand(x, start, peakStart, peakEnd, end) {
    if (x <= start || x >= end) return 0;
    if (x < peakStart) return smoothstep(start, peakStart, x);
    if (x > peakEnd) return 1 - smoothstep(peakEnd, end, x);
    return 1;
  }

  function computeCameraX(ashX, scale, viewW, isTeamView) {
    const viewWorldW = viewW / scale;
    const maxCamX = Math.max(0, WORLD_WIDTH - viewWorldW);
    let screenRatio = 0.28;

    // On desktop (>= 900px), #enemies (ashX ~550) and #editions (ashX ~950) sit on the left,
    // so smoothly frame Ash on the open right half beside those cards without clipping Ash.
    if (viewW >= 900 && !isTeamView) {
      const enemySideShift = smoothBand(ashX, 420, 495, 595, 645);
      const editionSideShift = smoothBand(ashX, 825, 895, 995, 1060);
      const sideShift = Math.max(enemySideShift, editionSideShift);
      screenRatio = lerpNum(0.28, 0.78, sideShift);
    }

    let targetCam = (ashX + 20) - viewWorldW * screenRatio;

    if (isTeamView || ashX >= 1340) {
      // Ensure Ash (x ~ 1420) and Kong (x 1480..1620) are both visible, including at 360px
      const kongRightEdge = 1630;
      const minCamToShowKong = kongRightEdge - viewWorldW;
      const maxCamToShowAsh = ashX - 24;
      if (targetCam < minCamToShowKong) {
        targetCam = Math.min(maxCamToShowAsh, minCamToShowKong);
      }
      if (targetCam > maxCamToShowAsh) {
        targetCam = maxCamToShowAsh;
      }
    }

    return Math.max(0, Math.min(maxCamX, targetCam));
  }

  function interpolateAshTarget(scrollY, anchors, maxScroll) {
    if (!anchors || anchors.length === 0) return 100;
    if (scrollY <= anchors[0].scrollY) return anchors[0].ashX;
    const last = anchors[anchors.length - 1];
    if (scrollY >= last.scrollY || (maxScroll > 0 && scrollY >= maxScroll - 12)) {
      return last.ashX;
    }

    for (let i = 0; i < anchors.length - 1; i++) {
      const a = anchors[i];
      const b = anchors[i + 1];
      if (scrollY >= a.scrollY && scrollY <= b.scrollY) {
        const span = Math.max(1, b.scrollY - a.scrollY);
        const t = (scrollY - a.scrollY) / span;
        return a.ashX + (b.ashX - a.ashX) * t;
      }
    }
    return last.ashX;
  }

  function clamp01(v) {
    return Math.max(0, Math.min(1, v));
  }

  function lerpNum(a, b, t) {
    return a + (b - a) * t;
  }

  function lerpRgb(c1, c2, t) {
    const r = Math.round(lerpNum(c1[0], c2[0], t));
    const g = Math.round(lerpNum(c1[1], c2[1], t));
    const b = Math.round(lerpNum(c1[2], c2[2], t));
    return `rgb(${r}, ${g}, ${b})`;
  }

  function smoothstep(edge0, edge1, x) {
    const t = clamp01((x - edge0) / Math.max(1e-6, edge1 - edge0));
    return t * t * (3 - 2 * t);
  }

  function computeDayNightState(ashX) {
    // 0 at #armoury (x=700) -> 0.5 dusk -> 1.0 night at #team (x=1420)
    const p = clamp01((ashX - 700) / (1420 - 700));
    const duskWeight = p <= 0.5 ? (p * 2) : Math.max(0, (1 - p) * 2);
    const nightWeight = p <= 0.5 ? 0 : (p - 0.5) * 2;
    const starAlpha = smoothstep(0.52, 0.92, p);
    const sunSinkProgress = smoothstep(0, 0.88, p);
    const sunAlpha = 1 - smoothstep(0.7, 0.92, p);
    return {
      progress: p,
      duskWeight,
      nightWeight,
      starAlpha,
      sunSinkProgress,
      sunAlpha
    };
  }

  function computeSlamShake(slamElapsed, reducedMotion) {
    if (reducedMotion || slamElapsed < 0 || slamElapsed > 0.36) {
      return { x: 0, y: 0, active: false };
    }
    const norm = slamElapsed / 0.36;
    const decay = (1 - norm) * (1 - norm);
    return {
      x: Math.sin(slamElapsed * 72) * 4.5 * decay,
      y: Math.cos(slamElapsed * 92) * 3.5 * decay,
      active: true
    };
  }

  function hash01(seed) {
    const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453123;
    return x - Math.floor(x);
  }

  const WORLD_STARS = Array.from({ length: 26 }, (_, i) => ({
    xFrac: 0.04 + hash01(i * 3.1 + 1.7) * 0.92,
    yFrac: 0.06 + hash01(i * 7.3 + 4.9) * 0.46,
    radius: 0.95 + hash01(i * 11.7 + 2.3) * 0.9,
    phase: hash01(i * 5.9 + 8.1) * Math.PI * 2
  }));

  const WorldMath = {
    WORLD_WIDTH,
    SECTION_TARGETS,
    EDITION_PRESETS,
    getEditionConfig,
    computeDayNightState,
    computeSlamShake,
    computeWorldScale,
    computeCameraX,
    interpolateAshTarget
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = WorldMath;
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  root.AshWorldMath = WorldMath;

  function drawSeAsh(ctx, x, y, facingRight = true) {
    const w = 40;
    const h = 60;
    ctx.save();
    ctx.translate(x + w / 2, y + h / 2);
    if (!facingRight) ctx.scale(-1, 1);

    ctx.fillStyle = '#FFE4B5';
    ctx.fillRect(-15, -20, 30, 40);
    ctx.beginPath();
    ctx.arc(0, -35, 18, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(0, -38, 20, Math.PI, 0);
    ctx.fill();
    ctx.fillRect(-20, -38, 40, 10);
    ctx.beginPath();
    ctx.moveTo(-20, -38);
    ctx.lineTo(-25, -25);
    ctx.lineTo(-15, -30);
    ctx.moveTo(20, -38);
    ctx.lineTo(25, -25);
    ctx.lineTo(15, -30);
    ctx.fill();

    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(-6, -35, 4, 0, Math.PI * 2);
    ctx.arc(6, -35, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a90e2';
    ctx.beginPath();
    ctx.arc(-6, -35, 2, 0, Math.PI * 2);
    ctx.arc(6, -35, 2, 0, Math.PI * 2);
    ctx.fill();

    // Diamond Chestplate
    ctx.fillStyle = '#00CED1';
    ctx.fillRect(-16, -20, 32, 25);
    ctx.fillStyle = '#40E0D0';
    ctx.fillRect(-12, -16, 8, 8);
    ctx.fillRect(4, -8, 6, 6);

    // Diamond Helmet
    ctx.fillStyle = '#00CED1';
    ctx.beginPath();
    ctx.arc(0, -35, 22, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#40E0D0';
    ctx.beginPath();
    ctx.arc(-8, -40, 5, 0, Math.PI * 2);
    ctx.fill();

    // Diamond Leggings
    ctx.fillStyle = '#00CED1';
    ctx.fillRect(-14, 5, 12, 15);
    ctx.fillRect(2, 5, 12, 15);

    // Diamond Boots
    ctx.fillStyle = '#008B8B';
    ctx.fillRect(-14, 18, 12, 8);
    ctx.fillRect(2, 18, 12, 8);

    // Diamond Sword
    ctx.strokeStyle = '#00CED1';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(15, -10);
    ctx.lineTo(40, -35);
    ctx.stroke();
    ctx.strokeStyle = '#40E0D0';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(20, -15);
    ctx.lineTo(30, -25);
    ctx.stroke();
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(12, -7);
    ctx.lineTo(18, -13);
    ctx.stroke();

    // Diamond Shield
    ctx.fillStyle = '#00CED1';
    ctx.beginPath();
    ctx.arc(-22, -5, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = '#40E0D0';
    ctx.beginPath();
    ctx.arc(-25, -8, 4, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  }

  if (root.AshLandingScene) {
    root.AshLandingScene.drawSeAsh = drawSeAsh;
  }

  function initWorldCanvas() {
    const canvas = document.getElementById('worldCanvas');
    const scene = window.AshLandingScene;
    if (!canvas || !scene) return;

    const {
      drawSkyAndSun,
      drawHills,
      drawPlatform,
      drawBridge,
      drawShop,
      drawChest,
      drawAsh,
      drawSlime,
      drawWolf,
      drawKong,
      LEVEL_GEO,
      getLevelSurfaceY
    } = scene;

    if (!drawSkyAndSun || !LEVEL_GEO || !getLevelSurfaceY) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let viewW = Math.max(300, window.innerWidth);
    let viewH = Math.max(300, window.innerHeight);

    const terrainCache = document.createElement('canvas');
    const hillsCache = document.createElement('canvas');
    const hillsTintScratch = document.createElement('canvas');
    let hillsVersion = 0;
    let hillsTintCacheKey = '';
    let cacheWorldW = WORLD_WIDTH;
    let cacheWorldH = 760;
    let cacheRes = 1;
    let cacheBuildW = 0;
    let cacheBuildH = 0;
    let terrainCacheBuilt = false;

    function buildTerrainCache() {
      terrainCacheBuilt = true;
      cacheBuildW = viewW;
      cacheBuildH = viewH;
      const scale = computeWorldScale(viewW, viewH);
      const groundScreenY = viewH * 0.86;
      const offsetY = groundScreenY - LEVEL_GEO.groundY * scale;
      const spareWorldH = Math.ceil(120 / scale);
      const worldBottomY = Math.ceil((viewH - offsetY) / scale) + 40 + spareWorldH;
      const viewWorldW = viewW / scale;
      cacheWorldW = Math.max(WORLD_WIDTH, Math.ceil(viewWorldW + 80));
      cacheWorldH = Math.max(660, worldBottomY + 20);

      const dprCap = viewW < 700 ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      cacheRes = Math.min(2, dpr * scale);
      const wPx = Math.max(1, Math.round(cacheWorldW * cacheRes));
      const hPx = Math.max(1, Math.round(cacheWorldH * cacheRes));

      // Distant hills cached once as day layer; dusk/night tint dynamically over the day slice
      hillsCache.width = wPx;
      hillsCache.height = hPx;
      hillsVersion += 1;
      hillsTintCacheKey = '';
      const hctx = hillsCache.getContext('2d');
      if (hctx) {
        hctx.setTransform(cacheRes, 0, 0, cacheRes, 0, 0);
        drawHills(hctx, 0, cacheWorldW, LEVEL_GEO.groundY, cacheWorldH, 1);
      }

      terrainCache.width = wPx;
      terrainCache.height = hPx;

      const tctx = terrainCache.getContext('2d');
      if (!tctx) return;
      tctx.setTransform(cacheRes, 0, 0, cacheRes, 0, 0);

      // Extend brown earth cleanly down to bottom edge of viewport where ground exists
      tctx.fillStyle = '#8B4513';
      tctx.fillRect(0, LEVEL_GEO.groundY + 10, 600, Math.max(0, cacheWorldH - (LEVEL_GEO.groundY + 10)));
      tctx.fillRect(800, LEVEL_GEO.groundY + 10, Math.max(1000, cacheWorldW - 800), Math.max(0, cacheWorldH - (LEVEL_GEO.groundY + 10)));

      // Rocks & grass tufts (matching scene.js / game world)
      for (let i = 0; i < 30; i++) {
        const rx = 25 + i * 59;
        const size = 12 + (i % 3) * 6;
        tctx.fillStyle = '#696969';
        tctx.beginPath();
        tctx.arc(rx + size / 2, LEVEL_GEO.groundY - 22, size / 2, 0, Math.PI, true);
        tctx.fill();
      }
      for (let i = 0; i < 50; i++) {
        const gx = 18 + i * 35;
        const gh = 6 + (i % 4) * 3;
        tctx.strokeStyle = '#228B22';
        tctx.lineWidth = 2;
        tctx.beginPath();
        tctx.moveTo(gx, LEVEL_GEO.groundY - 15);
        tctx.lineTo(gx - 3, LEVEL_GEO.groundY - 15 - gh);
        tctx.moveTo(gx, LEVEL_GEO.groundY - 15);
        tctx.lineTo(gx + 3, LEVEL_GEO.groundY - 15 - gh);
        tctx.stroke();
      }

      for (const p of LEVEL_GEO.platforms) {
        drawPlatform(tctx, p.x, p.y, p.width, Math.max(p.height, cacheWorldH - p.y));
      }
      if (cacheWorldW > WORLD_WIDTH) {
        drawPlatform(tctx, WORLD_WIDTH, LEVEL_GEO.groundY, cacheWorldW - WORLD_WIDTH, cacheWorldH - LEVEL_GEO.groundY);
      }
      for (const p of LEVEL_GEO.floating) {
        drawPlatform(tctx, p.x, p.y, p.width, p.height);
      }

      drawBridge(tctx, LEVEL_GEO.bridge.x, LEVEL_GEO.bridge.y, LEVEL_GEO.bridge.width, LEVEL_GEO.bridge.height);
      drawShop(tctx, 700, 420, 80, 80);

      drawKong(tctx, 1500, LEVEL_GEO.groundY - 120, true);
    }

    const sectionEls = SECTION_TARGETS.map((entry) => ({
      id: entry.id,
      ashX: entry.ashX,
      el: document.getElementById(entry.id)
    })).filter((item) => item.el);

    let cachedScrollHeight = -1;
    let cachedAnchors = null;
    let cachedMaxScroll = 0;

    function getCachedAnchors() {
      const docHeight = document.documentElement.scrollHeight;
      if (cachedAnchors && docHeight === cachedScrollHeight) {
        return { anchors: cachedAnchors, maxScroll: cachedMaxScroll };
      }

      cachedScrollHeight = docHeight;
      const maxScroll = Math.max(0, docHeight - viewH);
      const anchorOffset = 110;
      const anchors = [];
      let prevScroll = 0;
      const curScrollY = window.scrollY || window.pageYOffset || 0;

      for (let i = 0; i < sectionEls.length; i++) {
        const item = sectionEls[i];
        let y = 0;
        if (i === 0) {
          y = 0;
        } else if (i === sectionEls.length - 1) {
          const rect = item.el.getBoundingClientRect();
          const absTop = rect.top + curScrollY;
          y = Math.min(Math.max(prevScroll + 1, absTop - anchorOffset), maxScroll);
        } else {
          const rect = item.el.getBoundingClientRect();
          const absTop = rect.top + curScrollY;
          y = Math.max(prevScroll + 1, Math.min(maxScroll, absTop - anchorOffset));
        }
        prevScroll = y;
        anchors.push({ id: item.id, ashX: item.ashX, scrollY: y });
      }
      cachedAnchors = anchors;
      cachedMaxScroll = maxScroll;
      return { anchors, maxScroll };
    }

    function syncVisibleCanvasSize() {
      viewW = Math.max(300, window.innerWidth);
      viewH = Math.max(300, window.innerHeight);
      const dprCap = viewW < 700 ? 1.5 : 2;
      const dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const targetW = Math.round(viewW * dpr);
      const targetH = Math.round(viewH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cachedScrollHeight = -1;
    }

    const enemies = [
      ...WORLD_SLIMES.map((s) => ({ ...s, kind: 'slime', passed: false })),
      ...WORLD_WOLVES.map((w) => ({ ...w, kind: 'wolf', passed: false }))
    ];

    const bursts = [];
    const dustParticles = [];

    function spawnCoinBurst(worldX, worldY) {
      if (reducedQuery.matches) return;
      for (let i = 0; i < 8; i++) {
        const angle = (-Math.PI * 0.85) + (i / 7) * (Math.PI * 0.7);
        const speed = 42 + (i % 3) * 26;
        bursts.push({
          x: worldX,
          y: worldY,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 35,
          life: 0.48,
          maxLife: 0.48,
          r: 3.2 + (i % 2) * 1.1
        });
      }
    }

    function spawnSlamDust() {
      if (reducedQuery.matches) return;
      const footY = LEVEL_GEO.groundY - 2;
      for (let i = 0; i < 14; i++) {
        const isLeft = i < 7;
        const idx = i % 7;
        const spread = 24 + idx * 14;
        const vx = (isLeft ? -1 : 1) * spread;
        const vy = -(18 + (idx % 4) * 12);
        const baseX = isLeft ? 1498 - idx * 3 : 1602 + idx * 3;
        dustParticles.push({
          x: baseX,
          y: footY - (idx % 2) * 3,
          vx,
          vy,
          r: 4 + (idx % 3) * 2.2,
          life: 0.52 + (idx % 3) * 0.08,
          maxLife: 0.52 + (idx % 3) * 0.08
        });
      }
    }

    function getTargetState() {
      const { anchors, maxScroll } = getCachedAnchors();
      const scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
      const targetAshX = interpolateAshTarget(scrollY, anchors, maxScroll);
      const scale = computeWorldScale(viewW, viewH);
      const isTeam = targetAshX >= 1340 || (maxScroll > 0 && scrollY >= maxScroll - 24);
      const targetCamX = computeCameraX(targetAshX, scale, viewW, isTeam);
      return { targetAshX, targetCamX, scale, isTeam };
    }

    let currentEdition = 'se';
    canvas.setAttribute('data-edition', currentEdition);
    const hasHero = Boolean(document.getElementById('heroSection'));
    const bootScrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
    let paused = hasHero && bootScrollY <= 12;
    let needsResizeSync = false;
    canvas.setAttribute('data-world-paused', paused ? 'true' : 'false');
    canvas.style.visibility = paused ? 'hidden' : 'visible';

    const initial = getTargetState();
    let currentAshX = initial.targetAshX;
    let currentCamX = initial.targetCamX;
    let facingRight = true;
    let rayPhase = 0.2;
    let worldClock = 0;
    let kongVisiblePrev = false;
    let slamCooldown = 1.6;
    let slamElapsed = -1;
    let slamCount = 0;
    let rafId = 0;
    let lastTime = 0;
    let lastRenderNow = 0;
    let isIdleState = false;
    let lastExposedAsh = -1;
    let lastExposedCam = -1;
    let lastExposedSky = '';
    let lastExposedSlam = -1;
    let lastExposedPassed = -1;

    // Pre-mark enemies behind Ash on initial load without bursting all at once
    for (const enemy of enemies) {
      enemy.passed = currentAshX >= enemy.x + 12;
    }

    function updatePassedEnemies(allowBurst) {
      let passedCount = 0;
      for (const enemy of enemies) {
        const isBehind = currentAshX >= enemy.x + 12;
        if (isBehind && !enemy.passed) {
          enemy.passed = true;
          if (allowBurst && !reducedQuery.matches) {
            spawnCoinBurst(enemy.x + enemy.w / 2, enemy.y + enemy.h / 2);
          }
        } else if (!isBehind && enemy.passed) {
          enemy.passed = false;
        }
        if (enemy.passed) passedCount++;
      }
      return passedCount;
    }

    function drawDynamicSky(dayNight, sunX, baseSunY, sunScale) {
      if (dayNight.progress <= 0.001) {
        drawSkyAndSun(ctx, viewW, viewH, sunX, baseSunY, rayPhase, sunScale);
        return;
      }

      const DAY_TOP = [30, 60, 114];
      const DAY_MID = [135, 206, 235];
      const DAY_LOW = [224, 246, 255];

      const DUSK_TOP = [34, 20, 62];
      const DUSK_MID = [184, 56, 72];
      const DUSK_LOW = [255, 134, 72];

      const NIGHT_TOP = [5, 9, 22];
      const NIGHT_MID = [13, 25, 54];
      const NIGHT_LOW = [24, 42, 82];

      const p = dayNight.progress;
      let topColor;
      let midColor;
      let lowColor;
      if (p <= 0.5) {
        const t = p * 2;
        topColor = lerpRgb(DAY_TOP, DUSK_TOP, t);
        midColor = lerpRgb(DAY_MID, DUSK_MID, t);
        lowColor = lerpRgb(DAY_LOW, DUSK_LOW, t);
      } else {
        const t = (p - 0.5) * 2;
        topColor = lerpRgb(DUSK_TOP, NIGHT_TOP, t);
        midColor = lerpRgb(DUSK_MID, NIGHT_MID, t);
        lowColor = lerpRgb(DUSK_LOW, NIGHT_LOW, t);
      }

      const skyGrad = ctx.createLinearGradient(0, 0, 0, viewH);
      skyGrad.addColorStop(0, topColor);
      skyGrad.addColorStop(0.55, midColor);
      skyGrad.addColorStop(1, lowColor);
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, viewW, viewH);

      if (dayNight.starAlpha > 0.01) {
        const reduced = reducedQuery.matches;
        ctx.save();
        for (const star of WORLD_STARS) {
          const twinkle = reduced ? 1 : (0.72 + 0.28 * Math.sin(worldClock * 2.1 + star.phase));
          ctx.globalAlpha = dayNight.starAlpha * twinkle * 0.92;
          ctx.fillStyle = '#f4f7ff';
          ctx.beginPath();
          ctx.arc(Math.round(star.xFrac * viewW), Math.round(star.yFrac * viewH), star.radius, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }

      if (dayNight.sunAlpha > 0.01) {
        const horizonSunY = Math.round(viewH * 0.86 - 24);
        const sunY = lerpNum(baseSunY, horizonSunY, dayNight.sunSinkProgress);
        const colorShift = smoothstep(0.05, 0.72, p);
        const outerSunColor = lerpRgb([255, 215, 0], [255, 92, 24], colorShift);
        const innerSunColor = lerpRgb([255, 165, 0], [218, 52, 0], colorShift);
        const rayRed = Math.round(lerpNum(255, 255, colorShift));
        const rayGreen = Math.round(lerpNum(215, 108, colorShift));
        const rayBlue = Math.round(lerpNum(0, 32, colorShift));

        ctx.save();
        ctx.globalAlpha = dayNight.sunAlpha;
        ctx.translate(sunX, sunY);
        ctx.scale(sunScale, sunScale);
        ctx.strokeStyle = `rgba(${rayRed}, ${rayGreen}, ${rayBlue}, 0.34)`;
        ctx.lineWidth = 2;
        for (let i = 0; i < 12; i++) {
          ctx.save();
          ctx.rotate((i / 12) * Math.PI * 2 + rayPhase);
          ctx.beginPath();
          ctx.moveTo(40, 0);
          ctx.lineTo(80 + Math.sin(rayPhase * 5) * 8, 0);
          ctx.stroke();
          ctx.restore();
        }
        ctx.beginPath();
        ctx.arc(0, 0, 35, 0, Math.PI * 2);
        ctx.fillStyle = outerSunColor;
        ctx.fill();
        ctx.beginPath();
        ctx.arc(0, 0, 30, 0, Math.PI * 2);
        ctx.fillStyle = innerSunColor;
        ctx.fill();
        ctx.restore();
      }
    }

    function drawTintedHillSlice(targetCtx, srcX, srcW, srcH, dstX, dstW, dstH, duskW, nightW) {
      const dQ = Math.round(duskW * 1000);
      const nQ = Math.round(nightW * 1000);
      const nextKey = `${hillsVersion}:${srcX}:${srcW}:${srcH}:${dQ}:${nQ}`;
      if (hillsTintCacheKey !== nextKey) {
        hillsTintCacheKey = nextKey;
        if (hillsTintScratch.width < srcW || hillsTintScratch.height !== srcH) {
          hillsTintScratch.width = Math.max(1, srcW);
          hillsTintScratch.height = Math.max(1, srcH);
        }
        const sctx = hillsTintScratch.getContext('2d');
        if (sctx) {
          sctx.setTransform(1, 0, 0, 1, 0, 0);
          sctx.globalCompositeOperation = 'source-over';
          sctx.globalAlpha = 1;
          sctx.clearRect(0, 0, srcW, srcH);
          sctx.drawImage(hillsCache, srcX, 0, srcW, srcH, 0, 0, srcW, srcH);
          sctx.globalCompositeOperation = 'source-atop';
          if (duskW > 0.01) {
            sctx.globalAlpha = duskW;
            sctx.fillStyle = '#3a221c';
            sctx.fillRect(0, 0, srcW, srcH);
          }
          if (nightW > 0.01) {
            sctx.globalAlpha = nightW;
            sctx.fillStyle = '#0b1817';
            sctx.fillRect(0, 0, srcW, srcH);
          }
          sctx.globalAlpha = 1;
          sctx.globalCompositeOperation = 'source-over';
        }
      }
      targetCtx.drawImage(hillsTintScratch, 0, 0, srcW, srcH, dstX, 0, dstW, dstH);
    }

    function drawWorld(movingSpeed) {
      if (!terrainCacheBuilt) {
        buildTerrainCache();
      }
      const scale = computeWorldScale(viewW, viewH);
      const groundScreenY = viewH * 0.86;
      const offsetY = groundScreenY - LEVEL_GEO.groundY * scale;
      const sunX = Math.round(viewW * 0.84);
      const sunY = Math.round(Math.max(88, Math.min(168, viewH * 0.17)));
      const sunScale = Math.max(0.62, Math.min(1.1, scale * 0.88));
      const dayNight = computeDayNightState(currentAshX);
      const shake = computeSlamShake(slamElapsed, reducedQuery.matches);

      drawDynamicSky(dayNight, sunX, sunY, sunScale);

      ctx.save();
      ctx.translate(-currentCamX * scale + shake.x, offsetY + shake.y);
      ctx.scale(scale, scale);

      const sliceStart = Math.max(0, Math.floor(currentCamX) - 4);
      const sliceSpan = Math.ceil(viewW / scale + 10);
      const pxX = Math.max(0, Math.floor(sliceStart * cacheRes));
      const pxW = Math.min(terrainCache.width - pxX, Math.ceil(sliceSpan * cacheRes));
      if (pxW > 0 && terrainCache.height > 0) {
        const sx = pxX / cacheRes;
        const sw = pxW / cacheRes;
        const sh = hillsCache.height / cacheRes;

        if (dayNight.duskWeight > 0.01 || dayNight.nightWeight > 0.01) {
          drawTintedHillSlice(ctx, pxX, pxW, hillsCache.height, sx, sw, sh, dayNight.duskWeight, dayNight.nightWeight);
        } else {
          ctx.drawImage(hillsCache, pxX, 0, pxW, hillsCache.height, sx, 0, sw, sh);
        }

        ctx.drawImage(
          terrainCache,
          pxX, 0, pxW, terrainCache.height,
          sx, 0, sw, terrainCache.height / cacheRes
        );
      }

      const preset = getEditionConfig(currentEdition);
      for (const c of WORLD_CHESTS) {
        drawChest(ctx, c.x, c.y, c.w, c.h, preset.chestsOpened);
      }

      for (const enemy of enemies) {
        if (enemy.passed) continue;
        if (enemy.kind === 'slime') {
          drawSlime(ctx, enemy.x, enemy.y, false);
        } else {
          drawWolf(ctx, enemy.x, enemy.y, enemy.vx, false);
        }
      }

      // Coin bursts from defeated/passed enemies
      for (const coin of bursts) {
        const alpha = Math.max(0, Math.min(1, coin.life / coin.maxLife));
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#FFD700';
        ctx.strokeStyle = '#FFA500';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.arc(coin.x, coin.y, coin.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }

      // Kong ground slam dust
      for (const puff of dustParticles) {
        const alpha = Math.max(0, Math.min(1, puff.life / puff.maxLife)) * 0.72;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#d8c5a3';
        ctx.beginPath();
        ctx.arc(puff.x, puff.y, puff.r, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      // Draw Ash standing on terrain surface
      const surfaceY = getLevelSurfaceY(currentAshX);
      const ashTopY = preset.diamondArmor ? (surfaceY - 56) : (surfaceY - 50);
      const strideTilt = (!reducedQuery.matches && movingSpeed > 0.6)
        ? Math.sin(currentAshX * 0.14) * 0.055
        : 0;

      ctx.save();
      ctx.translate(currentAshX + 20, surfaceY);
      if (strideTilt !== 0) ctx.rotate(strideTilt);
      ctx.translate(-(currentAshX + 20), -surfaceY);
      if (preset.diamondArmor) {
        drawSeAsh(ctx, currentAshX, ashTopY, facingRight);
      } else {
        drawAsh(ctx, currentAshX, ashTopY, facingRight, preset.swordKey);
      }
      ctx.restore();

      ctx.restore();

      const rAsh = Math.round(currentAshX);
      const rCam = Math.round(currentCamX);
      const nextSky = dayNight.progress <= 0.02 ? 'day' : (dayNight.progress < 0.72 ? 'dusk' : 'night');
      if (rAsh !== lastExposedAsh) {
        lastExposedAsh = rAsh;
        canvas.setAttribute('data-ash-x', String(rAsh));
      }
      if (rCam !== lastExposedCam) {
        lastExposedCam = rCam;
        canvas.setAttribute('data-cam-x', String(rCam));
      }
      if (nextSky !== lastExposedSky) {
        lastExposedSky = nextSky;
        canvas.setAttribute('data-sky-phase', nextSky);
      }
      if (slamCount !== lastExposedSlam) {
        lastExposedSlam = slamCount;
        canvas.setAttribute('data-slam-count', String(slamCount));
      }
    }

    function stepAndRender(dtSec) {
      const reduced = reducedQuery.matches;
      const { targetAshX, scale, isTeam } = getTargetState();

      if (reduced) {
        if (targetAshX < currentAshX - 1) facingRight = false;
        else if (targetAshX > currentAshX + 1 || targetAshX >= 1340) facingRight = true;
        currentAshX = targetAshX;
        currentCamX = computeCameraX(currentAshX, scale, viewW, isTeam);
        bursts.length = 0;
        dustParticles.length = 0;
        slamElapsed = -1;
        kongVisiblePrev = false;
        rayPhase = 0.2;
        const passedCount = updatePassedEnemies(false);
        if (passedCount !== lastExposedPassed) {
          lastExposedPassed = passedCount;
          canvas.setAttribute('data-passed-enemies', String(passedCount));
        }
        drawWorld(0);
        return;
      }

      worldClock += dtSec;

      const prevAshX = currentAshX;
      const easeFactor = 1 - Math.exp(-10 * dtSec);
      const diffX = targetAshX - currentAshX;
      if (Math.abs(diffX) < 0.35) {
        currentAshX = targetAshX;
      } else {
        currentAshX += diffX * easeFactor;
      }

      const movingSpeed = Math.abs(currentAshX - prevAshX) / Math.max(0.001, dtSec);
      if (diffX < -1.5) {
        facingRight = false;
      } else if (diffX > 1.5 || currentAshX >= 1340) {
        facingRight = true;
      }

      const targetCam = computeCameraX(currentAshX, scale, viewW, isTeam);
      const diffCam = targetCam - currentCamX;
      if (Math.abs(diffCam) < 0.35) {
        currentCamX = targetCam;
      } else {
        currentCamX += diffCam * easeFactor;
      }

      rayPhase = (rayPhase + dtSec / 5) % (Math.PI * 2);

      const passedCount = updatePassedEnemies(true);
      if (passedCount !== lastExposedPassed) {
        lastExposedPassed = passedCount;
        canvas.setAttribute('data-passed-enemies', String(passedCount));
      }

      // Kong periodic 2-second ground slam when Kong is on screen near the end
      const viewWorldRight = currentCamX + viewW / scale;
      const kongOnScreen = currentAshX >= 1220 && viewWorldRight >= 1520 && currentCamX <= 1600;
      if (kongOnScreen) {
        if (!kongVisiblePrev) {
          kongVisiblePrev = true;
          slamCooldown = 0.35;
        }
        slamCooldown -= dtSec;
        if (slamCooldown <= 0) {
          slamCooldown += 2.0;
          slamElapsed = 0;
          slamCount += 1;
          spawnSlamDust();
        }
      } else {
        kongVisiblePrev = false;
      }

      if (slamElapsed >= 0) {
        slamElapsed += dtSec;
        if (slamElapsed > 0.36) {
          slamElapsed = -1;
        }
      }

      for (let i = bursts.length - 1; i >= 0; i--) {
        const b = bursts[i];
        b.vy += 220 * dtSec;
        b.x += b.vx * dtSec;
        b.y += b.vy * dtSec;
        b.life -= dtSec;
        if (b.life <= 0) {
          bursts.splice(i, 1);
        }
      }

      for (let i = dustParticles.length - 1; i >= 0; i--) {
        const p = dustParticles[i];
        p.vy += 85 * dtSec;
        p.x += p.vx * dtSec;
        p.y += p.vy * dtSec;
        p.r += 4.5 * dtSec;
        p.life -= dtSec;
        if (p.life <= 0) {
          dustParticles.splice(i, 1);
        }
      }

      drawWorld(movingSpeed);
      isIdleState = (
        Math.abs(targetAshX - currentAshX) < 0.35 &&
        Math.abs(targetCam - currentCamX) < 0.35 &&
        bursts.length === 0 &&
        dustParticles.length === 0 &&
        slamElapsed < 0
      );
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
      lastRenderNow = 0;
    }

    function tick(now) {
      rafId = 0;
      if (reducedQuery.matches || document.hidden || paused) return;
      if (!lastTime) {
        lastTime = now;
        lastRenderNow = now;
      }
      if (isIdleState) {
        const IDLE_FRAME_MS = 1000 / 30;
        if ((now - lastRenderNow) < 32.5) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        lastRenderNow = (now - lastRenderNow) > (IDLE_FRAME_MS * 2)
          ? now
          : lastRenderNow + IDLE_FRAME_MS;
      } else {
        lastRenderNow = now;
      }
      const dtSec = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      stepAndRender(dtSec);
      rafId = requestAnimationFrame(tick);
    }

    function syncMotionMode() {
      if (reducedQuery.matches) {
        stopLoop();
        if (!paused) {
          stepAndRender(0);
        }
        return;
      }
      if (!document.hidden && !paused && !rafId) {
        lastTime = 0;
        lastRenderNow = 0;
        rafId = requestAnimationFrame(tick);
      } else if (document.hidden || paused) {
        stopLoop();
      }
    }

    root.AshWorldPreview = {
      getEdition() {
        return currentEdition;
      },
      getPreset() {
        return getEditionConfig(currentEdition);
      },
      setEdition(nextEdition) {
        const normalized = nextEdition === 'standard' ? 'standard' : 'se';
        if (currentEdition === normalized) {
          return getEditionConfig(currentEdition);
        }
        currentEdition = normalized;
        canvas.setAttribute('data-edition', currentEdition);
        if (!paused) {
          drawWorld(0);
        }
        return getEditionConfig(currentEdition);
      },
      isPaused() {
        return paused;
      },
      setPaused(nextPaused) {
        const flag = Boolean(nextPaused);
        if (paused === flag) return paused;
        paused = flag;
        canvas.setAttribute('data-world-paused', paused ? 'true' : 'false');
        if (paused) {
          stopLoop();
          canvas.style.visibility = 'hidden';
        } else {
          const curW = Math.max(300, window.innerWidth);
          const curH = Math.max(300, window.innerHeight);
          const expectedDpr = Math.min(window.devicePixelRatio || 1, curW < 700 ? 1.5 : 2);
          const expectedW = Math.round(curW * expectedDpr);
          const expectedH = Math.round(curH * expectedDpr);
          if (needsResizeSync || canvas.width !== expectedW || canvas.height !== expectedH || viewW !== curW || viewH !== curH) {
            needsResizeSync = false;
            syncVisibleCanvasSize();
          }
          if (!terrainCacheBuilt || viewW !== cacheBuildW || Math.abs(viewH - cacheBuildH) > 120) {
            buildTerrainCache();
          }
          canvas.style.visibility = 'visible';
          isIdleState = false;
          stepAndRender(0);
          syncMotionMode();
        }
        return paused;
      }
    };

    if (!paused) {
      syncVisibleCanvasSize();
      buildTerrainCache();
      stepAndRender(0);
      syncMotionMode();
    }

    let resizeDebounceTimer = 0;
    function handleWorldResize() {
      if (paused) {
        needsResizeSync = true;
        cachedScrollHeight = -1;
        return;
      }
      needsResizeSync = false;
      syncVisibleCanvasSize();
      if (reducedQuery.matches) {
        stepAndRender(0);
      } else {
        drawWorld(0);
      }
    }

    window.addEventListener('resize', () => {
      handleWorldResize();
      clearTimeout(resizeDebounceTimer);
      resizeDebounceTimer = setTimeout(() => {
        resizeDebounceTimer = 0;
        if (paused) {
          needsResizeSync = true;
          cachedScrollHeight = -1;
          return;
        }
        if (!terrainCacheBuilt || viewW !== cacheBuildW || Math.abs(viewH - cacheBuildH) > 120) {
          buildTerrainCache();
          if (reducedQuery.matches) {
            stepAndRender(0);
          } else {
            drawWorld(0);
          }
        }
      }, 150);
    });

    window.addEventListener(
      'scroll',
      () => {
        isIdleState = false;
        if (reducedQuery.matches && !paused) {
          stepAndRender(0);
        }
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', syncMotionMode);
    reducedQuery.addEventListener('change', syncMotionMode);
  }

  document.addEventListener('DOMContentLoaded', initWorldCanvas);
})(typeof window !== 'undefined' ? window : globalThis);
