import { useState } from 'react';
import { MetricReadout, NumericSliderField } from '../../../components/tools/ToolPrimitives';
import { BeginnerTip } from '../../../shared/components/BeginnerTip';

/** Animated Ohm's Law water-pipe analogy demonstrating Voltage, Current, and Resistance. */
export function ElectronicsFoundation() {
  const [voltage, setVoltage] = useState(5.0);
  const [resistance, setResistance] = useState(250);
  const [switchClosed, setSwitchClosed] = useState(true);

  const currentMa = switchClosed ? (voltage / resistance) * 1000 : 0;
  const powerMw = switchClosed ? voltage * currentMa : 0;
  const ledGlow = Math.min(1, currentMa / 22);
  const flowPeriod = currentMa > 0.2 ? Math.max(0.18, 22 / currentMa) : 0;

  return (
    <div className="space-y-5">
      <BeginnerTip title="The water-pipe trick">
        Think of electricity like water in a garden hose: <strong>Voltage (V)</strong> is water pressure,{' '}
        <strong>Resistance (Ω)</strong> is how narrow the nozzle is, and <strong>Current (mA)</strong> is how fast the water flows.
      </BeginnerTip>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
        <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-5">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#CBD5E1]">Circuit Switch</span>
            <button
              type="button"
              onClick={() => setSwitchClosed((s) => !s)}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                switchClosed ? 'bg-[#10B981] text-[#090B10]' : 'bg-[#161B26] border border-[#242E42] text-[#CBD5E1]'
              }`}
            >
              {switchClosed ? 'Switch CLOSED (On)' : 'Switch OPEN (Off)'}
            </button>
          </div>

          <NumericSliderField
            label="Battery Pressure (Voltage V)"
            value={voltage}
            onChange={setVoltage}
            min={1.5}
            max={12}
            step={0.1}
            unit="V"
          />

          <NumericSliderField
            label="Pipe Squeeze (Resistor Ω)"
            value={resistance}
            onChange={setResistance}
            min={50}
            max={2000}
            step={10}
            unit="Ω"
          />

          <div className="grid grid-cols-2 gap-3">
            <MetricReadout
              label="Current Flow (I)"
              value={currentMa.toFixed(1)}
              unit="mA"
              tone={currentMa > 30 ? 'danger' : currentMa > 0 ? 'good' : 'default'}
              subtext={currentMa > 30 ? 'Too high for standard LED' : 'Safe LED band'}
            />
            <MetricReadout
              label="Power Used (P)"
              value={powerMw.toFixed(0)}
              unit="mW"
              subtext="P = V × I"
            />
          </div>
        </div>

        <div className="xl:col-span-7 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 flex flex-col justify-between gap-4">
          <svg viewBox="0 0 460 190" className="w-full h-auto" role="img" aria-label="Animated closed circuit showing current flow">
            {/* Wire loop */}
            <rect
              x="54"
              y="34"
              width="352"
              height="122"
              rx="14"
              fill="none"
              stroke={switchClosed ? '#1E3A5F' : '#1F2737'}
              strokeWidth="6"
            />
            {switchClosed && (
              <rect
                x="54"
                y="34"
                width="352"
                height="122"
                rx="14"
                fill="none"
                stroke="#38BDF8"
                strokeWidth="3"
                className="animate-flow-dash"
                style={{ animationDuration: `${flowPeriod}s` }}
              />
            )}

            {/* Battery on left */}
            <rect x="28" y="68" width="52" height="54" rx="6" fill="#161B26" stroke="#F59E0B" strokeWidth="2" />
            <text x="54" y="99" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontFamily="IBM Plex Mono">
              {voltage.toFixed(1)}V
            </text>

            {/* Resistor on top */}
            <rect x="180" y="16" width="100" height="36" rx="6" fill="#161B26" stroke="#CBD5E1" strokeWidth="1.5" />
            <text x="230" y="38" textAnchor="middle" fill="#F8FAFC" fontSize="11" fontFamily="IBM Plex Mono">
              {resistance} Ω
            </text>

            {/* Glowing LED on right */}
            <circle
              cx="406"
              cy="95"
              r={20 + ledGlow * 14}
              fill="#3B82F6"
              fillOpacity={ledGlow * 0.35}
            />
            <circle
              cx="406"
              cy="95"
              r="18"
              fill={switchClosed ? '#2563EB' : '#1E293B'}
              fillOpacity={0.3 + ledGlow * 0.7}
              stroke="#93C5FD"
              strokeWidth="2"
            />
            <text x="406" y="99" textAnchor="middle" fill="#F8FAFC" fontSize="10" fontFamily="IBM Plex Mono">
              LED
            </text>

            <text x="230" y="178" textAnchor="middle" fill="#94A3B8" fontSize="10.5" fontFamily="IBM Plex Mono">
              {switchClosed
                ? `I = ${voltage.toFixed(1)} V ÷ ${resistance} Ω = ${currentMa.toFixed(1)} mA`
                : 'Circuit open — no current can loop back to the battery.'}
            </text>
          </svg>

          <div className="grid grid-cols-3 gap-3 text-xs border-t border-[#1F2737] pt-3">
            <div>
              <p className="font-semibold text-[#F8FAFC]">Voltage (V)</p>
              <p className="text-[#94A3B8] mt-0.5">Water pressure pushing charge.</p>
            </div>
            <div>
              <p className="font-semibold text-[#F8FAFC]">Current (A / mA)</p>
              <p className="text-[#94A3B8] mt-0.5">How fast charge flows.</p>
            </div>
            <div>
              <p className="font-semibold text-[#F8FAFC]">Resistance (Ω)</p>
              <p className="text-[#94A3B8] mt-0.5">Limits flow to protect LEDs.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
