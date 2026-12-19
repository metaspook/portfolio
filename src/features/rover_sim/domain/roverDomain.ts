export interface ArenaObstacle {
  id: string;
  x: number;
  z: number;
  w: number;
  d: number;
  h: number;
  color: string;
}

export interface RoverSettings {
  mode: 'auto' | 'manual';
  maxSpeed: number;
  avoidDistCm: number;
  running: boolean;
}

export interface RoverTelemetry {
  distanceCm: number;
  speedMs: number;
  headingDeg: number;
  stateLabel: string;
  posX: number;
  posZ: number;
}

export interface RoverArenaDoc {
  schemaVersion: 1;
  type: 'autonomous-rover-3d';
  name: string;
  avoidDistCm: number;
  maxSpeed: number;
  obstacles: ArenaObstacle[];
  updatedAt: string;
}

export const ARENA_HALF_SIZE = 18;

export const DEFAULT_OBSTACLES: ArenaObstacle[] = [
  { id: 'obs-1', x: 7, z: -2, w: 3.2, d: 3.2, h: 3.4, color: '#f59e0b' },
  { id: 'obs-2', x: -8, z: 6, w: 4.0, d: 2.6, h: 2.8, color: '#ef4444' },
  { id: 'obs-3', x: 6, z: 9, w: 2.8, d: 4.2, h: 3.0, color: '#3b82f6' },
  { id: 'obs-4', x: -7, z: -8, w: 3.4, d: 3.4, h: 3.2, color: '#10b981' },
];

export function parseRoverArena(raw: unknown): { doc?: RoverArenaDoc; error?: string } {
  const parsed = raw as Partial<RoverArenaDoc>;
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.obstacles)) {
    return { error: 'Rover JSON must contain an obstacles array.' };
  }
  const obstacles: ArenaObstacle[] = parsed.obstacles
    .filter((o): o is ArenaObstacle => Boolean(o && Number.isFinite(o.x) && Number.isFinite(o.z)))
    .slice(0, 20)
    .map((o, idx) => ({
      id: typeof o.id === 'string' ? o.id : `obs-${idx + 1}`,
      x: Math.max(-14, Math.min(14, o.x)),
      z: Math.max(-14, Math.min(14, o.z)),
      w: Number.isFinite(o.w) ? Math.max(1.5, Math.min(6, o.w)) : 3,
      d: Number.isFinite(o.d) ? Math.max(1.5, Math.min(6, o.d)) : 3,
      h: Number.isFinite(o.h) ? Math.max(1.5, Math.min(6, o.h)) : 3,
      color: typeof o.color === 'string' ? o.color : '#f59e0b',
    }));

  return {
    doc: {
      schemaVersion: 1,
      type: 'autonomous-rover-3d',
      name: typeof parsed.name === 'string' ? parsed.name.slice(0, 60) : 'Imported Arena',
      avoidDistCm: Number.isFinite(parsed.avoidDistCm) ? Math.max(15, Math.min(120, parsed.avoidDistCm!)) : 55,
      maxSpeed: Number.isFinite(parsed.maxSpeed) ? Math.max(2, Math.min(12, parsed.maxSpeed!)) : 6,
      obstacles,
      updatedAt: new Date().toISOString(),
    },
  };
}
