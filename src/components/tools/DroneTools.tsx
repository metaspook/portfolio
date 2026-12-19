import { useState } from 'react';
import {
  MetricReadout,
  NumericSliderField,
  PresetBar,
  SaveResultButton,
  type ToolSaveProp,
} from './ToolPrimitives';

export function DroneRpmTool({ onSaveResult }: ToolSaveProp) {
  const [kv, setKv] = useState(2300);
  const [cells, setCells] = useState(4);
  const [cellVoltage, setCellVoltage] = useState(3.7);
  const [efficiencyPct, setEfficiencyPct] = useState(80);
  const [throttlePct, setThrottlePct] = useState(75);
  const [propDiaIn, setPropDiaIn] = useState(5.0);
  const [propPitchIn, setPropPitchIn] = useState(4.3);

  const packVoltage = cells * cellVoltage;
  const noLoadRpm = kv * packVoltage * (throttlePct / 100);
  const loadedRpm = noLoadRpm * (efficiencyPct / 100);
  const maxLoadedRpm = kv * packVoltage * (efficiencyPct / 100);
  const omega = (loadedRpm * 2 * Math.PI) / 60;
  const propRadiusM = (propDiaIn * 0.0254) / 2;
  const tipSpeedMs = omega * propRadiusM;
  const machNumber = tipSpeedMs / 343;
  const pitchSpeedMs = (loadedRpm * propPitchIn * 0.0254) / 60;
  const pitchSpeedKmh = pitchSpeedMs * 3.6;

  // Empirical static prop thrust estimate (N -> grams)
  const staticThrustN =
    propPitchIn > 0
      ? 4.392e-8 *
        loadedRpm *
        (Math.pow(propDiaIn, 3.5) / Math.sqrt(propPitchIn)) *
        (4.233e-4 * loadedRpm * propPitchIn)
      : 0;
  const staticThrustGrams = (staticThrustN / 9.80665) * 1000;

  const tipTone: 'good' | 'warn' | 'danger' =
    machNumber < 0.55 ? 'good' : machNumber < 0.72 ? 'warn' : 'danger';
  const tipStatus =
    machNumber < 0.55
      ? 'Subsonic · Efficient'
      : machNumber < 0.72
        ? 'High Tip Speed · Elevated Noise'
        : 'Compressibility Risk (>0.72 Mach)';

  // Build SVG throttle-vs-RPM curve points
  const chartW = 460;
  const chartH = 190;
  const padL = 48;
  const padR = 16;
  const padT = 18;
  const padB = 28;
  const plotW = chartW - padL - padR;
  const plotH = chartH - padT - padB;
  const maxAxisRpm = Math.max(maxLoadedRpm * 1.15, 5000);

  const rpmPoints = Array.from({ length: 11 }, (_, idx) => {
    const t = idx * 10;
    const rpmVal = kv * packVoltage * (t / 100) * (efficiencyPct / 100);
    const x = padL + (t / 100) * plotW;
    const y = padT + plotH - (rpmVal / maxAxisRpm) * plotH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  const noLoadPoints = Array.from({ length: 11 }, (_, idx) => {
    const t = idx * 10;
    const rpmVal = kv * packVoltage * (t / 100);
    const x = padL + (t / 100) * plotW;
    const y = padT + plotH - Math.min(rpmVal / maxAxisRpm, 1) * plotH;
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  }).join(' ');

  const markerX = padL + (throttlePct / 100) * plotW;
  const markerY = padT + plotH - (loadedRpm / maxAxisRpm) * plotH;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">UAV Propulsion Instrument</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Drone Brushless Motor RPM &amp; Prop Pitch Speed
          </h2>
        </div>
        <SaveResultButton
          onClick={() =>
            onSaveResult(
              'Drone Motor RPM',
              `${kv}KV · ${cells}S (${packVoltage.toFixed(1)}V) @ ${throttlePct}% → ${Math.round(loadedRpm).toLocaleString()} RPM, Pitch ${pitchSpeedKmh.toFixed(1)} km/h, Est. Thrust ${Math.round(staticThrustGrams)} g`
            )
          }
        />
      </div>

      <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-4 flex flex-col sm:flex-row sm:items-center gap-4">
        <svg viewBox="0 0 88 88" className="w-16 h-16 shrink-0" role="img" aria-label="Animated spinning drone propeller">
          <circle cx="44" cy="44" r="38" fill="none" stroke="#1F2737" strokeWidth="1.5" strokeDasharray="4 4" />
          <g
            className="animate-spin-rotor"
            style={{ ['--rotor-period' as string]: `${Math.max(0.12, 6000 / Math.max(loadedRpm, 800)).toFixed(2)}s` }}
          >
            <ellipse cx="44" cy="18" rx="6" ry="20" fill="#3B82F6" fillOpacity="0.85" />
            <ellipse cx="44" cy="70" rx="6" ry="20" fill="#3B82F6" fillOpacity="0.85" />
            <circle cx="44" cy="44" r="7" fill="#1E293B" stroke="#F8FAFC" strokeWidth="1.5" />
          </g>
        </svg>
        <p className="text-xs text-[#CBD5E1] leading-relaxed">
          <strong className="text-[#F8FAFC]">In plain English:</strong> KV is how fast a motor wants to spin for every 1 volt of battery. A higher-cell battery makes the propeller spin faster, pushing more air down to lift the drone.
        </p>
      </div>

      <PresetBar
        presets={[
          {
            label: 'F450 Trainer (1000KV · 3S · 10×4.5)',
            active: kv === 1000 && cells === 3 && propDiaIn === 10,
            onSelect: () => {
              setKv(1000);
              setCells(3);
              setCellVoltage(3.7);
              setEfficiencyPct(80);
              setThrottlePct(75);
              setPropDiaIn(10);
              setPropPitchIn(4.5);
            },
          },
          {
            label: '5" Freestyle (2300KV · 4S · 5×4.3)',
            active: kv === 2300 && cells === 4 && propDiaIn === 5,
            onSelect: () => {
              setKv(2300);
              setCells(4);
              setCellVoltage(3.7);
              setEfficiencyPct(80);
              setThrottlePct(75);
              setPropDiaIn(5.0);
              setPropPitchIn(4.3);
            },
          },
          {
            label: '5" Racing (1750KV · 6S · 5.1×4.6)',
            active: kv === 1750 && cells === 6,
            onSelect: () => {
              setKv(1750);
              setCells(6);
              setCellVoltage(3.7);
              setEfficiencyPct(82);
              setThrottlePct(85);
              setPropDiaIn(5.1);
              setPropPitchIn(4.6);
            },
          },
          {
            label: '7" Long Range (1300KV · 6S · 7×3.5)',
            active: kv === 1300 && cells === 6 && propDiaIn === 7,
            onSelect: () => {
              setKv(1300);
              setCells(6);
              setCellVoltage(3.7);
              setEfficiencyPct(83);
              setThrottlePct(55);
              setPropDiaIn(7.0);
              setPropPitchIn(3.5);
            },
          },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        {/* Left Parameter Column */}
        <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-5">
          <NumericSliderField
            label="Motor KV Rating"
            value={kv}
            onChange={setKv}
            min={300}
            max={4500}
            step={50}
            unit="KV"
          />

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#CBD5E1]">LiPo Cell Count</span>
              <span className="text-xs font-mono text-[#60A5FA] tabular-nums">
                {cells}S ({packVoltage.toFixed(1)} V)
              </span>
            </div>
            <div className="grid grid-cols-5 gap-1.5">
              {[2, 3, 4, 5, 6].map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() => setCells(s)}
                  className={`py-1.5 text-xs font-mono font-medium rounded-md transition-colors cursor-pointer ${
                    cells === s
                      ? 'bg-[#2563EB] text-[#F8FAFC]'
                      : 'bg-[#161B26] text-[#94A3B8] border border-[#242E42] hover:text-[#F8FAFC]'
                  }`}
                >
                  {s}S
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#CBD5E1]">Cell Voltage State</span>
              <span className="text-xs font-mono text-[#94A3B8] tabular-nums">
                {cellVoltage.toFixed(2)} V/cell
              </span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {[
                { label: 'Sag (3.5V)', v: 3.5 },
                { label: 'Nom (3.7V)', v: 3.7 },
                { label: 'Full (4.2V)', v: 4.2 },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setCellVoltage(opt.v)}
                  className={`py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                    cellVoltage === opt.v
                      ? 'bg-[#2563EB] text-[#F8FAFC]'
                      : 'bg-[#161B26] text-[#94A3B8] border border-[#242E42] hover:text-[#F8FAFC]'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          <NumericSliderField
            label="Throttle Input"
            value={throttlePct}
            onChange={setThrottlePct}
            min={5}
            max={100}
            step={1}
            unit="%"
          />

          <NumericSliderField
            label="Prop Load Factor (η)"
            value={efficiencyPct}
            onChange={setEfficiencyPct}
            min={65}
            max={95}
            step={1}
            unit="%"
            hint="Typical loaded BLDC RPM drops to 75–85% of theoretical no-load KV×V."
          />

          <div className="grid grid-cols-2 gap-4 pt-2 border-t border-[#1F2737]">
            <NumericSliderField
              label="Prop Diameter"
              value={propDiaIn}
              onChange={setPropDiaIn}
              min={2}
              max={15}
              step={0.1}
              unit="in"
            />
            <NumericSliderField
              label="Prop Pitch"
              value={propPitchIn}
              onChange={setPropPitchIn}
              min={1.5}
              max={8}
              step={0.1}
              unit="in"
            />
          </div>
        </div>

        {/* Right Telemetry & Visualization Column */}
        <div className="xl:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MetricReadout
              label="Loaded Motor Speed"
              value={Math.round(loadedRpm).toLocaleString()}
              unit="RPM"
              subtext={`No-load: ${Math.round(noLoadRpm).toLocaleString()} RPM · ω = ${omega.toFixed(0)} rad/s`}
            />
            <MetricReadout
              label="Theoretical Pitch Speed"
              value={pitchSpeedKmh.toFixed(1)}
              unit="km/h"
              subtext={`${pitchSpeedMs.toFixed(1)} m/s (${(pitchSpeedKmh * 0.621371).toFixed(1)} mph)`}
            />
            <MetricReadout
              label="Propeller Tip Speed"
              value={tipSpeedMs.toFixed(1)}
              unit="m/s"
              subtext={`Mach ${machNumber.toFixed(2)} · ${tipStatus}`}
              tone={tipTone}
            />
            <MetricReadout
              label="Estimated Static Thrust (1 Motor)"
              value={Math.round(staticThrustGrams).toLocaleString()}
              unit="g"
              subtext={`${staticThrustN.toFixed(2)} N · Quad total ≈ ${(
                (staticThrustGrams * 4) /
                1000
              ).toFixed(2)} kg`}
            />
          </div>

          {/* Live SVG Throttle-vs-RPM Curve */}
          <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <p className="text-xs font-mono text-[#94A3B8]">
                RPM Response Curve (0–100% Throttle)
              </p>
              <p className="text-[11px] font-mono text-[#64748B]">
                Solid: Loaded ({efficiencyPct}%) <span aria-hidden="true">·</span> Dashed: No-Load
              </p>
            </div>

            <svg
              viewBox={`0 0 ${chartW} ${chartH}`}
              className="w-full h-auto"
              role="img"
              aria-label="Throttle percentage versus motor RPM graph"
            >
              {/* Horizontal grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio) => {
                const y = padT + plotH - ratio * plotH;
                const val = Math.round((ratio * maxAxisRpm) / 1000);
                return (
                  <g key={ratio}>
                    <line
                      x1={padL}
                      y1={y}
                      x2={chartW - padR}
                      y2={y}
                      stroke="#1F2737"
                      strokeWidth="1"
                    />
                    <text
                      x={padL - 8}
                      y={y + 3}
                      textAnchor="end"
                      fill="#64748B"
                      fontSize="10"
                      fontFamily="IBM Plex Mono, monospace"
                    >
                      {val}k
                    </text>
                  </g>
                );
              })}

              {/* X-axis ticks */}
              {[0, 25, 50, 75, 100].map((t) => {
                const x = padL + (t / 100) * plotW;
                return (
                  <text
                    key={t}
                    x={x}
                    y={chartH - 8}
                    textAnchor="middle"
                    fill="#64748B"
                    fontSize="10"
                    fontFamily="IBM Plex Mono, monospace"
                  >
                    {t}%
                  </text>
                );
              })}

              {/* No-load dashed line */}
              <polyline
                fill="none"
                stroke="#475569"
                strokeWidth="1.5"
                strokeDasharray="4 4"
                points={noLoadPoints}
              />

              {/* Loaded solid line */}
              <polyline
                fill="none"
                stroke="#3B82F6"
                strokeWidth="2.5"
                points={rpmPoints}
              />

              {/* Crosshair */}
              <line
                x1={markerX}
                y1={padT}
                x2={markerX}
                y2={padT + plotH}
                stroke="#60A5FA"
                strokeWidth="1"
                strokeDasharray="2 3"
              />
              <circle cx={markerX} cy={markerY} r="5" fill="#3B82F6" stroke="#F8FAFC" strokeWidth="1.5" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export function LipoFlightTool({ onSaveResult }: ToolSaveProp) {
  const [capacityMah, setCapacityMah] = useState(2200);
  const [cells, setCells] = useState(3);
  const [cRating, setCRating] = useState(35);
  const [usablePct, setUsablePct] = useState(80);
  const [motorCount, setMotorCount] = useState(4);
  const [auwGrams, setAuwGrams] = useState(1150);
  const [maxThrustPerMotor, setMaxThrustPerMotor] = useState(820);
  const [hoverCurrentA, setHoverCurrentA] = useState(14.5);

  const nominalV = cells * 3.7;
  const fullV = cells * 4.2;
  const storageV = cells * 3.85;
  const cutoffV = cells * 3.5;

  const capacityAh = capacityMah / 1000;
  const energyWh = capacityAh * nominalV;
  const maxSafeCurrentA = capacityAh * cRating;
  const totalMaxThrustG = motorCount * maxThrustPerMotor;
  const twRatio = auwGrams > 0 ? totalMaxThrustG / auwGrams : 0;
  const hoverThrottlePct = twRatio > 0 ? Math.min(100, Math.sqrt(1 / twRatio) * 100) : 100;
  const usableAh = capacityAh * (usablePct / 100);
  const safeFlightMin = hoverCurrentA > 0 ? (usableAh / hoverCurrentA) * 60 : 0;
  const hoverPowerW = hoverCurrentA * nominalV;

  const twTone: 'good' | 'warn' | 'danger' =
    twRatio < 1.8 ? 'danger' : twRatio < 2.2 ? 'warn' : 'good';
  const twClass =
    twRatio < 1.8
      ? 'Underpowered (<1.8:1)'
      : twRatio < 2.6
        ? 'Trainer / Camera Stable'
        : twRatio < 4.5
          ? 'Sport / Freestyle Agile'
          : 'High-Power Acro / Racing';

  const currentMarginOk = hoverCurrentA < maxSafeCurrentA * 0.7;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">UAV Power &amp; Endurance</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            LiPo Battery Pack, Flight Time &amp; Thrust-to-Weight
          </h2>
        </div>
        <SaveResultButton
          onClick={() =>
            onSaveResult(
              'LiPo & Flight Time',
              `${capacityMah}mAh ${cells}S ${cRating}C · AUW ${auwGrams}g → T:W ${twRatio.toFixed(2)}:1, Safe Hover ${safeFlightMin.toFixed(1)} min (${usablePct}% rule)`
            )
          }
        />
      </div>

      <PresetBar
        presets={[
          {
            label: 'REC F450 Quad (3S 2200mAh)',
            active: capacityMah === 2200 && cells === 3 && auwGrams === 1150,
            onSelect: () => {
              setCapacityMah(2200);
              setCells(3);
              setCRating(35);
              setUsablePct(80);
              setMotorCount(4);
              setAuwGrams(1150);
              setMaxThrustPerMotor(820);
              setHoverCurrentA(14.5);
            },
          },
          {
            label: '5" Freestyle (4S 1500mAh)',
            active: capacityMah === 1500 && cells === 4,
            onSelect: () => {
              setCapacityMah(1500);
              setCells(4);
              setCRating(100);
              setUsablePct(80);
              setMotorCount(4);
              setAuwGrams(640);
              setMaxThrustPerMotor(950);
              setHoverCurrentA(18);
            },
          },
          {
            label: 'Survey Hexacopter (6S 5000mAh)',
            active: motorCount === 6 && cells === 6,
            onSelect: () => {
              setCapacityMah(5000);
              setCells(6);
              setCRating(45);
              setUsablePct(80);
              setMotorCount(6);
              setAuwGrams(2850);
              setMaxThrustPerMotor(1400);
              setHoverCurrentA(22);
            },
          },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-5">
          <NumericSliderField
            label="Battery Capacity"
            value={capacityMah}
            onChange={setCapacityMah}
            min={450}
            max={12000}
            step={50}
            unit="mAh"
          />

          <div className="grid grid-cols-2 gap-4">
            <NumericSliderField
              label="Cell Count"
              value={cells}
              onChange={setCells}
              min={2}
              max={6}
              step={1}
              unit="S"
            />
            <NumericSliderField
              label="Discharge Rating"
              value={cRating}
              onChange={setCRating}
              min={15}
              max={120}
              step={5}
              unit="C"
            />
          </div>

          <NumericSliderField
            label="Safe Usable Capacity"
            value={usablePct}
            onChange={setUsablePct}
            min={60}
            max={90}
            step={5}
            unit="%"
            hint="Standard LiPo health practice limits discharge to 80% capacity."
          />

          <div className="pt-2 border-t border-[#1F2737] space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-[#CBD5E1]">Airframe Motors</span>
              <div className="flex gap-1.5">
                {[4, 6, 8].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setMotorCount(count)}
                    className={`px-3 py-1 text-xs font-mono rounded-md cursor-pointer ${
                      motorCount === count
                        ? 'bg-[#2563EB] text-[#F8FAFC]'
                        : 'bg-[#161B26] text-[#94A3B8] border border-[#242E42]'
                    }`}
                  >
                    {count === 4 ? 'Quad (4)' : count === 6 ? 'Hex (6)' : 'Octo (8)'}
                  </button>
                ))}
              </div>
            </div>

            <NumericSliderField
              label="All-Up Weight (AUW)"
              value={auwGrams}
              onChange={setAuwGrams}
              min={200}
              max={6000}
              step={25}
              unit="g"
            />

            <NumericSliderField
              label="Max Thrust per Motor"
              value={maxThrustPerMotor}
              onChange={setMaxThrustPerMotor}
              min={150}
              max={3000}
              step={10}
              unit="g"
            />

            <NumericSliderField
              label="Avg. Hover Current Draw"
              value={hoverCurrentA}
              onChange={setHoverCurrentA}
              min={2}
              max={80}
              step={0.5}
              unit="A"
            />
          </div>
        </div>

        <div className="xl:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MetricReadout
              label="Safe Hover Flight Time"
              value={safeFlightMin.toFixed(1)}
              unit="min"
              subtext={`Usable ${usableAh.toFixed(2)} Ah @ ${hoverCurrentA.toFixed(1)} A (${hoverPowerW.toFixed(0)} W)`}
              tone={safeFlightMin >= 8 ? 'good' : safeFlightMin >= 4 ? 'warn' : 'danger'}
            />
            <MetricReadout
              label="Thrust-to-Weight Ratio"
              value={`${twRatio.toFixed(2)}:1`}
              subtext={`${twClass} · Est. Hover Throttle ${hoverThrottlePct.toFixed(0)}%`}
              tone={twTone}
            />
            <MetricReadout
              label="Pack Energy & Max Safe Current"
              value={energyWh.toFixed(1)}
              unit="Wh"
              subtext={`Max Cont. ${maxSafeCurrentA.toFixed(0)} A · ${
                currentMarginOk ? 'Nominal Margin' : 'High Load — Verify C-Rating'
              }`}
              tone={currentMarginOk ? 'default' : 'warn'}
            />
            <MetricReadout
              label="Total Available Thrust"
              value={(totalMaxThrustG / 1000).toFixed(2)}
              unit="kg"
              subtext={`${totalMaxThrustG.toLocaleString()} g across ${motorCount} motors vs ${auwGrams.toLocaleString()} g AUW`}
            />
          </div>

          {/* LiPo Voltage Reference Strip */}
          <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
            <p className="text-xs font-mono text-[#94A3B8]">
              {cells}S LiPo Voltage Thresholds
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
              <div className="bg-[#11151E] border border-[#1F2737] rounded-lg p-3">
                <p className="text-[11px] text-[#94A3B8]">Full Charge</p>
                <p className="font-mono text-base font-semibold text-[#10B981] tabular-nums mt-1">
                  {fullV.toFixed(1)} V
                </p>
                <p className="text-[10px] font-mono text-[#64748B]">4.20 V/cell</p>
              </div>
              <div className="bg-[#11151E] border border-[#1F2737] rounded-lg p-3">
                <p className="text-[11px] text-[#94A3B8]">Storage</p>
                <p className="font-mono text-base font-semibold text-[#60A5FA] tabular-nums mt-1">
                  {storageV.toFixed(2)} V
                </p>
                <p className="text-[10px] font-mono text-[#64748B]">3.85 V/cell</p>
              </div>
              <div className="bg-[#11151E] border border-[#1F2737] rounded-lg p-3">
                <p className="text-[11px] text-[#94A3B8]">Nominal</p>
                <p className="font-mono text-base font-semibold text-[#F8FAFC] tabular-nums mt-1">
                  {nominalV.toFixed(1)} V
                </p>
                <p className="text-[10px] font-mono text-[#64748B]">3.70 V/cell</p>
              </div>
              <div className="bg-[#11151E] border border-[#1F2737] rounded-lg p-3">
                <p className="text-[11px] text-[#94A3B8]">Land Now</p>
                <p className="font-mono text-base font-semibold text-[#F59E0B] tabular-nums mt-1">
                  {cutoffV.toFixed(1)} V
                </p>
                <p className="text-[10px] font-mono text-[#64748B]">3.50 V/cell</p>
              </div>
            </div>

            {/* Visual T:W bar */}
            <div className="pt-2 space-y-2">
              <div className="flex justify-between text-xs font-mono text-[#94A3B8]">
                <span>Flight Envelope Scale (T:W)</span>
                <span className="tabular-nums">{twRatio.toFixed(2)} : 1</span>
              </div>
              <div className="h-2.5 w-full bg-[#161B26] rounded-full overflow-hidden flex">
                <div
                  className={`h-full transition-all duration-150 ${
                    twTone === 'danger'
                      ? 'bg-[#F43F5E]'
                      : twTone === 'warn'
                        ? 'bg-[#F59E0B]'
                        : 'bg-[#3B82F6]'
                  }`}
                  style={{ width: `${Math.min(100, (twRatio / 6) * 100)}%` }}
                />
              </div>
              <div className="flex justify-between text-[10px] font-mono text-[#64748B]">
                <span>0:1</span>
                <span>1.8:1 Min</span>
                <span>2.5:1 Stable</span>
                <span>4.5:1 Agile</span>
                <span>6:1+</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
