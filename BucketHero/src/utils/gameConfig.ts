export type FruitKey = 'strawberry' | 'apple' | 'banana' | 'mango';

export const FRUITS: { key: FruitKey; emoji: string; label: string }[] = [
  { key: 'strawberry', emoji: '🍓', label: 'Strawberry' },
  { key: 'apple',      emoji: '🍎', label: 'Apple' },
  { key: 'banana',     emoji: '🍌', label: 'Banana' },
  { key: 'mango',      emoji: '🥭', label: 'Mango' },
];

export type TargetMap = Record<FruitKey, number>;

// ─── Level Phase ────────────────────────────────────────────────
export type LevelPhase = 'basic' | 'timer' | 'powerup' | 'obstacle' | 'endless';

export const getPhase = (level: number): LevelPhase => {
  if (level <= 3)  return 'basic';
  if (level <= 6)  return 'timer';
  if (level <= 10) return 'powerup';
  if (level <= 15) return 'obstacle';
  return 'endless';
};

export const PHASE_LABELS: Record<LevelPhase, string> = {
  basic:    '🌱 Basic',
  timer:    '⏱ Timed',
  powerup:  '⚡ Power-Up',
  obstacle: '🚧 Obstacle',
  endless:  '🔥 Expert',
};

// ─── Targets ────────────────────────────────────────────────────
export const getTargetsForLevel = (level: number): TargetMap => {
  const phase = getPhase(level);
  // Keep targets small and achievable within the timer
  const multiplier =
    phase === 'basic'    ? 1 :
    phase === 'timer'    ? 1.2 :
    phase === 'powerup'  ? 1.5 :
    phase === 'obstacle' ? 1.8 : 2;
  return {
    strawberry: Math.round(4 * multiplier),
    apple:      Math.round(3 * multiplier),
    banana:     Math.round(2 * multiplier),
    mango:      Math.round(2 * multiplier),
  };
};

// ─── Timer ──────────────────────────────────────────────────────
export const getTimer = (level: number): number | null => {
  if (level <= 3) return null;           // no timer for basic
  if (level <= 6) return 30;
  if (level <= 10) return 25;
  if (level <= 15) return 20;
  return 15;                             // endless: hardest timer
};

// ─── Fall speed ─────────────────────────────────────────────────
export const getFallSpeed = (level: number): number => {
  return 2.5 + (level - 1) * 0.8;
};

// ─── Spawn interval (ms) ────────────────────────────────────────
export const getSpawnInterval = (level: number, timeLeft: number | null, totalTime: number | null): number => {
  const base = Math.max(600, 1400 - (level - 1) * 60);
  if (totalTime === null || timeLeft === null) return base;
  // As timeLeft decreases from totalTime to 0, interval shrinks from base to 200ms
  const ratio = 1 - (timeLeft / totalTime); // 0 at start, 1 at end
  return Math.max(200, base - ratio * (base - 200));
};

// ─── Power-Ups ──────────────────────────────────────────────────
export type PowerUpType = 'magnet' | 'slow' | 'double';
export interface PowerUp {
  type: PowerUpType;
  emoji: string;
  label: string;
  duration: number; // ms
}
export const POWER_UPS: PowerUp[] = [
  { type: 'magnet', emoji: '🧲', label: 'Magnet',      duration: 4000 },
  { type: 'slow',   emoji: '🐢', label: 'Slow Motion', duration: 5000 },
  { type: 'double', emoji: '2️⃣',  label: '2× Points',  duration: 6000 },
];
export const POWERUP_SPAWN_CHANCE = 0.12; // 12% chance per fruit spawn

// ─── Obstacles ──────────────────────────────────────────────────
export type ObstacleType = 'bomb' | 'rotten';
export interface Obstacle {
  type: ObstacleType;
  emoji: string;
  label: string;
}
export const OBSTACLES: Obstacle[] = [
  { type: 'bomb',   emoji: '💣', label: 'Bomb'   },
  { type: 'rotten', emoji: '🤢', label: 'Rotten' },
];
export const OBSTACLE_SPAWN_CHANCE = 0.15;

// ─── Bucket ─────────────────────────────────────────────────────
export const BUCKET_WIDTH  = 80;
export const BUCKET_HEIGHT = 50;
export const FRUIT_SIZE    = 40;
