import { useState } from 'react';
import {
  MetricReadout,
  NumericSliderField,
  SaveResultButton,
  type ToolSaveProp,
} from '../../../components/tools/ToolPrimitives';
import { BeginnerTip, JsonIoButtons } from '../../../shared/components/BeginnerTip';
import { downloadJsonFile, readJsonFile } from '../../../shared/utils/jsonFile';
import {
  calculateFabJob,
  calculatePcbTraceWidth,
  calculateVisionFov,
} from '../domain/sectorCalcs';

/** IPC-2221 / PCB Trace Width & Via Calculator for Schematic/PCB Design. */
export function PcbTraceTool({ onSaveResult }: ToolSaveProp) {
  const [currentAmps, setCurrentAmps] = useState(2.5);
  const [tempRiseC, setTempRiseC] = useState(10);
  const [copperOz, setCopperOz] = useState(1);
  const [internalLayer, setInternalLayer] = useState(false);

  const res = calculatePcbTraceWidth({ currentAmps, tempRiseC, copperOz, internalLayer });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA]">Schematic &amp; PCB Design</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mt-0.5">
            PCB Trace Width &amp; Via Calculator
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <JsonIoButtons
            onExport={() =>
              downloadJsonFile('pcb-trace-calc.json', { currentAmps, tempRiseC, copperOz, internalLayer })
            }
            onImportFile={async (f) => {
              const r = await readJsonFile<{ currentAmps?: number; tempRiseC?: number; copperOz?: number; internalLayer?: boolean }>(f);
              if (r.data?.currentAmps) setCurrentAmps(r.data.currentAmps);
              if (r.data?.tempRiseC) setTempRiseC(r.data.tempRiseC);
              if (r.data?.copperOz) setCopperOz(r.data.copperOz);
              if (typeof r.data?.internalLayer === 'boolean') setInternalLayer(r.data.internalLayer);
            }}
          />
          <SaveResultButton
            onClick={() =>
              onSaveResult(
                'PCB Trace Width',
                `${currentAmps} A (${copperOz} oz, ΔT ${tempRiseC}°C, ${internalLayer ? 'inner' : 'outer'}) → ${res.widthMm.toFixed(2)} mm (${res.widthMil.toFixed(0)} mil)`
              )
            }
          />
        </div>
      </div>

      <BeginnerTip>
        Think of a copper PCB trace like a garden hose: pushing high motor current through a skinny trace heats it up like a toaster wire. Use wider traces or 2 oz copper for power rails.
      </BeginnerTip>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-4">
          <NumericSliderField label="Max Current" value={currentAmps} onChange={setCurrentAmps} min={0.2} max={20} step={0.1} unit="A" />
          <NumericSliderField label="Allowed Temp Rise (ΔT)" value={tempRiseC} onChange={setTempRiseC} min={5} max={40} step={1} unit="°C" />
          <NumericSliderField label="Copper Weight" value={copperOz} onChange={setCopperOz} min={0.5} max={3} step={0.5} unit="oz/ft²" />
          <div className="inline-flex p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg">
            {[
              { id: false, label: 'Outer Layer' },
              { id: true, label: 'Internal Layer' },
            ].map((opt) => (
              <button
                key={opt.label}
                type="button"
                onClick={() => setInternalLayer(opt.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                  internalLayer === opt.id ? 'bg-[#2563EB] text-[#F8FAFC]' : 'text-[#94A3B8]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 content-start">
          <MetricReadout label="Min Width (mm)" value={res.widthMm.toFixed(2)} unit="mm" tone={res.widthMm > 5 ? 'warn' : 'good'} />
          <MetricReadout label="Min Width (mil)" value={res.widthMil.toFixed(1)} unit="mil" />
          <MetricReadout label="Cross-Section" value={res.areaMil2.toFixed(0)} unit="mil²" />
          <MetricReadout label="Stitching Vias" value={String(res.safeViaCount)} unit="× 0.3mm" subtext="~1 A per via" />
        </div>
      </div>
    </div>
  );
}

/** Fabrication Estimator for 3D Printing, CNC Milling & Laser Cutting. */
export function FabricationCalcTool({ onSaveResult }: ToolSaveProp) {
  const [material, setMaterial] = useState<'pla' | 'petg' | 'acrylic' | 'plywood' | 'pvc'>('petg');
  const [volumeCm3, setVolumeCm3] = useState(42);
  const [infillPct, setInfillPct] = useState(25);
  const [kerfMm, setKerfMm] = useState(0.2);
  const [targetSlotMm, setTargetSlotMm] = useState(3.0);

  const matMeta = {
    pla: { name: 'PLA Filament', density: 1.24, laserSafe: true, note: 'Great for indoor brackets; softens ~60 °C.' },
    petg: { name: 'PETG Filament', density: 1.27, laserSafe: true, note: 'Tough & heat-resistant for drones and outdoor rigs.' },
    acrylic: { name: 'Cast Acrylic', density: 1.19, laserSafe: true, note: 'Clean flame-polished edges on CO₂ lasers.' },
    plywood: { name: 'Birch Plywood', density: 0.68, laserSafe: true, note: 'Good for prototypes; watch char and vent smoke.' },
    pvc: { name: 'PVC / Vinyl', density: 1.38, laserSafe: false, note: 'DANGER: NEVER laser cut PVC—releases toxic chlorine gas!' },
  }[material];

  const res = calculateFabJob({
    volumeCm3,
    infillPct,
    densityGcm3: matMeta.density,
    kerfMm,
    targetSlotMm,
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA]">3D Printing · CNC · Laser Cut</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mt-0.5">
            Fabrication &amp; Kerf Estimator
          </h2>
        </div>
        <SaveResultButton
          onClick={() =>
            onSaveResult(
              'Fabrication Calc',
              `${matMeta.name} ${volumeCm3} cm³ (${infillPct}%) → ${res.massGrams.toFixed(0)} g · slot ${res.laserCompensatedSlotMm.toFixed(2)} mm`
            )
          }
        />
      </div>

      <div className="flex flex-wrap gap-1.5 p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg w-fit">
        {(['pla', 'petg', 'acrylic', 'plywood', 'pvc'] as const).map((m) => (
          <button
            key={m}
            type="button"
            onClick={() => setMaterial(m)}
            className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer uppercase ${
              material === m
                ? m === 'pvc'
                  ? 'bg-[#DC2626] text-[#F8FAFC]'
                  : 'bg-[#2563EB] text-[#F8FAFC]'
                : 'text-[#94A3B8] hover:text-[#F8FAFC]'
            }`}
          >
            {m}
          </button>
        ))}
      </div>

      {!matMeta.laserSafe ? (
        <p className="text-xs font-mono text-[#FCA5A5] bg-[#2A1215] border border-[#7F1D1D] rounded-lg px-4 py-3">
          {matMeta.note}
        </p>
      ) : (
        <BeginnerTip>{matMeta.note}</BeginnerTip>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-4">
          <NumericSliderField label="Part Volume" value={volumeCm3} onChange={setVolumeCm3} min={2} max={400} step={2} unit="cm³" />
          <NumericSliderField label="3D Print Infill" value={infillPct} onChange={setInfillPct} min={10} max={100} step={5} unit="%" />
          <NumericSliderField label="Laser / CNC Kerf" value={kerfMm} onChange={setKerfMm} min={0} max={3.2} step={0.1} unit="mm" />
          <NumericSliderField label="Desired Press-Fit Slot" value={targetSlotMm} onChange={setTargetSlotMm} min={1} max={12} step={0.1} unit="mm" />
        </div>
        <div className="grid grid-cols-2 gap-3 content-start">
          <MetricReadout label="Est. Mass" value={res.massGrams.toFixed(1)} unit="g" />
          <MetricReadout label="Est. Print Time" value={Math.round(res.printMinutesEst).toString()} unit="min" />
          <MetricReadout
            label="CAD Slot Width"
            value={res.laserCompensatedSlotMm.toFixed(2)}
            unit="mm"
            tone="good"
            subtext={`Subtract ${kerfMm.toFixed(1)} mm kerf`}
          />
          <MetricReadout
            label="Laser Status"
            value={matMeta.laserSafe ? 'SAFE' : 'BLOCKED'}
            tone={matMeta.laserSafe ? 'good' : 'danger'}
          />
        </div>
      </div>
    </div>
  );
}

/** Python OpenCV Camera FOV & Object Detection Resolution Estimator. */
export function VisionFovTool({ onSaveResult }: ToolSaveProp) {
  const [sensorWidthMm, setSensorWidthMm] = useState(3.68);
  const [focalLengthMm, setFocalLengthMm] = useState(3.04);
  const [frameWidthPx, setFrameWidthPx] = useState(640);
  const [targetDistanceM, setTargetDistanceM] = useState(2.5);

  const res = calculateVisionFov({ sensorWidthMm, focalLengthMm, frameWidthPx, targetDistanceM });
  const tinyTargetPx = res.pxPerCm * 5; // 5 cm object width

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA]">Python OpenCV · Object Detection · AI</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC] mt-0.5">
            Camera FOV &amp; Detection Sizing
          </h2>
        </div>
        <SaveResultButton
          onClick={() =>
            onSaveResult(
              'OpenCV FOV Calc',
              `${frameWidthPx} px @ ${targetDistanceM} m (f=${focalLengthMm} mm) → FOV ${res.fovDeg.toFixed(1)}°, 5 cm = ${tinyTargetPx.toFixed(0)} px`
            )
          }
        />
      </div>

      <BeginnerTip>
        Object detection models (like YOLO) usually need a target to be at least 20–32 pixels wide to detect reliably. Check this calculator before picking a drone or robot camera lens.
      </BeginnerTip>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <div className="space-y-4">
          <NumericSliderField label="Sensor Width (Pi Cam = 3.68)" value={sensorWidthMm} onChange={setSensorWidthMm} min={2} max={12} step={0.1} unit="mm" />
          <NumericSliderField label="Lens Focal Length" value={focalLengthMm} onChange={setFocalLengthMm} min={1.8} max={16} step={0.1} unit="mm" />
          <NumericSliderField label="Frame Width" value={frameWidthPx} onChange={setFrameWidthPx} min={320} max={1920} step={80} unit="px" />
          <NumericSliderField label="Target Distance" value={targetDistanceM} onChange={setTargetDistanceM} min={0.3} max={15} step={0.1} unit="m" />
        </div>
        <div className="grid grid-cols-2 gap-3 content-start">
          <MetricReadout label="Horizontal FOV" value={res.fovDeg.toFixed(1)} unit="°" />
          <MetricReadout label="Scene Width" value={res.sceneWidthM.toFixed(2)} unit="m" />
          <MetricReadout label="Resolution" value={res.pxPerCm.toFixed(1)} unit="px/cm" />
          <MetricReadout
            label="5 cm Object Size"
            value={Math.round(tinyTargetPx).toString()}
            unit="px"
            tone={tinyTargetPx >= 24 ? 'good' : 'warn'}
            subtext={tinyTargetPx >= 24 ? 'Detectable by YOLO' : 'Too small—zoom or raise res'}
          />
        </div>
      </div>
    </div>
  );
}
