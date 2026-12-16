/**
 * Luxury Wedding Invitation Website — Interactive Logic
 * Couple: Mohamed Ansher. A & Nasreen. M
 * Date: Sunday, 10 January 2027 • 10:30 AM – 12:30 PM
 * Venue: Muslim Thozhil Varthaham Sangam Mahal, Market Road, Sivakasi
 */

document.addEventListener('DOMContentLoaded', () => {

  // Enforce manual scroll restoration
  if ('scrollRestoration' in history) {
    history.scrollRestoration = 'manual';
  }
  window.scrollTo(0, 0);

  // Initialize modules
  initLuxuryParticles();
  initCurtainStageExperience();
  initScratchCard();
  initFloatingMusicPlayer();
  initWeddingCountdown();
  initScrollAnimations();
  initCalendarAndSharing();
});

/* ==========================================================================
   1. CURTAIN OPENING VIDEO & INVITATION REVEAL CONTROLLER
   ========================================================================== */
function initCurtainStageExperience() {
  const video = document.getElementById('curtain-video');
  const staticBg = document.getElementById('static-stage-bg');
  const tapOverlay = document.getElementById('tap-to-open-overlay');
  const tapBtn = document.getElementById('tap-open-btn');
  const textOverlay = document.getElementById('invitation-text-overlay');
  const bgAudio = document.getElementById('bg-audio');
  const musicToggle = document.getElementById('music-toggle');

  let hasStarted = false;
  let hasRevealed = false;

  // Function to begin video playback and audio upon tap
  async function startCurtainOpening() {
    if (hasStarted) return;
    hasStarted = true;

    // 1. Smoothly fade out the tap-to-open overlay
    tapOverlay.classList.add('fade-out');

    // 2. Start the new background audio immediately from the beginning
    if (bgAudio) {
      bgAudio.currentTime = 0;
      bgAudio.volume = 0.85;
      bgAudio.play().then(() => {
        if (musicToggle) {
          musicToggle.classList.add('playing');
        }
      }).catch(err => {
        console.log('Audio playback info:', err);
      });
    }

    // 3. Play curtain video (muted so only the chosen song plays)
    if (video) {
      video.muted = true;
      video.currentTime = 0;
      try {
        await video.play();
      } catch (e) {
        console.error('Video playback error, showing stage directly:', e);
        triggerTextReveal();
        return;
      }

      // 4. Monitor video playback to seamlessly catch the opening transition
      let textRevealScheduled = false;

      function scheduleRevealAfterVideoCompletion() {
        if (textRevealScheduled || hasRevealed) return;
        textRevealScheduled = true;

        // Freeze video and lock onto the seamless static stage background
        video.pause();
        if (staticBg) {
          staticBg.style.opacity = '1';
        }

        // Graceful cinematic delay: allow the viewer to absorb the empty stage
        // before starting the staggered calligraphy and typography reveal
        setTimeout(() => {
          triggerTextReveal();
        }, 850);
      }

      if ('requestVideoFrameCallback' in video) {
        const monitorFrame = (_, metadata) => {
          if (textRevealScheduled || hasRevealed) return;
          if (metadata.mediaTime >= 7.92 || video.currentTime >= 7.92) {
            scheduleRevealAfterVideoCompletion();
            return;
          }
          video.requestVideoFrameCallback(monitorFrame);
        };
        video.requestVideoFrameCallback(monitorFrame);
      }

      video.addEventListener('timeupdate', () => {
        // Fallback check once video has reached its very final frame (7.92s of 8.0s)
        if (video.currentTime >= 7.92) {
          scheduleRevealAfterVideoCompletion();
        }
      });

      video.addEventListener('ended', () => {
        scheduleRevealAfterVideoCompletion();
      });
    } else {
      setTimeout(() => {
        triggerTextReveal();
      }, 500);
    }
  }

  // Trigger unified cinematic slide-in text reveal (all texts slide in together)
  function triggerTextReveal() {
    if (hasRevealed) return;
    hasRevealed = true;

    // Show text container and trigger smooth unified slide-in
    textOverlay.classList.remove('hidden');
    void textOverlay.offsetWidth; // Force reflow
    textOverlay.classList.add('revealed');

    // Unlock page scrolling after the unified slide-in completes
    setTimeout(() => {
      document.body.classList.remove('initial-lock');
    }, 1300);

    // Ensure audio is playing if paused
    if (bgAudio && bgAudio.paused) {
      bgAudio.play().then(() => {
        if (musicToggle) musicToggle.classList.add('playing');
      }).catch(err => console.log('Audio fallback info:', err));
    }
  }

  // Bind tap events
  if (tapBtn) {
    tapBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      startCurtainOpening();
    });
  }
  if (tapOverlay) {
    tapOverlay.addEventListener('click', startCurtainOpening);
  }
}

