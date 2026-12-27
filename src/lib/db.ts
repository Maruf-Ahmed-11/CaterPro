import { MongoClient, Db } from "mongodb";

export const DB_NAME = "caterpro";

const uri = process.env.MONGODB_URI;

if (!uri) {
  throw new Error(
    "Missing MONGODB_URI environment variable. Please define it in .env."
  );
}

declare global {
  var _mongoClient: MongoClient | undefined;
  var _mongoClientPromise: Promise<MongoClient> | undefined;
}

export const mongoClient: MongoClient =
  process.env.NODE_ENV === "development"
    ? (global._mongoClient ??= new MongoClient(uri))
    : new MongoClient(uri);

const clientPromise: Promise<MongoClient> =
  process.env.NODE_ENV === "development"
    ? (global._mongoClientPromise ??= mongoClient.connect())
    : mongoClient.connect();

export async function getDb(): Promise<Db> {
  const client = await clientPromise;
  return client.db(DB_NAME);
}

export default clientPromise;
