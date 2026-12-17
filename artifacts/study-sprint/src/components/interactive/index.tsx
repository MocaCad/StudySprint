import type { InteractiveWidget } from '@workspace/study-core';
import type { JSX } from 'react';
import { CircleTheorem, LineExplorer, ParallelAngles, QuadraticExplorer, RightTriangle, SectorExplorer, StatsExplorer, Transformations, VectorExplorer, VennExplorer } from './maths';
import { CircuitExplorer, HalfLife, MotionGraph, Refraction, WaveExplorer } from './physics';
import { BestFitLab, CoolingLab, DensityLab, ErrorsLab, MicrometerLab, PendulumLab, PinsLab, SpringLab, WireLab } from './labs-physics';
import { AnionGasLab, CationLab, ChromatographyLab, RatesLab, SaltMethodLab, ThermometricLab, TitrationLab } from './labs-chemistry';

const WIDGETS: Record<InteractiveWidget, () => JSX.Element> = {
  'right-triangle': RightTriangle,
  'line-explorer': LineExplorer,
  'quadratic-explorer': QuadraticExplorer,
  'circle-theorem': CircleTheorem,
  'venn-explorer': VennExplorer,
  'parallel-angles': ParallelAngles,
  'sector-explorer': SectorExplorer,
  transformations: Transformations,
  'vector-explorer': VectorExplorer,
  'stats-explorer': StatsExplorer,
  'wave-explorer': WaveExplorer,
  'circuit-explorer': CircuitExplorer,
  'motion-graph': MotionGraph,
  'half-life': HalfLife,
  refraction: Refraction,
  'lab-micrometer': MicrometerLab,
  'lab-pendulum': PendulumLab,
  'lab-density': DensityLab,
  'lab-spring': SpringLab,
  'lab-cooling': CoolingLab,
  'lab-pins': PinsLab,
  'lab-wire': WireLab,
  'lab-bestfit': BestFitLab,
  'lab-errors': ErrorsLab,
  'lab-titration': TitrationLab,
  'lab-rates': RatesLab,
  'lab-thermometric': ThermometricLab,
  'lab-cations': CationLab,
  'lab-anions': AnionGasLab,
  'lab-chromatography': ChromatographyLab,
  'lab-salts': SaltMethodLab,
};

export function InteractiveBlock({ widget }: { widget: InteractiveWidget }) {
  const Widget = WIDGETS[widget];
  return Widget ? <Widget /> : null;
}
