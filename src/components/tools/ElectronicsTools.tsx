import { useState } from 'react';
import {
  MetricReadout,
  NumericSliderField,
  PresetBar,
  SaveResultButton,
  type ToolSaveProp,
} from './ToolPrimitives';

const E24_VALUES = [
  1.0, 1.1, 1.2, 1.3, 1.5, 1.6, 1.8, 2.0, 2.2, 2.4, 2.7, 3.0, 3.3, 3.6, 3.9, 4.3, 4.7, 5.1, 5.6,
  6.2, 6.8, 7.5, 8.2, 9.1,
];

function nearestE24(ohms: number): number {
  if (ohms <= 0 || !Number.isFinite(ohms)) return 0;
  const exp = Math.floor(Math.log10(ohms));
  const base = ohms / Math.pow(10, exp);
  let best = E24_VALUES[0];
  let bestDiff = Infinity;
  for (const val of E24_VALUES) {
    if (val >= base - 0.001 && val - base < bestDiff) {
      bestDiff = val - base;
      best = val;
    }
  }
  if (bestDiff === Infinity) {
    return Math.round(1.0 * Math.pow(10, exp + 1));
  }
  return Math.round(best * Math.pow(10, exp) * 10) / 10;
}

export function formatOhms(ohms: number): string {
  if (ohms >= 1_000_000) return `${(ohms / 1_000_000).toFixed(2).replace(/\.00$/, '')} MΩ`;
  if (ohms >= 1_000) return `${(ohms / 1_000).toFixed(2).replace(/\.00$/, '')} kΩ`;
  return `${ohms.toFixed(1).replace(/\.0$/, '')} Ω`;
}

