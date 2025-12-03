export type IntervalRef = ReturnType<typeof setInterval> | null;
export type TimeoutRef = ReturnType<typeof setTimeout> | null;

export class TimerManager {
  private intervals: IntervalRef[] = [];
  private timeouts: TimeoutRef[] = [];

  createInterval(fn: () => void, ms: number) {
    const ref = setInterval(fn, ms);
    this.intervals.push(ref);
    return ref;
  }

  createTimeout(fn: () => void, ms: number) {
    const ref = setTimeout(fn, ms);
    this.timeouts.push(ref);
    return ref;
  }

  clearAll() {
    this.intervals.forEach((r) => clearInterval(r as any));
    this.timeouts.forEach((r) => clearTimeout(r as any));
    this.intervals = [];
    this.timeouts = [];
  }
}
