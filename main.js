(() => {
  'use strict';

  const CONFETTI_COLORS = ['#FF5E7E', '#FFD23F', '#00C7B7', '#A66BFF'];
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const confettiCanvas = document.getElementById('confetti-canvas');
  let fireConfetti = null;

  if (typeof window.confetti === 'function' && confettiCanvas) {
    fireConfetti = window.confetti.create(confettiCanvas, {
      resize: true,
      useWorker: false,
    });
  }

  function launchConfetti(options) {
    if (!fireConfetti) return;
    fireConfetti({
      colors: CONFETTI_COLORS,
      ...options,
    });
  }

  // Layer 2: Bottom controls bar reveal
  const controlsBar = document.getElementById('controls-bar');
  let controlsRevealed = false;

  function revealControlsBar() {
    if (!controlsBar || controlsRevealed) return;
    controlsRevealed = true;
    controlsBar.classList.remove('is-hidden');
    controlsBar.setAttribute('aria-hidden', 'false');
  }

  // Under prefers-reduced-motion, show bottom controls immediately at full opacity
  if (prefersReducedMotion) {
    revealControlsBar();
  }

  // Layer 0: Subtle celebration zoom on background portrait (1 -> 1.03 -> 1, 500ms)
  const heroBg = document.getElementById('hero-bg');
  function zoomHeroBackground() {
    if (!heroBg || prefersReducedMotion) return;
    heroBg.classList.remove('is-zooming');
    void heroBg.offsetWidth;
    heroBg.classList.add('is-zooming');
  }

  if (heroBg) {
    heroBg.addEventListener('animationend', (event) => {
      if (event.animationName === 'heroCelebrateZoom') {
        heroBg.classList.remove('is-zooming');
      }
    });
  }

  // Celebrate CTA
  const celebrateBtn = document.getElementById('celebrate-btn');
  if (celebrateBtn) {
    celebrateBtn.addEventListener('click', () => {
      launchConfetti({
        particleCount: 140,
        spread: 75,
        origin: { y: 0.55 },
      });

      if (!prefersReducedMotion) {
        setTimeout(() => {
          launchConfetti({
            particleCount: 90,
            angle: 60,
            spread: 55,
            origin: { x: 0, y: 0.7 },
          });
        }, 200);

        setTimeout(() => {
          launchConfetti({
            particleCount: 90,
            angle: 120,
            spread: 55,
            origin: { x: 1, y: 0.7 },
          });
        }, 400);
      }

      zoomHeroBackground();
      revealControlsBar();
    });
  }

  // Music playback: new Audio on load, plus anywhere-tap & keypress fallback for mobile/desktop
  const musicBtn = document.getElementById('music-btn');
  const AUDIO_SRC = './assets/birthday.mp3';
  let birthdayAudio = null;
  let hasPlayedOnce = false;

  function setPlayingState(isPlaying) {
    if (!musicBtn) return;
    musicBtn.setAttribute('aria-pressed', String(isPlaying));
    musicBtn.setAttribute(
      'aria-label',
      isPlaying ? 'Pause birthday tune' : 'Play birthday tune'
    );
  }

  function getOrCreateAudio() {
    if (!birthdayAudio) {
      birthdayAudio = new Audio(AUDIO_SRC);
      birthdayAudio.addEventListener('ended', () => {
        setPlayingState(false);
      });
    }
    return birthdayAudio;
  }

  function removeUnlockListeners() {
    document.removeEventListener('pointerdown', handleFirstInteraction);
    document.removeEventListener('keydown', handleFirstInteraction);
  }

  function startAudio() {
    const audio = getOrCreateAudio();
    if (!audio.paused) return;

    const playPromise = audio.play();
    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          hasPlayedOnce = true;
          setPlayingState(true);
          removeUnlockListeners();
        })
        .catch(() => {
          setPlayingState(false);
        });
    } else {
      hasPlayedOnce = true;
      setPlayingState(true);
      removeUnlockListeners();
    }
  }

  function handleFirstInteraction(event) {
    if (musicBtn && musicBtn.contains(event.target)) return;
    startAudio();
  }

  window.addEventListener('load', startAudio);
  document.addEventListener('pointerdown', handleFirstInteraction);
  document.addEventListener('keydown', handleFirstInteraction);

  if (musicBtn) {
    musicBtn.addEventListener('click', () => {
      const audio = getOrCreateAudio();
      if (audio.paused) {
        if (!hasPlayedOnce && !prefersReducedMotion) {
          launchConfetti({
            particleCount: 25,
            spread: 45,
            scalar: 0.85,
            origin: { y: 0.88 },
          });
        }
        startAudio();
      } else {
        audio.pause();
        setPlayingState(false);
      }
    });
  }

  // Wish pill counter with 200ms count-up
  const wishBtn = document.getElementById('wish-btn');
  const wishCountEl = document.getElementById('wish-count');
  let wishCount = 1248;

  function animateWishCount(target) {
    if (!wishCountEl) return;
    if (prefersReducedMotion) {
      wishCountEl.textContent = `${target} wishes`;
      return;
    }

    const start = performance.now();
    const duration = 200;
    const from = target - 1;

    function tick(now) {
      const progress = Math.min(1, (now - start) / duration);
      const current = Math.round(from + (target - from) * progress);
      wishCountEl.textContent = `${current} wishes`;
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    }

    requestAnimationFrame(tick);
  }

  if (wishBtn && wishCountEl) {
    wishBtn.addEventListener('click', () => {
      wishCount += 1;
      animateWishCount(wishCount);

      if (!prefersReducedMotion) {
        launchConfetti({
          particleCount: 25,
          spread: 45,
          scalar: 0.85,
          origin: { y: 0.88 },
        });
      }
    });
  }
})();
