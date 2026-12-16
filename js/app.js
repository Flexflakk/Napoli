/* ==========================================================================
   NAPOLI — Forno & Fermento
   Editorial Scroll Choreography, Sticky Narrative & Interactive Order Engine
   ========================================================================== */

(() => {
  'use strict';

  const WHATSAPP_NUMBER = '593962788641';
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // ------------------------------------------------------------------------
  // 1. HEADER, MOBILE DRAWER & SECTION SCROLL SPY
  // ------------------------------------------------------------------------
  const header = document.getElementById('siteHeader');
  const progressBar = document.getElementById('scrollProgressBar');
  const navLinks = Array.from(document.querySelectorAll('.site-nav__link'));
  const sections = Array.from(document.querySelectorAll('main section[id]'));

  const navToggle = document.getElementById('navToggle');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const mobileLinks = Array.from(document.querySelectorAll('.mobile-drawer__link'));

  function setMobileMenu(open) {
    if (!navToggle || !mobileDrawer) return;
    navToggle.setAttribute('aria-expanded', String(open));
    mobileDrawer.classList.toggle('is-open', open);
    mobileDrawer.setAttribute('aria-hidden', String(!open));
    document.body.style.overflow = open ? 'hidden' : '';
  }

  if (navToggle) {
    navToggle.addEventListener('click', () => {
      const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
      setMobileMenu(!isOpen);
    });
  }

  mobileLinks.forEach((link) => {
    link.addEventListener('click', () => setMobileMenu(false));
  });

  // ------------------------------------------------------------------------
  // 2. SCROLL ENGINE (PROGRESS, HEADER MORPH, PARALLAX, ART STICKY SYNC)
  // ------------------------------------------------------------------------
  const parallaxNodes = Array.from(document.querySelectorAll('[data-parallax]'));
  const artChapters = Array.from(document.querySelectorAll('.art-chapter'));
  const artFrames = Array.from(document.querySelectorAll('.art-stage__frame'));
  const artStepCode = document.getElementById('artStepCode');
  const artTelemetry = document.getElementById('artTelemetry');

  let activeArtIndex = -1;
  let ticking = false;

  function updateArtStage(index) {
    if (index === activeArtIndex || index < 0 || index >= artChapters.length) return;
    activeArtIndex = index;

    artChapters.forEach((ch, idx) => ch.classList.toggle('is-active', idx === index));
    artFrames.forEach((fr, idx) => fr.classList.toggle('is-active', idx === index));

    const chapter = artChapters[index];
    if (artStepCode && chapter.dataset.code) {
      artStepCode.textContent = chapter.dataset.code;
    }
    if (artTelemetry && chapter.dataset.telemetry) {
      artTelemetry.textContent = chapter.dataset.telemetry;
    }
  }

  function handleScrollFrame() {
    ticking = false;
    const scrollY = window.scrollY;
    const docHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? Math.min(1, Math.max(0, scrollY / docHeight)) : 0;

    if (progressBar) {
      progressBar.style.transform = `scaleX(${progress})`;
    }

    if (header) {
      header.classList.toggle('is-scrolled', scrollY > 56);
    }

    // Active section highlight
    const probeY = scrollY + window.innerHeight * 0.35;
    let currentId = 'inicio';
    for (const sec of sections) {
      if (sec.offsetTop <= probeY) {
        currentId = sec.id;
      }
    }
    navLinks.forEach((link) => {
      const href = link.getAttribute('href');
      link.classList.toggle('is-active', href === `#${currentId}`);
    });

    // Parallax transforms (disabled for reduced motion or narrow screens)
    if (!prefersReducedMotion && window.innerWidth > 768) {
      const vh = window.innerHeight;
      for (const el of parallaxNodes) {
        const speed = parseFloat(el.dataset.parallax || '0');
        const rect = el.getBoundingClientRect();
        if (rect.bottom < -150 || rect.top > vh + 150) continue;
        const centerOffset = rect.top + rect.height / 2 - vh / 2;
        const shift = -centerOffset * speed;
        el.style.transform = `translate3d(0, ${shift.toFixed(2)}px, 0)`;
      }
    }

    // Sticky Narrative sync for "El Arte de la Pizza"
    if (artChapters.length > 0) {
      const targetLine = window.innerHeight * 0.48;
      let bestIndex = 0;
      let smallestDist = Infinity;
      artChapters.forEach((ch, idx) => {
        const r = ch.getBoundingClientRect();
        const chCenter = r.top + r.height / 2;
        const dist = Math.abs(chCenter - targetLine);
        if (dist < smallestDist) {
          smallestDist = dist;
          bestIndex = idx;
        }
      });
      updateArtStage(bestIndex);
    }
  }

  function requestScrollUpdate() {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(handleScrollFrame);
    }
  }

  window.addEventListener('scroll', requestScrollUpdate, { passive: true });
  window.addEventListener('resize', () => {
    if (window.innerWidth > 960) {
      setMobileMenu(false);
    }
    requestScrollUpdate();
  }, { passive: true });
  handleScrollFrame();

  // ------------------------------------------------------------------------
  // 3. INTERSECTION OBSERVER — REVEAL TEXT & IMAGE MASKS
  // ------------------------------------------------------------------------
  const revealTargets = document.querySelectorAll('.reveal-text, .reveal-mask');

  if ('IntersectionObserver' in window && !prefersReducedMotion) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.12, rootMargin: '0px 0px -40px 0px' }
    );
    revealTargets.forEach((el) => revealObserver.observe(el));
  } else {
    revealTargets.forEach((el) => el.classList.add('is-visible'));
  }

  // ------------------------------------------------------------------------
  // 4. EDITORIAL MENU TABS
  // ------------------------------------------------------------------------
  const menuTabs = Array.from(document.querySelectorAll('.menu-tab'));
  const menuPanels = Array.from(document.querySelectorAll('.menu-panel'));

  menuTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      menuTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });

      menuPanels.forEach((panel) => {
        const active = panel.id === `panel-${target}`;
        panel.classList.toggle('is-active', active);
        if (active) {
          panel.querySelectorAll('.reveal-mask, .reveal-text').forEach((node) => {
            node.classList.add('is-visible');
          });
        }
      });
    });
  });

  // ------------------------------------------------------------------------
  // 5. WHATSAPP ORDER DRAWER & CART STATE
  // ------------------------------------------------------------------------
  const orderDrawer = document.getElementById('orderDrawer');
  const orderBackdrop = document.getElementById('orderBackdrop');
  const openOrderBtn = document.getElementById('openOrderDrawerBtn');
  const closeOrderBtn = document.getElementById('closeOrderDrawerBtn');
  const orderCountBadge = document.getElementById('headerOrderCount');
  const orderItemsContainer = document.getElementById('orderItemsContainer');
  const orderTotalValue = document.getElementById('orderTotalValue');
  const sendOrderWhatsAppBtn = document.getElementById('sendOrderWhatsAppBtn');

  const cart = new Map(); // name -> { price, qty }

  function formatPrice(value) {
    return '$' + value.toLocaleString('es-AR');
  }

  function setDrawerOpen(open) {
    if (!orderDrawer || !orderBackdrop) return;
    orderDrawer.classList.toggle('is-open', open);
    orderBackdrop.classList.toggle('is-open', open);
    orderDrawer.setAttribute('aria-hidden', String(!open));
    orderBackdrop.setAttribute('aria-hidden', String(!open));
  }

  function renderCart() {
    let totalItems = 0;
    let totalPrice = 0;

    cart.forEach((entry) => {
      totalItems += entry.qty;
      totalPrice += entry.price * entry.qty;
    });

    if (orderCountBadge) {
      orderCountBadge.textContent = String(totalItems);
      orderCountBadge.dataset.count = String(totalItems);
    }

    if (orderTotalValue) {
      orderTotalValue.textContent = formatPrice(totalPrice);
    }

    if (!orderItemsContainer) return;

    if (cart.size === 0) {
      orderItemsContainer.innerHTML = `
        <p style="color: var(--ink-muted); font-size: 0.95rem;">
          Aún no agregaste platos. Explora el menú y pulsa <strong>+ Añadir</strong> para enviar tu orden armada directamente por WhatsApp.
        </p>
      `;
      if (sendOrderWhatsAppBtn) {
        const emptyMsg = encodeURIComponent('Hola NAPOLI, quiero consultar por el menú y hacer un pedido.');
        sendOrderWhatsAppBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${emptyMsg}`;
      }
      return;
    }

    const lines = ['Hola NAPOLI, me gustaría realizar el siguiente pedido:'];
    orderItemsContainer.innerHTML = '';

    cart.forEach((entry, name) => {
      const row = document.createElement('div');
      row.className = 'order-item';
      row.innerHTML = `
        <div>
          <div class="order-item__name">${name}</div>
          <div class="order-item__price">${formatPrice(entry.price)} c/u</div>
        </div>
        <div class="qty-controls">
          <button type="button" data-action="dec" aria-label="Quitar uno">−</button>
          <span>${entry.qty}</span>
          <button type="button" data-action="inc" aria-label="Agregar uno">+</button>
        </div>
      `;

      row.querySelector('[data-action="dec"]').addEventListener('click', () => {
        if (entry.qty <= 1) {
          cart.delete(name);
        } else {
          entry.qty -= 1;
        }
        renderCart();
      });

      row.querySelector('[data-action="inc"]').addEventListener('click', () => {
        entry.qty += 1;
        renderCart();
      });

      orderItemsContainer.appendChild(row);
      lines.push(`• ${entry.qty}x ${name} (${formatPrice(entry.price * entry.qty)})`);
    });

    lines.push(`Total estimado: ${formatPrice(totalPrice)}`);
    lines.push('Modalidad: [Indicar Take Away / Delivery + dirección]');

    if (sendOrderWhatsAppBtn) {
      sendOrderWhatsAppBtn.href = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines.join('\n'))}`;
    }
  }

  document.querySelectorAll('.btn-add-dish').forEach((btn) => {
    btn.addEventListener('click', () => {
      const name = btn.dataset.dish;
      const price = Number(btn.dataset.price || 0);
      if (!name) return;

      const existing = cart.get(name);
      if (existing) {
        existing.qty += 1;
      } else {
        cart.set(name, { price, qty: 1 });
      }

      renderCart();

      const originalLabel = btn.textContent;
      btn.textContent = '✓ Agregado';
      setTimeout(() => {
        btn.textContent = originalLabel;
      }, 1100);
    });
  });

  if (openOrderBtn) openOrderBtn.addEventListener('click', () => setDrawerOpen(true));
  if (closeOrderBtn) closeOrderBtn.addEventListener('click', () => setDrawerOpen(false));
  if (orderBackdrop) orderBackdrop.addEventListener('click', () => setDrawerOpen(false));
  renderCart();

  // ------------------------------------------------------------------------
  // 6. RESERVATION FORM -> WHATSAPP PASS GENERATOR
  // ------------------------------------------------------------------------
  const resForm = document.getElementById('reservationForm');
  const resDateInput = document.getElementById('resDate');
  const resFeedback = document.getElementById('reservationFeedback');

  if (resDateInput) {
    const today = new Date().toISOString().split('T')[0];
    resDateInput.min = today;
    resDateInput.value = today;
  }

  if (resForm && resFeedback) {
    resForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('resName').value.trim();
      const phone = document.getElementById('resPhone').value.trim();
      const date = document.getElementById('resDate').value;
      const time = document.getElementById('resTime').value;
      const guests = document.getElementById('resGuests').value;
      const zone = document.getElementById('resZone').value;
      const notes = document.getElementById('resNotes').value.trim();

      if (!name || !phone || !date) {
        resFeedback.innerHTML = 'Por favor completa tu <strong>nombre, teléfono y fecha</strong> para generar la solicitud de reserva.';
        resFeedback.classList.add('is-visible');
        return;
      }

      const msgLines = [
        'Hola NAPOLI, quiero solicitar una reserva de mesa:',
        `• Nombre: ${name}`,
        `• Teléfono: ${phone}`,
        `• Fecha: ${date} a las ${time} h`,
        `• Comensales: ${guests}`,
        `• Ambiente: ${zone}`
      ];
      if (notes) msgLines.push(`• Notas: ${notes}`);

      const waUrl = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(msgLines.join('\n'))}`;

      resFeedback.innerHTML = `
        <strong>Solicitud lista para ${name}</strong> (${guests} · ${date} · ${time} h en ${zone}).<br>
        <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin-top:0.5rem;color:var(--tomato);text-decoration:underline;font-weight:600;">
          Enviar confirmación directa por WhatsApp ↗
        </a>
      `;
      resFeedback.classList.add('is-visible');
    });
  }

  // ------------------------------------------------------------------------
  // 7. GALLERY LIGHTBOX
  // ------------------------------------------------------------------------
  const lightbox = document.getElementById('galleryLightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxCaption = document.getElementById('lightboxCaption');
  const lightboxCloseBtn = document.getElementById('lightboxCloseBtn');

  function closeLightbox() {
    if (!lightbox) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  document.querySelectorAll('.gallery-item').forEach((item) => {
    item.addEventListener('click', () => {
      if (!lightbox || !lightboxImg || !lightboxCaption) return;
      const src = item.dataset.lightboxSrc;
      const caption = item.dataset.lightboxCaption || '';
      const imgEl = item.querySelector('img');
      lightboxImg.src = src || (imgEl ? imgEl.src : '');
      lightboxImg.alt = imgEl ? imgEl.alt : caption;
      lightboxCaption.textContent = caption;
      lightbox.classList.add('is-open');
      lightbox.setAttribute('aria-hidden', 'false');
      document.body.style.overflow = 'hidden';
    });
  });

  if (lightboxCloseBtn) lightboxCloseBtn.addEventListener('click', closeLightbox);
  if (lightbox) {
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) closeLightbox();
    });
  }

  // ------------------------------------------------------------------------
  // 8. INTERACTIVE EDITORIAL MAP (ZOOM & DRAG PAN)
  // ------------------------------------------------------------------------
  const mapViewport = document.getElementById('mapViewport');
  const mapCanvas = document.getElementById('mapCanvas');
  const mapZoomIn = document.getElementById('mapZoomIn');
  const mapZoomOut = document.getElementById('mapZoomOut');
  const mapReset = document.getElementById('mapReset');

  let mapScale = 1;
  let mapX = 0;
  let mapY = 0;
  let isDragging = false;
  let startX = 0;
  let startY = 0;

  function applyMapTransform() {
    if (!mapCanvas) return;
    mapCanvas.style.transform = `translate(${mapX}px, ${mapY}px) scale(${mapScale})`;
  }

  if (mapZoomIn) {
    mapZoomIn.addEventListener('click', () => {
      mapScale = Math.min(2.2, +(mapScale + 0.25).toFixed(2));
      applyMapTransform();
    });
  }

  if (mapZoomOut) {
    mapZoomOut.addEventListener('click', () => {
      mapScale = Math.max(0.85, +(mapScale - 0.25).toFixed(2));
      applyMapTransform();
    });
  }

  if (mapReset) {
    mapReset.addEventListener('click', () => {
      mapScale = 1;
      mapX = 0;
      mapY = 0;
      applyMapTransform();
    });
  }

  if (mapViewport) {
    mapViewport.addEventListener('pointerdown', (e) => {
      isDragging = true;
      startX = e.clientX - mapX;
      startY = e.clientY - mapY;
      mapViewport.setPointerCapture(e.pointerId);
    });

    mapViewport.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      mapX = Math.max(-160, Math.min(160, e.clientX - startX));
      mapY = Math.max(-110, Math.min(110, e.clientY - startY));
      applyMapTransform();
    });

    mapViewport.addEventListener('pointerup', () => {
      isDragging = false;
    });
    mapViewport.addEventListener('pointercancel', () => {
      isDragging = false;
    });
  }

  // Global Escape key handler
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      setMobileMenu(false);
      setDrawerOpen(false);
      closeLightbox();
    }
  });
})();
