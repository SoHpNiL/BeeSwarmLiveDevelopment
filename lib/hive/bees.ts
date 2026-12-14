type Rarity = "Common" | "Rare" | "Epic" | "Legendary" | "Mythic" | "Event";

interface Bee {
    id: number;
    name: string;
    gift: string;
    rarity: Rarity;
}

export const bees: Bee[] = [
    { id: 0, name: "Basic Bee", gift: "x1.2 Pollen", rarity: "Common" },

    { id: 1, name: "Bomber Bee", gift: "x1.1 Bomb Pollen", rarity: "Rare" },
    { id: 2, name: "Brave Bee", gift: "+1 Bee Attack", rarity: "Rare" },
    { id: 3, name: "Bumble Bee", gift: "x1.1 Capacity", rarity: "Rare" },
    { id: 4, name: "Cool Bee", gift: "x1.1 Blue Pollen", rarity: "Rare" },
    { id: 5, name: "Hasty Bee", gift: "+15% Player Movespeed", rarity: "Rare" },
    { id: 6, name: "Looker Bee", gift: "+25% Critical Power", rarity: "Rare" },
    { id: 7, name: "Rad Bee", gift: "x1.1 Red Pollen", rarity: "Rare" },
    { id: 8, name: "Rascal Bee", gift: "x1.25 Red Bomb Pollen", rarity: "Rare" },
    { id: 9, name: "Stubborn Bee", gift: "+15% Ability Token Lifespan", rarity: "Rare" },

    { id: 10, name: "Bubble Bee", gift: "x1.25 Bubble Pollen", rarity: "Epic" },
    { id: 11, name: "Bucko Bee", gift: "+20% Blue Field Capacity", rarity: "Epic" },
    { id: 12, name: "Commander Bee", gift: "+3% Critical Chance", rarity: "Epic" },
    { id: 13, name: "Demo Bee", gift: "x1.25 Buzz Bomb Pollen", rarity: "Epic" },
    { id: 14, name: "Exhausted Bee", gift: "+20% White Field Capacity", rarity: "Epic" },
    { id: 15, name: "Fire Bee", gift: "x1.25 Flame Pollen", rarity: "Epic" },
    { id: 16, name: "Frosty Bee", gift: "x1.25 Blue Bomb Pollen", rarity: "Epic" },
    { id: 17, name: "Honey Bee", gift: "x1.5 Honey From Tokens", rarity: "Epic" },
    { id: 18, name: "Rage Bee", gift: "+10% Bee Attack", rarity: "Epic" },
    { id: 19, name: "Riley Bee", gift: "+20% Red Field Capacity", rarity: "Epic" },
    { id: 20, name: "Shocked Bee", gift: "x1.1 White Pollen", rarity: "Epic" },

    { id: 21, name: "Baby Bee", gift: "+25% Loot Luck", rarity: "Legendary" },
    { id: 22, name: "Carpenter Bee", gift: "+25% Tool Pollen", rarity: "Legendary" },
    { id: 23, name: "Demon Bee", gift: "+20% Instant Bomb Conversion", rarity: "Legendary" },
    { id: 24, name: "Diamond Bee", gift: "x1.2 Convert Rate", rarity: "Legendary" },
    { id: 25, name: "Lion Bee", gift: "+5% Gifted Bee Pollen", rarity: "Legendary" },
    { id: 26, name: "Music Bee", gift: "+25% Pollen From Bee Gathering", rarity: "Legendary" },
    { id: 27, name: "Ninja Bee", gift: "+5% Bee Movespeed", rarity: "Legendary" },
    { id: 28, name: "Shy Bee", gift: "+5% Bee Ability Pollen", rarity: "Legendary" },

    { id: 29, name: "Buoyant Bee", gift: "x1.2 Capacity", rarity: "Mythic" },
    { id: 30, name: "Fuzzy Bee", gift: "x1.1 Bomb Power", rarity: "Mythic" },
    { id: 31, name: "Precise Bee", gift: "+3% Super-Crit Chance", rarity: "Mythic" },
    { id: 32, name: "Spicy Bee", gift: "+25% Flame Duration", rarity: "Mythic" },
    { id: 33, name: "Tadpole Bee", gift: "+25% Bubble Duration", rarity: "Mythic" },
    { id: 34, name: "Vector Bee", gift: "+15% Mark Duration", rarity: "Mythic" },

    { id: 35, name: "Bear Bee", gift: "+10% Pollen", rarity: "Event" },
    { id: 36, name: "Cobalt Bee", gift: "+15% Instant Blue Conversion", rarity: "Event" },
    { id: 37, name: "Crimson Bee", gift: "+15% Instant Red Conversion", rarity: "Event" },
    { id: 38, name: "Digital Bee", gift: "+1% Ability Duplication Chance", rarity: "Event" },
    { id: 39, name: "Festive Bee", gift: "x1.25 Convert Rate at Hive", rarity: "Event" },
    { id: 40, name: "Gummy Bee", gift: "+5% Honey Per Pollen", rarity: "Event" },
    { id: 41, name: "Photon Bee", gift: "+5% Instant Conversion", rarity: "Event" },
    { id: 42, name: "Puppy Bee", gift: "+20% Bond From Treats", rarity: "Event" },
    { id: 43, name: "Tabby Bee", gift: "+50% Critical Power", rarity: "Event" },
    { id: 44, name: "Vicious Bee", gift: "-15% Monster Respawn Time", rarity: "Event" },
    { id: 45, name: "Windy Bee", gift: "+15% Instant White Conversion, x2 Boosts From Clouds", rarity: "Event" },
];