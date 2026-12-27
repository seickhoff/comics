import type { Clock, UnitOfWork } from "../../shared/application/ports.ts";
import { refuseOutdated, type CollectionDocument, type StoredCollection } from "../domain/collection.ts";
import type { CollectionGateway } from "./ports.ts";

export interface CollectionSave {
  readonly memberId: string;
  /** The revision the device started its edits from. */
  readonly baseRevision: number;
  readonly document: CollectionDocument;
}

export interface CollectionsDependencies {
  readonly collections: CollectionGateway;
  readonly unitOfWork: UnitOfWork;
  readonly clock: Clock;
}

/** One collection per member. */
export class Collections {
  readonly #deps: CollectionsDependencies;

  constructor(dependencies: CollectionsDependencies) {
    this.#deps = dependencies;
  }

  load(memberId: string): StoredCollection {
    return this.#deps.collections.load(memberId);
  }

  revisionOf(memberId: string): number {
    return this.#deps.collections.revisionOf(memberId);
  }

  /** Answers with the new revision. */
  save(request: CollectionSave): number {
    return this.#deps.unitOfWork.run(() => this.#saveOverCurrent(request));
  }

  #saveOverCurrent({ memberId, baseRevision, document }: CollectionSave): number {
    const { clock, collections } = this.#deps;
    const current = collections.revisionOf(memberId);
    refuseOutdated(baseRevision, current);
    const revision = current + 1;
    collections.save({ memberId, revision, document, savedAt: clock.now() });
    return revision;
  }
}
