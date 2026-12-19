import { useMemo, useState } from 'react';
import { BeginnerTip } from '../../../shared/components/BeginnerTip';

/** Interactive Pre-Algebra & Algebra sensor mapping explorer: y = mx + b. */
export function MathMapSandbox() {
  const [rawAdc, setRawAdc] = useState(512);
  const [outMin, setOutMin] = useState(0);
  const [outMax, setOutMax] = useState(180);

  const mapped = outMin + (rawAdc / 1023) * (outMax - outMin);
  const slope = (outMax - outMin) / 1023;

  return (
    <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#F8FAFC]">
          Sensor Mapping Sandbox (Pre-Algebra &amp; Algebra)
        </p>
        <span className="font-mono text-xs text-[#60A5FA] tabular-nums">
          y = {slope.toFixed(3)}·x + {outMin}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
        <label className="text-xs text-[#CBD5E1] space-y-1">
          <div className="flex justify-between font-mono tabular-nums">
            <span>ADC Input (x)</span>
            <span className="text-[#F8FAFC]">{rawAdc}</span>
          </div>
          <input type="range" min={0} max={1023} value={rawAdc} onChange={(e) => setRawAdc(Number(e.target.value))} className="w-full" />
        </label>
        <label className="text-xs text-[#CBD5E1] space-y-1">
          <div className="flex justify-between font-mono tabular-nums">
            <span>Output Min (b)</span>
            <span className="text-[#F8FAFC]">{outMin}°</span>
          </div>
          <input type="range" min={-180} max={90} value={outMin} onChange={(e) => setOutMin(Number(e.target.value))} className="w-full" />
        </label>
        <label className="text-xs text-[#CBD5E1] space-y-1">
          <div className="flex justify-between font-mono tabular-nums">
            <span>Output Max</span>
            <span className="text-[#F8FAFC]">{outMax}°</span>
          </div>
          <input type="range" min={90} max={360} value={outMax} onChange={(e) => setOutMax(Number(e.target.value))} className="w-full" />
        </label>
      </div>

      <div className="space-y-1.5">
        <div className="h-3 bg-[#161E2E] rounded overflow-hidden">
          <div
            className="h-full bg-[#3B82F6] transition-transform origin-left"
            style={{ transform: `scaleX(${rawAdc / 1023})` }}
          />
        </div>
        <p className="font-mono text-xs text-[#34D399] tabular-nums">
          Mapped output: {mapped.toFixed(1)}° (from raw {rawAdc} / 1023)
        </p>
      </div>
      <BeginnerTip>
        Every time you read a joystick, potentiometer, or battery pin, Arduino gives 0–1023. Linear algebra scaling turns that raw number into a real angle or speed.
      </BeginnerTip>
    </div>
  );
}

/** Interactive Geometry + 3D Print / Laser / CNC area & volume visualizer. */
export function MathGeometrySandbox() {
  const [lengthMm, setLengthMm] = useState(120);
  const [widthMm, setWidthMm] = useState(80);
  const [heightMm, setHeightMm] = useState(4);
  const [kerfMm, setKerfMm] = useState(0.2);

  const areaMm2 = lengthMm * widthMm;
  const volumeCm3 = (areaMm2 * heightMm) / 1000;
  const perimeterMm = 2 * (lengthMm + widthMm);
  const compensatedL = lengthMm + kerfMm;

  return (
    <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#F8FAFC]">
          Geometry &amp; Laser/3D-Print Plate Sandbox
        </p>
        <span className="font-mono text-xs text-[#F59E0B] tabular-nums">
          Perimeter {perimeterMm} mm · Vol {volumeCm3.toFixed(1)} cm³
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <svg viewBox="0 0 220 120" className="md:col-span-5 w-full h-32 bg-[#090C12] border border-[#1F2737] rounded-lg" role="img" aria-label="Plate geometry preview">
          <rect
            x={110 - Math.min(88, lengthMm * 0.44)}
            y={60 - Math.min(44, widthMm * 0.36)}
            width={Math.min(176, lengthMm * 0.88)}
            height={Math.min(88, widthMm * 0.72)}
            fill="rgba(59,130,246,0.16)"
            stroke="#60A5FA"
            strokeWidth="2"
            rx="3"
          />
          <text x="110" y="64" textAnchor="middle" fill="#E2E8F0" fontSize="11" fontFamily="monospace">
            {lengthMm} × {widthMm} mm
          </text>
        </svg>

        <div className="md:col-span-7 grid grid-cols-2 gap-3 text-xs text-[#CBD5E1]">
          <label className="space-y-1">
            <div className="flex justify-between font-mono tabular-nums"><span>Length</span><span>{lengthMm} mm</span></div>
            <input type="range" min={30} max={200} value={lengthMm} onChange={(e) => setLengthMm(Number(e.target.value))} className="w-full" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between font-mono tabular-nums"><span>Width</span><span>{widthMm} mm</span></div>
            <input type="range" min={20} max={140} value={widthMm} onChange={(e) => setWidthMm(Number(e.target.value))} className="w-full" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between font-mono tabular-nums"><span>Thickness</span><span>{heightMm} mm</span></div>
            <input type="range" min={1} max={30} value={heightMm} onChange={(e) => setHeightMm(Number(e.target.value))} className="w-full" />
          </label>
          <label className="space-y-1">
            <div className="flex justify-between font-mono tabular-nums"><span>Laser/CNC Kerf</span><span>{kerfMm.toFixed(1)} mm</span></div>
            <input type="range" min={0} max={3} step={0.1} value={kerfMm} onChange={(e) => setKerfMm(Number(e.target.value))} className="w-full" />
          </label>
        </div>
      </div>

      <p className="font-mono text-xs text-[#94A3B8] tabular-nums">
        Compensated outer cut length: <span className="text-[#34D399]">{compensatedL.toFixed(1)} mm</span> · Solid PLA est. weight: <span className="text-[#F8FAFC]">{(volumeCm3 * 1.24).toFixed(1)} g</span>
      </p>
    </div>
  );
}

