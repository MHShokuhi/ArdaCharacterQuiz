/**
 * The twelve core psychological + thematic axes. Data lives in `axes.json`.
 * Bipolar; integer character scores in [-2, 2]. Scoring is an editorial reading
 * of canon, not a measurement. See docs/DATA.md.
 */
import type { Axis } from '../core/types';
import rawAxes from './axes.json';

export const AXES: Axis[] = rawAxes as Axis[];
export const AXIS_IDS = AXES.map((a) => a.id);
export const AXIS_COUNT = AXES.length;

export function axisById(id: string): Axis | undefined {
  return AXES.find((a) => a.id === id);
}
