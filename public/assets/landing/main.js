document.addEventListener('DOMContentLoaded', () => {
  if (window.AshLandingScene) {
    window.AshLandingScene.init();
  }

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

  // 0. Edition Preview HUD (defaults to SE on every load/reload, updates landing preview only)
  const worldHud = document.getElementById('worldHud');
  const hudHpValue = document.getElementById('hudHpValue');
  const hudCoinsValue = document.getElementById('hudCoinsValue');
  const hudSwordValue = document.getElementById('hudSwordValue');
  const hudArmorValue = document.getElementById('hudArmorValue');
  const hudSwitchButtons = Array.from(document.querySelectorAll('.hud-switch-btn[data-edition]'));
  const ashCards = Array.from(document.querySelectorAll('.ash-card[data-edition]'));
  const ashCardRadios = Array.from(document.querySelectorAll('.ash-card-select[role="radio"][data-edition]'));
  const touchOpenSelectedLink = document.getElementById('touchOpenSelectedLink');
  const ashEnemyCard = document.getElementById('ashEnemyCard');
  const ashCastEditionBadge = document.getElementById('ashCastEditionBadge');
  const ashCastEditionMeta = document.getElementById('ashCastEditionMeta');
  const editionCols = Array.from(document.querySelectorAll('.edition-col[data-edition]'));
  const editionPreviewBtns = Array.from(document.querySelectorAll('.edition-preview-btn[data-edition-preview]'));
  const editionPortraitCanvases = Array.from(document.querySelectorAll('canvas[data-edition-portrait]'));
  const shopSwordSlots = Array.from(document.querySelectorAll('.shop-sword-slot[data-sword]'));

  const renderEditionPortraits = () => {
    const drawAsh = window.AshLandingScene?.drawAsh;
    const drawSeAsh = window.AshLandingScene?.drawSeAsh;
    if (editionPortraitCanvases.length === 0 || typeof drawAsh !== 'function') return;

    const vw = window.innerWidth || document.documentElement.clientWidth || 1024;
    const dpr = Math.min(window.devicePixelRatio || 1, vw < 700 ? 1.5 : 2);
    editionPortraitCanvases.forEach((canvas) => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(72, Math.round(canvas.clientWidth || rect.width || canvas.width || 112));
      const h = Math.max(64, Math.round(canvas.clientHeight || rect.height || canvas.height || 92));
      const targetW = Math.round(w * dpr);
      const targetH = Math.round(h * dpr);
      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }
      const ctx = canvas.getContext('2d');
      if (!ctx) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      const edition = canvas.getAttribute('data-edition-portrait');
      const grassY = Math.round(h * 0.74);
      if (edition === 'se' && typeof drawSeAsh === 'function') {
        const s = Math.min(1.0, (grassY - 6) / 84, (w - 12) / 80);
        ctx.save();
        ctx.translate(Math.round(w / 2 - 22.5 * s), Math.round(grassY - 56 * s));
        ctx.scale(s, s);
        drawSeAsh(ctx, 0, 0, true);
        ctx.restore();
      } else {
        const s = Math.min(1.0, (grassY - 10) / 78);
        ctx.save();
        ctx.translate(Math.round(w / 2 - 20 * s), Math.round(grassY - 50 * s));
        ctx.scale(s, s);
        drawAsh(ctx, 0, 0, true, 'wooden');
        ctx.restore();
      }
    });
  };

  renderEditionPortraits();
  window.addEventListener('resize', renderEditionPortraits, { passive: true });

  const FALLBACK_EDITION_PRESETS = {
    se: { id: 'se', hp: 1000, coinsText: '9,999', swordFullName: 'Diamond Sword', armorLabel: 'Full Diamond' },
    standard: { id: 'standard', hp: 100, coinsText: '0', swordFullName: 'Wooden Sword', armorLabel: 'None' }
  };

  const applyPreviewEdition = (editionKey) => {
    const preset = window.AshWorldMath?.getEditionConfig
      ? window.AshWorldMath.getEditionConfig(editionKey)
      : (editionKey === 'standard' ? FALLBACK_EDITION_PRESETS.standard : FALLBACK_EDITION_PRESETS.se);

    if (hudHpValue) hudHpValue.textContent = Number(preset.hp).toLocaleString('en-US');
    if (hudCoinsValue) hudCoinsValue.textContent = preset.coinsText;
    if (hudSwordValue) hudSwordValue.textContent = preset.swordFullName;
    if (hudArmorValue) hudArmorValue.textContent = preset.armorLabel;

    if (worldHud) {
      worldHud.classList.toggle('is-se', preset.id === 'se');
      worldHud.classList.toggle('is-standard', preset.id === 'standard');
      worldHud.setAttribute('data-edition', preset.id);
    }

    hudSwitchButtons.forEach((btn) => {
      const active = btn.getAttribute('data-edition') === preset.id;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    ashCards.forEach((card) => {
      const active = card.getAttribute('data-edition') === preset.id;
      card.classList.toggle('is-selected', active);
    });

    ashCardRadios.forEach((radio) => {
      const active = radio.getAttribute('data-edition') === preset.id;
      radio.setAttribute('aria-checked', active ? 'true' : 'false');
      radio.setAttribute('tabindex', active ? '0' : '-1');
    });

    if (touchOpenSelectedLink) {
      const isStandard = preset.id === 'standard';
      touchOpenSelectedLink.setAttribute('href', isStandard ? '/standard/' : '/se-edition/');
      touchOpenSelectedLink.classList.toggle('se-link', !isStandard);
      touchOpenSelectedLink.setAttribute(
        'aria-label',
        isStandard ? 'Open Standard Edition anyway' : 'Open SE Edition anyway'
      );
    }

    if (ashEnemyCard) {
      const isSe = preset.id === 'se';
      ashEnemyCard.classList.toggle('is-se', isSe);
      ashEnemyCard.classList.toggle('is-standard', !isSe);
      ashEnemyCard.setAttribute('data-edition', preset.id);
      if (ashCastEditionBadge) {
        ashCastEditionBadge.textContent = isSe ? 'SE Edition' : 'Standard Edition';
      }
      if (ashCastEditionMeta) {
        ashCastEditionMeta.textContent = isSe
          ? '1,000 HP · Diamond Sword · Full Diamond'
          : '100 HP · Wooden Sword · No Armour';
      }
    }

    editionCols.forEach((col) => {
      const active = col.getAttribute('data-edition') === preset.id;
      col.classList.toggle('is-selected', active);
    });

    editionPreviewBtns.forEach((btn) => {
      const active = btn.getAttribute('data-edition-preview') === preset.id;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });

    window.AshWorldPreview?.setEdition(preset.id);
    window.AshHeroPreview?.setEdition(preset.id);
    window.AshLandingScene?.setPreviewEdition?.(preset.id);

    const targetSword = preset.id === 'standard' ? 'wooden' : 'diamond';
    const targetRadio = document.querySelector(`input[name="enemy-sword"][value="${targetSword}"]`);
    if (targetRadio) {
      targetRadio.checked = true;
      targetRadio.dispatchEvent(new Event('change', { bubbles: true }));
    }
  };

  if (worldHud && hudSwitchButtons.length > 0) {
    hudSwitchButtons.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextEdition = btn.getAttribute('data-edition') || 'se';
        applyPreviewEdition(nextEdition);
      });
    });
  }

  if (editionPreviewBtns.length > 0) {
    editionPreviewBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextEdition = btn.getAttribute('data-edition-preview') || 'se';
        applyPreviewEdition(nextEdition);
      });
    });
  }

  let lastSwingAt = 0;
  const requestHeroSwordSwing = () => {
    if (reducedMotionQuery.matches) return;
    const now = performance.now();
    if (now - lastSwingAt < 80) return;
    lastSwingAt = now;
    window.AshHeroPreview?.triggerSwordSwing?.();
  };

  if (ashCardRadios.length > 0) {
    ashCardRadios.forEach((radio, index) => {
      radio.addEventListener('click', () => {
        const nextEdition = radio.getAttribute('data-edition') || 'se';
        applyPreviewEdition(nextEdition);
      });

      radio.addEventListener('keydown', (e) => {
        let nextIndex = null;
        if (e.key === 'ArrowRight' || e.key === 'ArrowDown') {
          nextIndex = (index + 1) % ashCardRadios.length;
        } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') {
          nextIndex = (index - 1 + ashCardRadios.length) % ashCardRadios.length;
        } else if (e.key === 'Home') {
          nextIndex = 0;
        } else if (e.key === 'End') {
          nextIndex = ashCardRadios.length - 1;
        }

        if (nextIndex !== null) {
          e.preventDefault();
          const nextRadio = ashCardRadios[nextIndex];
          const nextEdition = nextRadio.getAttribute('data-edition') || 'se';
          applyPreviewEdition(nextEdition);
          nextRadio.focus();
        }
      });
    });
  }

  if (ashCards.length > 0) {
    ashCards.forEach((card) => {
      card.addEventListener('mouseenter', requestHeroSwordSwing);
      card.addEventListener('focusin', requestHeroSwordSwing);
    });
  }

  // 1. Floating glass header state, active section clearing on Hero return, and header Play jump
  const siteHeader = document.getElementById('siteHeader');
  const heroSection = document.getElementById('heroSection');
  const navLinks = Array.from(document.querySelectorAll('#siteHeader nav a[data-section]'));
  const observedSections = ['the-level', 'enemies', 'armoury', 'editions', 'how-to-play', 'team']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActiveNav = (activeId) => {
    navLinks.forEach((link) => {
      const match = Boolean(activeId) && link.getAttribute('data-section') === activeId;
      link.classList.toggle('is-active', match);
      if (match) {
        link.setAttribute('aria-current', 'location');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  };

  const updateHeaderAndNavState = () => {
    const scrollY = window.scrollY || window.pageYOffset || 0;
    if (siteHeader) {
      siteHeader.classList.toggle('is-scrolled', scrollY > 60);
    }
    if (siteHeader && heroSection) {
      const heroRect = heroSection.getBoundingClientRect();
      siteHeader.classList.toggle('is-floating', heroRect.bottom <= 185);
      const heroOnScreen = heroRect.bottom > 96;
      siteHeader.classList.toggle('has-switch', !heroOnScreen);
      if (worldHud) {
        worldHud.hidden = heroOnScreen;
      }
    }

    if (observedSections.length === 0) return;

    const firstRect = observedSections[0].getBoundingClientRect();
    const anchorY = 185;
    if (firstRect.top > anchorY) {
      setActiveNav('');
      return;
    }

    let activeId = '';
    for (const sec of observedSections) {
      const rect = sec.getBoundingClientRect();
      if (rect.top <= anchorY) {
        activeId = sec.id;
      }
    }

    // Also highlight last section cleanly if near bottom of document
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 24) {
      activeId = observedSections[observedSections.length - 1].id;
    }

    setActiveNav(activeId);
  };

  if (heroSection || observedSections.length > 0) {
    let scrollTicking = false;
    const onScrollOrResize = () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        scrollTicking = false;
        updateHeaderAndNavState();
      });
    };
    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });
    updateHeaderAndNavState();
  }

  const headerPlayBtn = document.getElementById('headerPlayBtn');
  const coarseQueryForJump = window.matchMedia('(pointer: coarse)');
  if (headerPlayBtn) {
    headerPlayBtn.addEventListener('click', (e) => {
      const target = coarseQueryForJump.matches
        ? document.querySelector('#heroSection .hero-touch-line')
        : document.querySelector('#heroSection .hero-ash-picker');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({
          behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
          block: 'center'
        });
        const focusEl =
          target.querySelector('.ash-card-select[aria-checked="true"]') ||
          target.querySelector('a, button');
        if (focusEl) {
          setTimeout(() => focusEl.focus({ preventScroll: true }), reducedMotionQuery.matches ? 0 : 250);
        }
      }
    });
  }

  // 3. Single-run card rise-in reveal (16px frame rise + 60ms child stagger)
  const revealSections = Array.from(document.querySelectorAll('.reveal-section'));
  if (revealSections.length > 0 && !reducedMotionQuery.matches && 'IntersectionObserver' in window) {
    const pending = [];
    const vh = window.innerHeight || 900;

    revealSections.forEach((sec) => {
      const items = Array.from(sec.querySelectorAll('.reveal-item'));
      let delayStep = 0;
      items.forEach((item) => {
        if (item.hasAttribute('hidden') && item.classList.contains('shop-tabpanel')) {
          item.style.setProperty('--reveal-delay', '0ms');
          return;
        }
        item.style.setProperty('--reveal-delay', `${delayStep * 60}ms`);
        delayStep += 1;
      });

      const rect = sec.getBoundingClientRect();
      if (rect.top > vh * 0.94) {
        sec.classList.add('reveal-pending');
        pending.push(sec);
      } else {
        sec.classList.add('reveal-visible');
      }
    });

    if (pending.length > 0) {
      const revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.remove('reveal-pending');
              entry.target.classList.add('reveal-visible');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.01, rootMargin: '0px 0px -10px 0px' }
      );
      pending.forEach((sec) => revealObserver.observe(sec));

      reducedMotionQuery.addEventListener('change', () => {
        if (reducedMotionQuery.matches) {
          pending.forEach((sec) => {
            sec.classList.remove('reveal-pending');
            sec.classList.add('reveal-visible');
            sec.querySelectorAll('.reveal-item').forEach((item) => {
              item.style.removeProperty('--reveal-delay');
            });
            revealObserver.unobserve(sec);
          });
        }
      });
    }
  }

  // 4. Mobile navigation toggle
  const menuBtn = document.getElementById('menuToggle');
  const mobileMenu = document.getElementById('mobileMenu');

  if (menuBtn && mobileMenu) {
    const closeMenu = () => {
      mobileMenu.hidden = true;
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.textContent = 'Menu';
    };

    menuBtn.addEventListener('click', () => {
      const opening = mobileMenu.hidden;
      mobileMenu.hidden = !opening;
      menuBtn.setAttribute('aria-expanded', opening ? 'true' : 'false');
      menuBtn.textContent = opening ? 'Close' : 'Menu';
    });

    mobileMenu.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', closeMenu);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !mobileMenu.hidden) {
        closeMenu();
        menuBtn.focus();
      }
    });
  }

  // 5. Interactive level strip: walking Ash on scroll, edge fades, jump controls + real marker buttons
  const stripShell = document.getElementById('levelStripShell');
  const stripScroll = document.getElementById('levelStripScroll');
  const stripStage = document.getElementById('levelStripStage');
  const markers = Array.from(document.querySelectorAll('.level-marker'));
  const notePanel = document.getElementById('levelMarkerNote');
  const noteTitle = document.getElementById('markerNoteTitle');
  const noteFact = document.getElementById('markerNoteFact');
  const noteClose = document.getElementById('markerNoteClose');
  const backStartBtn = document.getElementById('levelBackStartBtn');
  const jumpShopBtn = document.getElementById('levelJumpShopBtn');
  const jumpKongBtn = document.getElementById('levelJumpKongBtn');
  const levelProgressBar = document.getElementById('levelProgressBar');

  if (stripScroll && stripStage) {
    let activeMarker = null;
    let lastAshX = 100;
    let facingRight = true;

    const getScrollAshX = () => {
      const maxScroll = Math.max(1, stripScroll.scrollWidth - stripScroll.clientWidth);
      const ratio = Math.max(0, Math.min(1, stripScroll.scrollLeft / maxScroll));
      return Math.round(100 + ratio * (1450 - 100));
    };

    const syncEdgeStates = () => {
      const maxScroll = Math.max(0, stripScroll.scrollWidth - stripScroll.clientWidth);
      const atStart = stripScroll.scrollLeft <= 6;
      const atEnd = stripScroll.scrollLeft >= maxScroll - 6;
      const progressRatio = maxScroll > 0 ? Math.max(0, Math.min(1, stripScroll.scrollLeft / maxScroll)) : 1;
      if (levelProgressBar) {
        levelProgressBar.style.width = `${(progressRatio * 100).toFixed(1)}%`;
      }
      if (stripShell) {
        stripShell.classList.toggle('can-scroll-left', !atStart && maxScroll > 6);
        stripShell.classList.toggle('can-scroll-right', !atEnd && maxScroll > 6);
      }
      if (backStartBtn) {
        backStartBtn.classList.toggle('is-at-edge', atStart);
      }
      if (jumpKongBtn) {
        jumpKongBtn.classList.toggle('is-at-edge', atEnd);
      }
    };

    const syncAshToScroll = () => {
      syncEdgeStates();
      if (!window.AshLandingScene) return;
      const reduced = reducedMotionQuery.matches;
      const targetX = getScrollAshX();
      if (targetX < lastAshX) facingRight = false;
      else if (targetX > lastAshX || targetX >= 1400) facingRight = true;

      const strideTilt = reduced ? 0 : Math.sin(targetX * 0.12) * 0.05;
      window.AshLandingScene.updateLevelAsh(targetX, facingRight, strideTilt);
      lastAshX = targetX;
    };

    let scrollIdleTimer = null;
    stripScroll.addEventListener(
      'scroll',
      () => {
        syncAshToScroll();
        if (!reducedMotionQuery.matches) {
          clearTimeout(scrollIdleTimer);
          scrollIdleTimer = setTimeout(() => {
            window.AshLandingScene?.updateLevelAsh(lastAshX, facingRight, 0);
          }, 120);
        }
      },
      { passive: true }
    );
    window.addEventListener('resize', syncEdgeStates, { passive: true });
    syncEdgeStates();

    const scrollMapToAshX = (targetAshX) => {
      const clampedX = Math.max(100, Math.min(1450, targetAshX));
      const maxScroll = Math.max(0, stripScroll.scrollWidth - stripScroll.clientWidth);
      const reduced = reducedMotionQuery.matches;
      const targetLeft = ((clampedX - 100) / (1450 - 100)) * maxScroll;
      facingRight = clampedX >= 1400 || clampedX >= lastAshX;

      stripScroll.scrollTo({
        left: targetLeft,
        behavior: reduced ? 'auto' : 'smooth'
      });

      if (reduced) {
        window.AshLandingScene?.updateLevelAsh(clampedX, facingRight, 0);
        lastAshX = clampedX;
        syncEdgeStates();
      }
    };

    if (backStartBtn) {
      backStartBtn.addEventListener('click', () => scrollMapToAshX(100));
    }

    if (jumpShopBtn) {
      jumpShopBtn.addEventListener('click', () => scrollMapToAshX(700));
    }

    if (jumpKongBtn) {
      jumpKongBtn.addEventListener('click', () => scrollMapToAshX(1450));
    }

    stripScroll.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
        if (document.activeElement && document.activeElement.classList.contains('level-marker')) {
          return;
        }
        e.preventDefault();
        const step = e.key === 'ArrowRight' ? 140 : -140;
        stripScroll.scrollBy({
          left: step,
          behavior: reducedMotionQuery.matches ? 'auto' : 'smooth'
        });
      }
    });

    let isDragging = false;
    let dragStartX = 0;
    let dragStartScroll = 0;
    stripScroll.addEventListener('pointerdown', (e) => {
      if (e.pointerType !== 'mouse' || e.button !== 0) return;
      if (e.target.closest('.level-marker')) return;
      isDragging = true;
      dragStartX = e.clientX;
      dragStartScroll = stripScroll.scrollLeft;
      stripScroll.classList.add('is-dragging');
    });

    window.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - dragStartX;
      stripScroll.scrollLeft = dragStartScroll - dx;
    });

    const stopDrag = () => {
      if (!isDragging) return;
      isDragging = false;
      stripScroll.classList.remove('is-dragging');
    };
    window.addEventListener('pointerup', stopDrag);
    window.addEventListener('pointercancel', stopDrag);

    const closeMarkerNote = (restoreFocus = false) => {
      if (activeMarker) {
        activeMarker.setAttribute('aria-expanded', 'false');
      }
      const prevMarker = activeMarker;
      activeMarker = null;
      if (notePanel) {
        notePanel.hidden = true;
      }
      if (restoreFocus && prevMarker) {
        prevMarker.focus();
      }
    };

    const openMarker = (btn) => {
      const wasSame = activeMarker === btn;
      closeMarkerNote(false);
      if (wasSame) return;

      activeMarker = btn;
      btn.setAttribute('aria-expanded', 'true');
      if (noteTitle) noteTitle.textContent = btn.getAttribute('data-title') || '';
      if (noteFact) noteFact.textContent = btn.getAttribute('data-fact') || '';
      if (notePanel) notePanel.hidden = false;

      const markerAshX = Math.max(100, Math.min(1450, Number(btn.getAttribute('data-ash-x')) || 100));
      const maxScroll = Math.max(0, stripScroll.scrollWidth - stripScroll.clientWidth);
      const targetScrollLeft = ((markerAshX - 100) / (1450 - 100)) * maxScroll;

      if (notePanel) {
        const markerLeftPct = parseFloat(btn.style.left) || 0;
        const markerXInStage = (markerLeftPct / 100) * stripStage.clientWidth;
        const markerXInView = markerXInStage - targetScrollLeft;
        notePanel.classList.toggle('is-align-right', markerXInView < stripScroll.clientWidth * 0.52);
      }

      const reduced = reducedMotionQuery.matches;
      facingRight = markerAshX >= lastAshX || markerAshX >= 1400;

      stripScroll.scrollTo({
        left: targetScrollLeft,
        behavior: reduced ? 'auto' : 'smooth'
      });

      if (reduced) {
        window.AshLandingScene?.updateLevelAsh(markerAshX, facingRight, 0);
        lastAshX = markerAshX;
        syncEdgeStates();
      }
    };

    markers.forEach((btn) => {
      btn.addEventListener('click', () => openMarker(btn));
    });

    if (noteClose) {
      noteClose.addEventListener('click', () => closeMarkerNote(true));
    }

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && activeMarker) {
        closeMarkerNote(true);
      }
    });
  }

  // 6. Sword hit estimator in Characters and enemies section
  const swordRadios = Array.from(document.querySelectorAll('input[name="enemy-sword"]'));
  const hitsSlime = document.getElementById('hitsSlime');
  const hitsWolf = document.getElementById('hitsWolf');
  const hitsKong = document.getElementById('hitsKong');
  const hitsSlimeBar = document.getElementById('hitsSlimeBar');
  const hitsWolfBar = document.getElementById('hitsWolfBar');
  const hitsKongBar = document.getElementById('hitsKongBar');
  const hitsKongSwordLabel = document.getElementById('hitsKongSwordLabel');
  const swordAnnouncement = document.getElementById('swordLiveAnnouncement');

  if (swordRadios.length > 0 && window.AshCombat) {
    const renderHitSegments = (barEl, hits) => {
      if (!barEl) return;
      const count = Math.max(1, Math.min(40, Math.round(hits) || 1));
      barEl.style.setProperty('--seg-count', String(count));
      if (barEl.childElementCount !== count) {
        const frag = document.createDocumentFragment();
        for (let i = 0; i < count; i += 1) {
          const seg = document.createElement('span');
          seg.className = 'hit-segment';
          frag.appendChild(seg);
        }
        barEl.replaceChildren(frag);
      }
    };

    const applySwordChoice = (swordKey, announce = true) => {
      const breakdown = window.AshCombat.getSwordBreakdown(swordKey);
      if (hitsSlime) hitsSlime.textContent = breakdown.slimeText;
      if (hitsWolf) hitsWolf.textContent = breakdown.wolfText;
      if (hitsKong) hitsKong.textContent = breakdown.kongText;
      renderHitSegments(hitsSlimeBar, breakdown.slimeHits);
      renderHitSegments(hitsWolfBar, breakdown.wolfHits);
      renderHitSegments(hitsKongBar, breakdown.kongHits);
      if (hitsKongSwordLabel) hitsKongSwordLabel.textContent = breakdown.sword.name;
      if (announce && swordAnnouncement) {
        swordAnnouncement.textContent = breakdown.announcement;
      }
      shopSwordSlots.forEach((slot) => {
        const selected = slot.getAttribute('data-sword') === breakdown.sword.key;
        slot.classList.toggle('is-selected', selected);
        slot.setAttribute('aria-pressed', selected ? 'true' : 'false');
      });
      window.AshLandingScene?.updateAshSword(breakdown.sword.key);
    };

    swordRadios.forEach((radio) => {
      const label = radio.closest('.sword-option');
      radio.addEventListener('change', () => {
        if (radio.checked) {
          applySwordChoice(radio.value, true);
        }
      });
      if (label) {
        radio.addEventListener('focus', () => label.classList.add('is-focused'));
        radio.addEventListener('blur', () => label.classList.remove('is-focused'));
      }
    });

    if (shopSwordSlots.length > 0) {
      shopSwordSlots.forEach((slot) => {
        slot.addEventListener('click', () => {
          const swordKey = slot.getAttribute('data-sword');
          const matchingRadio = swordRadios.find((radio) => radio.value === swordKey);
          if (matchingRadio) {
            matchingRadio.checked = true;
            matchingRadio.dispatchEvent(new Event('change', { bubbles: true }));
          }
        });
      });
    }

    const initialRadio = swordRadios.find((radio) => radio.checked);
    if (initialRadio) {
      applySwordChoice(initialRadio.value, false);
    }
  }

  if (worldHud && hudSwitchButtons.length > 0) {
    applyPreviewEdition('se');
  }

  // 7. Adventure Shop tabs with arrow-key navigation
  const shopTabs = Array.from(document.querySelectorAll('.shop-tab[role="tab"]'));
  if (shopTabs.length > 0) {
    const activateTab = (nextTab, moveFocus = false) => {
      shopTabs.forEach((tab) => {
        const selected = tab === nextTab;
        tab.setAttribute('aria-selected', selected ? 'true' : 'false');
        tab.setAttribute('tabindex', selected ? '0' : '-1');
        const panelId = tab.getAttribute('aria-controls');
        const panel = panelId ? document.getElementById(panelId) : null;
        if (panel) {
          panel.hidden = !selected;
        }
      });
      if (moveFocus) {
        nextTab.focus();
      }
    };

    shopTabs.forEach((tab, index) => {
      tab.addEventListener('click', () => activateTab(tab, false));

      tab.addEventListener('keydown', (e) => {
        let nextIndex = null;
        if (e.key === 'ArrowRight') {
          nextIndex = (index + 1) % shopTabs.length;
        } else if (e.key === 'ArrowLeft') {
          nextIndex = (index - 1 + shopTabs.length) % shopTabs.length;
        } else if (e.key === 'Home') {
          nextIndex = 0;
        } else if (e.key === 'End') {
          nextIndex = shopTabs.length - 1;
        }

        if (nextIndex !== null) {
          e.preventDefault();
          activateTab(shopTabs[nextIndex], true);
        }
      });
    });
  }

  // 8. Coarse pointer notice + Copy link button with selectable URL fallback
  const coarseQuery = window.matchMedia('(pointer: coarse)');
  const playActionGroups = Array.from(document.querySelectorAll('.play-action-group'));
  const touchNotices = Array.from(document.querySelectorAll('.touch-notice'));
  const touchSecondaryNotes = Array.from(document.querySelectorAll('.touch-secondary-note'));
  const getShareUrl = () => window.location.href.split('#')[0];

  const syncCoarsePointerState = () => {
    const isCoarse = coarseQuery.matches;
    playActionGroups.forEach((group) => {
      group.hidden = isCoarse;
    });
    touchNotices.forEach((notice) => {
      notice.hidden = !isCoarse;
    });
    touchSecondaryNotes.forEach((note) => {
      note.hidden = !isCoarse;
    });
  };

  syncCoarsePointerState();
  coarseQuery.addEventListener('change', syncCoarsePointerState);

  touchNotices.forEach((notice) => {
    const copyBtn = notice.querySelector('.touch-copy-btn');
    const fallbackBox = notice.querySelector('.touch-copy-fallback');
    const urlInput = notice.querySelector('.touch-url-input');
    let resetTimer = null;

    if (urlInput) {
      urlInput.value = getShareUrl();
      urlInput.addEventListener('focus', () => urlInput.select());
      urlInput.addEventListener('click', () => urlInput.select());
    }

    const showFallbackAddress = () => {
      const shareUrl = getShareUrl();
      if (urlInput) {
        urlInput.value = shareUrl;
      }
      if (fallbackBox) {
        fallbackBox.hidden = false;
      }
      if (urlInput) {
        urlInput.focus();
        urlInput.select();
        try {
          urlInput.setSelectionRange(0, shareUrl.length);
        } catch (_err) {
          // Ignore selection range errors on unsupported browsers
        }
      }
    };

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const shareUrl = getShareUrl();
        if (!navigator.clipboard || typeof navigator.clipboard.writeText !== 'function') {
          showFallbackAddress();
          return;
        }
        try {
          await navigator.clipboard.writeText(shareUrl);
          if (fallbackBox) {
            fallbackBox.hidden = true;
          }
          copyBtn.textContent = 'Link copied';
          clearTimeout(resetTimer);
          resetTimer = setTimeout(() => {
            copyBtn.textContent = 'Copy link';
          }, 2200);
        } catch (_err) {
          showFallbackAddress();
        }
      });
    }
  });

  // 9. How to play: light pressed game keys while #how-to-play is visible (never call preventDefault)
  const howToPlaySection = document.getElementById('how-to-play');
  const kbdKeys = Array.from(document.querySelectorAll('#how-to-play .kbd-key[data-key]'));
  const kbdLegendRows = Array.from(document.querySelectorAll('#how-to-play .keycap-list li[data-key-row]'));

  if (howToPlaySection && kbdKeys.length > 0) {
    const activeControlKeys = new Set();

    const isHowToPlayVisible = () => {
      const rect = howToPlaySection.getBoundingClientRect();
      const vh = window.innerHeight || document.documentElement.clientHeight || 900;
      return rect.bottom > 0 && rect.top < vh;
    };

    const resolveControlKey = (e) => {
      if (e.code === 'Space' || e.key === ' ') return 'space';
      const lower = typeof e.key === 'string' ? e.key.toLowerCase() : '';
      if (e.code === 'KeyA' || lower === 'a') return 'a';
      if (e.code === 'KeyD' || lower === 'd') return 'd';
      if (e.code === 'KeyE' || lower === 'e') return 'e';
      if (e.code === 'KeyH' || lower === 'h') return 'h';
      return null;
    };

    const syncKeyVisuals = () => {
      kbdKeys.forEach((el) => {
        const key = el.getAttribute('data-key');
        el.classList.toggle('is-pressed', Boolean(key) && activeControlKeys.has(key));
      });
      kbdLegendRows.forEach((row) => {
        const key = row.getAttribute('data-key-row');
        row.classList.toggle('is-pressed', Boolean(key) && activeControlKeys.has(key));
      });
    };

    const clearPressedKeys = () => {
      if (activeControlKeys.size === 0) return;
      activeControlKeys.clear();
      syncKeyVisuals();
    };

    window.addEventListener(
      'keydown',
      (e) => {
        if (e.metaKey || e.ctrlKey || e.altKey) return;
        const target = e.target;
        if (
          target &&
          (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable)
        ) {
          return;
        }
        const key = resolveControlKey(e);
        if (!key) return;
        if (!isHowToPlayVisible()) return;
        if (!activeControlKeys.has(key)) {
          activeControlKeys.add(key);
          syncKeyVisuals();
        }
      },
      { passive: true }
    );

    window.addEventListener(
      'keyup',
      (e) => {
        const key = resolveControlKey(e);
        if (!key) return;
        if (activeControlKeys.delete(key)) {
          syncKeyVisuals();
        }
      },
      { passive: true }
    );

    window.addEventListener('blur', clearPressedKeys);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) clearPressedKeys();
    });
    window.addEventListener(
      'scroll',
      () => {
        if (activeControlKeys.size > 0 && !isHowToPlayVisible()) {
          clearPressedKeys();
        }
      },
      { passive: true }
    );
  }

  // 10. Team Batmobile: single coin burst on first view (none under prefers-reduced-motion)
  const teamSection = document.getElementById('team');
  const teamCard = teamSection ? teamSection.querySelector('.card-team') : null;
  const teamAwardBand = teamSection ? teamSection.querySelector('.team-award-band') : null;
  const teamCoinBurst = document.getElementById('teamCoinBurst');

  if (teamSection && teamCard && teamCoinBurst && 'IntersectionObserver' in window) {
    let teamCoinBurstFired = false;

    const triggerTeamCoinBurst = () => {
      if (teamCoinBurstFired || reducedMotionQuery.matches) return;
      teamCoinBurstFired = true;

      const cardRect = teamCard.getBoundingClientRect();
      const bandRect = teamAwardBand ? teamAwardBand.getBoundingClientRect() : cardRect;
      const originX = bandRect.left - cardRect.left + bandRect.width * 0.5;
      const originY = bandRect.top - cardRect.top + bandRect.height * 0.5;

      const coins = [
        { midX: -140, midY: -46, endX: -175, endY: 32, rotMid: -45, rotEnd: -140, delay: 0 },
        { midX: -112, midY: -64, endX: -136, endY: 22, rotMid: 35, rotEnd: 120, delay: 25 },
        { midX: -84, midY: -54, endX: -102, endY: 38, rotMid: -60, rotEnd: -170, delay: 40 },
        { midX: -56, midY: -72, endX: -68, endY: 16, rotMid: 50, rotEnd: 155, delay: 15 },
        { midX: -28, midY: -60, endX: -36, endY: 34, rotMid: -30, rotEnd: -110, delay: 50 },
        { midX: -8, midY: -78, endX: -12, endY: 18, rotMid: 65, rotEnd: 180, delay: 30 },
        { midX: 16, midY: -74, endX: 24, endY: 24, rotMid: -55, rotEnd: -165, delay: 10 },
        { midX: 44, midY: -62, endX: 58, endY: 36, rotMid: 45, rotEnd: 145, delay: 45 },
        { midX: 74, midY: -70, endX: 92, endY: 18, rotMid: -40, rotEnd: -130, delay: 20 },
        { midX: 104, midY: -56, endX: 126, endY: 34, rotMid: 55, rotEnd: 170, delay: 55 },
        { midX: 136, midY: -44, endX: 168, endY: 28, rotMid: -50, rotEnd: -150, delay: 35 },
        { midX: -96, midY: -34, endX: -118, endY: 44, rotMid: 30, rotEnd: 110, delay: 65 },
        { midX: 2, midY: -50, endX: 6, endY: 42, rotMid: -25, rotEnd: -95, delay: 75 },
        { midX: 92, midY: -32, endX: 116, endY: 46, rotMid: 40, rotEnd: 135, delay: 60 }
      ];

      const frag = document.createDocumentFragment();
      coins.forEach((c) => {
        const el = document.createElement('span');
        el.className = 'burst-coin';
        el.style.left = `${Math.round(originX)}px`;
        el.style.top = `${Math.round(originY)}px`;
        el.style.setProperty('--tx-mid', `${c.midX}px`);
        el.style.setProperty('--ty-mid', `${c.midY}px`);
        el.style.setProperty('--tx-end', `${c.endX}px`);
        el.style.setProperty('--ty-end', `${c.endY}px`);
        el.style.setProperty('--rot-mid', `${c.rotMid}deg`);
        el.style.setProperty('--rot-end', `${c.rotEnd}deg`);
        el.style.setProperty('--coin-delay', `${c.delay}ms`);
        frag.appendChild(el);
      });
      teamCoinBurst.replaceChildren(frag);
      window.setTimeout(() => {
        teamCoinBurst.replaceChildren();
      }, 1300);
    };

    const teamObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            teamObserver.unobserve(entry.target);
            teamSection.classList.remove('reveal-pending');
            teamSection.classList.add('reveal-visible');
            window.setTimeout(triggerTeamCoinBurst, 220);
          }
        });
      },
      { threshold: 0.15 }
    );
    teamObserver.observe(teamSection);

    reducedMotionQuery.addEventListener('change', () => {
      if (reducedMotionQuery.matches) {
        teamCoinBurst.replaceChildren();
      }
    });
  }

  // 11. Footer Back to top link
  const backToTopLink = document.getElementById('backToTopLink');
  if (backToTopLink) {
    backToTopLink.addEventListener('click', (e) => {
      e.preventDefault();
      window.scrollTo({
        top: 0,
        behavior: reducedMotionQuery.matches ? 'auto' : 'smooth'
      });
    });
  }
});
