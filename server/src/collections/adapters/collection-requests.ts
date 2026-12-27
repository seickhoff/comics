import { bodyFrom, type Body } from "../../shared/adapters/body.ts";
import { REFUSAL, Refusal } from "../../shared/domain/refusal.ts";
import type { CollectionSave } from "../application/collections.ts";
import type { CollectionDocument } from "../domain/collection.ts";

export function collectionSaveIn(body: Body): Omit<CollectionSave, "memberId"> {
  const { baseRevision } = body;
  const document = bodyFrom(body.document);
  if (!isRevision(baseRevision) || !isCollection(document)) {
    throw new Refusal(REFUSAL.invalid, "That is not a collection.");
  }
  return { baseRevision, document };
}

function isRevision(value: unknown): value is number {
  return Number.isInteger(value);
}

function isCollection(document: Body): document is Body & CollectionDocument {
  return Array.isArray(document.comics);
}
