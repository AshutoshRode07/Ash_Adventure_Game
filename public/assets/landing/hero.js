(function (root) {
  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function easeOutCubic(t) {
    const u = clamp(t, 0, 1);
    return 1 - Math.pow(1 - u, 3);
  }

  function evalHillFactor(wx) {
    return 100 + Math.sin(wx / 200) * 50 + Math.sin(wx / 100) * 30;
  }

  function computeHeroLayout(viewW, viewH) {
    const w = Math.max(300, viewW);
    const h = Math.max(300, viewH);
    const isPhonePortrait = w < 768 && h >= w;
    const isShortLandscape = h < 520;

    if (isPhonePortrait) {
      const groundY = Math.round(h * 0.875);
      const kongScale = clamp(Math.min((h * 0.40) / 135, (w * 0.54) / 120), 1.32, 2.2);
      const kongCenterX = Math.round(w * 0.77);
      const kongBottomY = Math.round(h * 0.89);
      const kongTopY = kongBottomY - 120 * kongScale;

      const ashScale = clamp(Math.min((h * 0.27) / 82, (w * 0.44) / 72), 1.55, 2.6);
      const ashCenterX = Math.round(w * 0.23);

      const fgScale = clamp(w / 290, 1.15, 1.7);
      const farBaseY = Math.round(h * 0.91);
      const farWxStart = 660;
      const farWxSpan = 880;
      const farKongWx = farWxStart + (kongCenterX / w) * farWxSpan;
      const kongLowerThirdY = kongBottomY - 40 * kongScale;
      const farHeightScale = Math.max(0.35, (farBaseY - kongLowerThirdY) / evalHillFactor(farKongWx));

      const nearBaseY = Math.round(h * 0.89);
      const nearWxStart = 20;
      const nearWxSpan = 760;
      const nearHeightScale = Math.max(0.22, (h * 0.072) / 169);

      return {
        mode: 'phone-portrait',
        viewW: w,
        viewH: h,
        groundY,
        fgScale,
        showShop: false,
        sunX: Math.round(w * 0.80),
        sunY: Math.round(h >= 720 ? h * 0.54 : h * 0.44),
        sunScale: clamp(w / 520, 0.62, 0.82),
        kongCenterX,
        kongTopY,
        kongBottomY,
        kongScale,
        farBaseY,
        farWxStart,
        farWxSpan,
        farHeightScale,
        nearBaseY,
        nearWxStart,
        nearWxSpan,
        nearHeightScale,
        ashCenterX,
        ashScale,
        shopCenterX: 0,
        shopScale: 1,
        bridgeLeft: 0,
        bridgeRight: 0,
        bridgeY: groundY
      };
    }

    if (isShortLandscape) {
      const groundY = Math.round(h * 0.87);
      const kongScale = clamp((h * 0.50) / 135, 1.15, 1.85);
      const kongCenterX = Math.round(w * 0.82);
      const kongBottomY = Math.round(h * 0.895);
      const kongTopY = kongBottomY - 120 * kongScale;

      const ashScale = clamp((h * 0.28) / 82, 1.05, 1.6);
      const ashCenterX = Math.round(w * 0.55);

      const fgScale = clamp(h / 360, 0.95, 1.3);
      const farBaseY = Math.round(h * 0.92);
      const farWxStart = 700;
      const farWxSpan = 850;
      const farKongWx = farWxStart + (kongCenterX / w) * farWxSpan;
      const kongLowerThirdY = kongBottomY - 40 * kongScale;
      const farHeightScale = Math.max(0.3, (farBaseY - kongLowerThirdY) / evalHillFactor(farKongWx));

      const nearBaseY = Math.round(h * 0.895);
      const nearWxStart = 50;
      const nearWxSpan = 640;
      const nearHeightScale = Math.max(0.2, (h * 0.085) / 169);

      return {
        mode: 'short-landscape',
        viewW: w,
        viewH: h,
        groundY,
        fgScale,
        showShop: false,
        sunX: Math.round(w * 0.62),
        sunY: Math.round(Math.max(76, h * 0.22)),
        sunScale: clamp(h / 540, 0.58, 0.8),
        kongCenterX,
        kongTopY,
        kongBottomY,
        kongScale,
        farBaseY,
        farWxStart,
        farWxSpan,
        farHeightScale,
        nearBaseY,
        nearWxStart,
        nearWxSpan,
        nearHeightScale,
        ashCenterX,
        ashScale,
        shopCenterX: 0,
        shopScale: 1,
        bridgeLeft: 0,
        bridgeRight: 0,
        bridgeY: groundY
      };
    }

    // Desktop layout
    const groundY = Math.round(h * 0.86);
    const kongScale = clamp((h * 0.50) / 135, 1.9, 3.8);
    const kongCenterX = Math.round(w * 0.82);
    const kongBottomY = Math.round(h * 0.89);
    const kongTopY = kongBottomY - 120 * kongScale;

    const ashScale = clamp((h * 0.26) / 82, 1.75, 3.2);
    const ashCenterX = Math.round(w * 0.46);

    const fgScale = clamp(h / 500, 1.25, 2.0);
    const shopCenterX = Math.round(w * 0.62);
    const ashRightEdge = ashCenterX + 38 * ashScale;
    const maxShopHalf = Math.max(44, shopCenterX - ashRightEdge - 10);
    const shopScale = clamp(Math.min(fgScale, (w * 0.14) / 80, maxShopHalf / 46), 1.05, 1.85);
    const bridgeW = Math.round(160 * shopScale);
    const bridgeLeft = Math.max(Math.round(ashCenterX + 30 * ashScale), Math.round(shopCenterX - bridgeW / 2));
    const bridgeRight = Math.min(Math.round(w * 0.76), Math.round(shopCenterX + bridgeW / 2));
    const bridgeY = Math.round(groundY - 8 * fgScale);
    const showShop = true;

    const farBaseY = Math.round(h * 0.92);
    const farWxStart = 700;
    const farWxSpan = 850;
    const farKongWx = farWxStart + (kongCenterX / w) * farWxSpan;
    const kongLowerThirdY = kongBottomY - 40 * kongScale;
    const farHeightScale = Math.max(0.35, (farBaseY - kongLowerThirdY) / evalHillFactor(farKongWx));

    const nearBaseY = Math.round(h * 0.89);
    const nearWxStart = 20;
    const nearWxSpan = 780;
    const nearHeightScale = Math.max(0.28, (h * 0.095) / 169);

    return {
      mode: 'desktop',
      viewW: w,
      viewH: h,
      groundY,
      fgScale,
      showShop,
      sunX: Math.round(w * 0.67),
      sunY: Math.round(clamp(h * 0.17, 94, 166)),
      sunScale: clamp(h / 760, 0.72, 1.15),
      kongCenterX,
      kongTopY,
      kongBottomY,
      kongScale,
      farBaseY,
      farWxStart,
      farWxSpan,
      farHeightScale,
      nearBaseY,
      nearWxStart,
      nearWxSpan,
      nearHeightScale,
      ashCenterX,
      ashScale,
      shopCenterX,
      shopScale,
      bridgeLeft,
      bridgeRight,
      bridgeY
    };
  }

  const HeroMath = {
    computeHeroLayout,
    evalHillFactor
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = HeroMath;
  }

  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return;
  }

  root.AshHeroMath = HeroMath;

  function initHeroCanvas() {
    const heroSection = document.getElementById('heroSection');
    const canvas = document.getElementById('heroCanvas');
    const scene = window.AshLandingScene;
    if (!heroSection || !canvas || !scene) return;

    const {
      drawSkyAndSun,
      drawHills,
      drawPlatform,
      drawBridge,
      drawShop,
      drawAsh,
      drawKong,
      drawSeAsh
    } = scene;

    if (!drawSkyAndSun || !drawHills || !drawPlatform || !drawBridge || !drawShop || !drawAsh || !drawKong || !drawSeAsh) {
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const reducedQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const finePointerQuery = window.matchMedia('(pointer: fine)');

    let viewW = Math.max(300, heroSection.clientWidth || window.innerWidth);
    let viewH = Math.max(300, heroSection.clientHeight || window.innerHeight);
    let dpr = 1;
    let layout = computeHeroLayout(viewW, viewH);

    // Pre-rendered opaque lighter far hill built strictly with scene.drawHills
    const farHillCache = document.createElement('canvas');
    let farCacheKey = '';

    function ensureFarHillCache() {
      const padX = 16;
      const cacheW = Math.ceil((viewW + padX * 2) * dpr);
      const cacheH = Math.ceil((viewH + 32) * dpr);
      const key = `${cacheW}x${cacheH}:${layout.farBaseY}:${layout.farHeightScale.toFixed(3)}`;
      if (farCacheKey === key) return;
      farCacheKey = key;

      farHillCache.width = Math.max(1, cacheW);
      farHillCache.height = Math.max(1, cacheH);
      const fctx = farHillCache.getContext('2d');
      if (!fctx) return;

      fctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      fctx.clearRect(0, 0, viewW + padX * 2, viewH + 32);

      const scaleX = viewW / layout.farWxSpan;
      fctx.save();
      fctx.translate(padX, 0);
      fctx.scale(scaleX, 1);
      fctx.translate(-layout.farWxStart, 0);
      drawHills(
        fctx,
        layout.farWxStart - 30 / scaleX,
        layout.farWxSpan + 60 / scaleX,
        layout.farBaseY,
        viewH + 32,
        layout.farHeightScale
      );
      fctx.restore();

      fctx.save();
      fctx.setTransform(1, 0, 0, 1, 0, 0);
      fctx.globalCompositeOperation = 'source-atop';
      fctx.fillStyle = 'rgba(210, 238, 255, 0.44)';
      fctx.fillRect(0, 0, farHillCache.width, farHillCache.height);
      fctx.restore();
    }

    function syncCanvasSize() {
      viewW = Math.max(300, heroSection.clientWidth || window.innerWidth);
      viewH = Math.max(300, heroSection.clientHeight || window.innerHeight);
      const dprCap = viewW < 700 ? 1.5 : 2;
      dpr = Math.min(window.devicePixelRatio || 1, dprCap);
      const targetW = Math.round(viewW * dpr);
      const targetH = Math.round(viewH * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      layout = computeHeroLayout(viewW, viewH);
      ensureFarHillCache();
    }

    let currentEdition = 'se';
    let rayPhase = 0.2;
    let entranceElapsed = reducedQuery.matches ? 1 : 0;
    const ENTRANCE_DURATION = 0.48;

    const SWING_DURATION = 0.24;
    let swingElapsed = -1;
    let swingCount = 0;

    let targetShiftX = 0;
    let targetShiftY = 0;
    let curShiftX = 0;
    let curShiftY = 0;

    let heroOpacity = 1;
    let heroPaused = false;
    let needsResizeSync = false;
    let rafId = 0;
    let lastTime = 0;
    let lastRenderNow = 0;

    function renderHeroAshCardPortraits() {
      const canvases = document.querySelectorAll('canvas[data-ash-card-portrait]');
      const winW = Math.max(300, window.innerWidth || viewW);
      const cardDpr = Math.min(window.devicePixelRatio || 1, winW < 700 ? 1.5 : 2);
      canvases.forEach((pCanvas) => {
        const rect = pCanvas.getBoundingClientRect();
        const size = Math.max(36, Math.round(pCanvas.clientWidth || rect.width || 56));
        const targetW = Math.round(size * cardDpr);
        const targetH = Math.round(size * cardDpr);
        if (pCanvas.width !== targetW || pCanvas.height !== targetH) {
          pCanvas.width = targetW;
          pCanvas.height = targetH;
        }
        const pctx = pCanvas.getContext('2d');
        if (!pctx) return;
        pctx.setTransform(cardDpr, 0, 0, cardDpr, 0, 0);
        pctx.clearRect(0, 0, size, size);

        const edition = pCanvas.getAttribute('data-ash-card-portrait');
        const spriteScale = size / 90;
        pctx.save();
        pctx.translate(size * 0.48, size * 0.675);
        pctx.scale(spriteScale, spriteScale);
        if (edition === 'standard') {
          drawAsh(pctx, -20, -30, true, 'wooden');
        } else {
          drawSeAsh(pctx, -20, -30, true);
        }
        pctx.restore();
      });
    }

    function drawHero() {
      ensureFarHillCache();
      const reduced = reducedQuery.matches;
      const enterT = reduced ? 1 : easeOutCubic(entranceElapsed / ENTRANCE_DURATION);
      const riseOffset = (1 - enterT) * 14;

      const shiftX = reduced ? 0 : clamp(curShiftX, -6, 6);
      const shiftY = reduced ? 0 : clamp(curShiftY, -4, 4);

      ctx.clearRect(0, 0, viewW, viewH);

      // 1. Sky and sun (with subtle ray phase + pointer shift <= 2px)
      drawSkyAndSun(
        ctx,
        viewW,
        viewH,
        layout.sunX + shiftX * 0.25,
        layout.sunY + shiftY * 0.25,
        rayPhase,
        layout.sunScale
      );

      // 2. Kong (health bar off) with his lower third behind a lighter far hill
      ctx.save();
      ctx.translate(
        layout.kongCenterX + shiftX * 0.38,
        layout.kongTopY + riseOffset * 0.45 + shiftY * 0.35
      );
      ctx.scale(layout.kongScale, layout.kongScale);
      drawKong(ctx, -50, 0, false);
      ctx.restore();

      // Lighter far hill (opaque, built strictly with drawHills)
      ctx.drawImage(
        farHillCache,
        0,
        0,
        farHillCache.width,
        farHillCache.height,
        -16 + shiftX * 0.5,
        riseOffset * 0.3 + shiftY * 0.4,
        viewW + 32,
        viewH + 32
      );

      // 3. Darker near hill (direct drawHills)
      const nearScaleX = viewW / layout.nearWxSpan;
      ctx.save();
      ctx.translate(shiftX * 0.7, riseOffset * 0.5 + shiftY * 0.55);
      ctx.scale(nearScaleX, 1);
      ctx.translate(-layout.nearWxStart, 0);
      drawHills(
        ctx,
        layout.nearWxStart - 30 / nearScaleX,
        layout.nearWxSpan + 60 / nearScaleX,
        layout.nearBaseY,
        viewH + 32,
        layout.nearHeightScale
      );
      ctx.restore();

      // 4. Grass and soil
      const fgDx = shiftX * 0.9;
      const fgDy = riseOffset * 0.75 + shiftY * 0.75;
      const platHWorld = Math.ceil((viewH + 40 - layout.groundY) / layout.fgScale);

      ctx.save();
      ctx.translate(fgDx, layout.groundY + fgDy);
      ctx.scale(layout.fgScale, layout.fgScale);
      if (layout.showShop) {
        const leftW = Math.ceil((layout.bridgeLeft + 24) / layout.fgScale);
        drawPlatform(ctx, -20, 0, leftW, platHWorld);

        const rightX = Math.floor(layout.bridgeRight / layout.fgScale);
        const rightW = Math.ceil((viewW + 32 - layout.bridgeRight) / layout.fgScale);
        drawPlatform(ctx, rightX, 0, rightW, platHWorld);
      } else {
        const fullW = Math.ceil((viewW + 48) / layout.fgScale);
        drawPlatform(ctx, -20, 0, fullW, platHWorld);
      }
      ctx.restore();

      // 5. Bridge and shop (when space permits without overlap)
      if (layout.showShop) {
        const bridgeSpan = layout.bridgeRight - layout.bridgeLeft;
        const bridgeWWorld = bridgeSpan / layout.shopScale;
        const bridgeYOffset = (layout.bridgeY - layout.groundY) / layout.shopScale;

        ctx.save();
        ctx.translate(layout.bridgeLeft + fgDx, layout.groundY + fgDy);
        ctx.scale(layout.shopScale, layout.shopScale);
        drawBridge(ctx, 0, bridgeYOffset, bridgeWWorld, 20);
        const shopLeftWorld = (layout.shopCenterX - layout.bridgeLeft) / layout.shopScale - 40;
        drawShop(ctx, shopLeftWorld, bridgeYOffset - 76, 80, 80);
        ctx.restore();
      }

      // 6. Ash (foreground, using SE or Standard drawing function from AshLandingScene)
      const ashDx = shiftX;
      const ashDy = riseOffset + shiftY * 0.85;
      const isSe = currentEdition !== 'standard';

      ctx.save();
      ctx.translate(layout.ashCenterX + ashDx, layout.groundY + ashDy);
      ctx.scale(layout.ashScale, layout.ashScale);
      if (isSe) {
        drawSeAsh(ctx, -20, -56, true);
      } else {
        drawAsh(ctx, -20, -50, true, 'wooden');
      }

      if (!reduced && swingElapsed >= 0 && swingElapsed < SWING_DURATION) {
        const p = clamp(swingElapsed / SWING_DURATION, 0, 1);
        const startAngle = -Math.PI / 3;
        const endAngle = startAngle + (Math.PI * 2 / 3) * Math.min(1, p * 1.35);
        const alpha = p < 0.7 ? 1 : Math.max(0, 1 - (p - 0.7) / 0.3);
        ctx.save();
        ctx.translate(0, isSe ? -26 : -20);
        ctx.globalAlpha = alpha;
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.beginPath();
        ctx.arc(25, -20, 30, startAngle, endAngle);
        ctx.stroke();
        ctx.restore();
      }
      ctx.restore();
    }

    function stopLoop() {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      lastTime = 0;
      lastRenderNow = 0;
    }

    function updateVisibilityState() {
      const heroH = Math.max(300, heroSection.offsetHeight || viewH);
      const fadeEnd = Math.max(1, heroH * 0.5);
      const scrollY = Math.max(0, window.scrollY || window.pageYOffset || 0);
      const showHero = scrollY <= 12;

      heroOpacity = showHero ? 1 : clamp(1 - scrollY / fadeEnd, 0, 1);

      const shouldPauseHero = !showHero;
      const shouldPauseWorld = showHero;

      if (shouldPauseHero) {
        if (!heroPaused) {
          heroPaused = true;
          canvas.setAttribute('data-hero-paused', 'true');
          stopLoop();
        }
        if (needsResizeSync) {
          canvas.style.opacity = '0';
          canvas.style.visibility = 'hidden';
        } else {
          canvas.style.opacity = heroOpacity.toFixed(4);
          canvas.style.visibility = heroOpacity <= 0.001 ? 'hidden' : 'visible';
        }
        canvas.setAttribute('data-hero-opacity', heroOpacity.toFixed(2));
        if (root.AshWorldPreview?.setPaused) {
          root.AshWorldPreview.setPaused(shouldPauseWorld);
        }
      } else {
        if (root.AshWorldPreview?.setPaused) {
          root.AshWorldPreview.setPaused(shouldPauseWorld);
        }
        if (needsResizeSync) {
          needsResizeSync = false;
          syncCanvasSize();
        }
        canvas.style.opacity = '1';
        canvas.style.visibility = 'visible';
        canvas.setAttribute('data-hero-opacity', '1.00');
        if (heroPaused) {
          heroPaused = false;
          canvas.setAttribute('data-hero-paused', 'false');
          drawHero();
          syncMotionMode();
        } else {
          canvas.setAttribute('data-hero-paused', 'false');
        }
      }
    }

    function tick(now) {
      rafId = 0;
      if (reducedQuery.matches || document.hidden || heroPaused) return;
      if (!lastTime) {
        lastTime = now;
        lastRenderNow = now;
      }
      const swinging = swingElapsed >= 0 && swingElapsed < SWING_DURATION;
      const settling = (
        swinging ||
        entranceElapsed < ENTRANCE_DURATION ||
        Math.abs(targetShiftX - curShiftX) > 0.05 ||
        Math.abs(targetShiftY - curShiftY) > 0.05
      );
      if (settling) {
        if ((now - lastRenderNow) < 15) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        lastRenderNow = now;
      } else {
        const IDLE_FRAME_MS = 1000 / 30;
        if ((now - lastRenderNow) < 32.5) {
          rafId = requestAnimationFrame(tick);
          return;
        }
        lastRenderNow = (now - lastRenderNow) > (IDLE_FRAME_MS * 2)
          ? now
          : lastRenderNow + IDLE_FRAME_MS;
      }
      const dtSec = Math.min(0.1, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      if (entranceElapsed < ENTRANCE_DURATION) {
        entranceElapsed = Math.min(ENTRANCE_DURATION, entranceElapsed + dtSec);
      }
      if (swingElapsed >= 0) {
        swingElapsed += dtSec;
        if (swingElapsed >= SWING_DURATION) {
          swingElapsed = -1;
          canvas.setAttribute('data-swing-active', 'false');
        }
      }
      rayPhase = (rayPhase + dtSec / 7) % (Math.PI * 2);

      const lerp = 1 - Math.exp(-9 * dtSec);
      curShiftX += (targetShiftX - curShiftX) * lerp;
      curShiftY += (targetShiftY - curShiftY) * lerp;

      drawHero();
      rafId = requestAnimationFrame(tick);
    }

    function syncMotionMode() {
      if (reducedQuery.matches) {
        stopLoop();
        entranceElapsed = ENTRANCE_DURATION;
        swingElapsed = -1;
        canvas.setAttribute('data-swing-active', 'false');
        rayPhase = 0.2;
        curShiftX = 0;
        curShiftY = 0;
        targetShiftX = 0;
        targetShiftY = 0;
        if (!heroPaused) {
          drawHero();
        }
        return;
      }
      if (!document.hidden && !heroPaused && !rafId) {
        lastTime = 0;
        lastRenderNow = 0;
        rafId = requestAnimationFrame(tick);
      } else if (document.hidden || heroPaused) {
        stopLoop();
      }
    }

    function triggerSwordSwing() {
      if (reducedQuery.matches || document.hidden || heroPaused) {
        return false;
      }
      swingElapsed = 0;
      swingCount += 1;
      canvas.setAttribute('data-swing-active', 'true');
      canvas.setAttribute('data-swing-count', String(swingCount));
      drawHero();
      syncMotionMode();
      return true;
    }

    root.AshHeroPreview = {
      getEdition() {
        return currentEdition;
      },
      setEdition(nextEdition) {
        const normalized = nextEdition === 'standard' ? 'standard' : 'se';
        if (currentEdition === normalized) return currentEdition;
        currentEdition = normalized;
        canvas.setAttribute('data-edition', currentEdition);
        if (!heroPaused) {
          drawHero();
        }
        return currentEdition;
      },
      triggerSwordSwing,
      isSwinging() {
        return !reducedQuery.matches && swingElapsed >= 0 && swingElapsed < SWING_DURATION;
      },
      isPaused() {
        return heroPaused;
      }
    };

    canvas.setAttribute('data-edition', currentEdition);
    canvas.setAttribute('data-swing-active', 'false');
    canvas.setAttribute('data-swing-count', '0');
    syncCanvasSize();
    renderHeroAshCardPortraits();
    updateVisibilityState();
    if (!heroPaused) {
      drawHero();
    }
    syncMotionMode();

    let resizeTimer = 0;
    function handleHeroResize() {
      renderHeroAshCardPortraits();
      updateVisibilityState();
      if (!heroPaused) {
        needsResizeSync = false;
        syncCanvasSize();
        drawHero();
      } else {
        needsResizeSync = true;
        canvas.style.opacity = '0';
        canvas.style.visibility = 'hidden';
      }
    }

    window.addEventListener('resize', () => {
      handleHeroResize();
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        resizeTimer = 0;
        handleHeroResize();
      }, 150);
    });

    window.addEventListener('scroll', updateVisibilityState, { passive: true });

    window.addEventListener(
      'pointermove',
      (e) => {
        if (reducedQuery.matches || !finePointerQuery.matches || heroPaused || e.pointerType !== 'mouse') {
          return;
        }
        const nx = clamp((e.clientX / Math.max(1, viewW)) * 2 - 1, -1, 1);
        const ny = clamp((e.clientY / Math.max(1, viewH)) * 2 - 1, -1, 1);
        targetShiftX = nx * 6;
        targetShiftY = ny * 4;
      },
      { passive: true }
    );

    window.addEventListener(
      'pointerleave',
      () => {
        targetShiftX = 0;
        targetShiftY = 0;
      },
      { passive: true }
    );

    document.addEventListener('visibilitychange', syncMotionMode);
    reducedQuery.addEventListener('change', syncMotionMode);
  }

  document.addEventListener('DOMContentLoaded', initHeroCanvas);
})(typeof window !== 'undefined' ? window : globalThis);
