import { useRef, useState, type DragEvent } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Pause,
  Play,
  RotateCcw,
  RotateCw,
  Trash2,
  Upload,
} from 'lucide-react';
import {
  MetricReadout,
  NumericSliderField,
  SaveResultButton,
  type ToolSaveProp,
} from '../../../components/tools/ToolPrimitives';
import { useMcuLabController } from '../application/useMcuLabController';
import {
  BOARD_SPECS,
  COMPONENT_CATALOG,
  STARTER_PRESETS,
  WIRE_COLORS,
  getBoardPins,
  type BoardId,
  type ComponentKind,
} from '../domain/circuitSchema';
import { ComponentThumb } from './ComponentThumb';
import { SketchEditorPanel } from './SketchEditorPanel';
import { WireBuilderPanel } from './WireBuilderPanel';

const DRAG_MIME = 'application/x-mcu-component';

/** Realistic Arduino Uno R3 & ESP32 3D lab with component image sidebar, 3D wires, pressable button & runnable code editor. */
export function McuLab3DTool({ onSaveResult }: ToolSaveProp) {
  const {
    mountRef,
    doc,
    setCircuitName,
    setBoard,
    activePresetId,
    isExampleModified,
    code,
    setCode,
    sketchRunning,
    sketchErrors,
    serialLogs,
    runSketch,
    stopSketch,
    resetExampleCode,
    uploadSketchFile,
    selectedComponentId,
    setSelectedComponentId,
    selectedWireId,
    setSelectedWireId,
    activeWireColor,
    setActiveWireColor,
    params,
    updateParam,
    telemetry,
    dockOpen,
    setDockOpen,
    webglError,
    feedback,
    addComponent,
    dropComponentAtClientPoint,
    rotateComponent,
    updateComponentProps,
    removeComponent,
    addWire,
    removeWire,
    updateWireColor,
    loadPreset,
    clearCircuit,
    exportJsonFile,
    importJsonFile,
    resetCamera,
  } = useMcuLabController();

  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragOverCanvas, setDragOverCanvas] = useState(false);

  const boardSpec = BOARD_SPECS[doc.board];
  const pins = getBoardPins(doc.board);
  const selectedComp = doc.components.find((c) => c.id === selectedComponentId) ?? null;

  const handlePaletteDragStart = (e: DragEvent<HTMLButtonElement>, kind: ComponentKind) => {
    e.dataTransfer.setData(DRAG_MIME, kind);
    e.dataTransfer.setData('text/plain', kind);
    e.dataTransfer.effectAllowed = 'copy';
  };

  const handleCanvasDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragOverCanvas(false);
    const kind = (e.dataTransfer.getData(DRAG_MIME) ||
      e.dataTransfer.getData('text/plain')) as ComponentKind;
    if (COMPONENT_CATALOG.some((c) => c.kind === kind)) {
      dropComponentAtClientPoint(kind, e.clientX, e.clientY);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header + JSON Persistence Bar */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-[#1F2737]">
        <div className="space-y-1 min-w-0">
          <p className="text-xs font-mono text-[#60A5FA]">
            Realistic 3D Electronics Workbench
          </p>
          <input
            type="text"
            aria-label="Circuit project name"
            value={doc.name}
            onChange={(e) => setCircuitName(e.target.value)}
            className="bg-transparent border-b border-transparent focus:border-[#3B82F6] outline-none font-display text-2xl font-semibold text-[#F8FAFC] w-full max-w-md"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) void importJsonFile(file);
              e.target.value = '';
            }}
          />
          <button
            type="button"
            onClick={exportJsonFile}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E2E8F0] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded-md cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
            <span>Save JSON</span>
          </button>
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#E2E8F0] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded-md cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
            <span>Load JSON</span>
          </button>
          <button
            type="button"
            onClick={clearCircuit}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#CBD5E1] bg-[#161B26] border border-[#242E42] hover:border-[#EF4444] rounded-md cursor-pointer whitespace-nowrap"
          >
            <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
          <SaveResultButton
            onClick={() =>
              onSaveResult(
                '3D MCU Lab',
                `${doc.name} (${boardSpec.name}) · ${doc.components.length} parts, ${doc.wires.length} wires`
              )
            }
          />
        </div>
      </div>

      {/* Presets & Action Feedback */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-1.5 p-1 bg-[#0D1119] border border-[#1F2737] rounded-lg">
          {STARTER_PRESETS.map((preset) => (
            <button
              key={preset.id}
              type="button"
              onClick={() => loadPreset(preset.id)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                activePresetId === preset.id
                  ? 'bg-[#2563EB] text-[#F8FAFC]'
                  : 'text-[#CBD5E1] hover:bg-[#161B26] hover:text-[#F8FAFC]'
              }`}
            >
              {preset.title}
            </button>
          ))}
        </div>

        {feedback ? (
          <p
            className={`text-xs font-mono ${
              feedback.kind === 'error' ? 'text-[#F87171]' : 'text-[#34D399]'
            }`}
          >
            {feedback.text}
          </p>
        ) : (
          <p className="text-xs font-mono text-[#64748B]">
            Click red 3D button to press · Drag pins to wire · Drag plugs to rewire
          </p>
        )}
      </div>

      {/* Main Split: Components Sidebar WITH Images + Unobstructed 3D Viewport */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <aside
          aria-label="Component library"
          className="lg:col-span-3 bg-[#0D1119] border border-[#1F2737] rounded-xl p-3 flex flex-col gap-2 max-h-[540px] overflow-y-auto"
        >
          <p className="text-[11px] font-mono text-[#94A3B8] px-1">
            Components (Drag or Click)
          </p>
          <div className="grid grid-cols-2 lg:grid-cols-1 gap-2">
            {COMPONENT_CATALOG.map((item) => (
              <button
                key={item.kind}
                type="button"
                draggable
                onDragStart={(e) => handlePaletteDragStart(e, item.kind)}
                onClick={() => addComponent(item.kind)}
                className="flex items-center gap-2.5 p-2 bg-[#121824] border border-[#1F2737] hover:border-[#3B82F6] rounded-lg text-left transition-colors cursor-grab active:cursor-grabbing"
              >
                <ComponentThumb kind={item.kind} alt={item.name} />
                <div className="min-w-0">
                  <p className="text-xs font-medium text-[#F1F5F9] leading-tight truncate">
                    {item.name}
                  </p>
                  <p className="text-[10px] font-mono text-[#94A3B8] mt-0.5 truncate">
                    {item.spec}
                  </p>
                </div>
              </button>
            ))}
          </div>
        </aside>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = 'copy';
            if (!dragOverCanvas) setDragOverCanvas(true);
          }}
          onDragLeave={() => setDragOverCanvas(false)}
          onDrop={handleCanvasDrop}
          className={`lg:col-span-9 relative w-full h-[460px] lg:h-[540px] rounded-xl overflow-hidden border transition-colors bg-[#0C1119] ${
            dragOverCanvas ? 'border-[#3B82F6]' : 'border-[#1F2737]'
          }`}
        >
          <div ref={mountRef} className="w-full h-full" />

          {webglError && (
            <div className="absolute inset-0 flex items-center justify-center bg-[#0C1119] p-6 text-center z-20">
              <div className="max-w-sm space-y-2">
                <p className="text-sm font-semibold text-[#F8FAFC]">3D Viewport Unavailable</p>
                <p className="text-xs text-[#94A3B8]">{webglError}</p>
              </div>
            </div>
          )}

          {/* Minimal Top-Left Label (no backdrop-blur over WebGL) */}
          <div className="absolute top-3.5 left-4 z-10 pointer-events-none bg-[rgba(9,11,16,0.84)] border border-[#1F2737] rounded-lg px-3.5 py-2">
            <p className="text-xs font-semibold text-[#F8FAFC] leading-tight">{boardSpec.name}</p>
            <p className="text-[11px] font-mono text-[#94A3B8] mt-0.5">
              {boardSpec.logicV.toFixed(1)} V <span aria-hidden="true">·</span> {pins.length} pins
            </p>
          </div>

          {/* Collapsible Bottom Control Dock (NO multimeter button) */}
          <div
            className={`absolute left-1/2 -translate-x-1/2 z-10 w-[min(96%,720px)] flex flex-col items-center transition-transform duration-200 ${
              dockOpen ? 'bottom-3.5 translate-y-0' : 'bottom-3.5 translate-y-[calc(100%-28px)]'
            }`}
          >
            <button
              type="button"
              onClick={() => setDockOpen((prev) => !prev)}
              className="inline-flex items-center gap-1.5 px-3 py-1 text-[11px] font-mono text-[#CBD5E1] bg-[rgba(13,17,25,0.92)] border border-b-0 border-[#242E42] rounded-t-md hover:text-[#F8FAFC] cursor-pointer"
            >
              {dockOpen ? (
                <>
                  <ChevronDown className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Hide Controls</span>
                </>
              ) : (
                <>
                  <ChevronUp className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Show Controls</span>
                </>
              )}
            </button>

            <div className="w-full bg-[rgba(13,17,25,0.95)] border border-[#242E42] rounded-lg px-3.5 py-2 flex flex-wrap items-center justify-between gap-2.5">
              <div className="inline-flex p-0.5 bg-[#090B10] border border-[#1F2737] rounded-md">
                {(['arduino-uno', 'esp32-devkit'] as BoardId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setBoard(id)}
                    className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      doc.board === id
                        ? 'bg-[#2563EB] text-[#F8FAFC]'
                        : 'text-[#94A3B8] hover:text-[#F8FAFC]'
                    }`}
                  >
                    {id === 'arduino-uno' ? 'Arduino Uno' : 'ESP32 DevKit'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 min-w-[130px] flex-1 max-w-[190px]">
                <label
                  htmlFor="mcu-explode-slider"
                  className="text-[11px] font-mono text-[#94A3B8] whitespace-nowrap"
                >
                  Explode
                </label>
                <input
                  id="mcu-explode-slider"
                  type="range"
                  min={0}
                  max={1}
                  step={0.02}
                  value={params.explodedAmount}
                  onChange={(e) => updateParam('explodedAmount', parseFloat(e.target.value))}
                  className="w-full"
                />
              </div>

              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => updateParam('running', !params.running)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#E2E8F0] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded-md cursor-pointer whitespace-nowrap"
                >
                  {params.running ? (
                    <>
                      <Pause className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
                      <span>Pause</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5 text-[#10B981]" aria-hidden="true" />
                      <span>Run</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={resetCamera}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#CBD5E1] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded-md cursor-pointer whitespace-nowrap"
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Reset</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Telemetry Readouts */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricReadout
          label="Logic Level"
          value={boardSpec.logicV.toFixed(1)}
          unit="V"
          subtext={boardSpec.mcu}
        />
        <MetricReadout
          label="GPIO Output"
          value={telemetry.ledOn ? 'HIGH' : 'LOW'}
          tone={telemetry.ledOn ? 'good' : 'default'}
          subtext={`I = ${telemetry.ledCurrentMa.toFixed(1)} mA`}
        />
        <MetricReadout
          label="Servo PWM"
          value={`${telemetry.servoAngleDeg.toFixed(0)}°`}
          subtext={`${Math.round(telemetry.servoPulseUs)} µs pulse`}
        />
        <MetricReadout
          label="HC-SR04 Echo"
          value={Math.round(telemetry.echoUs).toString()}
          unit="µs"
          tone={params.obstacleCm < 22 ? 'warn' : 'default'}
          subtext={`Target @ ${params.obstacleCm.toFixed(0)} cm`}
        />
      </div>

      {/* Below-Viewport: Inspector, Wire Builder & Editable Code Runner */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 space-y-5">
          {selectedComp && (
            <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-mono text-[#60A5FA]">Selected Component</p>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => rotateComponent(selectedComp.id, Math.PI / 4)}
                    className="inline-flex items-center gap-1 px-2 py-1 text-xs text-[#CBD5E1] bg-[#161B26] border border-[#242E42] hover:border-[#3B82F6] rounded cursor-pointer"
                  >
                    <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>45°</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => removeComponent(selectedComp.id)}
                    aria-label="Delete component"
                    className="p-1.5 text-[#94A3B8] hover:text-[#EF4444] bg-[#161B26] border border-[#242E42] rounded cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <input
                type="text"
                value={selectedComp.label}
                onChange={(e) => updateComponentProps(selectedComp.id, { label: e.target.value })}
                className="w-full bg-[#161B26] border border-[#242E42] rounded-md px-3 py-1.5 text-sm text-[#F8FAFC]"
              />

              {selectedComp.kind === 'led' && (
                <div className="space-y-3 pt-2 border-t border-[#1F2737]">
                  <div className="flex flex-wrap gap-1.5">
                    {WIRE_COLORS.filter((wc) => wc.hex !== '#334155').map((wc) => (
                      <button
                        key={wc.hex}
                        type="button"
                        onClick={() =>
                          updateComponentProps(selectedComp.id, { color: wc.hex })
                        }
                        className={`w-6 h-6 rounded border cursor-pointer ${
                          selectedComp.props.color === wc.hex
                            ? 'border-white scale-110'
                            : 'border-white/20'
                        }`}
                        style={{ backgroundColor: wc.hex }}
                        title={wc.name}
                      />
                    ))}
                  </div>
                  <NumericSliderField
                    label="Series Resistor"
                    value={selectedComp.props.resistanceOhm ?? 220}
                    onChange={(v) =>
                      updateComponentProps(selectedComp.id, { resistanceOhm: v })
                    }
                    min={100}
                    max={1000}
                    step={20}
                    unit="Ω"
                  />
                </div>
              )}
            </div>
          )}

          {/* Live Sensor & Button Inputs */}
          <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
            <p className="text-xs font-mono text-[#94A3B8]">Live Inputs &amp; Environment</p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => updateParam('buttonPressed', !params.buttonPressed)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md border cursor-pointer ${
                  params.buttonPressed
                    ? 'bg-[#DC2626] border-[#F87171] text-[#F8FAFC]'
                    : 'bg-[#161B26] border-[#242E42] text-[#CBD5E1]'
                }`}
              >
                Push Button: {params.buttonPressed ? 'PRESSED' : 'OPEN'}
              </button>
              <button
                type="button"
                onClick={() => updateParam('autoSweep', !params.autoSweep)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer ${
                  params.autoSweep
                    ? 'bg-[#2563EB] border-[#3B82F6] text-[#F8FAFC]'
                    : 'bg-[#161B26] border-[#242E42] text-[#CBD5E1]'
                }`}
              >
                Servo Sweep: {params.autoSweep ? 'Auto' : 'Manual'}
              </button>
            </div>

            <NumericSliderField
              label="Potentiometer (A0)"
              value={params.potValue}
              onChange={(v) => updateParam('potValue', v)}
              min={0}
              max={1023}
              step={8}
              unit="ADC"
            />
            <NumericSliderField
              label="Ultrasonic Target"
              value={params.obstacleCm}
              onChange={(v) => updateParam('obstacleCm', v)}
              min={5}
              max={120}
              step={1}
              unit="cm"
            />
            <NumericSliderField
              label="Ambient Temp (DHT22)"
              value={params.temperatureC}
              onChange={(v) => updateParam('temperatureC', v)}
              min={15}
              max={45}
              step={0.5}
              unit="°C"
            />
          </div>

          <WireBuilderPanel
            boardName={boardSpec.name}
            pins={pins}
            components={doc.components}
            wires={doc.wires}
            selectedWireId={selectedWireId}
            activeColor={activeWireColor}
            onChangeActiveColor={setActiveWireColor}
            onSelectWire={(id) => {
              setSelectedWireId(id);
              setSelectedComponentId(null);
            }}
            onAddWire={addWire}
            onRemoveWire={removeWire}
            onUpdateWireColor={updateWireColor}
          />
        </div>

        {/* Right: Editable / Uploadable / Executable / Resettable Code Editor */}
        <div className="xl:col-span-7 space-y-5">
          <SketchEditorPanel
            boardName={boardSpec.name}
            code={code}
            isExample={activePresetId !== null}
            isExampleModified={isExampleModified}
            running={sketchRunning}
            errors={sketchErrors}
            serialLogs={serialLogs}
            onChangeCode={setCode}
            onRun={runSketch}
            onStop={stopSketch}
            onResetExample={resetExampleCode}
            onUploadFile={(f) => void uploadSketchFile(f)}
          />
        </div>
      </div>
    </div>
  );
}
