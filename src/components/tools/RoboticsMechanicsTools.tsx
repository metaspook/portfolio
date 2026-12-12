import { useState, type MouseEvent } from 'react';
import {
  MetricReadout,
  NumericSliderField,
  PresetBar,
  SaveResultButton,
  type ToolSaveProp,
} from './ToolPrimitives';

export function WheelDriveTool({ onSaveResult }: ToolSaveProp) {
  const [motorRpm, setMotorRpm] = useState(300);
  const [gearRatio, setGearRatio] = useState(1);
  const [wheelDiaMm, setWheelDiaMm] = useState(65);
  const [massKg, setMassKg] = useState(1.4);
  const [drivenWheels, setDrivenWheels] = useState(4);
  const [inclineDeg, setInclineDeg] = useState(10);
  const [accelMs2, setAccelMs2] = useState(0.8);
  const [frictionCoeff, setFrictionCoeff] = useState(0.05);

  const g = 9.80665;
  const outputRpm = gearRatio > 0 ? motorRpm / gearRatio : 0;
  const wheelRadiusM = wheelDiaMm / 2000;
  const circumferenceM = Math.PI * (wheelDiaMm / 1000);
  const linearSpeedMs = (outputRpm / 60) * circumferenceM;
  const linearSpeedKmh = linearSpeedMs * 3.6;
  const revsPerMeter = circumferenceM > 0 ? 1 / circumferenceM : 0;

  const inclineRad = (inclineDeg * Math.PI) / 180;
  const forceGravity = massKg * g * Math.sin(inclineRad);
  const forceRolling = massKg * g * Math.cos(inclineRad) * frictionCoeff;
  const forceAccel = massKg * accelMs2;
  const totalForceN = forceGravity + forceRolling + forceAccel;

  const torqueTotalNm = totalForceN * wheelRadiusM;
  const torquePerWheelNm = drivenWheels > 0 ? torqueTotalNm / drivenWheels : 0;
  const torquePerWheelKgCm = torquePerWheelNm * 10.19716;
  const omegaRadS = (outputRpm * 2 * Math.PI) / 60;
  const powerPerWheelW = torquePerWheelNm * omegaRadS;
  const totalPowerW = powerPerWheelW * drivenWheels;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">
            Soccer &amp; Obstacle Avoiding Robot Drive
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Mobile Robot Wheel Speed &amp; Torque Calculator
          </h2>
        </div>
        <SaveResultButton
          onClick={() =>
            onSaveResult(
              'Mobile Robot Drive',
              `${outputRpm.toFixed(0)} RPM · Ø${wheelDiaMm}mm · ${massKg}kg (${drivenWheels}WD, ${inclineDeg}° ramp) → ${linearSpeedMs.toFixed(2)} m/s, ${torquePerWheelKgCm.toFixed(2)} kg·cm/wheel`
            )
          }
        />
      </div>

      <PresetBar
        presets={[
          {
            label: '4WD Soccer Robot (300 RPM · 65mm)',
            active: motorRpm === 300 && wheelDiaMm === 65 && drivenWheels === 4,
            onSelect: () => {
              setMotorRpm(300);
              setGearRatio(1);
              setWheelDiaMm(65);
              setMassKg(1.4);
              setDrivenWheels(4);
              setInclineDeg(10);
              setAccelMs2(0.8);
              setFrictionCoeff(0.05);
            },
          },
          {
            label: '2WD Obstacle Bot (200 RPM BO · 65mm)',
            active: motorRpm === 200 && drivenWheels === 2,
            onSelect: () => {
              setMotorRpm(200);
              setGearRatio(1);
              setWheelDiaMm(65);
              setMassKg(0.75);
              setDrivenWheels(2);
              setInclineDeg(5);
              setAccelMs2(0.4);
              setFrictionCoeff(0.04);
            },
          },
          {
            label: 'High-Speed Line Follower (600 RPM · 42mm)',
            active: motorRpm === 600 && wheelDiaMm === 42,
            onSelect: () => {
              setMotorRpm(600);
              setGearRatio(1);
              setWheelDiaMm(42);
              setMassKg(0.45);
              setDrivenWheels(2);
              setInclineDeg(0);
              setAccelMs2(1.5);
              setFrictionCoeff(0.03);
            },
          },
        ]}
      />

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
          <NumericSliderField
            label="Geared Motor Output RPM"
            value={motorRpm}
            onChange={setMotorRpm}
            min={30}
            max={1200}
            step={10}
            unit="RPM"
          />
          <NumericSliderField
            label="External Gear Reduction"
            value={gearRatio}
            onChange={setGearRatio}
            min={0.5}
            max={10}
            step={0.5}
            unit=":1"
          />
          <NumericSliderField
            label="Wheel Diameter"
            value={wheelDiaMm}
            onChange={setWheelDiaMm}
            min={25}
            max={160}
            step={1}
            unit="mm"
          />
          <NumericSliderField
            label="Total Robot Mass"
            value={massKg}
            onChange={setMassKg}
            min={0.2}
            max={15}
            step={0.1}
            unit="kg"
          />
          <div className="flex items-center justify-between pt-1">
            <span className="text-xs font-medium text-[#CBD5E1]">Driven Wheels</span>
            <div className="flex gap-1.5">
              {[2, 4].map((w) => (
                <button
                  key={w}
                  type="button"
                  onClick={() => setDrivenWheels(w)}
                  className={`px-3 py-1 text-xs font-mono rounded-md cursor-pointer ${
                    drivenWheels === w
                      ? 'bg-[#2563EB] text-[#F8FAFC]'
                      : 'bg-[#161B26] text-[#94A3B8] border border-[#242E42]'
                  }`}
                >
                  {w}WD
                </button>
              ))}
            </div>
          </div>
          <NumericSliderField
            label="Max Ramp Incline"
            value={inclineDeg}
            onChange={setInclineDeg}
            min={0}
            max={35}
            step={1}
            unit="deg"
          />
          <NumericSliderField
            label="Target Acceleration"
            value={accelMs2}
            onChange={setAccelMs2}
            min={0.1}
            max={4.0}
            step={0.1}
            unit="m/s²"
          />
          <NumericSliderField
            label="Rolling Friction (µ)"
            value={frictionCoeff}
            onChange={setFrictionCoeff}
            min={0.01}
            max={0.2}
            step={0.01}
          />
        </div>

        <div className="xl:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MetricReadout
              label="Top Linear Velocity"
              value={linearSpeedMs.toFixed(2)}
              unit="m/s"
              subtext={`${linearSpeedKmh.toFixed(1)} km/h · ${revsPerMeter.toFixed(2)} rev/m`}
            />
            <MetricReadout
              label="Required Torque / Wheel"
              value={torquePerWheelKgCm.toFixed(2)}
              unit="kg·cm"
              subtext={`${torquePerWheelNm.toFixed(3)} N·m · Add 1.5× safety margin (${(
                torquePerWheelKgCm * 1.5
              ).toFixed(2)} kg·cm)`}
              tone={torquePerWheelKgCm > 8 ? 'warn' : 'good'}
            />
            <MetricReadout
              label="Total Tractive Force"
              value={totalForceN.toFixed(2)}
              unit="N"
              subtext={`Gravity ${forceGravity.toFixed(2)}N + Accel ${forceAccel.toFixed(2)}N + Roll ${forceRolling.toFixed(2)}N`}
            />
            <MetricReadout
              label="Mechanical Drive Power"
              value={totalPowerW.toFixed(1)}
              unit="W"
              subtext={`${powerPerWheelW.toFixed(2)} W per driven motor (${drivenWheels}WD)`}
            />
          </div>

          {/* Interactive Incline Diagram */}
          <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5">
            <p className="text-xs font-mono text-[#94A3B8] mb-2">
              Incline Force &amp; Traction Geometry ({inclineDeg}°)
            </p>
            <svg viewBox="0 0 420 155" className="w-full h-auto" role="img" aria-label="Robot incline diagram">
              <line x1="30" y1="130" x2="390" y2="130" stroke="#1F2737" strokeWidth="1.5" />
              <g transform={`translate(70, 130) rotate(${-inclineDeg})`}>
                {/* Ramp surface */}
                <line x1="0" y1="0" x2="290" y2="0" stroke="#475569" strokeWidth="2" />
                {/* Chassis */}
                <rect x="95" y="-44" width="96" height="24" rx="4" fill="#161B26" stroke="#3B82F6" strokeWidth="1.5" />
                {/* Wheels */}
                <circle cx="115" cy="-14" r="14" fill="#090B10" stroke="#94A3B8" strokeWidth="2.5" />
                <circle cx="171" cy="-14" r="14" fill="#090B10" stroke="#94A3B8" strokeWidth="2.5" />
                {/* Forward thrust arrow */}
                <line x1="196" y1="-32" x2="255" y2="-32" stroke="#10B981" strokeWidth="2" />
                <polygon points="255,-36 265,-32 255,-28" fill="#10B981" />
                <text x="200" y="-40" fill="#10B981" fontSize="10" fontFamily="IBM Plex Mono">
                  v = {linearSpeedMs.toFixed(2)} m/s
                </text>
              </g>
              <text x="35" y="148" fill="#64748B" fontSize="10" fontFamily="IBM Plex Mono">
                Ø {wheelDiaMm} mm · Circumference {(circumferenceM * 1000).toFixed(0)} mm · {massKg.toFixed(1)} kg
              </text>
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ArmKinematicsTool({ onSaveResult }: ToolSaveProp) {
  const [l1Cm, setL1Cm] = useState(14);
  const [l2Cm, setL2Cm] = useState(12);
  const [targetX, setTargetX] = useState(16);
  const [targetY, setTargetY] = useState(10);
  const [link1MassG, setLink1MassG] = useState(65);
  const [link2MassG, setLink2MassG] = useState(55);
  const [payloadMassG, setPayloadMassG] = useState(120);
  const [elbowUp, setElbowUp] = useState(false);

  const dist = Math.hypot(targetX, targetY);
  const maxReach = l1Cm + l2Cm;
  const minReach = Math.abs(l1Cm - l2Cm);
  const isReachable = dist <= maxReach + 0.001 && dist >= minReach - 0.001 && dist > 0.01;

  // Clamp effective target to workspace if out of reach so geometry stays clean
  const clampedDist = Math.min(Math.max(dist, minReach + 0.01), maxReach - 0.01);
  const scaleFactor = dist > 0 ? clampedDist / dist : 1;
  const effX = isReachable ? targetX : targetX * scaleFactor;
  const effY = isReachable ? targetY : targetY * scaleFactor;

  const cosTheta2 = Math.min(
    1,
    Math.max(-1, (effX * effX + effY * effY - l1Cm * l1Cm - l2Cm * l2Cm) / (2 * l1Cm * l2Cm))
  );
  const theta2Rad = elbowUp ? -Math.acos(cosTheta2) : Math.acos(cosTheta2);
  const k1 = l1Cm + l2Cm * Math.cos(theta2Rad);
  const k2 = l2Cm * Math.sin(theta2Rad);
  const theta1Rad = Math.atan2(effY, effX) - Math.atan2(k2, k1);

  const theta1Deg = (theta1Rad * 180) / Math.PI;
  const theta2Deg = (theta2Rad * 180) / Math.PI;

  // Worst-case horizontal static holding torque (kg·cm)
  const elbowTorqueKgCm =
    ((link2MassG / 1000) * (l2Cm / 2) + (payloadMassG / 1000) * l2Cm) * 1.5;
  const shoulderTorqueKgCm =
    ((link1MassG / 1000) * (l1Cm / 2) +
      (link2MassG / 1000) * (l1Cm + l2Cm / 2) +
      (payloadMassG / 1000) * (l1Cm + l2Cm)) *
    1.5;

  const servoRec =
    shoulderTorqueKgCm <= 1.6
      ? 'SG90 Micro (1.8 kg·cm)'
      : shoulderTorqueKgCm <= 8.5
        ? 'MG996R Metal Gear (10 kg·cm)'
        : shoulderTorqueKgCm <= 18
          ? 'DS3218 Digital (20 kg·cm)'
          : 'DS3235 / Stepper Gearbox (35+ kg·cm)';

  // SVG coordinate projection
  const svgSize = 360;
  const originX = svgSize / 2;
  const originY = svgSize * 0.72;
  const pxPerCm = 120 / Math.max(maxReach, 10);

  const elbowX = originX + l1Cm * Math.cos(theta1Rad) * pxPerCm;
  const elbowY = originY - l1Cm * Math.sin(theta1Rad) * pxPerCm;
  const tipX = originX + effX * pxPerCm;
  const tipY = originY - effY * pxPerCm;
  const rawTargetPxX = originX + targetX * pxPerCm;
  const rawTargetPxY = originY - targetY * pxPerCm;

  const handleCanvasClick = (e: MouseEvent<SVGSVGElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * svgSize;
    const clickY = ((e.clientY - rect.top) / rect.height) * svgSize;
    const newX = Math.round(((clickX - originX) / pxPerCm) * 2) / 2;
    const newY = Math.round(((originY - clickY) / pxPerCm) * 2) / 2;
    setTargetX(Math.min(maxReach, Math.max(-maxReach, newX)));
    setTargetY(Math.min(maxReach, Math.max(-6, newY)));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#1F2737]">
        <div>
          <p className="text-xs font-mono text-[#60A5FA] mb-1">Mechanical Arm Lab (2-DOF Planar)</p>
          <h2 className="font-display text-2xl font-semibold text-[#F8FAFC]">
            Robotic Arm Inverse Kinematics &amp; Servo Torque
          </h2>
        </div>
        <SaveResultButton
          onClick={() =>
            onSaveResult(
              '2-DOF Arm Kinematics',
              `L1=${l1Cm}cm, L2=${l2Cm}cm → Target (${targetX}, ${targetY})cm · θ₁=${theta1Deg.toFixed(1)}°, θ₂=${theta2Deg.toFixed(1)}° · Shoulder ${shoulderTorqueKgCm.toFixed(2)} kg·cm (${servoRec})`
            )
          }
        />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-5 bg-[#0D1119] border border-[#1F2737] rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#CBD5E1]">IK Branch Solution</span>
            <div className="flex gap-1.5">
              <button
                type="button"
                onClick={() => setElbowUp(false)}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  !elbowUp
                    ? 'bg-[#2563EB] text-[#F8FAFC]'
                    : 'bg-[#161B26] text-[#94A3B8] border border-[#242E42]'
                }`}
              >
                Elbow Down
              </button>
              <button
                type="button"
                onClick={() => setElbowUp(true)}
                className={`px-3 py-1 text-xs font-medium rounded-md cursor-pointer ${
                  elbowUp
                    ? 'bg-[#2563EB] text-[#F8FAFC]'
                    : 'bg-[#161B26] text-[#94A3B8] border border-[#242E42]'
                }`}
              >
                Elbow Up
              </button>
            </div>
          </div>

          <NumericSliderField
            label="Link 1 Length (Shoulder → Elbow)"
            value={l1Cm}
            onChange={setL1Cm}
            min={5}
            max={35}
            step={0.5}
            unit="cm"
          />
          <NumericSliderField
            label="Link 2 Length (Elbow → Gripper)"
            value={l2Cm}
            onChange={setL2Cm}
            min={5}
            max={35}
            step={0.5}
            unit="cm"
          />
          <NumericSliderField
            label="Target X Coordinate"
            value={targetX}
            onChange={setTargetX}
            min={-Math.round(maxReach)}
            max={Math.round(maxReach)}
            step={0.5}
            unit="cm"
          />
          <NumericSliderField
            label="Target Y Coordinate"
            value={targetY}
            onChange={setTargetY}
            min={-5}
            max={Math.round(maxReach)}
            step={0.5}
            unit="cm"
          />

          <div className="pt-3 border-t border-[#1F2737] space-y-4">
            <NumericSliderField
              label="Payload + Gripper Mass"
              value={payloadMassG}
              onChange={setPayloadMassG}
              min={10}
              max={1000}
              step={10}
              unit="g"
            />
            <div className="grid grid-cols-2 gap-3">
              <NumericSliderField
                label="Link 1 Mass"
                value={link1MassG}
                onChange={setLink1MassG}
                min={10}
                max={400}
                step={5}
                unit="g"
              />
              <NumericSliderField
                label="Link 2 Mass"
                value={link2MassG}
                onChange={setLink2MassG}
                min={10}
                max={400}
                step={5}
                unit="g"
              />
            </div>
          </div>
        </div>

        <div className="xl:col-span-7 space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <MetricReadout
              label="Shoulder Angle (θ₁)"
              value={`${theta1Deg.toFixed(1)}°`}
              subtext={isReachable ? 'Within Reach Envelope' : 'Clamped — Target Out of Reach'}
              tone={isReachable ? 'good' : 'warn'}
            />
            <MetricReadout
              label="Elbow Relative Angle (θ₂)"
              value={`${theta2Deg.toFixed(1)}°`}
              subtext={`Reach radius ${dist.toFixed(1)} cm (max ${maxReach.toFixed(1)} cm)`}
            />
            <MetricReadout
              label="Shoulder Holding Torque (1.5× SF)"
              value={shoulderTorqueKgCm.toFixed(2)}
              unit="kg·cm"
              subtext={`Recommended: ${servoRec}`}
            />
            <MetricReadout
              label="Elbow Holding Torque (1.5× SF)"
              value={elbowTorqueKgCm.toFixed(2)}
              unit="kg·cm"
              subtext={`${(elbowTorqueKgCm * 0.09807).toFixed(3)} N·m worst-case horizontal`}
            />
          </div>

          {/* Interactive Clickable 2-DOF Workspace Canvas */}
          <div className="bg-[#0D1119] border border-[#1F2737] rounded-xl p-5">
            <div className="flex items-center justify-between gap-4 mb-2">
              <p className="text-xs font-mono text-[#94A3B8]">
                Interactive Planar Workspace (Click anywhere to set target)
              </p>
              <span className="text-[11px] font-mono text-[#60A5FA] tabular-nums">
                ({targetX.toFixed(1)}, {targetY.toFixed(1)}) cm
              </span>
            </div>

            <svg
              viewBox={`0 0 ${svgSize} ${svgSize - 40}`}
              onClick={handleCanvasClick}
              className="w-full max-w-[440px] mx-auto h-auto cursor-crosshair select-none"
              role="img"
              aria-label="Interactive 2-DOF robotic arm inverse kinematics plot"
            >
              {/* Axes */}
              <line x1="20" y1={originY} x2={svgSize - 20} y2={originY} stroke="#1F2737" />
              <line x1={originX} y1="15" x2={originX} y2={svgSize - 50} stroke="#1F2737" />

              {/* Outer and Inner reach envelopes */}
              <circle
                cx={originX}
                cy={originY}
                r={maxReach * pxPerCm}
                fill="#3B82F6"
                fillOpacity="0.04"
                stroke="#253047"
                strokeDasharray="4 4"
              />
              {minReach > 0.5 && (
                <circle
                  cx={originX}
                  cy={originY}
                  r={minReach * pxPerCm}
                  fill="#090B10"
                  stroke="#253047"
                  strokeDasharray="3 3"
                />
              )}

              {/* Link 1 */}
              <line
                x1={originX}
                y1={originY}
                x2={elbowX}
                y2={elbowY}
                stroke="#3B82F6"
                strokeWidth="7"
                strokeLinecap="round"
              />

              {/* Link 2 */}
              <line
                x1={elbowX}
                y1={elbowY}
                x2={tipX}
                y2={tipY}
                stroke="#93C5FD"
                strokeWidth="5"
                strokeLinecap="round"
              />

              {/* Base, Elbow, End-Effector joints */}
              <circle cx={originX} cy={originY} r="7" fill="#090B10" stroke="#F8FAFC" strokeWidth="2" />
              <circle cx={elbowX} cy={elbowY} r="5.5" fill="#090B10" stroke="#60A5FA" strokeWidth="2" />
              <circle cx={tipX} cy={tipY} r="5" fill="#10B981" />

              {/* Target crosshair if out of reach */}
              {!isReachable && (
                <circle
                  cx={rawTargetPxX}
                  cy={rawTargetPxY}
                  r="5"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="1.5"
                />
              )}
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