/* ==========================================================================
   2. FLOATING BACKGROUND MUSIC CONTROLLER
   ========================================================================== */
function initFloatingMusicPlayer() {
  const musicToggle = document.getElementById('music-toggle');
  const bgAudio = document.getElementById('bg-audio');
  if (!musicToggle || !bgAudio) return;

  musicToggle.addEventListener('click', () => {
    if (bgAudio.paused) {
      bgAudio.play().then(() => {
        musicToggle.classList.add('playing');
        musicToggle.setAttribute('aria-label', 'Pause music');
      }).catch(err => console.error('Audio play error:', err));
    } else {
      bgAudio.pause();
      musicToggle.classList.remove('playing');
      musicToggle.setAttribute('aria-label', 'Play music');
    }
  });

  // Keep UI synchronized with audio state
  bgAudio.addEventListener('play', () => musicToggle.classList.add('playing'));
  bgAudio.addEventListener('pause', () => musicToggle.classList.remove('playing'));
}

/* ==========================================================================
   3. REAL-TIME COUNTDOWN TIMER (10 January 2027 at 10:30 AM)
   ========================================================================== */
function initWeddingCountdown() {
  const daysEl = document.getElementById('days');
  const hoursEl = document.getElementById('hours');
  const minutesEl = document.getElementById('minutes');
  const secondsEl = document.getElementById('seconds');
  if (!daysEl || !hoursEl || !minutesEl || !secondsEl) return;

  // Target Date: 10 January 2027 10:30:00 (IST)
  const targetDate = new Date('2027-01-10T10:30:00+05:30').getTime();
  let lastD = '', lastH = '', lastM = '', lastS = '';

  function updateTimer() {
    const now = Date.now();
    const distance = targetDate - now;

    if (distance <= 0) {
      if (lastD !== '00') { daysEl.textContent = lastD = '00'; }
      if (lastH !== '00') { hoursEl.textContent = lastH = '00'; }
      if (lastM !== '00') { minutesEl.textContent = lastM = '00'; }
      if (lastS !== '00') { secondsEl.textContent = lastS = '00'; }
      return;
    }

    const d = Math.floor(distance / 86400000).toString().padStart(2, '0');
    const h = Math.floor((distance % 86400000) / 3600000).toString().padStart(2, '0');
    const m = Math.floor((distance % 3600000) / 60000).toString().padStart(2, '0');
    const s = Math.floor((distance % 60000) / 1000).toString().padStart(2, '0');

    if (d !== lastD) { daysEl.textContent = lastD = d; }
    if (h !== lastH) { hoursEl.textContent = lastH = h; }
    if (m !== lastM) { minutesEl.textContent = lastM = m; }
    if (s !== lastS) { secondsEl.textContent = lastS = s; }
  }

  updateTimer();
  let timerId = setInterval(updateTimer, 1000);

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      clearInterval(timerId);
    } else {
      updateTimer();
      timerId = setInterval(updateTimer, 1000);
    }
  });
}

/* ==========================================================================
   4. SCROLL-TRIGGERED SECTION ANIMATIONS (INTERSECTION OBSERVER)
   ========================================================================== */
