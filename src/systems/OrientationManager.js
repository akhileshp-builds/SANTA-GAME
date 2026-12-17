/**
 * Manages automatic landscape orientation locking, fullscreen requests,
 * viewport resize stabilization, and the Rotate Your Device overlay for mobile/tablet.
 */
export default class OrientationManager {
  constructor(options = {}) {
    this.win = options.win ?? (typeof window !== 'undefined' ? window : null);
    this.doc = options.doc ?? (typeof document !== 'undefined' ? document : null);
    this.onResize = options.onResize ?? (() => {});
    this.onPauseChange = options.onPauseChange ?? (() => {});

    this.overlayEl = options.overlayEl ?? (this.doc ? this.doc.getElementById('rotate-overlay') : null);
    this.active = false;
    this.gameplayActive = false;
    this.pausedByOrientation = false;
    this.pendingStartCallback = null;
    this.boundEvaluate = () => this.evaluateOrientation();
    this.boundDelayedEvaluate = () => {
      if (!this.win) return;
      this.win.setTimeout(() => this.evaluateOrientation(), 120);
    };

    this.attachListeners();
  }

  attachListeners() {
    if (!this.win) return;
    this.win.addEventListener('resize', this.boundEvaluate);
    this.win.addEventListener('orientationchange', this.boundDelayedEvaluate);
    if (this.doc) {
      this.doc.addEventListener('fullscreenchange', this.boundDelayedEvaluate);
      this.doc.addEventListener('webkitfullscreenchange', this.boundDelayedEvaluate);
    }
    const orientationObj = this.win.screen?.orientation;
    if (orientationObj?.addEventListener) {
      orientationObj.addEventListener('change', this.boundDelayedEvaluate);
    }
  }

  destroy() {
    if (!this.win) return;
    this.win.removeEventListener('resize', this.boundEvaluate);
    this.win.removeEventListener('orientationchange', this.boundDelayedEvaluate);
    if (this.doc) {
      this.doc.removeEventListener('fullscreenchange', this.boundDelayedEvaluate);
      this.doc.removeEventListener('webkitfullscreenchange', this.boundDelayedEvaluate);
    }
    const orientationObj = this.win.screen?.orientation;
    if (orientationObj?.removeEventListener) {
      orientationObj.removeEventListener('change', this.boundDelayedEvaluate);
    }
    this.hideOverlay();
    this.pendingStartCallback = null;
    this.active = false;
    this.gameplayActive = false;
  }

  isMobileOrTablet() {
    if (!this.win) return false;
    const nav = this.win.navigator || {};
    const ua = String(nav.userAgent || '');
    const isMobileUA = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini|Tablet|Mobile/i.test(ua);
    const hasTouch =
      'ontouchstart' in this.win ||
      (nav.maxTouchPoints || 0) > 0;
    const coarsePointer = Boolean(this.win.matchMedia?.('(pointer: coarse)')?.matches);
    const minSide = Math.min(this.win.innerWidth || 1280, this.win.innerHeight || 720);
    return isMobileUA || (hasTouch && (coarsePointer || minSide <= 1024));
  }

  isLandscape() {
    if (!this.win) return true;
    const w = this.win.innerWidth || 0;
    const h = this.win.innerHeight || 0;
    if (w > 0 && h > 0) {
      return w >= h;
    }
    const type = this.win.screen?.orientation?.type;
    if (typeof type === 'string') {
      return type.startsWith('landscape');
    }
    return true;
  }

  setSessionActive(isActive) {
    this.active = Boolean(isActive);
    if (!this.active) {
      this.gameplayActive = false;
      this.pausedByOrientation = false;
      this.pendingStartCallback = null;
      this.hideOverlay();
    }
  }

  setGameplayActive(isGameplay) {
    this.gameplayActive = Boolean(isGameplay);
    if (!this.gameplayActive) {
      this.pausedByOrientation = false;
      this.hideOverlay();
      return;
    }
    this.evaluateOrientation();
  }

  showOverlay() {
    if (!this.overlayEl) return;
    this.overlayEl.classList.remove('hidden');
    this.overlayEl.classList.add('visible');
    this.overlayEl.setAttribute('aria-hidden', 'false');
  }

  hideOverlay() {
    if (!this.overlayEl) return;
    this.overlayEl.classList.remove('visible');
    this.overlayEl.classList.add('hidden');
    this.overlayEl.setAttribute('aria-hidden', 'true');
  }

