export interface Clock {
  now(): number;
}

/** Runs work that must be saved as a whole or not at all. */
export interface UnitOfWork {
  run<T>(work: () => T): T;
}
