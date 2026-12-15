"use client";

import { useState } from 'react';
import GearThumb from '@/app/components/gearThumb';
import { PILL_BASE, PILL_OUTLINE, PILL_PRIMARY, PILL_SMALL } from '@/app/components/pills';
import { CYCLE_LABEL, WAX } from '@/lib/planters/data';
import type { Planter } from '@/lib/planters/data';
import { dayCount, formatKey } from '@/lib/planters/calendar';
import type { DateKey, SourceStatus } from '@/lib/planters/calendar';

interface RowProps {
    status: SourceStatus;
    today: DateKey;
    onCollect: (sourceId: string, date: DateKey) => void;
    onClear: (sourceId: string) => void;
}

function SourceRow({ status, today, onCollect, onClear }: RowProps) {
    const { source } = status;
    const [editing, setEditing] = useState(false);
    const [draft, setDraft] = useState<DateKey>(status.last ?? today);

    const statusText = status.ready
        ? "Ready now"
        : `Ready in ${dayCount(status.daysLeft)} (${formatKey(status.dueOn)})`;

    const openEditor = () => {
        setDraft(status.last ?? today);
        setEditing(true);
    };

    return (
        <div>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
                <span className={`rounded-full px-2.5 py-0.5 text-sm font-medium ${WAX[source.wax].chip}`}>
                    {WAX[source.wax].name}
                </span>
                <span className="text-gray-200">{source.field}</span>
                <span className="text-sm text-gray-400">{CYCLE_LABEL[source.cycle]}</span>
            </div>

            <p className={`mt-2 text-lg font-bold ${status.ready ? "text-amber-400" : "text-gray-100"}`}>{statusText}</p>
            <p className="text-sm text-gray-400">
                {status.last ? `Last collected ${formatKey(status.last)}` : "Not collected yet"}
            </p>

            {editing ? (
                <div className="mt-3 flex flex-wrap items-center gap-2">
                    <input
                        type="date"
                        aria-label="Date collected"
                        max={today}
                        value={draft}
                        onChange={(e) => setDraft(e.target.value)}
                        className="rounded-xl bg-[#262624] px-3 py-1.5 text-gray-100 ring-1 ring-white/15 [color-scheme:dark]"
                    />
                    <button
                        type="button"
                        disabled={!draft || draft > today}
                        onClick={() => { onCollect(source.id, draft); setEditing(false); }}
                        className={`${PILL_BASE} ${PILL_PRIMARY} ${PILL_SMALL}`}
                    >
                        Save date
                    </button>
                    <button type="button" onClick={() => setEditing(false)} className={`${PILL_BASE} ${PILL_OUTLINE} ${PILL_SMALL}`}>
                        Cancel
                    </button>
                    {status.last && (
                        <button
                            type="button"
                            onClick={() => { onClear(source.id); setEditing(false); }}
                            className="text-sm font-semibold text-gray-300 hover:text-white"
                        >
                            Not collected
                        </button>
                    )}
                </div>
            ) : (
                <div className="mt-3 flex flex-wrap gap-2">
                    {status.ready && (
                        <button type="button" onClick={() => onCollect(source.id, today)} className={`${PILL_BASE} ${PILL_PRIMARY} ${PILL_SMALL}`}>
                            Collected today
                        </button>
                    )}
                    <button type="button" onClick={openEditor} className={`${PILL_BASE} ${PILL_OUTLINE} ${PILL_SMALL}`}>
                        Edit date
                    </button>
                </div>
            )}
        </div>
    );
}

interface CardProps {
    planter: Planter;
    statuses: SourceStatus[]; // this planter's wax sources
    today: DateKey;
    onCollect: (sourceId: string, date: DateKey) => void;
    onClear: (sourceId: string) => void;
}

export default function PlanterCard({ planter, statuses, today, onCollect, onClear }: CardProps) {
    return (
        <article className="rounded-3xl bg-[#3d3d3d] shadow-xl shadow-black/30">
            <header className="flex items-center gap-4 p-5 pb-2">
                <GearThumb image={planter.image} name={planter.name} size={56} />
                <h3 className="text-2xl font-bold text-gray-100">{planter.name}</h3>
            </header>
            <ul className="divide-y divide-white/10 px-5 pb-2">
                {statuses.map((status) => (
                    <li key={status.source.id} className="py-4">
                        <SourceRow status={status} today={today} onCollect={onCollect} onClear={onClear} />
                    </li>
                ))}
            </ul>
        </article>
    );
}