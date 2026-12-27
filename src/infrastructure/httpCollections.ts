import type { CollectionServer, StoredCollection } from "../collection/application/ports";
import type { HttpClient } from "./httpClient";

interface RevisionAnswer {
  readonly revision: number;
}

export function httpCollections(http: HttpClient): CollectionServer {
  return {
    load: () => http.get<StoredCollection>("/collection"),
    currentRevision: async () => (await http.get<RevisionAnswer>("/collection/revision")).revision,
    save: async (edit) => (await http.put<RevisionAnswer>("/collection", edit)).revision,
  };
}
