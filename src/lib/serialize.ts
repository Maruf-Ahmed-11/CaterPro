import { ObjectId } from "mongodb";

export function toObjectId(id: string): ObjectId | null {
  if (!id || !ObjectId.isValid(id)) return null;
  try {
    return new ObjectId(id);
  } catch {
    return null;
  }
}

export function serializeDoc<T extends Record<string, unknown>>(doc: T): T & { _id: string } {
  return {
    ...doc,
    _id: String(doc._id ?? ""),
  };
}
