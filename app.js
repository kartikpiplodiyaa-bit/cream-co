(() => {
  'use strict';

  const MENU_ITEMS = [
    { id: 'viral-molten-cookie', name: 'Viral Molten Cookie', price: 150, category: 'bakes', icon: 'assets/icons/cookie.png' },
    { id: 'viral-molten-biscoff-cookie', name: 'Viral Molten Biscoff Cookie', price: 200, category: 'bakes', icon: 'assets/icons/cookie.png' },
    { id: 'strawberry-chocolate', name: 'Strawberry Chocolate', price: 150, category: 'cups', icon: 'assets/icons/choco-tub.png' },
    { id: 'kunafa-strawberry', name: 'Kunafa Strawberry', price: 170, category: 'cups', icon: 'assets/icons/kunafa.png' },
    { id: 'strawberry-cream-tub', name: 'Strawberry Cream Tub', price: 150, category: 'tubs', icon: 'assets/icons/strawberry-tub.png' },
    { id: 'strawberry-brownie-tub', name: 'Strawberry Brownie Tub', price: 150, category: 'tubs', icon: 'assets/icons/choco-tub.png' },
    { id: 'strawberry-biscoff-tub', name: 'Strawberry Biscoff Tub', price: 180, category: 'tubs', icon: 'assets/icons/choco-tub.png' },
    { id: 'belgian-strawberry-tub', name: 'Belgian Strawberry Tub', price: 180, category: 'tubs', icon: 'assets/icons/choco-tub.png' },
    { id: 'strawberry-milk-tub', name: 'Strawberry Milk Tub', price: 150, category: 'tubs', icon: 'assets/icons/strawberry-tub.png' },
    { id: 'triple-chocolate-strawberry-tub', name: 'Triple Chocolate Strawberry Tub', price: 180, category: 'tubs', icon: 'assets/icons/choco-tub.png' },
    { id: 'strawberry-tres-leches', name: 'Strawberry Tres Leches', price: 100, category: 'bakes', icon: 'assets/icons/cake.png' },
    { id: 'strawberry-oreo-tub', name: 'Strawberry Oreo Tub', price: 180, category: 'tubs', icon: 'assets/icons/choco-tub.png' },
    { id: 'hot-chocolate', name: 'Hot Chocolate', price: 100, category: 'cups', icon: 'assets/icons/hot-choco.png' },
    { id: 'strawberry-cheese-tub', name: 'Strawberry Cheese Tub', price: 200, category: 'tubs', icon: 'assets/icons/strawberry-tub.png' },
    { id: 'puddle-cake', name: 'Puddle Cake', price: 120, category: 'bakes', icon: 'assets/icons/cake.png' }
  ];

  const PHOTOS = [
    {
      src: 'assets/storefront.jpg',
      alt: 'Cream and Co. storefront lit with fairy lights, hanging red ornaments, a white picket fence with red bows, and the cake counter',
      caption: 'Storefront and fairy lights'
    },
    {
      src: 'assets/corner-hindi-sign.jpg',
      alt: 'Cozy counter with two stools under the lit Hindi Cream and Co. sign, hanging bells, and plush bears',
      caption: 'Counter corner with hanging bells'
    },
    {
      src: 'assets/winter-display.jpg',
      alt: 'Flocked Christmas tree, wrapped gift boxes, glowing brass lanterns, and arched mirror reading Let the Magic Begin Welcome 2027',
      caption: 'Winter tree, lanterns, and Welcome 2027 mirror'
    }
  ];

  const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  let activeFilter = 'all';
  const picked = new Map();

  // ---- Automatic 3D fold-open doors + shake + snowflake flurry + title landslide ----
  const introDoors = document.getElementById('intro-doors');
  const heroStage = document.getElementById('hero-stage');
  const replayIntroBtn = document.getElementById('replay-intro-btn');
  let introTimers = [];
  let flurryFlakes = [];

  function clearIntroTimers() {
    introTimers.forEach((id) => window.clearTimeout(id));
    introTimers = [];
  }

  function runOpeningSequence() {
    clearIntroTimers();

    if (reducedMotionQuery.matches) {
      introDoors.classList.add('is-done');
      return;
    }

    // Snap doors shut instantly when replaying, then release transitions for fold-open
    introDoors.classList.add('is-resetting');
    introDoors.classList.remove('is-done', 'is-opening');
    heroStage.classList.remove('is-shaking', 'is-landslide');
    void introDoors.offsetWidth;
    introDoors.classList.remove('is-resetting');
    void introDoors.offsetWidth;

    // 1. After a short beat showing "We are opening / Cream & Co.", fold both doors open
    introTimers.push(window.setTimeout(() => {
      introDoors.classList.add('is-opening');
      window.scrollTo({ top: 0, behavior: 'auto' });

      // 2. Right as the doors part, trigger the snow-globe shake, snowflake flurry & title landslide
      introTimers.push(window.setTimeout(() => {
        heroStage.classList.add('is-shaking', 'is-landslide');
        triggerSnowFlurry();
      }, 220));

      // Remove shake class after wobble finishes while letting landslide settle
      introTimers.push(window.setTimeout(() => {
        heroStage.classList.remove('is-shaking');
      }, 1050));

      // Hide doors cleanly once folded open
      introTimers.push(window.setTimeout(() => {
        introDoors.classList.add('is-done');
      }, 1040));

      // Clean up landslide animation classes so normal float/sway resumes uninterrupted
      introTimers.push(window.setTimeout(() => {
        heroStage.classList.remove('is-landslide');
      }, 1650));
    }, 420));
  }

  replayIntroBtn.addEventListener('click', runOpeningSequence);

  // ---- Winter Menu rendering & order list ----
  const menuListEl = document.getElementById('menu-list');
  const filterTabs = Array.from(document.querySelectorAll('.filter-tab'));
  const trayBar = document.getElementById('tray-bar');
  const trayCount = document.getElementById('tray-count');
  const trayTotal = document.getElementById('tray-total');
  const trayCopyBtn = document.getElementById('tray-copy');
  const trayClearBtn = document.getElementById('tray-clear');
  const trayFeedback = document.getElementById('tray-feedback');

  function formatRupees(amount) {
    return `₹${amount}`;
  }

  function renderMenu(poppedId = null) {
    const visible = activeFilter === 'all'
      ? MENU_ITEMS
      : MENU_ITEMS.filter((item) => item.category === activeFilter);

    const animClasses = ['dish-anim-a', 'dish-anim-b', 'dish-anim-c'];
    const frag = document.createDocumentFragment();
    visible.forEach((item, idx) => {
      const qty = picked.get(item.id) || 0;
      const isPopped = poppedId === item.id;
      const li = document.createElement('li');
      li.className = qty > 0 ? 'menu-item is-selected' : 'menu-item';
      li.style.setProperty('--row-delay', `${Math.min(idx * 24, 240)}ms`);

      const iconImg = document.createElement('img');
      iconImg.className = `dish-icon ${animClasses[idx % animClasses.length]}`;
      iconImg.src = item.icon;
      iconImg.alt = '';
      iconImg.width = 40;
      iconImg.height = 40;
      iconImg.loading = 'lazy';
      iconImg.style.animationDelay = `${(idx % 5) * -0.55}s`;

      const nameSpan = document.createElement('span');
      nameSpan.className = 'item-name';
      nameSpan.textContent = item.name;

      const priceSpan = document.createElement('span');
      priceSpan.className = isPopped ? 'item-price is-popping' : 'item-price';
      priceSpan.textContent = formatRupees(item.price);

      const control = document.createElement('div');
      control.className = 'qty-control';

      if (qty > 0) {
        const minusBtn = document.createElement('button');
        minusBtn.type = 'button';
        minusBtn.className = 'qty-btn';
        minusBtn.dataset.action = 'dec';
        minusBtn.dataset.id = item.id;
        minusBtn.setAttribute('aria-label', `Remove one ${item.name}`);
        minusBtn.textContent = '−';

        const countSpan = document.createElement('span');
        countSpan.className = isPopped ? 'qty-count is-popping' : 'qty-count';
        countSpan.textContent = String(qty);

        control.append(minusBtn, countSpan);
      }

      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = isPopped ? 'carrot-add-btn is-hopping' : 'carrot-add-btn';
      addBtn.dataset.action = 'inc';
      addBtn.dataset.id = item.id;
      addBtn.setAttribute('aria-label', `Add ${item.name}`);
      addBtn.title = `Add ${item.name}`;

      const carrotImg = document.createElement('img');
      carrotImg.src = 'assets/icons/carrot-btn.png';
      carrotImg.alt = '';
      carrotImg.width = 24;
      carrotImg.height = 24;
      addBtn.appendChild(carrotImg);

      control.appendChild(addBtn);

      li.append(iconImg, nameSpan, priceSpan, control);
      frag.appendChild(li);
    });

    menuListEl.replaceChildren(frag);
  }

  function updateTray() {
    let totalCount = 0;
    let totalPrice = 0;

    picked.forEach((qty, id) => {
      const found = MENU_ITEMS.find((m) => m.id === id);
      if (found) {
        totalCount += qty;
        totalPrice += found.price * qty;
      }
    });

    if (totalCount === 0) {
      trayBar.hidden = true;
      trayFeedback.textContent = '';
      return;
    }

    trayBar.hidden = false;
    trayCount.textContent = totalCount === 1 ? '1 item selected' : `${totalCount} items selected`;
    trayTotal.textContent = formatRupees(totalPrice);
  }

  menuListEl.addEventListener('click', (event) => {
    const btn = event.target.closest('.qty-btn, .carrot-add-btn');
    if (!btn) return;
    const { id, action } = btn.dataset;
    const current = picked.get(id) || 0;
    if (action === 'inc') {
      picked.set(id, Math.min(current + 1, 20));
    } else if (action === 'dec') {
      if (current <= 1) {
        picked.delete(id);
      } else {
        picked.set(id, current - 1);
      }
    }
    trayFeedback.textContent = '';
    renderMenu(id);
    updateTray();
  });

  filterTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      activeFilter = tab.dataset.filter;
      filterTabs.forEach((t) => {
        const selected = t === tab;
        t.classList.toggle('is-active', selected);
        t.setAttribute('aria-selected', String(selected));
      });
      renderMenu();
    });
  });

  trayClearBtn.addEventListener('click', () => {
    picked.clear();
    renderMenu();
    updateTray();
  });

  trayCopyBtn.addEventListener('click', async () => {
    const lines = ['Cream & Co. Winter Menu order:'];
    let sum = 0;
    MENU_ITEMS.forEach((item) => {
      const qty = picked.get(item.id) || 0;
      if (qty > 0) {
        const lineTotal = qty * item.price;
        sum += lineTotal;
        lines.push(`- ${qty}x ${item.name} (${formatRupees(lineTotal)})`);
      }
    });
    lines.push(`Total: ${formatRupees(sum)}`);
    const text = lines.join('\n');

    try {
      await navigator.clipboard.writeText(text);
      trayFeedback.textContent = 'List copied. Paste it in a message on @cream_and_co__.';
    } catch {
      trayFeedback.textContent = text;
    }
  });

  renderMenu();
  updateTray();

  // ---- Interactive hanging ornaments ----
  document.querySelectorAll('.ornament').forEach((el) => {
    el.addEventListener('click', () => {
      if (reducedMotionQuery.matches) return;
      el.classList.remove('is-jiggling');
      void el.offsetWidth;
      el.classList.add('is-jiggling');
    });
    el.addEventListener('animationend', (e) => {
      if (e.animationName === 'jiggle') {
        el.classList.remove('is-jiggling');
      }
    });
  });

  // ---- Photo Lightbox (fade-in pop-up, hides other photos underneath) ----
  const lightbox = document.getElementById('lightbox');
  const lbImg = document.getElementById('lb-img');
  const lbCaption = document.getElementById('lb-caption');
  const lbClose = document.getElementById('lb-close');
  const lbPrev = document.getElementById('lb-prev');
  const lbNext = document.getElementById('lb-next');
  let currentPhoto = 0;
  let lbCloseTimer = null;
  let lbSwapTimer = null;

  function applyPhoto(index) {
    currentPhoto = (index + PHOTOS.length) % PHOTOS.length;
    const photo = PHOTOS[currentPhoto];
    lbImg.src = photo.src;
    lbImg.alt = photo.alt;
    lbCaption.textContent = photo.caption;
  }

  function showPhoto(index, animateSwap) {
    if (!animateSwap || reducedMotionQuery.matches) {
      applyPhoto(index);
      return;
    }
    window.clearTimeout(lbSwapTimer);
    lbImg.classList.add('is-swapping');
    lbSwapTimer = window.setTimeout(() => {
      applyPhoto(index);
      lbImg.classList.remove('is-swapping');
    }, 140);
  }

  function openLightbox(index) {
    window.clearTimeout(lbCloseTimer);
    applyPhoto(index);
    lbImg.classList.remove('is-swapping');
    document.body.classList.add('is-photo-open');
    if (typeof lightbox.showModal === 'function' && !lightbox.open) {
      lightbox.showModal();
    }
    window.requestAnimationFrame(() => {
      lightbox.classList.add('is-visible');
    });
  }

  function closeLightbox() {
    if (!lightbox.open) return;
    window.clearTimeout(lbSwapTimer);
    lightbox.classList.remove('is-visible');
    document.body.classList.remove('is-photo-open');
    if (reducedMotionQuery.matches) {
      lightbox.close();
      return;
    }
    lbCloseTimer = window.setTimeout(() => {
      if (lightbox.open) lightbox.close();
    }, 240);
  }

  document.querySelectorAll('[data-photo-index]').forEach((card) => {
    card.addEventListener('click', () => {
      const idx = Number(card.dataset.photoIndex) || 0;
      openLightbox(idx);
    });
  });

  lbClose.addEventListener('click', closeLightbox);
  lbPrev.addEventListener('click', () => showPhoto(currentPhoto - 1, true));
  lbNext.addEventListener('click', () => showPhoto(currentPhoto + 1, true));

  lightbox.addEventListener('cancel', (event) => {
    event.preventDefault();
    closeLightbox();
  });

  lightbox.addEventListener('click', (event) => {
    if (event.target === lightbox) {
      closeLightbox();
    }
  });

  lightbox.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft') {
      showPhoto(currentPhoto - 1, true);
    } else if (event.key === 'ArrowRight') {
      showPhoto(currentPhoto + 1, true);
    }
  });

  // ---- Ultra-lightweight snowfall + gentle welcome sparkle burst ----
  const canvas = document.getElementById('snow-canvas');
  const ctx = canvas.getContext('2d');
  const snowToggle = document.getElementById('snow-toggle');

  let snowEnabled = !reducedMotionQuery.matches;
  let rafId = null;
  let lastTime = 0;
  let width = 0;
  let height = 0;
  let flakes = [];

  function flakeCountForViewport() {
    return window.innerWidth < 768 ? 16 : 28;
  }

  function resizeSnow() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = `${width}px`;
    canvas.style.height = `${height}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const target = flakeCountForViewport();
    if (flakes.length !== target) {
      flakes = Array.from({ length: target }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1.6 + Math.random() * 2.5,
        vy: 15 + Math.random() * 22,
        drift: 6 + Math.random() * 11,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.4 + Math.random() * 0.45
      }));
    }
  }

  function triggerSnowFlurry() {
    if (reducedMotionQuery.matches) return;
    if (!width || !height) resizeSnow();
    const count = window.innerWidth < 768 ? 22 : 34;
    for (let i = 0; i < count; i++) {
      const tintGold = i % 9 === 0;
      const tintRed = i % 11 === 0;
      flurryFlakes.push({
        x: Math.random() * width,
        y: -12 - Math.random() * height * 0.4,
        vx: (Math.random() - 0.5) * 65,
        vy: 115 + Math.random() * 145,
        r: tintGold || tintRed ? 2.8 + Math.random() * 2.2 : 2.2 + Math.random() * 3.4,
        phase: Math.random() * Math.PI * 2,
        alpha: 0.72 + Math.random() * 0.28,
        color: tintGold ? 'rgba(245, 201, 107,' : tintRed ? 'rgba(176, 44, 55,' : 'rgba(255, 252, 246,'
      });
    }
    if (rafId === null && !document.hidden) {
      lastTime = performance.now();
      rafId = window.requestAnimationFrame(drawCanvas);
    }
  }

  function drawCanvas(now) {
    if ((!snowEnabled && flurryFlakes.length === 0) || document.hidden) {
      rafId = null;
      return;
    }

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    ctx.clearRect(0, 0, width, height);

    if (snowEnabled) {
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.phase += dt * 0.85;
        f.x += Math.sin(f.phase) * f.drift * dt;

        if (f.y > height + 8) {
          f.y = -8;
          f.x = Math.random() * width;
        }
        if (f.x > width + 8) {
          f.x = -8;
        } else if (f.x < -8) {
          f.x = width + 8;
        }

        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 250, 242, ${f.alpha})`;
        ctx.fill();
      }
    }

    if (flurryFlakes.length > 0) {
      for (let i = flurryFlakes.length - 1; i >= 0; i--) {
        const p = flurryFlakes[i];
        p.phase += dt * 2.2;
        p.x += (p.vx + Math.sin(p.phase) * 24) * dt;
        p.y += p.vy * dt;
        if (p.y > height + 16) {
          flurryFlakes.splice(i, 1);
          continue;
        }
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `${p.color} ${p.alpha})`;
        ctx.fill();
      }
    }

    rafId = window.requestAnimationFrame(drawCanvas);
  }

  function syncSnowToggle() {
    snowToggle.setAttribute('aria-pressed', String(snowEnabled));
    snowToggle.setAttribute('aria-label', snowEnabled ? 'Turn off gentle snowfall' : 'Turn on gentle snowfall');
  }

  function startCanvas() {
    if ((!snowEnabled && flurryFlakes.length === 0) || rafId !== null || document.hidden) return;
    resizeSnow();
    lastTime = performance.now();
    rafId = window.requestAnimationFrame(drawCanvas);
  }

  function stopSnow() {
    snowEnabled = false;
    if (flurryFlakes.length === 0 && rafId !== null) {
      window.cancelAnimationFrame(rafId);
      rafId = null;
      ctx.clearRect(0, 0, width, height);
    }
  }

  snowToggle.addEventListener('click', () => {
    snowEnabled = !snowEnabled;
    syncSnowToggle();
    if (snowEnabled) {
      startCanvas();
    } else {
      stopSnow();
    }
  });

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else if (snowEnabled || flurryFlakes.length > 0) {
      startCanvas();
    }
  });

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (snowEnabled || flurryFlakes.length > 0) resizeSnow();
    }, 150);
  });

  reducedMotionQuery.addEventListener('change', (e) => {
    snowEnabled = !e.matches;
    syncSnowToggle();
    if (snowEnabled) {
      startCanvas();
    } else {
      flurryFlakes = [];
      stopSnow();
    }
  });

  syncSnowToggle();
  if (snowEnabled) {
    startCanvas();
  }

  // Kick off the automatic fold-open entrance right on load!
  runOpeningSequence();
})();
