import type { CoverServer } from "../covers/application/ports";
import type { HttpClient } from "./httpClient";

export function httpCovers(http: HttpClient): CoverServer {
  return {
    keep: async (picture) => (await http.postFile<{ coverId: string }>("/covers", picture)).coverId,
  };
}