export function CircuitSuiteTool({ onSaveResult }: ToolSaveProp) {
  const [tab, setTab] = useState<'ohm' | 'led' | 'divider'>('ohm');

  // Ohm's Law (known pair)
  const [ohmPair, setOhmPair] = useState<'VR' | 'VI' | 'IR'>('VR');
  const [vIn, setVIn] = useState(5.0);
  const [iMa, setIMa] = useState(20);
  const [rOhm, setROhm] = useState(220);

  // LED state
  const [ledSupplyV, setLedSupplyV] = useState(5.0);
  const [ledVf, setLedVf] = useState(2.0);
  const [ledCurrentMa, setLedCurrentMa] = useState(20);
  const [ledCount, setLedCount] = useState(1);

  // Voltage divider state
  const [divVin, setDivVin] = useState(5.0);
  const [divR1, setDivR1] = useState(1000);
  const [divR2, setDivR2] = useState(2000);

  // Solve Ohm's Law
  const solvedV = ohmPair === 'IR' ? (iMa / 1000) * rOhm : vIn;
  const solvedI =
    ohmPair === 'VR' ? (rOhm > 0 ? (vIn / rOhm) * 1000 : 0) : iMa;
  const solvedR = ohmPair === 'VI' ? (iMa > 0 ? vIn / (iMa / 1000) : 0) : rOhm;
  const solvedP = solvedV * (solvedI / 1000);
  const recWattage =
    solvedP <= 0.125 ? '1/4 W (0.25W)' : solvedP <= 0.25 ? '1/2 W (0.5W)' : solvedP <= 0.6 ? '1 W' : '2 W+ Power Resistor';

  // Solve LED resistor
  const totalVf = ledVf * ledCount;
  const ledHeadroom = ledSupplyV - totalVf;
  const exactLedR = ledHeadroom > 0 && ledCurrentMa > 0 ? ledHeadroom / (ledCurrentMa / 1000) : 0;
  const stdLedR = nearestE24(exactLedR);
  const actualLedMa = stdLedR > 0 && ledHeadroom > 0 ? (ledHeadroom / stdLedR) * 1000 : 0;
  const ledResPowerMw = ledHeadroom > 0 ? ledHeadroom * actualLedMa : 0;

  // Solve Voltage Divider
  const divVout = divR1 + divR2 > 0 ? divVin * (divR2 / (divR1 + divR2)) : 0;
  const divCurrentMa = divR1 + divR2 > 0 ? (divVin / (divR1 + divR2)) * 1000 : 0;
  const divRatio = divR1 + divR2 > 0 ? divR2 / (divR1 + divR2) : 0;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">Electronics &amp; Prototyping Labs</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Ohm&apos;s Law, LED Resistor &amp; Voltage Divider Suite
          </h2>
        </div>
        <SaveResultButton
          onClick={() => {
            if (tab === 'ohm') {
              onSaveResult(
                "Ohm's Law",
                `V=${solvedV.toFixed(2)}V · I=${solvedI.toFixed(1)}mA · R=${formatOhms(solvedR)} · P=${(solvedP * 1000).toFixed(1)}mW`
              );
            } else if (tab === 'led') {
              onSaveResult(
                'LED Resistor',
                `${ledSupplyV}V supply, ${ledCount}× LED (${ledVf}V) @ ${ledCurrentMa}mA → E24 ${formatOhms(stdLedR)} (${actualLedMa.toFixed(1)}mA actual)`
              );
            } else {
              onSaveResult(
                'Voltage Divider',
                `Vin=${divVin}V, R1=${formatOhms(divR1)}, R2=${formatOhms(divR2)} → Vout=${divVout.toFixed(2)}V (${divCurrentMa.toFixed(2)}mA)`
              );
            }
          }}
        />
      </div>

      {/* Sub-tool Segmented Control */}
      <div className="inline-flex flex-wrap p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg gap-1">
        {[
          { id: 'ohm' as const, label: "Ohm's Law & Power" },
          { id: 'led' as const, label: 'LED Resistor' },
          { id: 'divider' as const, label: 'Voltage Divider' },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={`px-4 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              tab === item.id
                ? 'bg-[#2563EB] text-[#F8FAFC]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {tab === 'ohm' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-5">
            <div className="space-y-2">
              <span className="text-xs font-mono text-[#64748B]">Known Inputs</span>
              <div className="grid grid-cols-3 gap-1.5">
                {[
                  { id: 'VR' as const, label: 'V & R → I, P' },
                  { id: 'VI' as const, label: 'V & I → R, P' },
                  { id: 'IR' as const, label: 'I & R → V, P' },
                ].map((pair) => (
                  <button
                    key={pair.id}
                    type="button"
                    onClick={() => setOhmPair(pair.id)}
                    className={`py-1.5 text-xs font-mono rounded-md cursor-pointer ${
                      ohmPair === pair.id
                        ? 'bg-[#2563EB] text-[#F8FAFC]'
                        : 'bg-[#161B26] text-[#94A3B8] border border-[#242E42]'
                    }`}
                  >
                    {pair.label}
                  </button>
                ))}
              </div>
            </div>

            {ohmPair !== 'IR' && (
              <NumericSliderField
                label="Voltage (V)"
                value={vIn}
                onChange={setVIn}
                min={0.5}
                max={36}
                step={0.1}
                unit="V"
              />
            )}
            {ohmPair !== 'VR' && (
              <NumericSliderField
                label="Current (I)"
                value={iMa}
                onChange={setIMa}
                min={1}
                max={3000}
                step={1}
                unit="mA"
              />
            )}
            {ohmPair !== 'VI' && (
              <NumericSliderField
                label="Resistance (R)"
                value={rOhm}
                onChange={setROhm}
                min={1}
                max={10000}
                step={1}
                unit="Ω"
              />
            )}
          </div>

          <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
            <MetricReadout label="Voltage (V)" value={solvedV.toFixed(2)} unit="V" />
            <MetricReadout
              label="Current (I)"
              value={solvedI >= 1000 ? (solvedI / 1000).toFixed(3) : solvedI.toFixed(1)}
              unit={solvedI >= 1000 ? 'A' : 'mA'}
            />
            <MetricReadout label="Resistance (R)" value={formatOhms(solvedR)} />
            <MetricReadout
              label="Power Dissipation (P)"
              value={solvedP < 1 ? (solvedP * 1000).toFixed(1) : solvedP.toFixed(2)}
              unit={solvedP < 1 ? 'mW' : 'W'}
              subtext={`Min Resistor Rating (2× margin): ${recWattage}`}
              tone={solvedP > 0.25 ? 'warn' : 'good'}
            />
          </div>
        </div>
      )}

      {tab === 'led' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-5">
            <PresetBar
              label="LED Forward Voltage Presets"
              presets={[
                { label: 'Red (2.0V)', active: ledVf === 2.0, onSelect: () => setLedVf(2.0) },
                { label: 'Green (2.2V)', active: ledVf === 2.2, onSelect: () => setLedVf(2.2) },
                { label: 'Blue / White (3.2V)', active: ledVf === 3.2, onSelect: () => setLedVf(3.2) },
                { label: 'IR Emitter (1.4V)', active: ledVf === 1.4, onSelect: () => setLedVf(1.4) },
              ]}
            />
            <NumericSliderField
              label="Supply Voltage (Vs)"
              value={ledSupplyV}
              onChange={setLedSupplyV}
              min={3.0}
              max={24}
              step={0.1}
              unit="V"
            />
            <NumericSliderField
              label="LED Forward Voltage (Vf)"
              value={ledVf}
              onChange={setLedVf}
              min={1.2}
              max={3.8}
              step={0.1}
              unit="V"
            />
            <NumericSliderField
              label="Target LED Current"
              value={ledCurrentMa}
              onChange={setLedCurrentMa}
              min={2}
              max={50}
              step={1}
              unit="mA"
            />
            <NumericSliderField
              label="LEDs in Series"
              value={ledCount}
              onChange={setLedCount}
              min={1}
              max={6}
              step={1}
              unit="pcs"
            />
          </div>

          <div className="xl:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-4 content-start">
            <MetricReadout
              label="Nearest Standard E24 Resistor"
              value={ledHeadroom > 0 ? formatOhms(stdLedR) : 'N/A'}
              subtext={
                ledHeadroom > 0
                  ? `Exact calculated: ${formatOhms(exactLedR)}`
                  : 'Supply voltage is below total LED Vf'
              }
              tone={ledHeadroom > 0 ? 'good' : 'danger'}
            />
            <MetricReadout
              label="Actual Current with E24"
              value={actualLedMa.toFixed(1)}
              unit="mA"
              subtext={`Resistor Power: ${ledResPowerMw.toFixed(1)} mW (1/4W safe)`}
            />
          </div>
        </div>
      )}

      {tab === 'divider' && (
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-5">
            <PresetBar
              label="Common REC Dividers"
              presets={[
                {
                  label: '5V → 3.3V Logic (1k / 2k)',
                  active: divVin === 5 && divR1 === 1000 && divR2 === 2000,
                  onSelect: () => {
                    setDivVin(5.0);
                    setDivR1(1000);
                    setDivR2(2000);
                  },
                },
                {
                  label: '3S LiPo Sense (10k / 3.3k)',
                  active: divVin === 12.6 && divR1 === 10000,
                  onSelect: () => {
                    setDivVin(12.6);
                    setDivR1(10000);
                    setDivR2(3300);
                  },
                },
              ]}
            />
            <NumericSliderField
              label="Input Voltage (Vin)"
              value={divVin}
              onChange={setDivVin}
              min={1}
              max={30}
              step={0.1}
              unit="V"
            />
            <NumericSliderField
              label="Top Resistor (R1)"
              value={divR1}
              onChange={setDivR1}
              min={100}
              max={100000}
              step={100}
              unit="Ω"
            />
            <NumericSliderField
              label="Bottom Resistor (R2)"
              value={divR2}
              onChange={setDivR2}
              min={100}
              max={100000}
              step={100}
              unit="Ω"
            />
          </div>

          <div className="xl:col-span-7 space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <MetricReadout
                label="Output Voltage (Vout)"
                value={divVout.toFixed(2)}
                unit="V"
                subtext={`Ratio: ${(divRatio * 100).toFixed(1)}% · ${
                  divVout <= 3.35 ? 'Safe for 3.3V GPIO' : divVout <= 5.05 ? 'Safe for 5V Arduino' : 'Exceeds 5V Logic'
                }`}
                tone={divVout <= 3.35 ? 'good' : divVout <= 5.05 ? 'default' : 'danger'}
              />
              <MetricReadout
                label="Quiescent Divider Current"
                value={divCurrentMa.toFixed(2)}
                unit="mA"
                subtext={`Total Series R = ${formatOhms(divR1 + divR2)}`}
              />
            </div>

            {/* Live Voltage Divider Schematic */}
            <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5">
              <p className="text-xs font-mono text-[#94A3B8] mb-2">Live Schematic</p>
              <svg viewBox="0 0 340 140" className="w-full max-w-[340px] h-auto" role="img" aria-label="Voltage divider circuit schematic">
                <text x="20" y="24" fill="#60A5FA" fontSize="11" fontFamily="IBM Plex Mono">
                  Vin = {divVin.toFixed(1)}V
                </text>
                <line x1="110" y1="20" x2="110" y2="36" stroke="#CBD5E1" strokeWidth="1.5" />
                <rect x="96" y="36" width="28" height="28" rx="3" fill="#161B26" stroke="#3B82F6" strokeWidth="1.5" />
                <text x="134" y="54" fill="#CBD5E1" fontSize="11" fontFamily="IBM Plex Mono">
                  R1 = {formatOhms(divR1)}
                </text>
                <line x1="110" y1="64" x2="110" y2="84" stroke="#CBD5E1" strokeWidth="1.5" />
                <circle cx="110" cy="74" r="3.5" fill="#10B981" />
                <line x1="110" y1="74" x2="225" y2="74" stroke="#10B981" strokeWidth="1.5" />
                <text x="232" y="78" fill="#10B981" fontSize="12" fontFamily="IBM Plex Mono" fontWeight="600">
                  Vout = {divVout.toFixed(2)}V
                </text>
                <rect x="96" y="84" width="28" height="28" rx="3" fill="#161B26" stroke="#3B82F6" strokeWidth="1.5" />
                <text x="134" y="102" fill="#CBD5E1" fontSize="11" fontFamily="IBM Plex Mono">
                  R2 = {formatOhms(divR2)}
                </text>
                <line x1="110" y1="112" x2="110" y2="128" stroke="#CBD5E1" strokeWidth="1.5" />
                <line x1="98" y1="128" x2="122" y2="128" stroke="#94A3B8" strokeWidth="2" />
                <text x="132" y="132" fill="#64748B" fontSize="10" fontFamily="IBM Plex Mono">
                  GND
                </text>
              </svg>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

interface ColorBandDef {
  name: string;
  hex: string;
  digit?: number;
  mult?: number;
  tol?: number;
}

const BAND_COLORS: ColorBandDef[] = [
  { name: 'Black', hex: '#18181B', digit: 0, mult: 1 },
  { name: 'Brown', hex: '#78350F', digit: 1, mult: 10, tol: 1 },
  { name: 'Red', hex: '#DC2626', digit: 2, mult: 100, tol: 2 },
  { name: 'Orange', hex: '#EA580C', digit: 3, mult: 1000 },
  { name: 'Yellow', hex: '#EAB308', digit: 4, mult: 10000 },
  { name: 'Green', hex: '#16A34A', digit: 5, mult: 100000, tol: 0.5 },
  { name: 'Blue', hex: '#2563EB', digit: 6, mult: 1000000, tol: 0.25 },
  { name: 'Violet', hex: '#7C3AED', digit: 7, mult: 10000000, tol: 0.1 },
  { name: 'Grey', hex: '#6B7280', digit: 8 },
  { name: 'White', hex: '#F8FAFC', digit: 9 },
  { name: 'Gold', hex: '#CA8A04', mult: 0.1, tol: 5 },
  { name: 'Silver', hex: '#94A3B8', mult: 0.01, tol: 10 },
];

export function ResistorColorTool({ onSaveResult }: ToolSaveProp) {
  const [bandCount, setBandCount] = useState<4 | 5>(4);
  const [d1, setD1] = useState(4); // Yellow
  const [d2, setD2] = useState(7); // Violet
  const [d3, setD3] = useState(0); // Black (5-band)
  const [multName, setMultName] = useState('Red'); // x100 -> 4.7k
  const [tolName, setTolName] = useState('Gold'); // ±5%

  const digitOptions = BAND_COLORS.filter((c) => c.digit !== undefined);
  const multOptions = BAND_COLORS.filter((c) => c.mult !== undefined);
  const tolOptions = BAND_COLORS.filter((c) => c.tol !== undefined);

  const multObj = multOptions.find((m) => m.name === multName) ?? multOptions[2];
  const tolObj = tolOptions.find((t) => t.name === tolName) ?? tolOptions[tolOptions.length - 2];

  const baseNumber = bandCount === 4 ? d1 * 10 + d2 : d1 * 100 + d2 * 10 + d3;
  const resistance = baseNumber * (multObj.mult ?? 1);
  const tolPct = tolObj.tol ?? 5;
  const minVal = resistance * (1 - tolPct / 100);
  const maxVal = resistance * (1 + tolPct / 100);

  const band1Hex = digitOptions[d1]?.hex ?? '#EAB308';
  const band2Hex = digitOptions[d2]?.hex ?? '#7C3AED';
  const band3Hex = digitOptions[d3]?.hex ?? '#18181B';

  const applyCommonValue = (b1: number, b2: number, mult: string) => {
    setBandCount(4);
    setD1(b1);
    setD2(b2);
    setMultName(mult);
    setTolName('Gold');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">Bench Component Identification</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            4-Band &amp; 5-Band Resistor Color Code Decoder
          </h2>
        </div>
        <SaveResultButton
          onClick={() =>
            onSaveResult(
              'Resistor Decoder',
              `${bandCount}-band (${digitOptions[d1].name}-${digitOptions[d2].name}${
                bandCount === 5 ? `-${digitOptions[d3].name}` : ''
              }-${multObj.name}-${tolObj.name}) → ${formatOhms(resistance)} ±${tolPct}%`
            )
          }
        />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="inline-flex p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg">
          {([4, 5] as const).map((cnt) => (
            <button
              key={cnt}
              type="button"
              onClick={() => setBandCount(cnt)}
              className={`px-4 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                bandCount === cnt
                  ? 'bg-[#2563EB] text-[#F8FAFC]'
                  : 'text-[#94A3B8] hover:text-[#F8FAFC]'
              }`}
            >
              {cnt}-Band Resistor
            </button>
          ))}
        </div>

        <PresetBar
          label="Common Arduino Kit Values"
          presets={[
            { label: '220 Ω (LED)', onSelect: () => applyCommonValue(2, 2, 'Brown') },
            { label: '1 kΩ', onSelect: () => applyCommonValue(1, 0, 'Red') },
            { label: '4.7 kΩ (I2C Pullup)', onSelect: () => applyCommonValue(4, 7, 'Red') },
            { label: '10 kΩ (Button Pullup)', onSelect: () => applyCommonValue(1, 0, 'Orange') },
          ]}
        />
      </div>

      {/* Beginner Reverse Lookup: type Ω value to auto-color bands */}
      <div className="bg-[#0D1119] border border-[#1F2737] rounded-lg px-4 py-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#CBD5E1]">
          <strong className="text-[#F8FAFC]">Tip:</strong> Read left to right starting from the side with tightly grouped bands. Need to find colors for a target Ω value?
        </p>
        <label className="inline-flex items-center gap-2 text-xs font-mono text-[#94A3B8]">
          <span>Jump to Ω</span>
          <input
            type="number"
            min={10}
            max={9900000}
            placeholder="4700"
            className="w-28 bg-[#090B10] border border-[#242E42] rounded px-2.5 py-1 text-xs text-[#F8FAFC] text-right tabular-nums"
            onChange={(e) => {
              const target = parseFloat(e.target.value);
              if (!Number.isFinite(target) || target < 10) return;
              const exp = Math.floor(Math.log10(target)) - 1;
              const scaled = Math.round(target / Math.pow(10, exp));
              const b1 = Math.min(9, Math.max(1, Math.floor(scaled / 10)));
              const b2 = Math.min(9, Math.max(0, scaled % 10));
              const multVal = Math.pow(10, exp);
              const multMatch = multOptions.find((m) => m.mult === multVal);
              if (multMatch) {
                applyCommonValue(b1, b2, multMatch.name);
              }
            }}
          />
        </label>
      </div>

      {/* Axial Resistor Live Visual */}
      <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-6 flex flex-col items-center gap-4">
        <svg viewBox="0 0 440 100" className="w-full max-w-[440px] h-auto" role="img" aria-label="Axial resistor color bands">
          {/* Wire leads */}
          <line x1="15" y1="50" x2="105" y2="50" stroke="#94A3B8" strokeWidth="5" />
          <line x1="335" y1="50" x2="425" y2="50" stroke="#94A3B8" strokeWidth="5" />
          {/* Ceramic body */}
          <rect
            x="105"
            y="22"
            width="230"
            height="56"
            rx="16"
            fill={bandCount === 5 ? '#1D4ED8' : '#D6B78D'}
            stroke="#334155"
            strokeWidth="1.5"
          />
          {/* Color bands */}
          <rect x="135" y="22" width="16" height="56" fill={band1Hex} />
          <rect x="172" y="22" width="16" height="56" fill={band2Hex} />
          {bandCount === 5 && <rect x="209" y="22" width="16" height="56" fill={band3Hex} />}
          <rect
            x={bandCount === 5 ? 246 : 215}
            y="22"
            width="16"
            height="56"
            fill={multObj.hex}
          />
          <rect x="296" y="22" width="16" height="56" fill={tolObj.hex} />
        </svg>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
          <MetricReadout
            label="Decoded Resistance"
            value={formatOhms(resistance)}
            unit={`±${tolPct}%`}
            subtext={`Tolerance Window: ${formatOhms(minVal)} – ${formatOhms(maxVal)}`}
          />
          <MetricReadout
            label="Selected Band Sequence"
            value={
              bandCount === 4
                ? `${digitOptions[d1].name} · ${digitOptions[d2].name}`
                : `${digitOptions[d1].name} · ${digitOptions[d2].name} · ${digitOptions[d3].name}`
            }
            subtext={`Multiplier: ${multObj.name} (×${multObj.mult}) · Tolerance: ${tolObj.name}`}
          />
        </div>
      </div>

      {/* Band Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 space-y-2">
          <p className="text-xs font-mono text-[#94A3B8]">Band 1 (1st Digit)</p>
          <div className="grid grid-cols-2 gap-1.5">
            {digitOptions.slice(1).map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setD1(c.digit!)}
                className={`px-2 py-1.5 text-xs rounded-md flex items-center gap-2 cursor-pointer border ${
                  d1 === c.digit
                    ? 'border-[#3B82F6] bg-[#161B26] text-[#F8FAFC]'
                    : 'border-[#1F2737] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-sm shrink-0 border border-white/20"
                  style={{ backgroundColor: c.hex }}
                />
                <span>{c.digit}</span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 space-y-2">
          <p className="text-xs font-mono text-[#94A3B8]">Band 2 (2nd Digit)</p>
          <div className="grid grid-cols-2 gap-1.5">
            {digitOptions.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setD2(c.digit!)}
                className={`px-2 py-1.5 text-xs rounded-md flex items-center gap-2 cursor-pointer border ${
                  d2 === c.digit
                    ? 'border-[#3B82F6] bg-[#161B26] text-[#F8FAFC]'
                    : 'border-[#1F2737] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-sm shrink-0 border border-white/20"
                  style={{ backgroundColor: c.hex }}
                />
                <span>{c.digit}</span>
              </button>
            ))}
          </div>
        </div>

        {bandCount === 5 && (
          <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 space-y-2">
            <p className="text-xs font-mono text-[#94A3B8]">Band 3 (3rd Digit)</p>
            <div className="grid grid-cols-2 gap-1.5">
              {digitOptions.map((c) => (
                <button
                  key={c.name}
                  type="button"
                  onClick={() => setD3(c.digit!)}
                  className={`px-2 py-1.5 text-xs rounded-md flex items-center gap-2 cursor-pointer border ${
                    d3 === c.digit
                      ? 'border-[#3B82F6] bg-[#161B26] text-[#F8FAFC]'
                      : 'border-[#1F2737] text-[#94A3B8] hover:text-[#F8FAFC]'
                  }`}
                >
                  <span
                    className="w-3 h-3 rounded-sm shrink-0 border border-white/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.digit}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 space-y-2">
          <p className="text-xs font-mono text-[#94A3B8]">Multiplier</p>
          <div className="grid grid-cols-2 gap-1.5">
            {multOptions.slice(0, 10).map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setMultName(c.name)}
                className={`px-2 py-1.5 text-xs rounded-md flex items-center gap-1.5 cursor-pointer border ${
                  multName === c.name
                    ? 'border-[#3B82F6] bg-[#161B26] text-[#F8FAFC]'
                    : 'border-[#1F2737] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <span
                  className="w-3 h-3 rounded-sm shrink-0 border border-white/20"
                  style={{ backgroundColor: c.hex }}
                />
                <span className="font-mono text-[11px] truncate">
                  {c.mult! >= 1_000_000
                    ? `×${c.mult! / 1_000_000}M`
                    : c.mult! >= 1000
                      ? `×${c.mult! / 1000}k`
                      : `×${c.mult}`}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 space-y-2">
          <p className="text-xs font-mono text-[#94A3B8]">Tolerance</p>
          <div className="space-y-1.5">
            {tolOptions.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setTolName(c.name)}
                className={`w-full px-2.5 py-1.5 text-xs rounded-md flex items-center justify-between cursor-pointer border ${
                  tolName === c.name
                    ? 'border-[#3B82F6] bg-[#161B26] text-[#F8FAFC]'
                    : 'border-[#1F2737] text-[#94A3B8] hover:text-[#F8FAFC]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-sm shrink-0 border border-white/20"
                    style={{ backgroundColor: c.hex }}
                  />
                  <span>{c.name}</span>
                </span>
                <span className="font-mono">±{c.tol}%</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
