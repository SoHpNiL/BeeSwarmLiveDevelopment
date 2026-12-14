import { bees } from '@/lib/hive/bees';

/*
Function: Small lookups shared by the Bee Library and the hive grid.
*/

// "Basic Bee" -> "basic_bee": the image name in /public, and what the hive array stores
export const beeKey = (name: string) => name.toLowerCase().replace(/ /g, "_");

// "basic_bee" -> "Basic Bee", for labels
export const beeName = (key: string) => bees.find((b) => beeKey(b.name) === key)?.name ?? key;

// "basic_bee" -> "/basic_bee.webp", or undefined if the bee has no picture yet
export const beeImage = (key: string) => bees.find((b) => beeKey(b.name) === key)?.image;

// "basic_bee" -> "Common"
export const beeRarity = (key: string) => bees.find((b) => beeKey(b.name) === key)?.rarity;

// Hive cell background for each rarity (hex, because SVG fill needs a real colour)
export const RARITY_FILL: Record<string, string> = {
    Common: "#9A6522",
    Rare: "#E2E8F0",
    Epic: "#fbbf24",
    Legendary: "#22d3ee",
    Mythic: "#C4B5FD",
    Event: "#abf376",
};
