import { useEffect, useState } from 'react';
import { Pause, Play } from 'lucide-react';
import { MetricReadout, NumericSliderField } from '../../../components/tools/ToolPrimitives';
import { BeginnerTip } from '../../../shared/components/BeginnerTip';

/** Animated unit circle and sine/cosine explorer showing how robots compute X/Y reach. */
export function MathFoundation() {
  const [angleDeg, setAngleDeg] = useState(40);
  const [lengthCm, setLengthCm] = useState(14);
  const [playing, setPlaying] = useState(true);

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => {
      setAngleDeg((prev) => (prev + 1) % 360);
    }, 38);
    return () => window.clearInterval(id);
  }, [playing]);

  const rad = (angleDeg * Math.PI) / 180;
  const cosVal = Math.cos(rad);
  const sinVal = Math.sin(rad);
  const xCm = lengthCm * cosVal;
  const yCm = lengthCm * sinVal;

  const cx = 115;
  const cy = 115;
  const r = 78;
  const px = cx + cosVal * r;
  const py = cy - sinVal * r;

  // Sine wave trace next to unit circle
  const waveStart = 232;
  const waveW = 200;
  const wavePoints = Array.from({ length: 61 }, (_, i) => {
    const t = i / 60;
    const a = t * Math.PI * 2;
    const x = waveStart + t * waveW;
    const y = cy - Math.sin(a) * r * 0.78;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');
  const waveMarkerX = waveStart + ((angleDeg % 360) / 360) * waveW;
  const waveMarkerY = cy - sinVal * r * 0.78;

  return (
    <div className="space-y-5">
      <BeginnerTip title="Why robots need trigonometry">
        Imagine pointing a robotic arm of length <span className="font-mono text-[#F8FAFC]">L</span> at an angle{' '}
        <span className="font-mono text-[#F8FAFC]">θ</span>. <strong>Cosine</strong> tells you how far forward (X) the hand reaches,
        and <strong>Sine</strong> tells you how high (Y) it rises.
      </BeginnerTip>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-mono text-[#94A3B8]">Live Angle Sweep</span>
            <button
              type="button"
              onClick={() => setPlaying((p) => !p)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E2E8F0] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded-md cursor-pointer"
            >
              {playing ? (
                <>
                  <Pause className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                  <span>Animate</span>
                </>
              )}
            </button>
          </div>

          <NumericSliderField
            label="Joint Angle (θ)"
            value={angleDeg}
            onChange={(v) => {
              setPlaying(false);
              setAngleDeg(v);
            }}
            min={0}
            max={359}
            step={1}
            unit="deg"
          />

          <NumericSliderField
            label="Arm / Vector Length (L)"
            value={lengthCm}
            onChange={setLengthCm}
            min={4}
            max={30}
            step={0.5}
            unit="cm"
          />

          <div className="grid grid-cols-2 gap-3 pt-1">
            <MetricReadout
              label="X Reach (L × cos θ)"
              value={xCm.toFixed(1)}
              unit="cm"
              subtext={`cos = ${cosVal.toFixed(2)}`}
            />
            <MetricReadout
              label="Y Height (L × sin θ)"
              value={yCm.toFixed(1)}
              unit="cm"
              subtext={`sin = ${sinVal.toFixed(2)}`}
            />
          </div>
        </div>

        <div className="xl:col-span-7 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 flex flex-col justify-center">
          <p className="text-xs font-mono text-[#94A3B8] mb-2">
            Unit Circle &amp; Smooth Sine Wave ({rad.toFixed(2)} rad)
          </p>
          <svg viewBox="0 0 460 230" className="w-full h-auto" role="img" aria-label="Animated unit circle and sine wave">
            {/* Axes */}
            <line x1="20" y1={cy} x2="210" y2={cy} stroke="#1F2737" strokeWidth="1.2" />
            <line x1={cx} y1="20" x2={cx} y2="210" stroke="#1F2737" strokeWidth="1.2" />
            <circle cx={cx} cy={cy} r={r} fill="none" stroke="#242E42" strokeWidth="1.5" strokeDasharray="4 4" />

            {/* Triangle projections */}
            <line x1={cx} y1={cy} x2={px} y2={cy} stroke="#3B82F6" strokeWidth="3" />
            <line x1={px} y1={cy} x2={px} y2={py} stroke="#10B981" strokeWidth="3" />
            <line x1={cx} y1={cy} x2={px} y2={py} stroke="#F8FAFC" strokeWidth="2.5" strokeLinecap="round" />

            {/* Connector to sine wave */}
            <line x1={px} y1={py} x2={waveMarkerX} y2={waveMarkerY} stroke="#10B981" strokeWidth="1" strokeDasharray="3 3" strokeOpacity="0.6" />

            {/* Sine wave plot */}
            <line x1={waveStart} y1={cy} x2={waveStart + waveW} y2={cy} stroke="#1F2737" strokeWidth="1.2" />
            <polyline fill="none" stroke="#10B981" strokeWidth="2.2" points={wavePoints} />
            <circle cx={waveMarkerX} cy={waveMarkerY} r="5" fill="#10B981" stroke="#090B10" strokeWidth="1.5" />

            <circle cx={cx} cy={cy} r="4" fill="#F8FAFC" />
            <circle cx={px} cy={py} r="5.5" fill="#F59E0B" stroke="#090B10" strokeWidth="1.5" />

            <text x={cx} y="224" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="IBM Plex Mono">
              Blue = Forward (X) · Green = Height (Y)
            </text>
            <text x={waveStart + waveW / 2} y="224" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="IBM Plex Mono">
              sin(θ) wave over 0°–360°
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
