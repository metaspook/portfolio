import { useEffect, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { MetricReadout, NumericSliderField } from '../../../components/tools/ToolPrimitives';
import { BeginnerTip } from '../../../shared/components/BeginnerTip';

/** Animated physics sandbox for Newton's 2nd Law (F = m*a) and Lever Torque (tau = F*r). */
export function PhysicsFoundation() {
  const [mode, setMode] = useState<'motion' | 'torque'>('motion');
  const [forceN, setForceN] = useState(12);
  const [massKg, setMassKg] = useState(2.0);
  const [frictionN, setFrictionN] = useState(2.0);
  const [leverCm, setLeverCm] = useState(18);
  const [cartPos, setCartPos] = useState(0);

  const netForce = Math.max(0, forceN - frictionN);
  const accelMs2 = massKg > 0 ? netForce / massKg : 0;
  const torqueNm = forceN * (leverCm / 100);
  const torqueKgCm = torqueNm * 10.197;

  useEffect(() => {
    if (mode !== 'motion') return;
    if (accelMs2 <= 0.01) return;
    let t = 0;
    const id = window.setInterval(() => {
      t += 0.04;
      const dist = 0.5 * accelMs2 * t * t;
      if (dist > 14) {
        t = 0;
        setCartPos(0);
      } else {
        setCartPos(dist);
      }
    }, 32);
    return () => window.clearInterval(id);
  }, [accelMs2, mode]);

  const cartX = 48 + (cartPos / 14) * 320;
  const tiltDeg = Math.min(28, (torqueNm / 4.5) * 24);

  return (
    <div className="space-y-5">
      <div className="inline-flex p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg">
        <button
          type="button"
          onClick={() => setMode('motion')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
            mode === 'motion' ? 'bg-[#2563EB] text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          Force &amp; Motion (F = m × a)
        </button>
        <button
          type="button"
          onClick={() => setMode('torque')}
          className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
            mode === 'torque' ? 'bg-[#2563EB] text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
          }`}
        >
          Torque &amp; Levers (τ = F × r)
        </button>
      </div>

      <BeginnerTip title={mode === 'motion' ? 'Heavier robots need more push' : 'Longer arms feel heavier'}>
        {mode === 'motion'
          ? 'If a robot weighs twice as much, the motors need twice the push to speed up just as quickly. Friction always pushes back against motion.'
          : 'Hold a book close to your chest—easy! Hold it straight out—hard! Torque multiplies force by how far away from the joint (lever length) it pulls.'}
      </BeginnerTip>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
          <NumericSliderField
            label={mode === 'motion' ? 'Motor Push Force (F)' : 'Load Force (F)'}
            value={forceN}
            onChange={setForceN}
            min={1}
            max={30}
            step={0.5}
            unit="N"
          />

          {mode === 'motion' ? (
            <>
              <NumericSliderField
                label="Robot Mass (m)"
                value={massKg}
                onChange={setMassKg}
                min={0.5}
                max={10}
                step={0.1}
                unit="kg"
              />
              <NumericSliderField
                label="Friction Drag"
                value={frictionN}
                onChange={setFrictionN}
                min={0}
                max={15}
                step={0.5}
                unit="N"
              />
              <button
                type="button"
                onClick={() => setCartPos(0)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#CBD5E1] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded-md cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Restart Cart</span>
              </button>
            </>
          ) : (
            <NumericSliderField
              label="Arm / Lever Length (r)"
              value={leverCm}
              onChange={setLeverCm}
              min={5}
              max={45}
              step={1}
              unit="cm"
            />
          )}
        </div>

        <div className="xl:col-span-7 space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {mode === 'motion' ? (
              <>
                <MetricReadout
                  label="Acceleration (a = Fnet / m)"
                  value={accelMs2.toFixed(2)}
                  unit="m/s²"
                  tone={accelMs2 > 0.1 ? 'good' : 'warn'}
                  subtext={`Net push: ${netForce.toFixed(1)} N`}
                />
                <MetricReadout
                  label="Distance Rolled"
                  value={cartPos.toFixed(1)}
                  unit="m"
                  subtext="Loops smoothly across 14 m track"
                />
              </>
            ) : (
              <>
                <MetricReadout
                  label="Joint Torque (τ = F × r)"
                  value={torqueKgCm.toFixed(2)}
                  unit="kg·cm"
                  subtext={`${torqueNm.toFixed(2)} N·m`}
                  tone={torqueKgCm > 10 ? 'warn' : 'good'}
                />
                <MetricReadout
                  label="Servo Guidance"
                  value={torqueKgCm <= 1.8 ? 'SG90' : torqueKgCm <= 10 ? 'MG996R' : '20 kg·cm+'}
                  subtext="Minimum suggested class"
                />
              </>
            )}
          </div>

          <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5">
            {mode === 'motion' ? (
              <svg viewBox="0 0 440 150" className="w-full h-auto" role="img" aria-label="Animated physics cart accelerating">
                <line x1="20" y1="115" x2="420" y2="115" stroke="#334155" strokeWidth="2" />
                {[0, 3.5, 7, 10.5, 14].map((m) => {
                  const mx = 48 + (m / 14) * 320;
                  return (
                    <g key={m}>
                      <line x1={mx} y1="115" x2={mx} y2="122" stroke="#475569" />
                      <text x={mx} y="136" textAnchor="middle" fill="#64748B" fontSize="9" fontFamily="IBM Plex Mono">
                        {m}m
                      </text>
                    </g>
                  );
                })}
                <g transform={`translate(${cartX}, 115)`}>
                  <rect x="-24" y="-36" width="48" height="22" rx="4" fill="#1D4ED8" stroke="#60A5FA" strokeWidth="1.5" />
                  <circle cx="-14" cy="-10" r="8" fill="#090B10" stroke="#94A3B8" strokeWidth="2" />
                  <circle cx="14" cy="-10" r="8" fill="#090B10" stroke="#94A3B8" strokeWidth="2" />
                  <text x="0" y="-21" textAnchor="middle" fill="#F8FAFC" fontSize="9" fontFamily="IBM Plex Mono">
                    {massKg.toFixed(1)}kg
                  </text>
                  {/* Push arrow */}
                  <line x1="26" y1="-25" x2={26 + forceN * 1.4} y2="-25" stroke="#10B981" strokeWidth="2.5" />
                  <polygon
                    points={`${26 + forceN * 1.4},-29 ${34 + forceN * 1.4},-25 ${26 + forceN * 1.4},-21`}
                    fill="#10B981"
                  />
                  {/* Friction arrow */}
                  {frictionN > 0 && (
                    <>
                      <line x1="-26" y1="-25" x2={-26 - frictionN * 1.3} y2="-25" stroke="#F59E0B" strokeWidth="2" />
                    </>
                  )}
                </g>
                <text x="20" y="22" fill="#94A3B8" fontSize="10" fontFamily="IBM Plex Mono">
                  Green = Push ({forceN.toFixed(1)} N) · Amber = Friction ({frictionN.toFixed(1)} N)
                </text>
              </svg>
            ) : (
              <svg viewBox="0 0 440 160" className="w-full h-auto" role="img" aria-label="Animated torque lever arm">
                <line x1="30" y1="138" x2="410" y2="138" stroke="#1F2737" />
                <polygon points="100,138 122,98 144,138" fill="#161B26" stroke="#60A5FA" strokeWidth="1.5" />
                <g transform={`translate(122, 98) rotate(${tiltDeg})`}>
                  <line x1="0" y1="0" x2={leverCm * 5.2} y2="0" stroke="#3B82F6" strokeWidth="7" strokeLinecap="round" />
                  <circle cx={leverCm * 5.2} cy="0" r="10" fill="#F59E0B" stroke="#F8FAFC" strokeWidth="1.5" />
                  <text x={leverCm * 5.2} y="24" textAnchor="middle" fill="#F59E0B" fontSize="10" fontFamily="IBM Plex Mono">
                    {forceN.toFixed(1)} N
                  </text>
                </g>
                <circle cx="122" cy="98" r="8" fill="#090B10" stroke="#F8FAFC" strokeWidth="2" />
                <text x="122" y="152" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="IBM Plex Mono">
                  Servo Joint (r = {leverCm} cm)
                </text>
              </svg>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
