export interface PcbTraceInput {
  currentAmps: number;
  tempRiseC: number;
  copperOz: number;
  internalLayer: boolean;
}

export interface PcbTraceResult {
  areaMil2: number;
  widthMil: number;
  widthMm: number;
  safeViaCount: number;
}

/** IPC-2221 / approx IPC-2152 trace width calculator for PCB copper pours. */
export function calculatePcbTraceWidth(input: PcbTraceInput): PcbTraceResult {
  const k = input.internalLayer ? 0.024 : 0.048;
  const current = Math.max(0.05, input.currentAmps);
  const dt = Math.max(1, input.tempRiseC);
  const thicknessMil = Math.max(0.5, input.copperOz) * 1.378;
  const areaMil2 = Math.pow(current / (k * Math.pow(dt, 0.44)), 1 / 0.725);
  const widthMil = areaMil2 / thicknessMil;
  const widthMm = widthMil * 0.0254;
  return {
    areaMil2,
    widthMil,
    widthMm,
    safeViaCount: Math.max(1, Math.ceil(current / 1.0)),
  };
}

export interface VisionFovInput {
  sensorWidthMm: number;
  focalLengthMm: number;
  frameWidthPx: number;
  targetDistanceM: number;
}

export interface VisionFovResult {
  fovDeg: number;
  sceneWidthM: number;
  pxPerCm: number;
}

/** Computes horizontal camera FOV and pixel resolution at distance for OpenCV & object detection. */
export function calculateVisionFov(input: VisionFovInput): VisionFovResult {
  const f = Math.max(0.5, input.focalLengthMm);
  const s = Math.max(0.5, input.sensorWidthMm);
  const d = Math.max(0.1, input.targetDistanceM);
  const fovRad = 2 * Math.atan(s / (2 * f));
  const sceneWidthM = 2 * d * Math.tan(fovRad / 2);
  const pxPerCm = input.frameWidthPx / (sceneWidthM * 100);
  return {
    fovDeg: (fovRad * 180) / Math.PI,
    sceneWidthM,
    pxPerCm,
  };
}

export interface FabJobInput {
  volumeCm3: number;
  infillPct: number;
  densityGcm3: number;
  kerfMm: number;
  targetSlotMm: number;
}

export interface FabJobResult {
  massGrams: number;
  printMinutesEst: number;
  laserCompensatedSlotMm: number;
}

/** Estimates 3D-print mass/time and laser/CNC kerf-compensated slot width. */
export function calculateFabJob(input: FabJobInput): FabJobResult {
  const effectiveFill = 0.25 + (Math.max(5, Math.min(100, input.infillPct)) / 100) * 0.75;
  const massGrams = input.volumeCm3 * effectiveFill * input.densityGcm3;
  const printMinutesEst = Math.max(5, massGrams * 2.4);
  const laserCompensatedSlotMm = Math.max(0.1, input.targetSlotMm - input.kerfMm);
  return { massGrams, printMinutesEst, laserCompensatedSlotMm };
}
