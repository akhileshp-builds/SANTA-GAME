import { STORAGE_KEYS } from '../config/gameConfig.js';

/**
 * Centralized audio controller wrapping Phaser's Sound Manager.
 * Persists mute state, handles browser autoplay unlock restrictions gracefully,
 * and avoids overlapping duplicate BGM tracks across scene transitions.
 */
export default class AudioManager {
  constructor(game) {
    this.game = game;
    this.muted = this.loadMuteState();
    this.bgm = null;
    this.unlocked = false;
  }

  loadMuteState() {
    try {
      return window.localStorage.getItem(STORAGE_KEYS.SOUND_MUTED) === 'true';
    } catch {
      return false;
    }
  }

  saveMuteState() {
    try {
      window.localStorage.setItem(STORAGE_KEYS.SOUND_MUTED, String(this.muted));
    } catch {
      // Ignore storage failures
    }
  }

  applyMuteToSoundManager(scene) {
    if (scene?.sound) {
      scene.sound.mute = this.muted;
    }
  }

  /**
   * Registers one-time user gesture listeners so Web Audio unlocks cleanly
   * under strict browser autoplay policies.
   */
  bindUnlock(scene) {
    this.applyMuteToSoundManager(scene);

    if (!scene?.sound) return;

    if (!scene.sound.locked) {
      this.unlocked = true;
      return;
    }

    scene.sound.once('unlocked', () => {
      this.unlocked = true;
      if (!this.muted && this.bgm && !this.bgm.isPlaying) {
        this.bgm.play();
      }
    });
  }

  startMusic(scene, volume = 0.34) {
    if (!scene?.sound) return;
    this.applyMuteToSoundManager(scene);

    if (this.bgm && this.bgm.key === 'bgm-christmas') {
      if (!this.bgm.isPlaying && !this.muted && !scene.sound.locked) {
        this.bgm.play();
      }
      this.bgm.setVolume(volume);
      return;
    }

    if (scene.cache.audio.exists('bgm-christmas')) {
      this.bgm = scene.sound.add('bgm-christmas', {
        loop: true,
        volume
      });
      if (!this.muted && !scene.sound.locked) {
        this.bgm.play();
      }
    }
  }

  setMusicDuck(ducked) {
    if (this.bgm) {
      this.bgm.setVolume(ducked ? 0.14 : 0.34);
    }
  }

  stopMusic() {
    if (this.bgm && this.bgm.isPlaying) {
      this.bgm.stop();
    }
  }

  playSfx(scene, key, config = {}) {
    if (this.muted || !scene?.sound || scene.sound.locked) return;
    if (!scene.cache.audio.exists(key)) return;
    scene.sound.play(key, {
      volume: 0.55,
      ...config
    });
  }

  toggleMute(scene) {
    this.muted = !this.muted;
    this.saveMuteState();
    this.applyMuteToSoundManager(scene);

    if (!this.muted) {
      if (this.bgm && !this.bgm.isPlaying && !scene?.sound?.locked) {
        this.bgm.play();
      }
      this.playSfx(scene, 'sfx-click', { volume: 0.45 });
    }
    return this.muted;
  }

  isMuted() {
    return this.muted;
  }
}
