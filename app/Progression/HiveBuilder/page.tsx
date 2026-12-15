"use client";

import Link from 'next/link';
import Image from 'next/image';
import NavigationBar from '@/app/components/navigationBar';
import HomeButton from '@/app/components/homeButton';
import { Honeycomb } from '@/app/components/honeycomb';
import { useState } from 'react';
import BeeLibrary from '@/app/components/hiveBuilder/beeLibrary';
import HiveGrid from '@/app/components/hiveBuilder/hiveGrid';
import { giftedAbility, beeName, isOneOfAKind } from '@/app/components/hiveBuilder/beeHelpers';
import type { HiveSlot } from '@/app/components/hiveBuilder/beeHelpers';

/*
Function: This page lets users build and plan their own hive.
*/

// Three columns layout
const COLUMNS = ["Bee Library", "Your Hive", "Hive Stats"];

// Records a change in the hive
type HiveChange = { pos: number; before: HiveSlot; after: HiveSlot };


export default function HiveBuilderPage() {
    const [hive, setHive] = useState<HiveSlot[]>(Array(50).fill(null)); // preloads an empty hive or saved hives
    const [selectedBee, setSelectedBee] = useState<string | null>(null);
    const [giftedMode, setGiftedMode] = useState(false); // star button: bees placed while on are gifted
    const [level, setLevel] = useState(1); 
    const [changeStack, setChangeStack] = useState<HiveChange[]>([]);   // placements that can be undone, newest last
    const [forwardStack, setForwardStack] = useState<HiveChange[]>([]); // undone placements that can be redone, newest last

    // Puts one slot into a cell, leaving the rest of the hive as it was
    const setCell = (pos: number, slot: HiveSlot) => {
        setHive((prev) => prev.map((s, i) => (i === pos ? slot : s)));
    };

    // Maps the current hive state to old data unless the cell (i) equals clickedPos, in which case it replaces that cell with the selected bee.
    const placeBee = (clickedPos: number) => {
        if (!selectedBee) return;

        // Event bees are one of a kind: stop if this one is already in a different cell
        const oneOfAKind = isOneOfAKind(selectedBee);
        if (oneOfAKind && hive.some((s, i) => s?.bee === selectedBee && i !== clickedPos)) return;

        const placed = { bee: selectedBee, gifted: giftedMode, level };
        const before = hive[clickedPos];

        // If bee is the exact same do nothing
        if (before?.bee === placed.bee && before.gifted === placed.gifted && before.level === placed.level) return;

        setCell(clickedPos, placed);

        // Record it so it can be undone; a new placement means the undone ones can no longer be redone
        setChangeStack((stack) => [...stack, { pos: clickedPos, before, after: placed }]);
        setForwardStack([]);

        // Clears selected bee so event bees is not on select hook
        if (oneOfAKind) setSelectedBee(null);
    };


    // Undo: take the newest placement off changeStack, put the old bee back, and keep it on forwardStack for redo
    const undo = () => {
        const change = changeStack.at(-1);
        if (!change) return;
        setCell(change.pos, change.before);
        setChangeStack((stack) => stack.slice(0, -1));
        setForwardStack((stack) => [...stack, change]);
    };

    // Redo: take the newest undone placement off forwardStack, place it again, and move it back to changeStack
    const redo = () => {
        const change = forwardStack.at(-1);
        if (!change) return;
        setCell(change.pos, change.after);
        setForwardStack((stack) => stack.slice(0, -1));
        setChangeStack((stack) => [...stack, change]);
    };

    const giftedBeeTypes = new Set(hive.filter((s) => s?.gifted).map((s) => s!.bee));
    const giftedAbilities = [...giftedBeeTypes].map((bee) => ({ bee: beeName(bee), gift: giftedAbility(bee) ?? "" }));

    return (
        <main className="relative min-h-screen bg-[#30302E] text-gray-100">
            <NavigationBar />
            <Link
                href="/Progression/Hives"
                className="fixed right-4 top-20 z-50 inline-flex items-center gap-2 rounded-full bg-amber-600 px-4 py-2 font-semibold text-yellow-50 shadow-lg shadow-black/30 transition-colors hover:bg-amber-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
            >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="m15 18-6-6 6-6" />
                </svg>
                Back to Hives
            </Link>

            {/* --------------------------------- Hero --------------------------------- */}
            <header className="relative overflow-hidden bg-[#494941]">
                <Honeycomb />
                <div className="relative mx-auto max-w-5xl px-4 pb-24 pt-24">
                    <h1 className="text-5xl font-extrabold tracking-tight text-amber-400 sm:text-7xl">Hive Builder</h1>
                    <p className="mt-3 max-w-md text-lg text-gray-300">
                        Build and plan your own hive.
                    </p>
                </div>
            </header>

            {/* -------------------------------- Content -------------------------------- */}
            <div className="relative -mt-12 grid w-full gap-6 px-4 pb-16 md:grid-cols-3">
                {COLUMNS.map((title) => (
                    <section
                        key={title}
                        aria-label={title}
                        className="min-h-[60vh] rounded-3xl bg-[#3d3d3d] p-6 shadow-xl shadow-black/30"
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-xl font-bold">{title}</h2>
                            {title === "Your Hive" && (
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={undo}
                                        disabled={changeStack.length === 0}
                                        aria-label="Undo last placement"
                                        title="Undo"
                                        className="rounded-lg p-1.5 ring-1 ring-white/10 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-amber-400 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                                    >
                                        <Image src="/revert.svg" alt="" width={20} height={20} className="invert" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={redo}
                                        disabled={forwardStack.length === 0}
                                        aria-label="Redo last undone placement"
                                        title="Redo"
                                        className="rounded-lg p-1.5 ring-1 ring-white/10 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-amber-400 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                                    >
                                        <Image src="/revert.svg" alt="" width={20} height={20} className="-scale-x-100 invert" />
                                    </button>
                                </div>
                            )}
                        </div>
                        {title === "Bee Library" && (
                            <BeeLibrary
                                selected={selectedBee}
                                onSelect={setSelectedBee}
                                hive={hive}
                                giftedMode={giftedMode}
                                level={level}
                                onLevelChange={setLevel}
                                onToggleGifted={() => setGiftedMode((on) => !on)}
                            />
                        )}
                        {title === "Your Hive" && (
                            <HiveGrid hive={hive} onCellClick={placeBee} />
                        )}
                        {title === "Hive Stats" && (
                            <>
                                <h3 className="mt-4 text-sm font-semibold uppercase tracking-wide text-gray-400">Gifted abilities</h3>
                                {giftedAbilities.length === 0 ? (
                                    <p className="mt-2 text-gray-400">No gifted bees yet. Click the star icon to place gifted bees.</p>
                                ) : (
                                    <ul className="mt-2 space-y-1">
                                        {giftedAbilities.map((a) => (
                                            <li key={a.bee} className="flex justify-between gap-4">
                                                <span className="text-amber-400">{a.gift}</span>
                                                <span className="text-sm text-gray-400">{a.bee}</span>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </>
                        )}
                    </section>
                ))}
            </div>
            <HomeButton />
        </main>
    );
}