function initScrollAnimations() {
  const sections = document.querySelectorAll('.scroll-section');
  if (!('IntersectionObserver' in window)) {
    sections.forEach(s => s.classList.add('in-view'));
    return;
  }

  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('in-view');
        obs.unobserve(entry.target);
      }
    });
  }, {
    threshold: 0.12,
    rootMargin: '0px 0px -30px 0px'
  });

  sections.forEach(section => observer.observe(section));
}

/* ==========================================================================
   5. CALENDAR INTEGRATION & WHATSAPP SHARING
   ========================================================================== */
function initCalendarAndSharing() {
  // Event Reminder buttons
  const calButtons = document.querySelectorAll('.add-cal-btn');
  calButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const title = btn.dataset.title;
      const venue = btn.dataset.venue;
      const start = btn.dataset.start;
      const end = btn.dataset.end;
      generateGoogleCalendarLink(title, venue, start, end);
    });
  });

  // Save All / Wedding Ceremony CTA
  const saveAllBtn = document.getElementById('save-all-calendar');
  if (saveAllBtn) {
    saveAllBtn.addEventListener('click', () => {
      generateGoogleCalendarLink(
        'Wedding Celebration — Mohamed Ansher. A & Nasreen. M',
        'Muslim Thozhil Varthaham Sangam Mahal, Market Road, Sivakasi',
        '2027-01-10T10:30:00',
        '2027-01-10T12:30:00'
      );
    });
  }

  // WhatsApp Share buttons
  const shareBtn = document.getElementById('share-invite-btn');
  const finalShareBtn = document.getElementById('final-share-whatsapp');
  [shareBtn, finalShareBtn].forEach(btn => {
    if (btn) {
      btn.addEventListener('click', () => {
        const shareText = encodeURIComponent(
          `*Save the Date — Wedding Invitation*\n\n` +
          `With the blessings of Allah, we joyfully invite you and your family to celebrate the wedding ceremony of:\n\n` +
          `✦ *Mohamed Ansher. A* & *Nasreen. M*\n\n` +
          `📅 *Sunday, 10 January 2027*\n` +
          `⏰ *10:30 AM – 12:30 PM* — Nikkah & Celebration\n` +
          `🍽️ *12:30 PM Onwards* — Walimah\n` +
          `📍 *Muslim Thozhil Varthaham Sangam Mahal*, Market Road, Sivakasi\n` +
          `🗺️ *Directions:* https://share.google/l7HHI9iZytrSHkWiG\n\n` +
          `Kindly view our digital wedding invitation here:\n${window.location.href}`
        );
        window.open(`https://api.whatsapp.com/send?text=${shareText}`, '_blank');
      });
    }
  });
}

