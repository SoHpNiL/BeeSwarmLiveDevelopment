import { bees } from "@/lib/hive/bees";
import { beeKey } from "@/app/components/hiveBuilder/beeHelpers";
import type { HiveSlot } from "@/app/components/hiveBuilder/beeHelpers";
import { HIVE_COLUMNS, HIVE_ROWS } from "@/app/components/hiveBuilder/cell";

/*
Function: The hive as it's stored in MongoDB, and the conversions to and from the page's hive.
          Stored as an array of 50 (one per cell, position = cell number) where empty cells are null.
          e.g. [{ id: 0, level: 7, gifted: true }, null, { id: 15, level: 12, gifted: false }, ...]
*/

export type SavedSlot = { id: number; level: number; gifted: boolean } | null;

export const HIVE_SIZE = HIVE_COLUMNS * HIVE_ROWS;
export const MIN_LEVEL = 1;
export const MAX_LEVEL = 25;

// ID -> the bee's record in bees.ts
// key -> lower-case version of the bee's name, e.g., "Basic Bee" to "basic_bee"
const idByKey = new Map(bees.map((b) => [beeKey(b.name), b.id]));
const keyById = new Map(bees.map((b) => [b.id, beeKey(b.name)])); 
const eventIds = new Set(bees.filter((b) => b.rarity === "Event").map((b) => b.id)); // saves unique event bees

// Page hive -> stored hive: swaps each bee key for its id
export function toSavedHive(hive: HiveSlot[]): SavedSlot[] {
    return hive.map((slot) => {
        if (!slot) return null;
        const id = idByKey.get(slot.bee); // gets ID from bee's key
        if (id === undefined) return null; // unknown bee: save the cell as empty
        return { id, level: slot.level, gifted: slot.gifted };
    });
}

// Stored hive -> page hive: swaps each id back for its key. Anything unreadable becomes an empty cell,
// so an old or damaged save still loads instead of breaking the page.
export function fromSavedHive(saved: unknown): HiveSlot[] {
    const cells = Array.isArray(saved) ? saved : [];
    return Array.from({ length: HIVE_SIZE }, (_, i) => {
        const slot = parseSlot(cells[i]);
        if (!slot) return null;
        const bee = keyById.get(slot.id);
        return bee ? { bee, level: slot.level, gifted: slot.gifted } : null;
    });
}

// Called by fromSavedHive and parseSavedHive to check a single cell. Returns undefined if it's not a valid slot.
function parseSlot(value: unknown): SavedSlot | undefined {
    if (value === null) return null;
    if (typeof value !== "object") return undefined;

    // Check that object has right fields 
    const { id, level, gifted } = value as Record<string, unknown>;
    if (typeof id !== "number" || !keyById.has(id)) return undefined;
    if (typeof level !== "number" || !Number.isInteger(level) || level < MIN_LEVEL || level > MAX_LEVEL) return undefined;
    if (typeof gifted !== "boolean") return undefined;

    return { id, level, gifted };
}

// Checks hive before sent to the server. Returns a clean copy that's safe to store, or null if anything is wrong.
export function parseSavedHive(value: unknown): SavedSlot[] | null {
    if (!Array.isArray(value) || value.length !== HIVE_SIZE) return null;

    const hive: SavedSlot[] = [];
    const eventsSeen = new Set<number>();

    for (const cell of value) {
        const slot = parseSlot(cell);
        if (slot === undefined) return null;

        if (slot && eventIds.has(slot.id)) {
            if (eventsSeen.has(slot.id)) return null; // Event bees are one of a kind
            eventsSeen.add(slot.id);
        }
        hive.push(slot);
    }
    return hive;
}
