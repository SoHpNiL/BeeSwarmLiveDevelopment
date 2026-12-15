"use client";

import Link from 'next/link';
import Image from 'next/image';
import NavigationBar from '@/app/components/navigationBar';
import HomeButton from '@/app/components/homeButton';
import { Honeycomb } from '@/app/components/honeycomb';
import { useEffect, useRef, useState } from 'react';
import BeeLibrary from '@/app/components/hiveBuilder/beeLibrary';
import HiveGrid from '@/app/components/hiveBuilder/hiveGrid';
import ConfirmDialog from '@/app/components/hiveBuilder/confirmDialog';
import { giftedAbility, beeName, isOneOfAKind } from '@/app/components/hiveBuilder/beeHelpers';
import type { HiveSlot } from '@/app/components/hiveBuilder/beeHelpers';
import { getHive } from '@/lib/hive/getHive';
import { postHive } from '@/lib/hive/postHive';
import type { SaveHiveResult } from '@/lib/hive/postHive';

/*
Function: This page lets users build and plan their own hive.
*/

// Three columns layout
const COLUMNS = ["Bee Library", "Your Hive", "Hive Stats"];

// One cell's change: which cell, what was there before, and what replaced it
type CellChange = { pos: number; before: HiveSlot; after: HiveSlot };
type HiveChange = CellChange[];

// What the Save button is doing: nothing, waiting on the server, or how the last save went
type SaveStatus = "idle" | "saving" | SaveHiveResult;

// Message shown next to Save after a save that didn't work
const SAVE_ERRORS: Partial<Record<SaveStatus, string>> = {
    "not-logged-in": "Log in to save your hive",
    "invalid": "Couldn't save: the hive has a problem",
    "error": "Couldn't save, try again",
};


