import { Gauge } from 'lucide-react';
import type {
  MeterMode,
  MeterReading,
  MultimeterState,
  PinDef,
} from '../domain/circuitSchema';

const METER_MODES: MeterMode[] = ['DCV', 'mA', 'OHM', 'CONT'];

interface MultimeterPanelProps {
  meter: MultimeterState;
  reading: MeterReading;
  pins: PinDef[];
  onChange: (patch: Partial<MultimeterState>) => void;
}

/** Control strip synchronized with the 3D Digital Multimeter LCD and rotary dial. */
export function MultimeterPanel({
  meter,
  reading,
  pins,
  onChange,
}: MultimeterPanelProps) {
  return (
    <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <div className="flex items-center gap-2 pr-2 border-r border-[#1F2737]">
          <Gauge className="w-4 h-4 text-[#FACC15]" aria-hidden="true" />
          <span className="text-xs font-semibold text-[#F8FAFC] whitespace-nowrap">
            3D Multimeter
          </span>
        </div>

        {/* Mode Buttons */}
        <div className="inline-flex p-0.5 bg-[#090B10] border border-[#1F2737] rounded-md">
          {METER_MODES.map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => onChange({ mode: m, enabled: true })}
              className={`px-2.5 py-1 text-xs font-mono rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                meter.mode === m
                  ? 'bg-[#EAB308] text-[#111318] font-semibold'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {m}
            </button>
          ))}
        </div>

        {/* Red & Black Probe Selectors */}
        <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#FCA5A5]">
          <span>+RED</span>
          <select
            value={meter.redProbe}
            onChange={(e) => onChange({ redProbe: e.target.value, enabled: true })}
            className="bg-[#161B26] border border-[#242E42] rounded px-2 py-1 text-xs text-[#F8FAFC]"
          >
            {pins.map((p) => (
              <option key={`r-${p.id}`} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>

        <label className="inline-flex items-center gap-1.5 text-[11px] font-mono text-[#CBD5E1]">
          <span>-COM</span>
          <select
            value={meter.blackProbe}
            onChange={(e) => onChange({ blackProbe: e.target.value, enabled: true })}
            className="bg-[#161B26] border border-[#242E42] rounded px-2 py-1 text-xs text-[#F8FAFC]"
          >
            {pins.map((p) => (
              <option key={`b-${p.id}`} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {/* Backlit Olive LCD Readout */}
      <div className="bg-[#9AA88C] border-2 border-[#6F7C62] rounded-lg px-4 py-1.5 text-[#182015] min-w-[205px] flex items-baseline justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-mono font-bold leading-none">
            {meter.mode} · {reading.label}
          </p>
          <p className="text-2xl font-mono font-bold leading-tight tabular-nums">
            {reading.display}
          </p>
        </div>
        <span className="text-[11px] font-mono font-bold whitespace-nowrap">
          {reading.unit}
        </span>
      </div>
    </div>
  );
}
