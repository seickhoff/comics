/** A refusal with words the person can read. Anything else thrown is a bug and answers 500. */
export class Problem extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.status = status;
  }
}
