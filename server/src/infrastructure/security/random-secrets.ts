import { randomBytes, randomUUID } from "node:crypto";
import type { SecretSource } from "../../accounts/application/ports.ts";

const TOKEN_BYTES = 32;

export class RandomSecrets implements SecretSource {
  newId(): string {
    return randomUUID();
  }

  newToken(): string {
    return randomBytes(TOKEN_BYTES).toString("base64url");
  }
}
