import type { SandboxKey } from '../domain/foundationCurriculum';
import { MathFoundation } from './MathFoundation';
import {
  MathDiffEqSandbox,
  MathGeometrySandbox,
  MathMapSandbox,
  MathMatrixSandbox,
  MathProbabilitySandbox,
} from './MathAdvancedSandboxes';
import { PhysicsFoundation } from './PhysicsFoundation';
import { ChemistryFoundation } from './ChemistryFoundation';
import { ElectronicsFoundation } from './ElectronicsFoundation';

interface LessonSandboxProps {
  sandboxKey?: SandboxKey;
}

/** Embeds only the interactive lab relevant to the active lesson. */
export function LessonSandbox({ sandboxKey }: LessonSandboxProps) {
  if (!sandboxKey) return null;

  switch (sandboxKey) {
    case 'math-map':
      return <MathMapSandbox />;
    case 'math-geometry':
      return <MathGeometrySandbox />;
    case 'math-trig':
      return <MathFoundation />;
    case 'math-matrix':
      return <MathMatrixSandbox />;
    case 'math-diff':
      return <MathDiffEqSandbox />;
    case 'math-prob':
      return <MathProbabilitySandbox />;
    case 'phys-force':
      return <PhysicsFoundation />;
    case 'chem-lipo':
      return <ChemistryFoundation />;
    case 'elec-ohm':
      return <ElectronicsFoundation />;
    default:
      return null;
  }
}
