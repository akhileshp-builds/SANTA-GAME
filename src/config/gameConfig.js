export const GAME_WIDTH = 1280;
export const GAME_HEIGHT = 720;
export const GROUND_Y = 612;

export const STORAGE_KEYS = {
  HIGH_SCORE: 'santas_christmas_adventure_highscore_v1',
  BEST_GIFTS: 'santas_christmas_adventure_best_gifts_v1',
  SOUND_MUTED: 'santas_christmas_adventure_muted_v1'
};

export const GAMEPLAY = {
  INITIAL_LIVES: 5,
  MAX_LIVES: 5,
  INITIAL_TIME_SECONDS: 60,
  MAX_TIME_SECONDS: 99,
  BASE_SCROLL_SPEED: 365,
  MAX_SCROLL_SPEED: 760,
  SPEED_BOOST_MULTIPLIER: 1.45,
  SANTA_START_X: 250,
  SANTA_MIN_X: 74,
  SANTA_MAX_X: 940,
  SANTA_MOVE_SPEED: 430,
  SANTA_JUMP_VELOCITY: -775,
  SANTA_DOUBLE_JUMP_VELOCITY: -690,
  SANTA_FAST_FALL_VELOCITY: 960,
  INVULNERABLE_DURATION_MS: 1500,
  MAGNET_RADIUS: 270,
  MAGNET_PULL_SPEED: 740,
  GIFT_STREAK_BONUS_INTERVAL: 10,
  GIFT_STREAK_TIME_BONUS: 3,
  TIME_BELL_BONUS: 5
};

export const GESTURE_CONFIG = {
  MIN_SWIPE_DISTANCE: 45,
  COOLDOWN_MS: 110,
  AXIS_DOMINANCE_RATIO: 1.15,
  SLIDE_DURATION_MS: 560,
  HORIZONTAL_FLICK_MS: 280,
  HORIZONTAL_DRAG_HOLD_MS: 180,
  FORWARD_SPEED_MULTIPLIER: 1.28,
  BACKWARD_SPEED_MULTIPLIER: 1.12
};

export const POWERUP_CONFIG = {
  magnet: {
    key: 'powerup-magnet',
    label: 'Magnet',
    duration: 9000,
    color: 0xf43f5e,
    hex: '#f43f5e'
  },
  shield: {
    key: 'powerup-shield',
    label: 'Shield',
    duration: 14000,
    color: 0x38bdf8,
    hex: '#38bdf8'
  },
  speed: {
    key: 'powerup-speed',
    label: 'Speed Boost',
    duration: 6500,
    color: 0xfbbf24,
    hex: '#fbbf24'
  },
  multiplier: {
    key: 'powerup-multiplier',
    label: '2x Gifts',
    duration: 10000,
    color: 0x10b981,
    hex: '#10b981'
  }
};

export const ZONES = [
  { minScore: 0, name: 'North Pole Outskirts', speed: 365, spawnMinMs: 1150, spawnMaxMs: 1750 },
  { minScore: 350, name: 'Frosty Pine Woods', speed: 435, spawnMinMs: 980, spawnMaxMs: 1520 },
  { minScore: 850, name: 'Crystal Glacier', speed: 515, spawnMinMs: 820, spawnMaxMs: 1320 },
  { minScore: 1500, name: 'Starlight Village', speed: 595, spawnMinMs: 700, spawnMaxMs: 1160 },
  { minScore: 2400, name: 'Midnight Sleigh Express', speed: 680, spawnMinMs: 600, spawnMaxMs: 1020 }
];

export const COLORS = {
  SKY_TOP: 0x071324,
  SKY_BOTTOM: 0x153256,
  GOLD: '#ffd166',
  RED: '#ef233c',
  GREEN: '#2ec4b6',
  ICE: '#bae6fd',
  WHITE: '#f8fafc'
};

/**
 * Computes a logical canvas resolution matching the exact viewport aspect ratio
 * so the game fills 100% of any desktop, tablet, or portrait/landscape mobile screen.
 */
export function computeResponsiveSize(viewportW, viewportH) {
  const safeW = Math.max(320, viewportW || 1280);
  const safeH = Math.max(320, viewportH || 720);
  const aspect = safeW / safeH;

  if (aspect >= 1.15) {
    // Landscape / Desktop: keep crisp 720p vertical world, expand width to fill screen
    const height = 720;
    const width = Math.max(820, Math.round(height * aspect));
    return { width, height, isPortrait: false };
  }

  // Portrait / Narrow Mobile: keep 640px wide runway, expand height to fill screen
  const width = 640;
  const height = Math.max(640, Math.round(width / aspect));
  return { width, height, isPortrait: true };
}

export function getGroundY(sceneHeight) {
  const isPortrait = sceneHeight > 780;
  return sceneHeight - (isPortrait ? 155 : 108);
}

export function createPhaserConfig(Phaser, scenes, initialSize) {
  const size = initialSize || { width: GAME_WIDTH, height: GAME_HEIGHT };
  return {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: size.width,
    height: size.height,
    backgroundColor: '#071324',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: size.width,
      height: size.height
    },
    physics: {
      default: 'arcade',
      arcade: {
        gravity: { y: 1900 },
        debug: false
      }
    },
    input: {
      activePointers: 3
    },
    render: {
      antialias: true,
      roundPixels: false
    },
    scene: scenes
  };
}