function generateGoogleCalendarLink(title, venue, startIso, endIso) {
  const formatCalTime = (iso) => iso.replace(/[-:]/g, '');
  const startFormatted = formatCalTime(startIso);
  const endFormatted = formatCalTime(endIso);

  const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodeURIComponent(title)}&dates=${startFormatted}/${endFormatted}&details=${encodeURIComponent('You are cordially invited with family and friends.')}&location=${encodeURIComponent(venue)}&sf=true&output=xml`;

  window.open(url, '_blank');
}

/* ==========================================================================
   6. LUXURY GOLD DUST PARTICLES CANVAS (GPU-FRIENDLY PRE-RENDERED SPRITE)
   ========================================================================== */
function initLuxuryParticles() {
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return;
  }

  const canvas = document.getElementById('luxury-particles');
  if (!canvas) return;
  const ctx = canvas.getContext('2d', { alpha: true });
  if (!ctx) return;

  // Pre-render soft glowing gold particle sprite once (eliminates per-frame shadowBlur CPU lag)
  const spriteSize = 24;
  const sprite = document.createElement('canvas');
  sprite.width = spriteSize;
  sprite.height = spriteSize;
  const sCtx = sprite.getContext('2d');
  const half = spriteSize / 2;
  const radGrad = sCtx.createRadialGradient(half, half, 1, half, half, half);
  radGrad.addColorStop(0, 'rgba(255, 244, 214, 1)');
  radGrad.addColorStop(0.3, 'rgba(245, 215, 158, 0.85)');
  radGrad.addColorStop(0.65, 'rgba(227, 197, 141, 0.25)');
  radGrad.addColorStop(1, 'rgba(227, 197, 141, 0)');
  sCtx.fillStyle = radGrad;
  sCtx.fillRect(0, 0, spriteSize, spriteSize);

  let width = 0;
  let height = 0;

  function resizeCanvas() {
    const nextW = window.innerWidth;
    const nextH = window.innerHeight;
    // Ignore tiny mobile browser address-bar height jitters
    if (nextW === width && Math.abs(nextH - height) < 90) return;
    width = nextW;
    height = nextH;
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  resizeCanvas();

  let resizeTimer = null;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(resizeCanvas, 150);
  }, { passive: true });

  const particleCount = width < 600 ? 22 : 34;
  const particles = [];

  class Particle {
    constructor() {
      this.reset();
      this.y = Math.random() * height;
    }

    reset() {
      this.x = Math.random() * width;
      this.y = height + 10;
      this.size = (Math.random() * 2 + 1) * 4.5;
      this.speedY = Math.random() * 0.4 + 0.15;
      this.speedX = (Math.random() - 0.5) * 0.25;
      this.alpha = Math.random() * 0.55 + 0.25;
      this.pulseSpeed = Math.random() * 0.02 + 0.01;
      this.pulseAngle = Math.random() * Math.PI * 2;
    }

    update() {
      this.y -= this.speedY;
      this.x += this.speedX;
      this.pulseAngle += this.pulseSpeed;

      if (this.y < -12 || this.x < -12 || this.x > width + 12) {
        this.reset();
      }
    }

    draw() {
      const currentAlpha = Math.max(0.1, Math.min(1, this.alpha + Math.sin(this.pulseAngle) * 0.25));
      ctx.globalAlpha = currentAlpha;
      ctx.drawImage(sprite, this.x - this.size * 0.5, this.y - this.size * 0.5, this.size, this.size);
    }
  }

  for (let i = 0; i < particleCount; i++) {
    particles.push(new Particle());
  }

  let animationId = null;
  function animate() {
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < particles.length; i++) {
      particles[i].update();
      particles[i].draw();
    }
    ctx.globalAlpha = 1;
    animationId = requestAnimationFrame(animate);
  }

  animate();

  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      if (animationId) {
        cancelAnimationFrame(animationId);
        animationId = null;
      }
    } else if (!animationId) {
      animate();
    }
  });
}

/* ==========================================================================
   7. INTERACTIVE LUXURY SCRATCH-OFF CARD CONTROLLER
   ========================================================================== */
function initScratchCard() {
  const canvas = document.getElementById('scratch-canvas');
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  const hintPill = document.getElementById('scratch-hint-pill');
  const mainTitle = document.getElementById('scratch-main-title');

  // Tiny offscreen canvas for fast O(1) GPU->CPU scratch completion sampling
  const sampleW = 48;
  const sampleH = 30;
  const sampleCanvas = document.createElement('canvas');
  sampleCanvas.width = sampleW;
  sampleCanvas.height = sampleH;
  const sampleCtx = sampleCanvas.getContext('2d', { willReadFrequently: true });

  let isDrawing = false;
  let isRevealed = false;
  let hasInteracted = false;
  let lastCanvasWidth = 0;

  // Preload velvet texture once
  const velvetImg = new Image();
  let velvetLoaded = false;
  velvetImg.onload = () => {
    velvetLoaded = true;
    if (!isRevealed && !hasInteracted) {
      setupCanvas(true);
    }
  };
  velvetImg.src = 'images/velvet.webp';

  // Setup High-DPI canvas & paint the single seamless velvet background
  function setupCanvas(force = false) {
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    if (!force && Math.abs(rect.width - lastCanvasWidth) < 2) return;
    lastCanvasWidth = rect.width;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const w = rect.width;
    const h = rect.height;

    ctx.globalCompositeOperation = 'source-over';

    if (velvetLoaded) {
      ctx.drawImage(velvetImg, 0, 0, w, h);
    } else {
      const grad = ctx.createRadialGradient(w / 2, h / 2, 8, w / 2, h / 2, Math.max(w, h));
      grad.addColorStop(0, '#85112C');
      grad.addColorStop(0.5, '#56071B');
      grad.addColorStop(1, '#2E020D');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }
    drawInscription(w, h);
  }

  function drawInscription(w, h) {
    ctx.fillStyle = '#F5D79E';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '500 12px "Montserrat", sans-serif';
    ctx.letterSpacing = '2px';
    ctx.shadowColor = 'rgba(0, 0, 0, 0.85)';
    ctx.shadowBlur = 4;
    ctx.fillText('✦ SCRATCH TO REVEAL ✦', w / 2, h / 2);
    ctx.shadowBlur = 0;
  }

  // Scratch Erase Action
  function scratch(x, y) {
    if (isRevealed) return;

    if (!hasInteracted) {
      hasInteracted = true;
      if (hintPill) hintPill.classList.add('hidden');
    }

    ctx.globalCompositeOperation = 'destination-out';
    ctx.beginPath();
    ctx.arc(x, y, 22, 0, Math.PI * 2);
    ctx.fill();

    checkScratchCompletion();
  }

  // Calculate percentage of area scratched via fast downsampled offscreen canvas
  let checkThrottle = null;
  function checkScratchCompletion() {
    if (isRevealed || checkThrottle) return;
    checkThrottle = setTimeout(() => {
      checkThrottle = null;
      try {
        sampleCtx.clearRect(0, 0, sampleW, sampleH);
        sampleCtx.drawImage(canvas, 0, 0, sampleW, sampleH);
        const data = sampleCtx.getImageData(0, 0, sampleW, sampleH).data;

        let cleared = 0;
        const total = sampleW * sampleH;
        for (let i = 3; i < data.length; i += 4) {
          if (data[i] < 128) {
            cleared++;
          }
        }

        if ((cleared / total) * 100 >= 38) {
          revealEverything();
        }
      } catch (e) {
        // Fallback for tainted canvas if any
      }
    }, 180);
  }

  // Complete reveal transition
  function revealEverything() {
    if (isRevealed) return;
    isRevealed = true;

    canvas.classList.add('fade-out');
    if (hintPill) hintPill.classList.add('hidden');

    if (mainTitle) {
      mainTitle.style.transition = 'opacity 0.4s ease';
      mainTitle.style.opacity = '0';
      setTimeout(() => {
        mainTitle.textContent = 'Our forever begins';
        mainTitle.style.opacity = '1';
      }, 400);
    }
  }

  // Get coordinates relative to canvas
  function getPos(e) {
    const rect = canvas.getBoundingClientRect();
    if (e.touches && e.touches.length > 0) {
      return {
        x: e.touches[0].clientX - rect.left,
        y: e.touches[0].clientY - rect.top
      };
    }
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top
    };
  }

  // Mouse Listeners
  canvas.addEventListener('mousedown', (e) => {
    isDrawing = true;
    const { x, y } = getPos(e);
    scratch(x, y);
  });

  window.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    const { x, y } = getPos(e);
    scratch(x, y);
  }, { passive: true });

  window.addEventListener('mouseup', () => {
    isDrawing = false;
  }, { passive: true });

  // Touch Listeners
  canvas.addEventListener('touchstart', (e) => {
    e.preventDefault();
    isDrawing = true;
    const { x, y } = getPos(e);
    scratch(x, y);
  }, { passive: false });

  canvas.addEventListener('touchmove', (e) => {
    e.preventDefault();
    if (!isDrawing) return;
    const { x, y } = getPos(e);
    scratch(x, y);
  }, { passive: false });

  canvas.addEventListener('touchend', () => {
    isDrawing = false;
  }, { passive: true });

  // Initialize canvas after DOM layout settles
  setTimeout(() => setupCanvas(true), 200);
  window.addEventListener('resize', () => {
    if (!isRevealed && !hasInteracted) {
      setupCanvas(false);
    }
  }, { passive: true });
}
