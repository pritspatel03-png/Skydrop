// S3-UI-01 StepList state: each step is done (before current), now (at current) or next.
export type StepStatus = 'done' | 'now' | 'next';

export function stepStatus(index: number, current: number): StepStatus {
  if (index < current) return 'done';
  if (index === current) return 'now';
  return 'next';
}

export function stepStates(count: number, current: number): StepStatus[] {
  return Array.from({ length: count }, (_, i) => stepStatus(i, current));
}
