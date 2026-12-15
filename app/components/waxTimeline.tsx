"use client";

import { useState } from 'react';
import GearThumb from '@/app/components/gearThumb';
import { CYCLE_LABEL, WAX } from '@/lib/planters/data';
import { buildTimeline, dayCount, daysBetween, formatKey } from '@/lib/planters/calendar';
import type { DateKey, SourceStatus } from '@/lib/planters/calendar';

const HORIZONS = [30, 60, 90];

export default function WaxTimeline({ statuses, today }: { statuses: SourceStatus[]; today: DateKey }) {
    const [horizon, setHorizon] = useState<number>(60);

    // Group the flat, date-sorted list into one block per day
    const groups: { date: DateKey; items: SourceStatus[] }[] = [];
    for (const entry of buildTimeline(statuses, today, horizon)) {
        const last = groups[groups.length - 1];
        if (last && last.date === entry.date) last.items.push(entry.status);
        else groups.push({ date: entry.date, items: [entry.status] });
    }

    return (
        <section aria-label="Wax timeline" className="rounded-3xl bg-[#3d3d3d] p-6 shadow-xl shadow-black/30 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="text-2xl font-bold text-gray-100">Upcoming wax</h2>
                <div role="group" aria-label="Timeline length" className="flex gap-1 rounded-full bg-black/20 p-1">
                    {HORIZONS.map((days) => (
                        <button
                            key={days}
                            type="button"
                            aria-pressed={days === horizon}
                            onClick={() => setHorizon(days)}
                            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors ${days === horizon ? "bg-amber-600 text-yellow-50" : "text-gray-300 hover:text-white"
                                }`}
                        >
                            {days} days
                        </button>
                    ))}
                </div>
            </div>
            <p className="mt-2 text-sm text-gray-400">Assumes you collect each wax the day it&apos;s ready.</p>

            <ol className="mt-6 space-y-6">
                {groups.map((group) => {
                    const away = daysBetween(today, group.date);
                    return (
                        <li key={group.date}>
                            <h3 className="flex items-baseline gap-2 font-bold text-gray-100">
                                <span>{away === 0 ? "Today" : away === 1 ? "Tomorrow" : formatKey(group.date)}</span>
                                {away > 1 && <span className="text-sm font-normal text-gray-400">in {dayCount(away)}</span>}
                            </h3>
                            <ul className="mt-2 space-y-2">
                                {group.items.map((status) => (
                                    <li key={status.source.id} className="flex items-center gap-3 rounded-2xl bg-white/5 px-3 py-2">
                                        <GearThumb image={WAX[status.source.wax].image} name={WAX[status.source.wax].name} size={36} />
                                        <span className="min-w-0 flex-1">
                                            <span className="block font-semibold text-gray-100">{WAX[status.source.wax].name}</span>
                                            <span className="block truncate text-sm text-gray-400">
                                                {status.planter.name} in the {status.source.field}
                                            </span>
                                        </span>
                                        <span className="shrink-0 text-sm text-gray-400">{CYCLE_LABEL[status.source.cycle]}</span>
                                    </li>
                                ))}
                            </ul>
                        </li>
                    );
                })}
            </ol>
        </section>
    );
}