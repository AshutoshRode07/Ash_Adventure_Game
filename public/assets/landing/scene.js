(function () {
  const SWORDS = {
    wooden: '#8B4513',
    stone: '#808080',
    iron: '#A0A0A0',
    golden: '#FFD700',
    diamond: '#00CED1'
  };

  function drawSkyAndSun(ctx, w, h, sunX, sunY, rayPhase, scale = 1) {
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, '#1e3c72');
    g.addColorStop(0.55, '#87CEEB');
    g.addColorStop(1, '#E0F6FF');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);

    ctx.save();
    ctx.translate(sunX, sunY);
    ctx.scale(scale, scale);
    ctx.strokeStyle = 'rgba(255,215,0,0.3)';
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
    ctx.fillStyle = '#FFD700';
    ctx.fill();
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.fillStyle = '#FFA500';
    ctx.fill();
    ctx.restore();
  }

  function drawHills(ctx, startX, width, baselineY, bottomY, heightScale = 1) {
    ctx.fillStyle = '#2d5016';
    ctx.beginPath();
    ctx.moveTo(startX, baselineY);
    for (let x = 0; x < width + 25; x += 25) {
      const cx = Math.min(x, width);
      const wx = startX + cx;
      const hill = Math.sin(wx / 200) * 50 + Math.sin(wx / 100) * 30;
      ctx.lineTo(wx, baselineY - (100 + hill) * heightScale);
    }
    ctx.lineTo(startX + width, bottomY);
    ctx.lineTo(startX, bottomY);
    ctx.closePath();
    ctx.fill();
  }

  function drawPlatform(ctx, x, y, width, height) {
    ctx.fillStyle = '#228B22';
    ctx.fillRect(x, y, width, 10);
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(x, y + 10, width, Math.max(0, height - 10));
    ctx.strokeStyle = '#32CD32';
    ctx.lineWidth = 2;
    for (let i = 0; i < width; i += 10) {
      ctx.beginPath();
      ctx.moveTo(x + i, y);
      ctx.lineTo(x + i + 5, y - 5);
      ctx.stroke();
    }
  }

  function drawBridge(ctx, x, y, width, height) {
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(x, y, width, height);
    ctx.strokeStyle = '#654321';
    ctx.lineWidth = 2;
    for (let i = 0; i < width; i += 20) {
      ctx.beginPath();
      ctx.moveTo(x + i, y);
      ctx.lineTo(x + i, y + height);
      ctx.stroke();
    }
    ctx.strokeStyle = '#D2691E';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 20, y - 30);
    ctx.lineTo(x + 40, y);
    ctx.moveTo(x + width - 40, y);
    ctx.lineTo(x + width - 20, y - 30);
    ctx.lineTo(x + width, y);
    ctx.stroke();
  }

  function drawShop(ctx, x, y, w, h) {
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#A52A2A';
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.lineTo(x + w / 2, y - 30);
    ctx.lineTo(x + w + 10, y);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#654321';
    ctx.fillRect(x + 25, y + 30, 30, 50);
    ctx.fillStyle = '#FFD700';
    ctx.fillRect(x + 10, y - 20, 60, 20);
    ctx.fillStyle = '#000';
    ctx.font = 'bold 12px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SHOP', x + 23, y - 6);
  }

  function drawChest(ctx, x, y, w, h, opened) {
    ctx.fillStyle = opened ? '#8B4513' : '#D2691E';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 5, y + 5, w - 10, h - 10);
    if (!opened) {
      ctx.fillStyle = '#FFD700';
      ctx.beginPath();
      ctx.arc(x + w / 2, y + h / 2, 4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawAsh(ctx, x, y, facingRight = true, swordKey = 'wooden') {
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

    ctx.strokeStyle = SWORDS[swordKey] || '#8B4513';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(15, -10);
    ctx.lineTo(35, -30);
    ctx.stroke();
    ctx.strokeStyle = '#8B4513';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(12, -7);
    ctx.lineTo(18, -13);
    ctx.stroke();

    ctx.fillStyle = '#A0A0A0';
    ctx.beginPath();
    ctx.arc(-20, -5, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#FFD700';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

  function drawSlime(ctx, x, y, showBar = false) {
    const w = 30;
    const h = 30;
    if (showBar) {
      drawHealthBar(ctx, x, y, w, 'SLIME', '30/30');
    }
    ctx.fillStyle = '#0f0';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + h / 2, w / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(x + 10, y + 10, 5, 0, Math.PI * 2);
    ctx.arc(x + 20, y + 10, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(x + 10, y + 10, 2, 0, Math.PI * 2);
    ctx.arc(x + 20, y + 10, 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(x + 15, y + 18, 3, 0, Math.PI);
    ctx.stroke();
  }

  function drawWolf(ctx, x, y, vx = 1, showBar = false) {
    const w = 50;
    const h = 40;
    if (showBar) {
      drawHealthBar(ctx, x, y, w, 'WOLF', '60/60');
    }
    ctx.fillStyle = '#8B4513';
    ctx.fillRect(x, y + 10, w, h - 10);
    ctx.beginPath();
    ctx.moveTo(x + (vx > 0 ? w : 0), y + 10);
    ctx.lineTo(x + (vx > 0 ? w + 15 : -15), y + 5);
    ctx.lineTo(x + (vx > 0 ? w : 0), y + 25);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x + 5, y + 10);
    ctx.lineTo(x + 5, y);
    ctx.lineTo(x + 15, y + 10);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(x, y + 25);
    ctx.lineTo(x - 10, y + 15);
    ctx.lineTo(x, y + 20);
    ctx.fill();
  }

  function drawKong(ctx, x, y, showBar = true) {
    const w = 100;
    const h = 120;
    if (showBar) {
      drawHealthBar(ctx, x, y, w, 'KONG', '500/500');
    }
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#3a3a3a';
    ctx.fillRect(x + 20, y + 30, 60, 40);
    ctx.fillStyle = '#4a4a4a';
    ctx.beginPath();
    ctx.arc(x + w / 2, y + 20, 25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f00';
    ctx.beginPath();
    ctx.arc(x + 35, y + 15, 5, 0, Math.PI * 2);
    ctx.arc(x + 65, y + 15, 5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a4a4a';
    ctx.fillRect(x - 20, y + 40, 30, 50);
    ctx.fillRect(x + w - 10, y + 40, 30, 50);
    ctx.fillStyle = '#FFD700';
    ctx.beginPath();
    ctx.moveTo(x + 40, y - 5);
    ctx.lineTo(x + 50, y - 15);
    ctx.lineTo(x + 60, y - 5);
    ctx.fill();
  }

  function drawHealthBar(ctx, x, y, w, label, hpText) {
    ctx.fillStyle = '#333';
    ctx.fillRect(x, y - 20, w, 6);
    ctx.fillStyle = '#0f0';
    ctx.fillRect(x, y - 20, w, 6);
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1;
    ctx.strokeRect(x, y - 20, w, 6);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 10px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(hpText, x + w / 2, y - 22);
    ctx.textAlign = 'left';
    ctx.font = '9px Arial, sans-serif';
    ctx.fillText(label, x, y - 25);
  }

  function setupHiDPI(canvas, logicalW, logicalH) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const targetW = Math.round(logicalW * dpr);
    const targetH = Math.round(logicalH * dpr);
    const ctx = canvas.getContext('2d');
    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    } else {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, logicalW, logicalH);
    }
    return ctx;
  }

  function buildInitWorldGeometry() {
    const groundY = 500;
    const platforms = [];
    for (let x = 0; x < 400; x += 40) {
      platforms.push({ x, y: groundY, width: 40, height: 100 });
    }
    for (let x = 400; x < 600; x += 40) {
      const h = 100 + Math.sin((x - 400) / 100) * 60;
      platforms.push({ x, y: groundY - h + 100, width: 40, height: h });
    }
    const bridge = { x: 600, y: groundY - 20, width: 200, height: 20 };
    for (let x = 800; x < 1400; x += 40) {
      const hill = Math.sin((x - 800) / 150) * 40;
      platforms.push({ x, y: groundY - hill, width: 40, height: 100 + hill });
    }
    const floating = [
      { x: 300, y: 250, width: 120, height: 20 },
      { x: 1000, y: 200, width: 100, height: 20 }
    ];
    for (let x = 1400; x < 1800; x += 40) {
      platforms.push({ x, y: groundY, width: 40, height: 100 });
    }
    return { platforms, floating, bridge, groundY };
  }

  const LEVEL_GEO = buildInitWorldGeometry();

  function getLevelSurfaceY(worldX) {
    const cx = Math.max(0, Math.min(1799, worldX + 20));
    const b = LEVEL_GEO.bridge;
    if (cx >= b.x && cx <= b.x + b.width) {
      return b.y;
    }
    for (const p of LEVEL_GEO.platforms) {
      if (cx >= p.x && cx <= p.x + p.width) {
        return p.y;
      }
    }
    return LEVEL_GEO.groundY;
  }

  let levelStaticCache = null;

  function buildLevelStaticCache() {
    const w = 1800;
    const h = 600;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const cache = document.createElement('canvas');
    cache.width = Math.round(w * dpr);
    cache.height = Math.round(h * dpr);
    const ctx = cache.getContext('2d');
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const { platforms, floating, bridge, groundY } = LEVEL_GEO;

    drawSkyAndSun(ctx, w, h, 100, 80, 0.2, 1);
    drawHills(ctx, 0, w, groundY, h);

    for (let i = 0; i < 30; i++) {
      const rx = 25 + i * 59;
      const size = 12 + (i % 3) * 6;
      ctx.fillStyle = '#696969';
      ctx.beginPath();
      ctx.arc(rx + size / 2, groundY - 22, size / 2, 0, Math.PI, true);
      ctx.fill();
    }
    for (let i = 0; i < 50; i++) {
      const gx = 18 + i * 35;
      const gh = 6 + (i % 4) * 3;
      ctx.strokeStyle = '#228B22';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(gx, groundY - 15);
      ctx.lineTo(gx - 3, groundY - 15 - gh);
      ctx.moveTo(gx, groundY - 15);
      ctx.lineTo(gx + 3, groundY - 15 - gh);
      ctx.stroke();
    }

    for (const p of platforms) {
      drawPlatform(ctx, p.x, p.y, p.width, p.height);
    }
    for (const p of floating) {
      drawPlatform(ctx, p.x, p.y, p.width, p.height);
    }
    drawBridge(ctx, bridge.x, bridge.y, bridge.width, bridge.height);

    drawShop(ctx, 700, groundY - 80, 80, 80);

    const chestsOpened = currentPreviewEdition === 'se';
    drawChest(ctx, 340, 210, 30, 25, chestsOpened);
    drawChest(ctx, 1020, 160, 30, 25, chestsOpened);
    drawChest(ctx, 200, 460, 30, 25, chestsOpened);

    const slimes = [
      [250, groundY - 30],
      [450, groundY - 30],
      [550, groundY - 30],
      [850, groundY - 30],
      [950, groundY - 30],
      [350, 220],
      [1250, groundY - 30],
      [1050, groundY - 30]
    ];
    for (const [sx, sy] of slimes) drawSlime(ctx, sx, sy, false);

    const wolves = [
      [350, groundY - 40, 2],
      [900, groundY - 40, -2],
      [1020, 160, 1.5],
      [1150, groundY - 40, 2],
      [1300, groundY - 40, -2],
      [200, 460, 1.5]
    ];
    for (const [wx, wy, vx] of wolves) drawWolf(ctx, wx, wy, vx, false);

    drawKong(ctx, 1500, groundY - 120, true);

    return cache;
  }

  function renderLevelStrip(canvas, ashX = 100, facingRight = true, strideAngle = 0) {
    const w = 1800;
    const h = 600;
    if (!levelStaticCache) {
      levelStaticCache = buildLevelStaticCache();
    }
    const ctx = setupHiDPI(canvas, w, h);
    ctx.drawImage(levelStaticCache, 0, 0, w, h);

    const surfaceY = getLevelSurfaceY(ashX);
    const drawSe = window.AshLandingScene?.drawSeAsh;
    const useSe = currentPreviewEdition === 'se' && typeof drawSe === 'function';
    const ashTopY = surfaceY - (useSe ? 56 : 50);
    ctx.save();
    ctx.translate(ashX + 20, surfaceY);
    if (strideAngle !== 0) {
      ctx.rotate(strideAngle);
    }
    ctx.translate(-(ashX + 20), -surfaceY);
    if (useSe) {
      drawSe(ctx, ashX, ashTopY, facingRight);
    } else {
      drawAsh(ctx, ashX, ashTopY, facingRight, 'wooden');
    }
    ctx.restore();
  }

  function drawSinglePortrait(canvas) {
    const kind = canvas.getAttribute('data-sprite');
    const rect = canvas.getBoundingClientRect();
    const w = Math.max(68, Math.round(rect.width));
    const h = Math.max(68, Math.round(rect.height));
    const ctx = setupHiDPI(canvas, w, h);

    if (kind === 'ash') {
      const grassY = Math.round(h * 0.74);
      const drawSe = window.AshLandingScene?.drawSeAsh;
      const useSe = currentPreviewEdition === 'se' && typeof drawSe === 'function';
      if (useSe) {
        const s = Math.min(1.0, (grassY - 6) / 84, (w - 12) / 80);
        ctx.save();
        ctx.translate(Math.round(w / 2 - 22.5 * s), Math.round(grassY - 56 * s));
        ctx.scale(s, s);
        drawSe(ctx, 0, 0, true);
        ctx.restore();
      } else {
        const s = Math.min(1.0, (grassY - 10) / 78);
        ctx.save();
        ctx.translate(Math.round(w / 2 - 20 * s), Math.round(grassY - 50 * s));
        ctx.scale(s, s);
        drawAsh(ctx, 0, 0, true, currentAshPortraitSword);
        ctx.restore();
      }
    } else if (kind === 'slime') {
      const grassY = Math.round(h * 0.74);
      const s = Math.min(1.5, (w - 36) / 30, (grassY - 14) / 30);
      ctx.save();
      ctx.translate(Math.round(w / 2 - 15 * s), Math.round(grassY - 30 * s));
      ctx.scale(s, s);
      drawSlime(ctx, 0, 0, false);
      ctx.restore();
    } else if (kind === 'wolf') {
      const grassY = Math.round(h * 0.74);
      const s = Math.min(1.2, (w - 32) / 68, (grassY - 14) / 40);
      ctx.save();
      ctx.translate(Math.round(w / 2 - 27 * s), Math.round(grassY - 40 * s));
      ctx.scale(s, s);
      drawWolf(ctx, 0, 0, 1, false);
      ctx.restore();
    } else if (kind === 'kong') {
      const skyGrad = ctx.createLinearGradient(0, 0, 0, h);
      skyGrad.addColorStop(0, '#1e3c72');
      skyGrad.addColorStop(0.65, '#87CEEB');
      skyGrad.addColorStop(1, '#E0F6FF');
      ctx.fillStyle = skyGrad;
      ctx.fillRect(0, 0, w, h);

      const grassY = Math.round(h * 0.8);
      drawPlatform(ctx, 0, grassY, w, h - grassY);

      const headroom = h >= 300 ? 68 : 54;
      const s = Math.max(0.98, Math.min(1.82, (w - 48) / 145, (grassY - headroom) / 120));
      const kongW = 100 * s;
      const kongH = 120 * s;
      const kongX = Math.round((w - kongW) / 2);
      const kongY = Math.round(grassY - kongH);

      ctx.save();
      ctx.translate(kongX, kongY);
      ctx.scale(s, s);
      drawKong(ctx, 0, 0, false);
      ctx.restore();

      const barW = Math.min(w - 32, Math.max(168, Math.round(132 * s)));
      const barH = s >= 1.4 ? 10 : 8;
      const barX = Math.round((w - barW) / 2);
      const peakTopY = kongY - Math.round(15 * s);
      const barY = Math.max(20, peakTopY - barH - (h >= 300 ? 14 : 10));

      ctx.fillStyle = '#182234';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.fillStyle = '#22e622';
      ctx.fillRect(barX, barY, barW, barH);
      ctx.strokeStyle = '#070e1c';
      ctx.lineWidth = 1.5;
      ctx.strokeRect(barX, barY, barW, barH);

      ctx.font = s >= 1.4 ? '700 12px "Geist", system-ui, sans-serif' : '700 11px "Geist", system-ui, sans-serif';
      ctx.textBaseline = 'bottom';
      ctx.fillStyle = 'rgba(7, 14, 28, 0.88)';
      ctx.textAlign = 'left';
      ctx.fillText('KONG', barX + 1, barY - 3);
      ctx.textAlign = 'right';
      ctx.fillText('500/500 HP', barX + barW + 1, barY - 3);
      ctx.fillStyle = '#ffffff';
      ctx.textAlign = 'left';
      ctx.fillText('KONG', barX, barY - 4);
      ctx.textAlign = 'right';
      ctx.fillText('500/500 HP', barX + barW, barY - 4);
    } else if (kind === 'shop') {
      const grassY = Math.round(h * 0.74);
      const s = Math.min(0.48, (w - 14) / 100, (grassY - 14) / 110);
      ctx.save();
      ctx.translate(Math.round(w / 2 - 40 * s), Math.round(grassY - 80 * s));
      ctx.scale(s, s);
      drawShop(ctx, 0, 0, 80, 80);
      ctx.restore();
    }
  }

  function renderPortraits() {
    document.querySelectorAll('canvas[data-sprite]').forEach(drawSinglePortrait);
  }

  let currentLevelAshX = 100;
  let currentLevelFacing = true;
  let currentLevelTilt = 0;
  let currentAshPortraitSword = 'diamond';
  let currentPreviewEdition = 'se';

  window.AshLandingScene = {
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
    getLevelSurfaceY,
    setPreviewEdition(edition) {
      currentPreviewEdition = edition === 'standard' ? 'standard' : 'se';
      levelStaticCache = null;
      const levelCanvas = document.getElementById('levelStripCanvas');
      if (levelCanvas) {
        renderLevelStrip(levelCanvas, currentLevelAshX, currentLevelFacing, currentLevelTilt);
      }
      const ashCanvas = document.getElementById('ashPortraitCanvas');
      if (ashCanvas) {
        drawSinglePortrait(ashCanvas);
      }
    },
    updateLevelAsh(ashX, facingRight = true, strideTilt = 0) {
      currentLevelAshX = ashX;
      currentLevelFacing = facingRight;
      currentLevelTilt = strideTilt;
      const levelCanvas = document.getElementById('levelStripCanvas');
      if (levelCanvas) {
        renderLevelStrip(levelCanvas, ashX, facingRight, strideTilt);
      }
    },
    updateAshSword(swordKey) {
      currentAshPortraitSword = SWORDS[swordKey] ? swordKey : 'wooden';
      const ashCanvas = document.getElementById('ashPortraitCanvas');
      if (ashCanvas) {
        drawSinglePortrait(ashCanvas);
      }
    },
    getSurfaceY: getLevelSurfaceY,
    init() {
      const levelCanvas = document.getElementById('levelStripCanvas');

      const drawAll = () => {
        if (levelCanvas) renderLevelStrip(levelCanvas, currentLevelAshX, currentLevelFacing, currentLevelTilt);
        renderPortraits();
      };

      drawAll();

      let resizeRaf = 0;
      const scheduleRedraw = () => {
        if (resizeRaf) return;
        resizeRaf = requestAnimationFrame(() => {
          resizeRaf = 0;
          drawAll();
        });
      };
      window.addEventListener('resize', scheduleRedraw);
    }
  };
})();
