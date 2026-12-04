import type { InteractiveWidget } from '@workspace/study-core';
import type { JSX } from 'react';
import { CircleTheorem, LineExplorer, ParallelAngles, QuadraticExplorer, RightTriangle, SectorExplorer, StatsExplorer, Transformations, VectorExplorer, VennExplorer } from './maths';
import { CircuitExplorer, HalfLife, MotionGraph, Refraction, WaveExplorer } from './physics';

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
};

export function InteractiveBlock({ widget }: { widget: InteractiveWidget }) {
  const Widget = WIDGETS[widget];
  return Widget ? <Widget /> : null;
}
