"use client";

import { useState } from 'react';
import GearThumb from '@/app/components/gearThumb';
import { PILL_BASE, PILL_OUTLINE, PILL_PRIMARY } from '@/app/components/pills';
import { PLANTERS, SOURCES } from '@/lib/planters/data';

// "Swirled and Caustic" style summary of what a planter can give
function waxSummary(planterId: string): string {
    const types = Array.from(new Set(SOURCES.filter((s) => s.planter === planterId).map((s) => s.wax)));
    return types.map((t) => t[0].toUpperCase() + t.slice(1)).join(" and ");
}

interface Props {
    initial: string[];                  // planters already owned (empty on first setup)
    onSave: (owned: string[]) => void;
    onCancel?: () => void;              // only passed when editing, not on first setup
}

export default function PlanterSetup({ initial, onSave, onCancel }: Props) {
    const [selected, setSelected] = useState<string[]>(initial);

    const toggle = (id: string) =>
        setSelected((cur) => (cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]));

    return (
        <section aria-label="Choose your planters" className="rounded-3xl bg-[#3d3d3d] p-6 shadow-xl shadow-black/30 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="text-gray-300">
                    <span className="font-bold text-amber-400">{selected.length}</span> of {PLANTERS.length} selected
                </p>
                <div className="flex gap-4 text-sm font-semibold">
                    <button type="button" onClick={() => setSelected(PLANTERS.map((p) => p.id))} className="text-amber-400 hover:text-amber-300">
                        Select all
                    </button>
                    <button type="button" onClick={() => setSelected([])} className="text-gray-300 hover:text-white">
                        Clear
                    </button>
                </div>
            </div>

            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
                {PLANTERS.map((planter) => {
                    const on = selected.includes(planter.id);
                    return (
                        <li key={planter.id}>
                            <button
                                type="button"
                                aria-pressed={on}
                                onClick={() => toggle(planter.id)}
                                className={`flex w-full items-center gap-4 rounded-2xl p-4 text-left transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${on ? "bg-amber-600/20 ring-2 ring-amber-500" : "bg-white/5 ring-1 ring-white/10 hover:bg-white/10"
                                    }`}
                            >
                                <GearThumb image={planter.image} name={planter.name} size={52} />
                                <span className="min-w-0 flex-1">
                                    <span className="block truncate text-lg font-bold text-gray-100">{planter.name}</span>
                                    <span className="block text-sm text-gray-400">{waxSummary(planter.id)}</span>
                                </span>
                                <span className={`grid h-6 w-6 shrink-0 place-items-center rounded-full ${on ? "bg-amber-500 text-[#30302E]" : "ring-2 ring-white/25"}`}>
                                    {on && (
                                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                                            <path d="M20 6 9 17l-5-5" />
                                        </svg>
                                    )}
                                </span>
                            </button>
                        </li>
                    );
                })}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
                <button
                    type="button"
                    disabled={selected.length === 0}
                    onClick={() => onSave(PLANTERS.map((p) => p.id).filter((id) => selected.includes(id)))}
                    className={`${PILL_BASE} ${PILL_PRIMARY}`}
                >
                    Save planters
                </button>
                {onCancel && (
                    <button type="button" onClick={onCancel} className={`${PILL_BASE} ${PILL_OUTLINE}`}>
                        Cancel
                    </button>
                )}
            </div>
        </section>
    );
}