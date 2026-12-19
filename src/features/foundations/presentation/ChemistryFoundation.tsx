import { useState } from 'react';
import { MetricReadout, NumericSliderField } from '../../../components/tools/ToolPrimitives';
import { BeginnerTip } from '../../../shared/components/BeginnerTip';

/** Animated LiPo electrochemistry visualizer explaining ion flow, charge state, and safe C-rate. */
export function ChemistryFoundation() {
  const [state, setState] = useState<'discharge' | 'charge' | 'storage'>('discharge');
  const [socPct, setSocPct] = useState(72);
  const [cLoad, setCLoad] = useState(1.8);

  const cellV = 3.2 + (socPct / 100) * 1.0;
  const estTempC = state === 'discharge' ? 25 + cLoad * 4.5 : state === 'charge' ? 28 : 24;
  const flowSpeedSec = state === 'storage' ? 99 : Math.max(0.35, 1.8 / Math.max(cLoad, 0.4));

  return (
    <div className="space-y-5">
      <BeginnerTip title="How a robot battery actually works">
        A LiPo battery is like a microscopic parking garage for <strong>Lithium ions (Li⁺)</strong>. When your robot runs,
        ions slide to the positive side inside while <strong>electrons</strong> take the outside wire through your motors.
        Stop at 20% left (the 80% rule) so the chemistry stays healthy.
      </BeginnerTip>

      <div className="flex flex-wrap gap-1.5 p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg w-fit">
        {(
          [
            { id: 'discharge', label: 'Discharging (Running Robot)' },
            { id: 'charge', label: 'Charging (Balancer)' },
            { id: 'storage', label: 'Storage (3.85 V Ideal)' },
          ] as const
        ).map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => {
              setState(item.id);
              if (item.id === 'storage') setSocPct(65);
            }}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
              state === item.id
                ? 'bg-[#2563EB] text-[#F8FAFC]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-5">
          <NumericSliderField
            label="State of Charge (SoC)"
            value={socPct}
            onChange={setSocPct}
            min={5}
            max={100}
            step={1}
            unit="%"
          />
          <NumericSliderField
            label="Load Rate (C-Rate)"
            value={cLoad}
            onChange={setCLoad}
            min={0.5}
            max={10}
            step={0.5}
            unit="C"
            hint="Higher C pulls current faster and warms the battery chemistry."
          />

          <div className="grid grid-cols-2 gap-3">
            <MetricReadout
              label="Cell Voltage"
              value={cellV.toFixed(2)}
              unit="V"
              tone={socPct < 20 ? 'danger' : socPct >= 55 && socPct <= 75 ? 'good' : 'default'}
              subtext={socPct < 20 ? 'Land & recharge' : 'Healthy zone'}
            />
            <MetricReadout
              label="Est. Cell Temp"
              value={estTempC.toFixed(0)}
              unit="°C"
              tone={estTempC > 50 ? 'danger' : estTempC > 40 ? 'warn' : 'good'}
              subtext={state === 'discharge' ? 'Active ion drift' : 'Thermal nominal'}
            />
          </div>
        </div>

        <div className="xl:col-span-7 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5">
          <p className="text-xs font-mono text-[#94A3B8] mb-2">
            Internal Li⁺ Ion Drift &amp; External Electron Loop
          </p>
          <svg viewBox="0 0 460 220" className="w-full h-auto" role="img" aria-label="Animated lithium ion battery cell">
            {/* External wire path */}
            <path
              d={state === 'charge' ? 'M 360 66 L 360 26 L 100 26 L 100 66' : 'M 100 66 L 100 26 L 360 26 L 360 66'}
              fill="none"
              stroke={state === 'storage' ? '#334155' : '#60A5FA'}
              strokeWidth="3"
              className={state === 'storage' ? undefined : 'animate-flow-dash'}
              style={{ animationDuration: `${flowSpeedSec}s` }}
            />
            <rect x="176" y="10" width="108" height="32" rx="6" fill="#161B26" stroke="#3B82F6" strokeWidth="1.5" />
            <text x="230" y="30" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontFamily="IBM Plex Mono">
              {state === 'charge' ? 'Charger' : state === 'discharge' ? 'Motor Load' : 'Idle'}
            </text>

            {/* Cell casing */}
            <rect x="44" y="66" width="372" height="128" rx="12" fill="#090B10" stroke="#334155" strokeWidth="2" />
            {/* Anode */}
            <rect x="54" y="76" width="84" height="108" rx="6" fill="#1E293B" stroke="#60A5FA" strokeWidth="1.2" />
            <text x="96" y="128" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="600">Anode (−)</text>
            <text x="96" y="144" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="IBM Plex Mono">Graphite</text>

            {/* Separator */}
            <line x1="230" y1="78" x2="230" y2="182" stroke="#475569" strokeWidth="2" strokeDasharray="4 4" />
            <text x="230" y="210" textAnchor="middle" fill="#64748B" fontSize="10" fontFamily="IBM Plex Mono">
              Electrolyte &amp; Ion Separator
            </text>

            {/* Cathode */}
            <rect x="322" y="76" width="84" height="108" rx="6" fill="#1F2430" stroke="#F59E0B" strokeWidth="1.2" />
            <text x="364" y="128" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontWeight="600">Cathode (+)</text>
            <text x="364" y="144" textAnchor="middle" fill="#94A3B8" fontSize="9.5" fontFamily="IBM Plex Mono">Li Metal Oxide</text>

            {/* Moving Li+ ion flow lines inside electrolyte */}
            {[98, 130, 162].map((y) => (
              <path
                key={y}
                d={state === 'charge' ? `M 318 ${y} L 142 ${y}` : `M 142 ${y} L 318 ${y}`}
                fill="none"
                stroke={state === 'storage' ? '#334155' : '#10B981'}
                strokeWidth="2"
                className={state === 'storage' ? undefined : 'animate-flow-dash'}
                style={{ animationDuration: `${flowSpeedSec * 1.2}s` }}
              />
            ))}

            <text x="230" y="92" textAnchor="middle" fill="#10B981" fontSize="9.5" fontFamily="IBM Plex Mono">
              {state === 'discharge' ? 'Li⁺ ions →' : state === 'charge' ? '← Li⁺ ions' : 'Balanced'}
            </text>
          </svg>
        </div>
      </div>
    </div>
  );
}
