import { DataStore } from "./store";
import { JsonStore } from "./json-store";

let storeInstance: DataStore | null = null;

export function getStore(): DataStore {
  if (storeInstance) return storeInstance;

  const mode = process.env.STORAGE_MODE ?? "json";

  if (mode === "mongodb") {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    const { MongoStore } = require("./mongo-store");
    const instance: DataStore = new MongoStore();
    storeInstance = instance;
    return instance;
  }

  storeInstance = new JsonStore();
  return storeInstance;
}

export type { DataStore } from "./store";
export * from "./types";
