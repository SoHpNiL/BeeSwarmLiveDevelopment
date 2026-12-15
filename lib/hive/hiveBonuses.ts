import { beeName, giftedAbility } from "@/app/components/hiveBuilder/beeHelpers";
import type { HiveSlot } from "@/app/components/hiveBuilder/beeHelpers";

/*
Function: Adds up the gifted abilities in a hive into one total per ability.
          e.g. gifted Bubble Bee (x1.25 Bubble Pollen) is one bonus;
               "x1.1 Capacity" (Bumble) + "x1.2 Capacity" (Buoyant) = x1.3 Capacity
*/

export type BonusUnit = "x" | "%" | "flat";
export type HiveBonus = {
    ability: string;    // "Capacity"
    unit: BonusUnit;
    total: number;      // the added-up value: 1.3 for x1.3, 25 for +25%, -15 for -15%, 1 for +1
    bees: string[];     // which gifted bees give it, e.g. ["Bumble Bee", "Buoyant Bee"]
};

function parseAbility(text: string): { unit: BonusUnit; amount: number; ability: string } | null {
    const match = text.trim().match(/^([x+-])(\d+(?:\.\d+)?)(%?)\s+(.+)$/);
    if (!match) return null;

    const [, sign, number, percent, ability] = match;
    const value = Number(number);

    if (sign === "x") return { unit: "x", amount: value, ability };
    return { unit: percent ? "%" : "flat", amount: sign === "-" ? -value : value, ability };
}

// Fixes float noise from adding decimals
const tidy = (n: number) => Math.round(n * 100) / 100;

// The hive's bonuses as a map, keyed by unit + ability so "+1 Bee Attack" and "+10% Bee Attack" stay separate.
// Each gifted bee TYPE counts once: two gifted Basic Bees still give x1.2 Pollen, not more.
export function hiveBonuses(hive: HiveSlot[]): Map<string, HiveBonus> {
    const bonuses = new Map<string, HiveBonus>();
    const giftedTypes = new Set(hive.filter((s) => s?.gifted).map((s) => s!.bee));

    for (const bee of giftedTypes) {
        const gift = giftedAbility(bee);
        if (!gift) continue;

        // Some bees give two abilities in one line, split by a comma
        for (const part of gift.split(",")) {
            const parsed = parseAbility(part);
            if (!parsed) continue;

            const key = `${parsed.unit} ${parsed.ability}`;
            const existing = bonuses.get(key);

            // Same ability again: add them together. For multipliers it's the boosts that add
            // (x1.1 and x1.2 are +0.1 and +0.2, so x1.3), not the raw numbers (which would give x2.3).
            if (existing) {
                existing.total = tidy(parsed.unit === "x" ? existing.total + (parsed.amount - 1) : existing.total + parsed.amount);
                existing.bees.push(beeName(bee));
            } else {
                bonuses.set(key, { ability: parsed.ability, unit: parsed.unit, total: parsed.amount, bees: [beeName(bee)] });
            }
        }
    }
    return bonuses;
}

// A bonus's total written the way the game writes it: "x1.3", "+25%", "-15%", "+1"
export function formatBonus({ unit, total }: HiveBonus): string {
    if (unit === "x") return `x${total}`;
    const sign = total < 0 ? "-" : "+";
    return `${sign}${Math.abs(total)}${unit === "%" ? "%" : ""}`;
}
