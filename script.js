function throttle(fn, delay) {
    let lastCall = 0;
    return function (...args) {
      const now = Date.now();
      if (now - lastCall >= delay) {
        lastCall = now;
        fn.apply(this, args);
      }
    };
  }
  
  function debounce(fn, delay) {
    let timer;
    return function (...args) {
      clearTimeout(timer);
      timer = setTimeout(() => fn.apply(this, args), delay);
    };
  }
  
  const loadingOverlay = document.getElementById('loading-overlay');
  const progressBar    = document.getElementById('progress-bar');
  const bossBanner     = document.getElementById('boss-banner');
  const unlockFlash    = document.getElementById('unlock-flash');
  const hudW           = document.getElementById('hud-w');
  const hudH           = document.getElementById('hud-h');
  const deviceBadge    = document.getElementById('device-badge');
  const hpFill         = document.getElementById('boss-hp-fill');
  const hpLabel        = document.getElementById('hp-label');
  
  const sections = Array.from(document.querySelectorAll('.section-locked'));
  
  let bossBannerShown = false;
  let flashTimeout;
  
  window.addEventListener('load', () => {
    setTimeout(() => {
      loadingOverlay.classList.add('fade-out');
      updateHUD(); 
    }, 2200);
  });
  
  function getDeviceLabel(width) {
    if (width < 600) return 'MOBILE';
    if (width < 900) return 'TABLET';
    return 'DESKTOP';
  }
  
  function updateHUD() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    hudW.textContent        = w + 'px';
    hudH.textContent        = h + 'px';
    deviceBadge.textContent = '⚡ ' + getDeviceLabel(w);
  }
  
  window.addEventListener('resize', debounce(updateHUD, 100));
  
  
  function showUnlockFlash(levelNum) {
    clearTimeout(flashTimeout);
    unlockFlash.textContent = `⚔ Level ${levelNum} Unlocked!`;
  
    unlockFlash.classList.remove('show');
    void unlockFlash.offsetWidth;
    unlockFlash.classList.add('show');
  
    flashTimeout = setTimeout(() => unlockFlash.classList.remove('show'), 2000);
  }
  
  function onScroll() {
    const scrollTop  = window.scrollY;
    const docHeight  = document.documentElement.scrollHeight - window.innerHeight;
    const progress   = Math.min((scrollTop / docHeight) * 100, 100);
  
    progressBar.style.width = progress + '%';
  
    if (progress >= 70 && !bossBannerShown) {
      bossBannerShown = true;
      bossBanner.classList.add('show');
    } else if (progress < 70 && bossBannerShown) {
      bossBannerShown = false;
      bossBanner.classList.remove('show');
    }
  
    const viewBottom = scrollTop + window.innerHeight;
  
    sections.forEach(section => {
      const threshold = section.offsetTop + 150;
  
      if (viewBottom > threshold && section.classList.contains('section-locked')) {
        section.classList.remove('section-locked');
        section.classList.add('section-unlocked');
  
        const level = section.dataset.level;
        if (level) showUnlockFlash(level);
      }
    });
  }
  
  window.addEventListener('scroll', throttle(onScroll, 16));
  
  if (hpFill) {
    hpFill.addEventListener('animationend', () => {
      hpLabel.textContent = '27%';
    });
  }