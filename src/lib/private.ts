import fs from "node:fs";
import path from "node:path";
import type { TripPrivate } from "./types";

const FILE = path.join(process.cwd(), "content", "private", "trip-private.json");

/**
 * I dati personali stanno in content/private/, che non è versionato.
 * Un clone pulito deve buildare lo stesso: se il file manca si restituisce
 * null e l'interfaccia lo dice esplicitamente.
 * Solo lato server: non finisce mai nel bundle del client.
 */
export function getTripPrivate(): TripPrivate | null {
  try {
    return JSON.parse(fs.readFileSync(FILE, "utf8")) as TripPrivate;
  } catch {
    return null;
  }
}
