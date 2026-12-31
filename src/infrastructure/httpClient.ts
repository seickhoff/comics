import { FAILURE, ServerFailure, type FailureKind } from "../shared/domain/serverFailure";

const API_ROOT = "/api";
const UNREACHABLE = "Can't reach the server. Check your connection and try again.";
const HTTP_STATUS = { noContent: 204, unauthorized: 401, conflict: 409, badGateway: 502 } as const;

const FAILURE_OF_STATUS: ReadonlyMap<number, FailureKind> = new Map([
  [HTTP_STATUS.unauthorized, FAILURE.signedOut],
  [HTTP_STATUS.conflict, FAILURE.conflict],
]);

export class HttpClient {
  get<T>(path: string): Promise<T> {
    return this.#request<T>(path, { method: "GET" });
  }

  post<T>(path: string, body?: unknown): Promise<T> {
    return this.#request<T>(path, { method: "POST", ...jsonBody(body) });
  }

  postFile<T>(path: string, file: Blob): Promise<T> {
    return this.#request<T>(path, { method: "POST", headers: { "Content-Type": file.type }, body: file });
  }

  put<T>(path: string, body: unknown): Promise<T> {
    return this.#request<T>(path, { method: "PUT", ...jsonBody(body) });
  }

  delete(path: string): Promise<void> {
    return this.#request<void>(path, { method: "DELETE" });
  }

  async #request<T>(path: string, options: RequestInit): Promise<T> {
    const response = await reach(path, options);
    if (response.status === HTTP_STATUS.noContent) return undefined as T;
    const answer = await response.json().catch(() => undefined);
    if (!response.ok) throw new ServerFailure(failureKindOf(response.status), answer?.message ?? UNREACHABLE);
    if (answer === undefined) throw unreachable();
    return answer as T;
  }
}

async function reach(path: string, options: RequestInit): Promise<Response> {
  try {
    return await fetch(`${API_ROOT}${path}`, options);
  } catch {
    throw unreachable();
  }
}

function jsonBody(body: unknown): RequestInit {
  if (body === undefined) return {};
  return { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) };
}

function failureKindOf(status: number): FailureKind {
  if (status >= HTTP_STATUS.badGateway) return FAILURE.unreachable;
  return FAILURE_OF_STATUS.get(status) ?? FAILURE.refused;
}

function unreachable(): ServerFailure {
  return new ServerFailure(FAILURE.unreachable, UNREACHABLE);
}