  async requestFullscreen() {
    if (!this.doc) return false;
    const root = this.doc.documentElement;
    if (!root) return false;
    const alreadyFullscreen = Boolean(this.doc.fullscreenElement || this.doc.webkitFullscreenElement);
    if (alreadyFullscreen) return true;

    const req = root.requestFullscreen || root.webkitRequestFullscreen;
    if (typeof req !== 'function') return false;

    try {
      await req.call(root);
      return true;
    } catch {
      return false;
    }
  }

  async lockLandscape() {
    const orientation = this.win?.screen?.orientation;
    if (!orientation || typeof orientation.lock !== 'function') {
      return false;
    }
    try {
      await orientation.lock('landscape');
      return true;
    } catch {
      return false;
    }
  }

  async unlockOrientation() {
    const orientation = this.win?.screen?.orientation;
    if (orientation && typeof orientation.unlock === 'function') {
      try {
        orientation.unlock();
      } catch {
        // Ignore unlock errors on unsupported browsers
      }
    }
    if (this.doc && (this.doc.fullscreenElement || this.doc.webkitFullscreenElement)) {
      const exitFn = this.doc.exitFullscreen || this.doc.webkitExitFullscreen;
      if (typeof exitFn === 'function') {
        try {
          await exitFn.call(this.doc);
        } catch {
          // Ignore exit fullscreen errors
        }
      }
    }
  }

  waitForLandscapeSettled(timeoutMs = 450) {
    if (!this.win || this.isLandscape()) {
      return Promise.resolve(true);
    }

    return new Promise((resolve) => {
      let done = false;
      let timerId = null;

      const finish = (result) => {
        if (done) return;
        done = true;
        if (timerId !== null) this.win.clearTimeout(timerId);
        this.win.removeEventListener('resize', check);
        this.win.removeEventListener('orientationchange', check);
        resolve(result);
      };

      const check = () => {
        if (this.isLandscape()) {
          // Give one frame for viewport metrics to stabilize
          this.win.setTimeout(() => finish(true), 60);
        }
      };

      this.win.addEventListener('resize', check);
      this.win.addEventListener('orientationchange', check);
      timerId = this.win.setTimeout(() => finish(this.isLandscape()), timeoutMs);
    });
  }

  /**
   * Called directly from the PLAY GAME user interaction.
   * Requests fullscreen + landscape lock on mobile/tablet, waits for layout readiness,
   * and either invokes onReady immediately or shows the Rotate Your Device overlay until rotated.
   */
  async ensureLandscapeAndStart(onReady) {
    this.active = true;

    if (!this.isMobileOrTablet()) {
      this.hideOverlay();
      this.onResize();
      onReady?.();
      return { isLandscape: true, locked: false, fullscreen: false };
    }

    const fullscreen = await this.requestFullscreen();
    const locked = await this.lockLandscape();

    if (!this.isLandscape()) {
      await this.waitForLandscapeSettled(locked ? 550 : 280);
    }

    this.onResize();

    if (this.isLandscape()) {
      this.hideOverlay();
      this.pendingStartCallback = null;
      onReady?.();
      return { isLandscape: true, locked, fullscreen };
    }

    // Fallback for browsers (e.g. iOS Safari) that do not allow programmatic lock
    this.pendingStartCallback = onReady || null;
    this.showOverlay();
    return { isLandscape: false, locked, fullscreen };
  }

  evaluateOrientation() {
    if (!this.active) return;

    // Always recalculate Phaser canvas size cleanly on viewport/orientation changes
    this.onResize();

    if (!this.isMobileOrTablet()) {
      this.hideOverlay();
      if (this.pausedByOrientation) {
        this.pausedByOrientation = false;
        this.onPauseChange(false);
      }
      return;
    }

    const landscape = this.isLandscape();

    if (landscape) {
      this.hideOverlay();

      if (this.pendingStartCallback) {
        const cb = this.pendingStartCallback;
        this.pendingStartCallback = null;
        cb();
        return;
      }

      if (this.gameplayActive && this.pausedByOrientation) {
        this.pausedByOrientation = false;
        this.onPauseChange(false);
      }
    } else if (this.gameplayActive || this.pendingStartCallback) {
      this.showOverlay();
      if (this.gameplayActive && !this.pausedByOrientation) {
        this.pausedByOrientation = true;
        this.onPauseChange(true);
      }
    }
  }
}
