export interface IntervalPhase {
  phase: 'warmup' | 'work' | 'rest' | 'done';
  round: number;
  rounds: number;
  remainingSec: number;
}

/** Where a work/rest plan stands at `elapsedSec` of session time. */
export function intervalPhase(
  plan: { warmupSec: number; workSec: number; restSec: number; rounds: number },
  elapsedSec: number,
): IntervalPhase {
  const { warmupSec, workSec, restSec, rounds } = plan;
  if (elapsedSec < warmupSec) return { phase: 'warmup', round: 0, rounds, remainingSec: warmupSec - elapsedSec };
  const t = elapsedSec - warmupSec;
  const cycle = workSec + restSec;
  const idx = Math.floor(t / cycle);
  if (idx >= rounds || cycle <= 0) return { phase: 'done', round: rounds, rounds, remainingSec: 0 };
  const inCycle = t - idx * cycle;
  if (inCycle < workSec) return { phase: 'work', round: idx + 1, rounds, remainingSec: workSec - inCycle };
  if (idx === rounds - 1) return { phase: 'done', round: rounds, rounds, remainingSec: 0 };
  return { phase: 'rest', round: idx + 1, rounds, remainingSec: cycle - inCycle };
}
