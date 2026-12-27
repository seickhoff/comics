import { useState } from "react";

const UNEXPLAINED = "Something went wrong. Please try again.";

/** Runs one async action at a time and keeps the words of its last failure. */
export function useAction() {
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string>();

  const run = async (action: () => Promise<void>) => {
    if (pending) return;
    setPending(true);
    setError(undefined);
    try {
      await action();
    } catch (failure) {
      setError(messageOf(failure));
    } finally {
      setPending(false);
    }
  };

  return { pending, error, run };
}

export function messageOf(failure: unknown): string {
  return failure instanceof Error ? failure.message : UNEXPLAINED;
}
