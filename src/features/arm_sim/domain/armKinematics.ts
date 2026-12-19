export interface ArmTarget {
  x: number;
  y: number;
  z: number;
}

export interface ArmConfig {
  l1Cm: number;
  l2Cm: number;
  baseHeightCm: number;
  elbowUp: boolean;
}

export interface ArmWaypoint {
  id: string;
  label: string;
  x: number;
  y: number;
  z: number;
  gripperOpen: number;
}

export interface ArmProjectDoc {
  schemaVersion: 1;
  type: 'robotic-arm-3d';
  name: string;
  config: ArmConfig;
  waypoints: ArmWaypoint[];
  updatedAt: string;
}

export interface ArmIkResult {
  baseDeg: number;
  shoulderDeg: number;
  elbowDeg: number;
  reachable: boolean;
  distCm: number;
  maxReachCm: number;
  shoulderServoUs: number;
  elbowServoUs: number;
  baseServoUs: number;
}

export const DEFAULT_ARM_CONFIG: ArmConfig = {
  l1Cm: 14,
  l2Cm: 12,
  baseHeightCm: 6,
  elbowUp: true,
};

export const DEFAULT_WAYPOINTS: ArmWaypoint[] = [
  { id: 'wp-1', label: 'Home Ready', x: 14, y: 15, z: 0, gripperOpen: 1 },
  { id: 'wp-2', label: 'Hover Cube', x: 14, y: 7, z: 10, gripperOpen: 1 },
  { id: 'wp-3', label: 'Grab Cube', x: 14, y: 2.8, z: 10, gripperOpen: 0.15 },
  { id: 'wp-4', label: 'Lift High', x: 12, y: 16, z: 0, gripperOpen: 0.15 },
  { id: 'wp-5', label: 'Drop Zone', x: 10, y: 3.5, z: -12, gripperOpen: 0.95 },
];

/** Solves 3-DOF base-yaw + planar shoulder/elbow inverse kinematics. */
export function solveArmIk(target: ArmTarget, cfg: ArmConfig): ArmIkResult {
  const baseRad = Math.atan2(target.z, target.x);
  const r = Math.hypot(target.x, target.z);
  const dy = target.y - cfg.baseHeightCm;
  const dist = Math.hypot(r, dy);
  const maxReach = cfg.l1Cm + cfg.l2Cm;
  const minReach = Math.abs(cfg.l1Cm - cfg.l2Cm) + 0.5;
  const reachable = dist <= maxReach && dist >= minReach && r > 0.2;

  const clampedDist = Math.min(Math.max(dist, minReach), maxReach - 0.05);
  const scale = dist > 0.001 ? clampedDist / dist : 1;
  const er = r * scale;
  const edy = dy * scale;

  const cosT2 = Math.min(
    1,
    Math.max(-1, (er * er + edy * edy - cfg.l1Cm ** 2 - cfg.l2Cm ** 2) / (2 * cfg.l1Cm * cfg.l2Cm))
  );
  const theta2 = cfg.elbowUp ? -Math.acos(cosT2) : Math.acos(cosT2);
  const k1 = cfg.l1Cm + cfg.l2Cm * Math.cos(theta2);
  const k2 = cfg.l2Cm * Math.sin(theta2);
  const theta1 = Math.atan2(edy, er) - Math.atan2(k2, k1);

  const toDeg = (v: number) => (v * 180) / Math.PI;
  const baseDeg = toDeg(baseRad);
  const shoulderDeg = toDeg(theta1);
  const elbowDeg = toDeg(theta2);

  const degToUs = (d: number) => Math.round(1500 + (Math.max(-90, Math.min(90, d)) / 90) * 900);

  return {
    baseDeg,
    shoulderDeg,
    elbowDeg,
    reachable,
    distCm: dist,
    maxReachCm: maxReach,
    baseServoUs: degToUs(baseDeg),
    shoulderServoUs: degToUs(shoulderDeg - 45),
    elbowServoUs: degToUs(elbowDeg),
  };
}

/** Validates an imported arm project JSON file. */
export function parseArmProject(raw: unknown): { doc?: ArmProjectDoc; error?: string } {
  const parsed = raw as Partial<ArmProjectDoc>;
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.waypoints)) {
    return { error: 'Arm JSON must include a waypoints array.' };
  }
  const cfg = parsed.config ?? DEFAULT_ARM_CONFIG;
  return {
    doc: {
      schemaVersion: 1,
      type: 'robotic-arm-3d',
      name: typeof parsed.name === 'string' ? parsed.name.slice(0, 60) : 'Imported Arm',
      config: {
        l1Cm: Number.isFinite(cfg.l1Cm) ? Math.max(6, Math.min(24, cfg.l1Cm)) : 14,
        l2Cm: Number.isFinite(cfg.l2Cm) ? Math.max(6, Math.min(24, cfg.l2Cm)) : 12,
        baseHeightCm: Number.isFinite(cfg.baseHeightCm) ? Math.max(3, Math.min(12, cfg.baseHeightCm)) : 6,
        elbowUp: Boolean(cfg.elbowUp),
      },
      waypoints: parsed.waypoints
        .filter((w): w is ArmWaypoint => Boolean(w && Number.isFinite(w.x) && Number.isFinite(w.y) && Number.isFinite(w.z)))
        .slice(0, 30)
        .map((w, idx) => ({
          id: typeof w.id === 'string' ? w.id : `wp-${idx + 1}`,
          label: typeof w.label === 'string' ? w.label.slice(0, 30) : `Step ${idx + 1}`,
          x: Math.max(-24, Math.min(24, w.x)),
          y: Math.max(1, Math.min(28, w.y)),
          z: Math.max(-24, Math.min(24, w.z)),
          gripperOpen: Number.isFinite(w.gripperOpen) ? Math.max(0, Math.min(1, w.gripperOpen)) : 1,
        })),
      updatedAt: new Date().toISOString(),
    },
  };
}