export default function HiveBuilderPage() {
    const [hive, setHive] = useState<HiveSlot[]>(Array(50).fill(null)); // preloads an empty hive or saved hives
    const [selectedBee, setSelectedBee] = useState<string | null>(null);
    const [giftedMode, setGiftedMode] = useState(false); // star button: bees placed while on are gifted
    const [level, setLevel] = useState(1); 
    const [changeStack, setChangeStack] = useState<HiveChange[]>([]);   // changes that can be undone, newest last
    const [forwardStack, setForwardStack] = useState<HiveChange[]>([]); // undone changes that can be redone, newest last
    const [confirmingClear, setConfirmingClear] = useState(false);      // "are you sure?" pop-up for the trash button
    const [lastSaved, setLastSaved] = useState<HiveSlot[]>(Array(50).fill(null)); // the hive as it is in the database
    const [saveStatus, setSaveStatus] = useState<SaveStatus>("idle");
    const savedTimer = useRef<ReturnType<typeof setTimeout>>(undefined); // hides "Saved" after a moment

    // When the page opens: load the user's saved hive (an empty one if they're logged out or have none)
    useEffect(() => {
        let cancelled = false; // the page was left before the hive arrived
        getHive()
            .then((saved) => {
                if (cancelled) return;
                setLastSaved(saved);
                // Only fill the grid if it's still empty, so bees placed while it was loading aren't wiped
                setHive((prev) => (prev.every((s) => s === null) ? saved : prev));
            })
            .catch(() => { /* couldn't load: keep the empty hive */ });
        return () => {
            cancelled = true;
            clearTimeout(savedTimer.current);
        };
    }, []);

    // Save button: sends the hive to the database and shows how it went
    const saveHive = async () => {
        clearTimeout(savedTimer.current);
        setSaveStatus("saving");
        const snapshot = hive; // what's being saved, in case bees are placed while it's sending
        const result = await postHive(snapshot);
        setSaveStatus(result);
        if (result === "saved") {
            setLastSaved(snapshot);
            savedTimer.current = setTimeout(() => setSaveStatus("idle"), 2000);
        }
    };

    // Applies one undo/redo step to the hive: each listed cell gets its "before" (undo) or "after" (redo/place) slot
    const applyChange = (change: HiveChange, side: "before" | "after") => {
        setHive((prev) => {
            const next = [...prev];
            for (const cell of change) next[cell.pos] = cell[side];
            return next;
        });
    };

    // Records a new change for undo; a new change means the undone ones can no longer be redone
    const recordChange = (change: HiveChange) => {
        setChangeStack((stack) => [...stack, change]);
        setForwardStack([]);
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

        const change = [{ pos: clickedPos, before, after: placed }];
        applyChange(change, "after");
        recordChange(change);

        // Clears selected bee so event bees is not on select hook
        if (oneOfAKind) setSelectedBee(null);
    };


    // Undo: take the newest change off changeStack, put the old bees back, and keep it on forwardStack for redo
    const undo = () => {
        const change = changeStack.at(-1);
        if (!change) return;
        applyChange(change, "before");
        setChangeStack((stack) => stack.slice(0, -1));
        setForwardStack((stack) => [...stack, change]);
    };

    // Redo: take the newest undone change off forwardStack, do it again, and move it back to changeStack
    const redo = () => {
        const change = forwardStack.at(-1);
        if (!change) return;
        applyChange(change, "after");
        setForwardStack((stack) => stack.slice(0, -1));
        setChangeStack((stack) => [...stack, change]);
    };

    // Trash button, after confirming: empties every cell as one change, so a single undo brings the whole hive back
    const clearHive = () => {
        const change: HiveChange = hive.flatMap((slot, pos) => (slot ? [{ pos, before: slot, after: null }] : []));
        if (change.length > 0) {
            applyChange(change, "after");
            recordChange(change);
        }
        setConfirmingClear(false);
    };

    const hiveIsEmpty = hive.every((s) => s === null);
    const hasUnsavedChanges = JSON.stringify(hive) !== JSON.stringify(lastSaved);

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
                        className={`relative min-h-[60vh] rounded-3xl bg-[#3d3d3d] p-6 shadow-xl shadow-black/30 ${title === "Your Hive" ? "pb-20" : ""}`} // room for the trash button
                    >
                        <div className="flex items-center justify-between gap-2">
                            <h2 className="text-xl font-bold">{title}</h2>
                            {title === "Your Hive" && (
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={undo}
                                        disabled={changeStack.length === 0}
                                        aria-label="Undo last change"
                                        title="Undo"
                                        className="rounded-lg p-1.5 ring-1 ring-white/10 transition-colors hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-amber-400 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent"
                                    >
                                        <Image src="/revert.svg" alt="" width={20} height={20} className="invert" />
                                    </button>
                                    <button
                                        type="button"
                                        onClick={redo}
                                        disabled={forwardStack.length === 0}
                                        aria-label="Redo last undone change"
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
                            <>
                                <HiveGrid hive={hive} onCellClick={placeBee} />

                                {/* Trash: bottom left of the column; asks first, then clears the whole hive */}
                                <button
                                    type="button"
                                    onClick={() => setConfirmingClear(true)}
                                    disabled={hiveIsEmpty}
                                    aria-label="Clear the whole hive"
                                    title="Clear hive"
                                    className="absolute bottom-6 left-6 rounded-lg p-1.5 text-gray-300 ring-1 ring-white/10 transition-colors hover:bg-red-600/20 hover:text-red-400 focus-visible:outline-2 focus-visible:outline-amber-400 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:bg-transparent disabled:hover:text-gray-300"
                                >
                                    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                                        <path d="M3 6h18" />
                                        <path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2" />
                                        <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                                        <path d="M10 11v6M14 11v6" />
                                    </svg>
                                </button>

                                {/* Save and Share: bottom right of the column. Share is a placeholder for now */}
                                <div className="absolute bottom-6 right-6 flex items-center gap-2">
                                    {/* Problems with the last save; read out by screen readers when it appears */}
                                    <p role="status" className="text-xs text-red-400">{SAVE_ERRORS[saveStatus]}</p>

                                    <button
                                        type="button"
                                        onClick={saveHive}
                                        disabled={saveStatus === "saving"}
                                        title={hasUnsavedChanges ? "Save (unsaved changes)" : "Save"}
                                        className="relative inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold text-gray-300 ring-1 ring-white/10 transition-colors hover:bg-white/10 hover:text-gray-100 focus-visible:outline-2 focus-visible:outline-amber-400 disabled:cursor-wait disabled:opacity-60"
                                    >
                                        {/* Amber dot on the corner while the hive differs from what's saved */}
                                        {hasUnsavedChanges && saveStatus !== "saving" && (
                                            <span aria-hidden="true" className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-[#3d3d3d]" />
                                        )}
                                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                                            <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" />
                                            <path d="M17 21v-8H7v8M7 3v5h8" />
                                        </svg>
                                        {saveStatus === "saving" ? "Saving…" : saveStatus === "saved" ? "Saved ✓" : "Save"}
                                    </button>
                                    <button
                                        type="button"
                                        title="Share (coming soon)"
                                        className="inline-flex items-center gap-1.5 rounded-lg bg-amber-600 px-3 py-1.5 text-sm font-semibold text-yellow-50 transition-colors hover:bg-amber-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400"
                                    >
                                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4">
                                            <circle cx="18" cy="5" r="3" />
                                            <circle cx="6" cy="12" r="3" />
                                            <circle cx="18" cy="19" r="3" />
                                            <path d="m8.6 13.5 6.8 4M15.4 6.5l-6.8 4" />
                                        </svg>
                                        Share
                                    </button>
                                </div>
                            </>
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
            <ConfirmDialog
                open={confirmingClear}
                title="Clear your hive?"
                message="This removes every bee from your hive."
                confirmLabel="Clear hive"
                onConfirm={clearHive}
                onCancel={() => setConfirmingClear(false)}
            />
            <HomeButton />
        </main>
    );
}
