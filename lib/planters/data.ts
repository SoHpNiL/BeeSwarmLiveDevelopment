export type WaxType = "swirled" | "caustic";
export type Cycle = "month" | "week";

export interface Planter {
    id: string;
    name: string;
    image: string;
}

// One guaranteed wax: "this planter, in this field, gives this wax once per cycle"
export interface WaxSource {
    id: string;
    wax: WaxType;
    planter: string; // Planter id
    field: string;
    cycle: Cycle;
}

// Days before the next guaranteed wax. A month is 31 to be safe.
export const COOLDOWN_DAYS: Record<Cycle, number> = { month: 31, week: 7 };
export const CYCLE_LABEL: Record<Cycle, string> = { month: "Every month", week: "Every week" };

export const WAX: Record<WaxType, { name: string; image: string; chip: string }> = {
    swirled: { name: "Swirled wax", image: "/wax/swirled.webp", chip: "bg-fuchsia-500/20 text-fuchsia-300" },
    caustic: { name: "Caustic wax", image: "/wax/caustic.webp", chip: "bg-lime-500/20 text-lime-300" },
};

// Images live in public/planters/<id>.webp
const planter = (id: string, name: string): Planter => ({ id, name, image: `/planters/${id}.webp` });

export const PLANTERS: Planter[] = [
    planter("plastic", "Plastic Planter"),
    planter("candy", "Candy Planter"),
    planter("blue-clay", "Blue Clay Planter"),
    planter("red-clay", "Red Clay Planter"),
    planter("tacky", "Tacky Planter"),
    planter("pesticide", "Pesticide Planter"),
    planter("heat-treated", "Heat-Treated Planter"),
    planter("hydroponic", "Hydroponic Planter"),
    planter("petal", "Petal Planter"),
];

export const PLANTER_BY_ID = Object.fromEntries(PLANTERS.map((p) => [p.id, p])) as Record<string, Planter>;

type Row = [planter: string, field: string, cycle: Cycle];

// Only the "guarantees one every month / every week" entries. Rare-chance drops are left out.

// Screenshot 1: its text says "swirled wax"
const SWIRLED: Row[] = [
    ["plastic", "Coconut Field", "month"],
    ["candy", "Cactus Field", "month"],
    ["blue-clay", "Spider Field", "month"],
    ["red-clay", "Sunflower Field", "month"],
    ["red-clay", "Pine Tree Forest", "week"],
    ["tacky", "Pumpkin Patch", "month"],
    ["pesticide", "Strawberry Field", "month"],
    ["heat-treated", "Blue Flower Field", "month"],
    ["hydroponic", "Mushroom Field", "month"],
    ["petal", "Strawberry Field", "month"],
    // Planter of Plenty ("may drop 5 swirled waxes with one every month") isn't a guarantee, so it's not here.
];

// Screenshot 2
const CAUSTIC: Row[] = [
    ["plastic", "Rose Field", "month"],
    ["candy", "Mountain Top Field", "month"],
    ["blue-clay", "Clover Field", "month"],
    ["red-clay", "Clover Field", "month"],
    ["tacky", "Bamboo Field", "month"],
    ["heat-treated", "Coconut Field", "month"],
    ["hydroponic", "Coconut Field", "month"],
    ["petal", "Dandelion Field", "month"],
];

const slug = (text: string) => text.toLowerCase().replace(/\s+/g, "-");

const build = (wax: WaxType, rows: Row[]): WaxSource[] =>
    rows.map(([planterId, field, cycle]) => ({
        id: `${wax}:${planterId}:${slug(field)}`,
        wax,
        planter: planterId,
        field,
        cycle,
    }));

export const SOURCES: WaxSource[] = [...build("swirled", SWIRLED), ...build("caustic", CAUSTIC)];