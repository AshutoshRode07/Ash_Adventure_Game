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

    window.AshWorldPreview?.setEdition(preset.id);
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
        ? document.querySelector('#heroSection .touch-notice')
        : document.querySelector('#heroSection .hero-actions');
      if (target) {
        e.preventDefault();
        target.scrollIntoView({
          behavior: reducedMotionQuery.matches ? 'auto' : 'smooth',
          block: 'center'
        });
        const focusEl = target.querySelector('a, button');
        if (focusEl) {
          setTimeout(() => focusEl.focus({ preventScroll: true }), reducedMotionQuery.matches ? 0 : 250);
        }
      }
    });
  }

  // 3. Single-run card rise-in reveal + mouse-following soft radial highlight on .glass-card
  const revealSections = Array.from(document.querySelectorAll('.reveal-section'));
  if (revealSections.length > 0 && !reducedMotionQuery.matches && 'IntersectionObserver' in window) {
    const pending = [];
    const vh = window.innerHeight || 900;
    revealSections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top > vh * 0.94) {
        sec.classList.add('reveal-pending');
        pending.push(sec);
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
            revealObserver.unobserve(sec);
          });
        }
      });
    }
  }

  const glassCards = Array.from(document.querySelectorAll('.glass-card'));
  if (glassCards.length > 0) {
    glassCards.forEach((card) => {
      let pendingRaf = 0;
      let lastX = 0;
      let lastY = 0;

      const applySpotlight = () => {
        pendingRaf = 0;
        if (reducedMotionQuery.matches) return;
        card.style.setProperty('--mouse-x', `${lastX}px`);
        card.style.setProperty('--mouse-y', `${lastY}px`);
        card.style.setProperty('--spotlight-opacity', '1');
      };

      card.addEventListener('pointermove', (e) => {
        if (reducedMotionQuery.matches || e.pointerType === 'touch') return;
        const rect = card.getBoundingClientRect();
        lastX = Math.round(e.clientX - rect.left);
        lastY = Math.round(e.clientY - rect.top);
        if (!pendingRaf) {
          pendingRaf = requestAnimationFrame(applySpotlight);
        }
      });

      card.addEventListener('pointerleave', () => {
        if (pendingRaf) {
          cancelAnimationFrame(pendingRaf);
          pendingRaf = 0;
        }
        card.style.setProperty('--spotlight-opacity', '0');
      });
    });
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
  const jumpKongBtn = document.getElementById('levelJumpKongBtn');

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

    const scrollMapToEdge = (edge) => {
      const maxScroll = Math.max(0, stripScroll.scrollWidth - stripScroll.clientWidth);
      const reduced = reducedMotionQuery.matches;
      const targetLeft = edge === 'end' ? maxScroll : 0;
      const targetAshX = edge === 'end' ? 1450 : 100;
      facingRight = edge === 'end' || targetAshX >= lastAshX;

      stripScroll.scrollTo({
        left: targetLeft,
        behavior: reduced ? 'auto' : 'smooth'
      });

      if (reduced) {
        window.AshLandingScene?.updateLevelAsh(targetAshX, facingRight, 0);
        lastAshX = targetAshX;
        syncEdgeStates();
      }
    };

    if (backStartBtn) {
      backStartBtn.addEventListener('click', () => scrollMapToEdge('start'));
    }

    if (jumpKongBtn) {
      jumpKongBtn.addEventListener('click', () => scrollMapToEdge('end'));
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
  const hitsKongSwordLabel = document.getElementById('hitsKongSwordLabel');
  const swordAnnouncement = document.getElementById('swordLiveAnnouncement');

  if (swordRadios.length > 0 && window.AshCombat) {
    const applySwordChoice = (swordKey, announce = true) => {
      const breakdown = window.AshCombat.getSwordBreakdown(swordKey);
      if (hitsSlime) hitsSlime.textContent = breakdown.slimeText;
      if (hitsWolf) hitsWolf.textContent = breakdown.wolfText;
      if (hitsKong) hitsKong.textContent = breakdown.kongText;
      if (hitsKongSwordLabel) hitsKongSwordLabel.textContent = breakdown.sword.name;
      if (announce && swordAnnouncement) {
        swordAnnouncement.textContent = breakdown.announcement;
      }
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
});