/** Interactive Linear Algebra 2D rotation matrix explorer for OpenCV, AI & robot frames. */
export function MathMatrixSandbox() {
  const [angleDeg, setAngleDeg] = useState(35);
  const [vx, setVx] = useState(1.0);
  const [vy, setVy] = useState(0.4);

  const rad = (angleDeg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  const rx = c * vx - s * vy;
  const ry = s * vx + c * vy;

  const toSvg = (x: number, y: number) => ({ x: 110 + x * 64, y: 110 - y * 64 });
  const p0 = toSvg(vx, vy);
  const p1 = toSvg(rx, ry);

  return (
    <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#F8FAFC]">
          2D Rotation Matrix Sandbox (Linear Algebra)
        </p>
        <span className="font-mono text-xs text-[#A78BFA] tabular-nums">
          R({angleDeg}°) = [{c.toFixed(2)}, {(-s).toFixed(2)}; {s.toFixed(2)}, {c.toFixed(2)}]
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
        <svg viewBox="0 0 220 220" className="md:col-span-4 w-full max-w-[210px] mx-auto bg-[#090C12] border border-[#1F2737] rounded-lg" role="img" aria-label="2D vector rotation">
          <line x1="10" y1="110" x2="210" y2="110" stroke="#1F2737" />
          <line x1="110" y1="10" x2="110" y2="210" stroke="#1F2737" />
          <circle cx="110" cy="110" r={64 * Math.hypot(vx, vy)} fill="none" stroke="#1E293B" strokeDasharray="4 4" />
          <line x1="110" y1="110" x2={p0.x} y2={p0.y} stroke="#64748B" strokeWidth="2.5" strokeDasharray="4 3" />
          <circle cx={p0.x} cy={p0.y} r="4" fill="#94A3B8" />
          <line x1="110" y1="110" x2={p1.x} y2={p1.y} stroke="#3B82F6" strokeWidth="3" />
          <circle cx={p1.x} cy={p1.y} r="5.5" fill="#60A5FA" />
        </svg>

        <div className="md:col-span-8 space-y-3 text-xs text-[#CBD5E1]">
          <label className="block space-y-1">
            <div className="flex justify-between font-mono tabular-nums"><span>Rotation θ</span><span>{angleDeg}°</span></div>
            <input type="range" min={-180} max={180} value={angleDeg} onChange={(e) => setAngleDeg(Number(e.target.value))} className="w-full" />
          </label>
          <div className="grid grid-cols-2 gap-3">
            <label className="space-y-1">
              <div className="flex justify-between font-mono tabular-nums"><span>Input X</span><span>{vx.toFixed(1)}</span></div>
              <input type="range" min={-1.2} max={1.2} step={0.1} value={vx} onChange={(e) => setVx(Number(e.target.value))} className="w-full" />
            </label>
            <label className="space-y-1">
              <div className="flex justify-between font-mono tabular-nums"><span>Input Y</span><span>{vy.toFixed(1)}</span></div>
              <input type="range" min={-1.2} max={1.2} step={0.1} value={vy} onChange={(e) => setVy(Number(e.target.value))} className="w-full" />
            </label>
          </div>
          <p className="font-mono text-xs text-[#34D399] tabular-nums">
            Original ({vx.toFixed(2)}, {vy.toFixed(2)}) → Rotated ({rx.toFixed(2)}, {ry.toFixed(2)})
          </p>
          <BeginnerTip>
            OpenCV uses this exact 2×2 matrix to rotate camera frames, and drones use the 3×3 version to keep level in 3D space.
          </BeginnerTip>
        </div>
      </div>
    </div>
  );
}

/** Interactive Difference Equation exponential smoothing filter sandbox. */
export function MathDiffEqSandbox() {
  const [alpha, setAlpha] = useState(0.25);

  const { rawPts, filtPts } = useMemo(() => {
    const samples = [0, 0, 0.2, 0.9, 1.35, 0.8, 1.18, 0.88, 1.12, 0.94, 1.08, 0.97, 1.04, 0.99, 1.02, 1.0];
    let y = 0;
    const raw: string[] = [];
    const filt: string[] = [];
    samples.forEach((x, k) => {
      y = (1 - alpha) * y + alpha * x;
      const sx = 20 + (k / (samples.length - 1)) * 360;
      raw.push(`${sx.toFixed(1)},${(115 - x * 75).toFixed(1)}`);
      filt.push(`${sx.toFixed(1)},${(115 - y * 75).toFixed(1)}`);
    });
    return { rawPts: raw.join(' '), filtPts: filt.join(' ') };
  }, [alpha]);

  return (
    <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#F8FAFC]">
          Difference Equation Filter Sandbox (y[k] = (1−α)y[k−1] + αx[k])
        </p>
        <span className="font-mono text-xs text-[#34D399] tabular-nums">α = {alpha.toFixed(2)}</span>
      </div>

      <svg viewBox="0 0 400 135" className="w-full h-36 bg-[#090C12] border border-[#1F2737] rounded-lg" role="img" aria-label="Raw vs filtered step signal">
        <line x1="20" y1="40" x2="380" y2="40" stroke="#1E293B" strokeDasharray="4 4" />
        <polyline points={rawPts} fill="none" stroke="#64748B" strokeWidth="2" strokeDasharray="4 3" />
        <polyline points={filtPts} fill="none" stroke="#34D399" strokeWidth="3" />
      </svg>

      <label className="block space-y-1 text-xs text-[#CBD5E1]">
        <div className="flex justify-between font-mono tabular-nums">
          <span>Smoothing Factor (lower = smoother, higher = faster response)</span>
          <span>{alpha.toFixed(2)}</span>
        </div>
        <input type="range" min={0.05} max={0.95} step={0.05} value={alpha} onChange={(e) => setAlpha(Number(e.target.value))} className="w-full" />
      </label>
      <BeginnerTip>
        Dashed grey is a shaky ultrasonic/IMU reading. Green is the smoothed output calculated with one simple difference equation per loop.
      </BeginnerTip>
    </div>
  );
}

/** Interactive Probability / Object Detection Confidence Threshold sandbox. */
export function MathProbabilitySandbox() {
  const [threshold, setThreshold] = useState(0.6);
  const detections = [
    { label: 'Person', score: 0.94, real: true },
    { label: 'Drone', score: 0.81, real: true },
    { label: 'Arm', score: 0.67, real: true },
    { label: 'Shadow', score: 0.54, real: false },
    { label: 'Wire', score: 0.42, real: true },
    { label: 'Reflection', score: 0.29, real: false },
  ];

  const kept = detections.filter((d) => d.score >= threshold);
  const falsePos = kept.filter((d) => !d.real).length;

  return (
    <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-[#F8FAFC]">
          Object Detection Confidence Threshold (Probability)
        </p>
        <span className="font-mono text-xs text-[#F59E0B] tabular-nums">
          Kept {kept.length}/{detections.length} · False alarms: {falsePos}
        </span>
      </div>

      <label className="block space-y-1 text-xs text-[#CBD5E1]">
        <div className="flex justify-between font-mono tabular-nums">
          <span>Confidence Threshold</span>
          <span>{Math.round(threshold * 100)}%</span>
        </div>
        <input type="range" min={0.2} max={0.95} step={0.05} value={threshold} onChange={(e) => setThreshold(Number(e.target.value))} className="w-full" />
      </label>

      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
        {detections.map((d) => {
          const accepted = d.score >= threshold;
          return (
            <div
              key={d.label}
              className={`p-2.5 rounded-lg border text-xs font-mono ${
                accepted
                  ? d.real
                    ? 'bg-[#0F261D] border-[#10B981] text-[#6EE7B7]'
                    : 'bg-[#2A1417] border-[#EF4444] text-[#FCA5A5]'
                  : 'bg-[#10151F] border-[#1F2737] text-[#475569]'
              }`}
            >
              <p className="font-sans font-semibold">{d.label}</p>
              <p className="tabular-nums mt-0.5">{Math.round(d.score * 100)}% · {accepted ? (d.real ? 'True Pos' : 'False Alarm') : 'Ignored'}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
