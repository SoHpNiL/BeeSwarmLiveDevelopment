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

// "basic_bee" -> its faceColor from bees.ts, or undefined to keep the face white
export const beeFaceColor = (key: string) => bees.find((b) => beeKey(b.name) === key)?.faceColor;

// "#ef4444" -> "1 0 0 0 0  0 0.27 0 0 0  0 0 0.27 0 0  0 0 0 1 0"
// An SVG colour matrix that multiplies each pixel by the colour: white becomes the colour,
// black stays black, and transparency is untouched. Accepts "#rgb" or "#rrggbb".
export const tintMatrix = (hex: string) => {
    let h = hex.replace("#", "");
    if (h.length === 3) h = h.split("").map((c) => c + c).join("");
    const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
    return `${r} 0 0 0 0  0 ${g} 0 0 0  0 0 ${b} 0 0  0 0 0 1 0`;
};

// "#ef4444" -> "face-tint-ef4444", a filter id that's safe to use in url(#...)
export const tintFilterId = (hex: string) => `face-tint-${hex.replace("#", "").toLowerCase()}`;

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
