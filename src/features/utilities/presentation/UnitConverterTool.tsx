import { useState } from 'react';
import { MetricReadout, SaveResultButton, type ToolSaveProp } from '../../../components/tools/ToolPrimitives';
import { BeginnerTip, JsonIoButtons } from '../../../shared/components/BeginnerTip';
import { downloadJsonFile, readJsonFile } from '../../../shared/utils/jsonFile';

type UnitGroupId = 'length' | 'angle' | 'torque' | 'speed' | 'power' | 'temp';

interface UnitOption {
  id: string;
  label: string;
  toBase: (v: number) => number;
  fromBase: (b: number) => number;
}

const UNIT_GROUPS: Record<
  UnitGroupId,
  { title: string; tip: string; units: UnitOption[]; defaultFrom: string; defaultVal: number }
> = {
  length: {
    title: 'Length',
    tip: 'Most 3D-printed brackets and wheels are designed in millimeters (mm), while hobby frames use inches (in).',
    defaultFrom: 'mm',
    defaultVal: 65,
    units: [
      { id: 'mm', label: 'Millimeters (mm)', toBase: (v) => v / 1000, fromBase: (b) => b * 1000 },
      { id: 'cm', label: 'Centimeters (cm)', toBase: (v) => v / 100, fromBase: (b) => b * 100 },
      { id: 'm', label: 'Meters (m)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'in', label: 'Inches (in)', toBase: (v) => v * 0.0254, fromBase: (b) => b / 0.0254 },
    ],
  },
  angle: {
    title: 'Angle',
    tip: 'Humans think in degrees (0°–360°), while math code (sin/cos) inside Arduino uses radians (0–2π).',
    defaultFrom: 'deg',
    defaultVal: 90,
    units: [
      { id: 'deg', label: 'Degrees (°)', toBase: (v) => (v * Math.PI) / 180, fromBase: (b) => (b * 180) / Math.PI },
      { id: 'rad', label: 'Radians (rad)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'rev', label: 'Full Turns (rev)', toBase: (v) => v * Math.PI * 2, fromBase: (b) => b / (Math.PI * 2) },
    ],
  },
  torque: {
    title: 'Torque',
    tip: 'Hobby servos usually list kg·cm, industrial specs list N·m, and small RC servos list oz·in.',
    defaultFrom: 'kgcm',
    defaultVal: 10,
    units: [
      { id: 'kgcm', label: 'kg·cm', toBase: (v) => v * 0.0980665, fromBase: (b) => b / 0.0980665 },
      { id: 'nm', label: 'N·m', toBase: (v) => v, fromBase: (b) => b },
      { id: 'ozin', label: 'oz·in', toBase: (v) => v * 0.00706155, fromBase: (b) => b / 0.00706155 },
    ],
  },
  speed: {
    title: 'Speed',
    tip: 'Convert drone pitch speed or rover velocity cleanly between meters/sec, km/h, and mph.',
    defaultFrom: 'ms',
    defaultVal: 1.5,
    units: [
      { id: 'ms', label: 'm/s', toBase: (v) => v, fromBase: (b) => b },
      { id: 'kmh', label: 'km/h', toBase: (v) => v / 3.6, fromBase: (b) => b * 3.6 },
      { id: 'mph', label: 'mph', toBase: (v) => v * 0.44704, fromBase: (b) => b / 0.44704 },
    ],
  },
  power: {
    title: 'Power',
    tip: 'Check resistor heat (mW) against motor draw (W) or mechanical horsepower (hp).',
    defaultFrom: 'w',
    defaultVal: 15,
    units: [
      { id: 'mw', label: 'Milliwatts (mW)', toBase: (v) => v / 1000, fromBase: (b) => b * 1000 },
      { id: 'w', label: 'Watts (W)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'hp', label: 'Horsepower (hp)', toBase: (v) => v * 745.7, fromBase: (b) => b / 745.7 },
    ],
  },
  temp: {
    title: 'Temperature',
    tip: 'Sensors like DHT22 output Celsius (°C); gas/physics equations often need Kelvin (K).',
    defaultFrom: 'c',
    defaultVal: 28,
    units: [
      { id: 'c', label: 'Celsius (°C)', toBase: (v) => v, fromBase: (b) => b },
      { id: 'f', label: 'Fahrenheit (°F)', toBase: (v) => ((v - 32) * 5) / 9, fromBase: (b) => (b * 9) / 5 + 32 },
      { id: 'k', label: 'Kelvin (K)', toBase: (v) => v - 273.15, fromBase: (b) => b + 273.15 },
    ],
  },
};

/** Instant multi-unit robotics converter with JSON preset save/load. */
export function UnitConverterTool({ onSaveResult }: ToolSaveProp) {
  const [group, setGroup] = useState<UnitGroupId>('length');
  const [fromUnitId, setFromUnitId] = useState('mm');
  const [rawInput, setRawInput] = useState('65');
  const [feedback, setFeedback] = useState<string | null>(null);

  const activeGroup = UNIT_GROUPS[group];
  const fromUnit =
    activeGroup.units.find((u) => u.id === fromUnitId) ?? activeGroup.units[0];
  const numeric = Number.isFinite(parseFloat(rawInput)) ? parseFloat(rawInput) : 0;
  const baseVal = fromUnit.toBase(numeric);

  const handleGroupChange = (g: UnitGroupId) => {
    setGroup(g);
    setFromUnitId(UNIT_GROUPS[g].defaultFrom);
    setRawInput(String(UNIT_GROUPS[g].defaultVal));
  };

  const handleExport = () => {
    downloadJsonFile(`unit-converter-${group}.json`, {
      schemaVersion: 1,
      type: 'robotics-unit-converter',
      group,
      fromUnitId: fromUnit.id,
      value: numeric,
    });
    setFeedback('Exported converter snapshot JSON.');
  };

  const handleImport = async (file: File) => {
    const res = await readJsonFile<{ group?: UnitGroupId; fromUnitId?: string; value?: number }>(file);
    if (res.error || !res.data || !(res.data.group && res.data.group in UNIT_GROUPS)) {
      setFeedback(res.error ?? 'Invalid converter JSON.');
      return;
    }
    setGroup(res.data.group);
    if (typeof res.data.fromUnitId === 'string') setFromUnitId(res.data.fromUnitId);
    if (Number.isFinite(res.data.value)) setRawInput(String(res.data.value));
    setFeedback('Imported converter settings.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">Robotics Utilities</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Engineering Unit Converter
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <JsonIoButtons onExport={handleExport} onImportFile={(f) => void handleImport(f)} />
          <SaveResultButton
            onClick={() =>
              onSaveResult(
                'Unit Converter',
                `${numeric} ${fromUnit.id} → ${activeGroup.units.map((u) => `${u.fromBase(baseVal).toFixed(3)} ${u.id}`).join(' · ')}`
              )
            }
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg w-fit">
        {(Object.keys(UNIT_GROUPS) as UnitGroupId[]).map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => handleGroupChange(g)}
            className={`px-3.5 py-1.5 text-xs font-medium rounded-md cursor-pointer whitespace-nowrap ${
              g === group ? 'bg-[#2563EB] text-[#F8FAFC]' : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {UNIT_GROUPS[g].title}
          </button>
        ))}
      </div>

      <BeginnerTip>{activeGroup.tip}</BeginnerTip>
      {feedback && <p className="text-xs font-mono text-[#34D399]">{feedback}</p>}

      <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 flex flex-col sm:flex-row gap-4 items-end">
        <label className="flex-1 w-full space-y-1.5">
          <span className="text-xs font-medium text-[#CBD5E1]">Value to convert</span>
          <input
            type="number"
            step="any"
            value={rawInput}
            onChange={(e) => setRawInput(e.target.value)}
            className="w-full bg-[#090B10] border border-[#242E42] rounded-lg px-3.5 py-2.5 text-base font-mono tabular-nums text-[#F8FAFC]"
          />
        </label>
        <label className="w-full sm:w-64 space-y-1.5">
          <span className="text-xs font-medium text-[#CBD5E1]">From unit</span>
          <select
            value={fromUnit.id}
            onChange={(e) => setFromUnitId(e.target.value)}
            className="w-full bg-[#090B10] border border-[#242E42] rounded-lg px-3.5 py-2.5 text-sm text-[#F8FAFC]"
          >
            {activeGroup.units.map((u) => (
              <option key={u.id} value={u.id}>
                {u.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {activeGroup.units.map((u) => {
          const out = u.fromBase(baseVal);
          const display = Math.abs(out) >= 1000 ? out.toFixed(2) : Math.abs(out) < 0.01 && out !== 0 ? out.toExponential(2) : out.toFixed(4).replace(/\.?0+$/, '');
          return (
            <MetricReadout
              key={u.id}
              label={u.label}
              value={display || '0'}
              tone={u.id === fromUnit.id ? 'good' : 'default'}
              subtext={u.id === fromUnit.id ? 'Source input' : 'Converted live'}
            />
          );
        })}
      </div>
    </div>
  );
}
