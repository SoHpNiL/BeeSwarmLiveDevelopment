type Rarity = "Common" | "Rare" | "Epic" | "Legendary" | "Mythic" | "Event";

interface Bee {
    id: number;
    name: string;
    gift: string;
    rarity: Rarity;
    image?: string; // path in /public; leave out until the bee has a picture
}

export const bees: Bee[] = [
    { id: 0, name: "Basic Bee", gift: "x1.2 Pollen", rarity: "Common", image: "/bees/basicface.webp" },

    { id: 1, name: "Bomber Bee", gift: "x1.1 Bomb Pollen", rarity: "Rare", image: "/bees/bomberface.webp" },
    { id: 2, name: "Brave Bee", gift: "+1 Bee Attack", rarity: "Rare", image: "/bees/braveface.webp" },
    { id: 3, name: "Bumble Bee", gift: "x1.1 Capacity", rarity: "Rare", image: "/bees/bumbleface.webp" },
    { id: 4, name: "Cool Bee", gift: "x1.1 Blue Pollen", rarity: "Rare", image: "/bees/coolface.webp" },
    { id: 5, name: "Hasty Bee", gift: "+15% Player Movespeed", rarity: "Rare", image: "/bees/hastyface.webp" },
    { id: 6, name: "Looker Bee", gift: "+25% Critical Power", rarity: "Rare", image: "/bees/lookerface.webp" },
    { id: 7, name: "Rad Bee", gift: "x1.1 Red Pollen", rarity: "Rare", image: "/bees/radface.webp" },
    { id: 8, name: "Rascal Bee", gift: "x1.25 Red Bomb Pollen", rarity: "Rare", image: "/bees/rascalface.webp" },
    { id: 9, name: "Stubborn Bee", gift: "+15% Ability Token Lifespan", rarity: "Rare", image: "/bees/stubbornface.webp" },

    { id: 10, name: "Bubble Bee", gift: "x1.25 Bubble Pollen", rarity: "Epic", image: "/bees/bubbleface.webp" },
    { id: 11, name: "Bucko Bee", gift: "+20% Blue Field Capacity", rarity: "Epic", image: "/bees/buckoface.webp" },
    { id: 12, name: "Commander Bee", gift: "+3% Critical Chance", rarity: "Epic", image: "/bees/commanderface.webp" },
    { id: 13, name: "Demo Bee", gift: "x1.25 Buzz Bomb Pollen", rarity: "Epic", image: "/bees/demoface.webp" },
    { id: 14, name: "Exhausted Bee", gift: "+20% White Field Capacity", rarity: "Epic", image: "/bees/exhaustedface.webp" },
    { id: 15, name: "Fire Bee", gift: "x1.25 Flame Pollen", rarity: "Epic", image: "/bees/fireface.webp" },
    { id: 16, name: "Frosty Bee", gift: "x1.25 Blue Bomb Pollen", rarity: "Epic", image: "/bees/frostyface.webp" },
    { id: 17, name: "Honey Bee", gift: "x1.5 Honey From Tokens", rarity: "Epic", image: "/bees/honeyface.webp" },
    { id: 18, name: "Rage Bee", gift: "+10% Bee Attack", rarity: "Epic", image: "/bees/rageface.webp" },
    { id: 19, name: "Riley Bee", gift: "+20% Red Field Capacity", rarity: "Epic", image: "/bees/rileyface.webp" },
    { id: 20, name: "Shocked Bee", gift: "x1.1 White Pollen", rarity: "Epic", image: "/bees/shockedface.webp" },

    { id: 21, name: "Baby Bee", gift: "+25% Loot Luck", rarity: "Legendary", image: "/bees/babyface.webp" },
    { id: 22, name: "Carpenter Bee", gift: "+25% Tool Pollen", rarity: "Legendary", image: "/bees/carpenterface.webp" },
    { id: 23, name: "Demon Bee", gift: "+20% Instant Bomb Conversion", rarity: "Legendary", image: "/bees/demonface.webp" },
    { id: 24, name: "Diamond Bee", gift: "x1.2 Convert Rate", rarity: "Legendary", image: "/bees/diamondface.webp" },
    { id: 25, name: "Lion Bee", gift: "+5% Gifted Bee Pollen", rarity: "Legendary", image: "/bees/lionface.webp" },
    { id: 26, name: "Music Bee", gift: "+25% Pollen From Bee Gathering", rarity: "Legendary", image: "/bees/musicface.webp" },
    { id: 27, name: "Ninja Bee", gift: "+5% Bee Movespeed", rarity: "Legendary", image: "/bees/ninjaface.webp" },
    { id: 28, name: "Shy Bee", gift: "+5% Bee Ability Pollen", rarity: "Legendary", image: "/bees/shyface.webp" },

    { id: 29, name: "Buoyant Bee", gift: "x1.2 Capacity", rarity: "Mythic", image: "/bees/buoyantface.webp" },
    { id: 30, name: "Fuzzy Bee", gift: "x1.1 Bomb Power", rarity: "Mythic", image: "/bees/fuzzyface.webp" },
    { id: 31, name: "Precise Bee", gift: "+3% Super-Crit Chance", rarity: "Mythic", image: "/bees/preciseface.webp" },
    { id: 32, name: "Spicy Bee", gift: "+25% Flame Duration", rarity: "Mythic", image: "/bees/spicyface.webp" },
    { id: 33, name: "Tadpole Bee", gift: "+25% Bubble Duration", rarity: "Mythic", image: "/bees/tadpoleface.webp" },
    { id: 34, name: "Vector Bee", gift: "+15% Mark Duration", rarity: "Mythic", image: "/bees/vectorface.webp" },

    { id: 35, name: "Bear Bee", gift: "+10% Pollen", rarity: "Event", image: "/bees/bearface.webp" },
    { id: 36, name: "Cobalt Bee", gift: "+15% Instant Blue Conversion", rarity: "Event", image: "/bees/cobaltface.webp" },
    { id: 37, name: "Crimson Bee", gift: "+15% Instant Red Conversion", rarity: "Event", image: "/bees/crimsonface.webp" },
    { id: 38, name: "Digital Bee", gift: "+1% Ability Duplication Chance", rarity: "Event", image: "/bees/digitalface.webp" },
    { id: 39, name: "Festive Bee", gift: "x1.25 Convert Rate at Hive", rarity: "Event", image: "/bees/festiveface.webp" },
    { id: 40, name: "Gummy Bee", gift: "+5% Honey Per Pollen", rarity: "Event", image: "/bees/gummyface.webp" },
    { id: 41, name: "Photon Bee", gift: "+5% Instant Conversion", rarity: "Event", image: "/bees/photonface.webp" },
    { id: 42, name: "Puppy Bee", gift: "+20% Bond From Treats", rarity: "Event", image: "/bees/puppyface.webp" },
    { id: 43, name: "Tabby Bee", gift: "+50% Critical Power", rarity: "Event", image: "/bees/tabbyface.webp" },
    { id: 44, name: "Vicious Bee", gift: "-15% Monster Respawn Time", rarity: "Event", image: "/bees/viciousface.webp" },
    { id: 45, name: "Windy Bee", gift: "+15% Instant White Conversion, x2 Boosts From Clouds", rarity: "Event", image: "/bees/windyface.webp" },
];