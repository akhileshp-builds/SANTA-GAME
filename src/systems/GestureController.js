import { GESTURE_CONFIG } from '../config/gameConfig.js';

/**
 * Dedicated swipe/gesture controller for mobile and tablet play.
 * Translates natural finger swipes into jump, double jump, slide/fast-fall,
 * and smooth forward/backward movement without interfering with desktop keyboard controls.
 */
export default class GestureController {
  constructor(scene, callbacks = {}, options = {}) {
    this.scene = scene;
    this.callbacks = callbacks;

    this.minSwipeDistance = options.minSwipeDistance ?? GESTURE_CONFIG.MIN_SWIPE_DISTANCE;
    this.cooldownMs = options.cooldownMs ?? GESTURE_CONFIG.COOLDOWN_MS;
    this.axisRatio = options.axisRatio ?? GESTURE_CONFIG.AXIS_DOMINANCE_RATIO;
    this.slideDurationMs = options.slideDurationMs ?? GESTURE_CONFIG.SLIDE_DURATION_MS;
    this.horizontalFlickMs = options.horizontalFlickMs ?? GESTURE_CONFIG.HORIZONTAL_FLICK_MS;
    this.horizontalDragHoldMs = options.horizontalDragHoldMs ?? GESTURE_CONFIG.HORIZONTAL_DRAG_HOLD_MS;
    this.forwardSpeedMultiplier = options.forwardSpeedMultiplier ?? GESTURE_CONFIG.FORWARD_SPEED_MULTIPLIER;
    this.backwardSpeedMultiplier = options.backwardSpeedMultiplier ?? GESTURE_CONFIG.BACKWARD_SPEED_MULTIPLIER;
    this.allowNonTouch = Boolean(options.allowNonTouch);
    this.nowFn = options.nowFn ?? (() => this.scene?.time?.now ?? Date.now());

    this.activePointers = new Map();
    this.lastVerticalAt = -Infinity;
    this.lastHorizontalAt = -Infinity;
    this.slideUntil = 0;
    this.activeHorizontalDir = 0;
    this.horizontalUntil = 0;

    this.boundDown = (pointer, currentlyOver) => this.handlePointerDown(pointer, currentlyOver);
    this.boundMove = (pointer) => this.handlePointerMove(pointer);
    this.boundUp = (pointer) => this.handlePointerUp(pointer);

    this.bindInputListeners();
  }

  bindInputListeners() {
    const input = this.scene?.input;
    if (!input) return;
    input.on('pointerdown', this.boundDown);
    input.on('pointermove', this.boundMove);
    input.on('pointerup', this.boundUp);
    input.on('pointercancel', this.boundUp);
  }

  isEligiblePointer(pointer) {
    if (!pointer) return false;
    if (this.allowNonTouch) return true;
    if (pointer.wasTouch) return true;
    const rawType = pointer.event?.pointerType;
    return rawType === 'touch' || rawType === 'pen';
  }

  getEffectiveMinDistance() {
    const width = this.scene?.scale?.width || 1280;
    const scaleFactor = Math.max(0.85, Math.min(1.2, width / 1280));
    return Math.round(this.minSwipeDistance * scaleFactor);
  }

  handlePointerDown(pointer, currentlyOver = []) {
    if (this.callbacks.canProcess && !this.callbacks.canProcess()) return;
    if (!this.isEligiblePointer(pointer)) return;
    if (Array.isArray(currentlyOver) && currentlyOver.length > 0) return;

    const topExclusionY = this.callbacks.getTopExclusionY ? this.callbacks.getTopExclusionY() : 88;
    if (pointer.y <= topExclusionY) return;

    const now = this.nowFn();
    this.activePointers.set(pointer.id, {
      id: pointer.id,
      startX: pointer.x,
      startY: pointer.y,
      lastX: pointer.x,
      lastY: pointer.y,
      startTime: now,
      lockedAxis: null,
      triggered: false
    });
  }

  handlePointerMove(pointer) {
    const gesture = this.activePointers.get(pointer?.id);
    if (!gesture) return;

    if (this.callbacks.canProcess && !this.callbacks.canProcess()) {
      this.activePointers.delete(pointer.id);
      return;
    }

    const now = this.nowFn();
    const dx = pointer.x - gesture.startX;
    const dy = pointer.y - gesture.startY;
    const absDx = Math.abs(dx);
    const absDy = Math.abs(dy);
    const minDist = this.getEffectiveMinDistance();

    if (!gesture.lockedAxis) {
      if (absDy >= minDist && absDy >= absDx * this.axisRatio) {
        if (now - this.lastVerticalAt < this.cooldownMs) {
          return;
        }
        gesture.lockedAxis = 'vertical';
        gesture.triggered = true;
        this.lastVerticalAt = now;

        if (dy < 0) {
          // Swipe bottom to top: Jump / Double Jump
          this.slideUntil = 0;
          this.callbacks.onJump?.();
        } else {
          // Swipe top to bottom: Slide / Fast Fall
          this.slideUntil = now + this.slideDurationMs;
          this.callbacks.onSlide?.(this.slideDurationMs);
        }
      } else if (absDx >= minDist && absDx >= absDy * this.axisRatio) {
        if (now - this.lastHorizontalAt < this.cooldownMs) {
          return;
        }
        gesture.lockedAxis = 'horizontal';
        gesture.triggered = true;
        this.lastHorizontalAt = now;

        const dir = dx > 0 ? 1 : -1;
        this.activeHorizontalDir = dir;
        this.horizontalUntil = now + this.horizontalFlickMs;
        this.callbacks.onHorizontalMove?.(dir);
      }
    } else if (gesture.lockedAxis === 'horizontal') {
      // Allow smooth continuous steering while finger keeps moving horizontally
      const stepDx = pointer.x - gesture.lastX;
      if (Math.abs(stepDx) >= 6) {
        const dir = stepDx > 0 ? 1 : -1;
        if (dir !== this.activeHorizontalDir) {
          this.activeHorizontalDir = dir;
          this.callbacks.onHorizontalMove?.(dir);
        }
        this.horizontalUntil = now + this.horizontalDragHoldMs;
      }
    }

    gesture.lastX = pointer.x;
    gesture.lastY = pointer.y;
  }

  handlePointerUp(pointer) {
    if (!pointer) return;
    if (this.activePointers.has(pointer.id)) {
      this.handlePointerMove(pointer);
      this.activePointers.delete(pointer.id);
    }
  }

  getMovementInput(now = this.nowFn()) {
    const horizontalActive = this.activeHorizontalDir !== 0 && now < this.horizontalUntil;
    if (!horizontalActive && now >= this.horizontalUntil) {
      this.activeHorizontalDir = 0;
    }

    const moveX = horizontalActive ? this.activeHorizontalDir : 0;
    const speedMultiplier = horizontalActive
      ? (moveX > 0 ? this.forwardSpeedMultiplier : this.backwardSpeedMultiplier)
      : 1;

    return {
      moveX,
      speedMultiplier,
      wantsSlide: now < this.slideUntil
    };
  }

  reset() {
    this.activePointers.clear();
    this.slideUntil = 0;
    this.activeHorizontalDir = 0;
    this.horizontalUntil = 0;
  }

  destroy() {
    const input = this.scene?.input;
    if (input) {
      input.off('pointerdown', this.boundDown);
      input.off('pointermove', this.boundMove);
      input.off('pointerup', this.boundUp);
      input.off('pointercancel', this.boundUp);
    }
    this.reset();
  }
}
