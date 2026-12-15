import { beeName, giftedAbility } from "@/app/components/hiveBuilder/beeHelpers";
import type { HiveSlot } from "@/app/components/hiveBuilder/beeHelpers";

/*
Function: Adds up a hive's gifted abilities into one total per ability.
          e.g. "x1.2 Pollen" (Basic) + "+10% Pollen" (Bear) = +30% Pollen
*/

// How a total is shown: "x" = x1.3, "%" = +30%, "flat" = +1
export type BonusUnit = "x" | "%" | "flat";

export type HiveBonus = {
    ability: string;    // "Pollen"
    unit: BonusUnit;
    total: number;      // percent boost for "x" and "%" (x1.3 is 30); plain number for "flat"
    bees: string[];     // gifted bees giving it
};

function parseAbility(text: string): { unit: BonusUnit; boost: number; ability: string } | null {
    const match = text.trim().match(/^([x+-])(\d+(?:\.\d+)?)(%?)\s+(.+)$/);
    if (!match) return null;

    const [, sign, number, percent, ability] = match;
    const value = Number(number);

    if (sign === "x") return { unit: "x", boost: (value - 1) * 100, ability };
    return { unit: percent ? "%" : "flat", boost: sign === "-" ? -value : value, ability };
}

// Rounds to 2 decimals
const tidy = (n: number) => Math.round(n * 100) / 100;

// The hive's bonuses, referenced by ability. Multipliers and percents of the same ability add together.
export function hiveBonuses(hive: HiveSlot[]): Map<string, HiveBonus> {
    const bonuses = new Map<string, HiveBonus>();
    const giftedTypes = new Set(hive.filter((s) => s?.gifted).map((s) => s!.bee));

    for (const bee of giftedTypes) {
        const gift = giftedAbility(bee);
        if (!gift) continue;

        // multiple gifted abilities from a single bee
        for (const part of gift.split(",")) {
            const parsed = parseAbility(part);
            if (!parsed) continue;

            const key = parsed.unit === "flat" ? `flat ${parsed.ability}` : parsed.ability;
            const existing = bonuses.get(key);

            if (existing) {
                existing.total = tidy(existing.total + parsed.boost);
                if (parsed.unit === "%") existing.unit = "%"; // once a percent is added, show the total as a percent
                existing.bees.push(beeName(bee));
            } else {
                bonuses.set(key, { ability: parsed.ability, unit: parsed.unit, total: tidy(parsed.boost), bees: [beeName(bee)] });
            }
        }
    }
    return bonuses;
}

// Total as the game writes it: "x1.3", "+30%", "-15%", "+1"
export function formatBonus({ unit, total }: HiveBonus): string {
    if (unit === "x") return `x${tidy(1 + total / 100)}`;
    const sign = total < 0 ? "-" : "+";
    return `${sign}${Math.abs(total)}${unit === "%" ? "%" : ""}`;
}
