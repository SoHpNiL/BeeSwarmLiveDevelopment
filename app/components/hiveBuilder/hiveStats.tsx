"use client";

import { useState } from 'react';
import Tabs from './tabs';
import { hiveBonuses, formatBonus } from '@/lib/hive/hiveBonuses';
import type { HiveSlot } from './beeHelpers';

// The sections of Hive Stats
const STATS_TABS = ["Hive Bonuses", "Suggestions"] as const;
type StatsTab = (typeof STATS_TABS)[number];

type HiveStatsProps = {
    hive: HiveSlot[];
};

// Right column: what the current hive gives you, and (later) ideas to improve it
export default function HiveStats({ hive }: HiveStatsProps) {
    const [tab, setTab] = useState<StatsTab>("Hive Bonuses");

    // Gifted abilities added up per ability, e.g. two Capacity boosts become one total
    const bonuses = [...hiveBonuses(hive).entries()];

    return (
        <>
            <Tabs tabs={STATS_TABS} active={tab} onChange={setTab} label="Hive stats" />

            {tab === "Hive Bonuses" && (
                <>
                    <h3 className="mt-4 text-sm font-semibold uppercase tracking-wide text-gray-400">Gifted abilities</h3>
                    {bonuses.length === 0 ? (
                        <p className="mt-2 text-gray-400">No gifted bees yet. Click the star icon to place gifted bees.</p>
                    ) : (
                        <ul className="mt-2 space-y-1">
                            {bonuses.map(([key, bonus]) => (
                                <li key={key} className="flex items-baseline justify-between gap-4">
                                    <span>
                                        <span className="font-semibold text-amber-400">{formatBonus(bonus)}</span> {bonus.ability}
                                    </span>
                                    <span className="text-right text-sm text-gray-400">{bonus.bees.join(", ")}</span>
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            )}

            {tab === "Suggestions" && (
                <p className="mt-4 text-gray-400">Suggestions coming soon.</p>
            )}
        </>
    );
}
