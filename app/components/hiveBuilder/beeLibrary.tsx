"use client";

import { useState } from 'react';
import { bees } from '@/lib/hive/bees';
import SearchBar from './searchBar';
import BeeTile from './beeTile';
import LevelStepper from './levelStepper';
import { beeKey, beeName, isOneOfAKind } from './beeHelpers';
import type { HiveSlot } from './beeHelpers';

// The three sections of the Bee Library
const LIBRARY_TABS = ["Bee", "Combo", "Beequip"] as const;
type LibraryTab = (typeof LIBRARY_TABS)[number];

type BeeLibraryProps = {
    selected: string | null;
    onSelect: (key: string) => void;
    hive: HiveSlot[];          // to grey out one-of-a-kind bees that are already placed
    giftedMode: boolean;       // bees placed from now on are gifted
    onToggleGifted: () => void;
    level: number;            
    onLevelChange: (level: number) => void;
};

// Left column: search and pick the bee that clicking a cell will place
export default function BeeLibrary({ selected, onSelect, hive, giftedMode, onToggleGifted, level, onLevelChange }: BeeLibraryProps) {
    const [query, setQuery] = useState("");
    const [tab, setTab] = useState<LibraryTab>("Bee");
    const results = bees.filter((b) => b.name.toLowerCase().includes(query.trim().toLowerCase()));

    return (
        <>
            {/* Tabs: what the library is showing */}
            {/* The bottom border is the separator; one orange bar slides along it to the active tab */}
            <div role="tablist" aria-label="Library" className="relative mt-4 grid grid-cols-3 border-b border-white/10">
                {LIBRARY_TABS.map((t) => (
                    <button
                        key={t}
                        type="button"
                        role="tab"
                        aria-selected={tab === t}
                        onClick={() => setTab(t)}
                        className={`px-3 pb-2.5 pt-1 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-amber-400 ${tab === t ? "text-amber-400" : "text-gray-300 hover:text-gray-100"}`}
                    >
                        {t}
                    </button>
                ))}

                {/* One tab wide; translateX(100%) moves it exactly one tab, so tab N sits at N * 100% */}
                <span
                    aria-hidden="true"
                    className="absolute -bottom-px left-0 h-0.5 w-1/3 bg-amber-500 transition-transform duration-300 ease-out motion-reduce:transition-none"
                    style={{ transform: `translateX(${LIBRARY_TABS.indexOf(tab) * 100}%)` }}
                />
            </div>

            {tab !== "Bee" ? (
                <p className="mt-4 text-gray-400">{tab} coming soon.</p>
            ) : (
                <>
                    <div className="mt-4 flex items-center gap-2">
                        <SearchBar
                            value={query}
                            onChange={setQuery}
                            label="Search bees"
                            placeholder="Search bees..."
                            className="w-1/3"
                        />

                        {/* Gifted toggle: outline when off, filled black when on */}
                        <button
                            type="button"
                            aria-pressed={giftedMode}
                            aria-label="Place bees as gifted"
                            title={giftedMode ? "Gifted: on" : "Gifted: off"}
                            onClick={onToggleGifted}
                            className="rounded-full p-2 text-gray-300 transition-colors hover:bg-white/5 focus-visible:outline-2 focus-visible:outline-amber-400"
                        >
                            <svg aria-hidden="true" viewBox="0 0 24 24" strokeWidth="2" strokeLinejoin="round" className="h-6 w-6" stroke="#000000" fill={giftedMode ? "#000000" : "none"}>
                                <path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3l-5.9 3.3 1.3-6.6-4.9-4.6 6.6-.8z" />
                            </svg>
                        </button>

                        <LevelStepper value={level} onChange={onLevelChange} label="Bee level" className="ml-4" />
                    </div>

                    <p className="mt-4 text-sm text-gray-400">
                        {selected
                            ? <>Click a hive slot to place <span className="font-semibold text-amber-400">Level {level} {giftedMode && "Gifted "}{beeName(selected)}</span></>
                            : "Pick a bee, then click on a hive slot"}
                    </p>

                    <ul className="mt-3 grid max-h-[55vh] grid-cols-4 gap-2 overflow-y-auto p-1">
                        {results.map((b) => {
                            const key = beeKey(b.name);
                            const inHive = isOneOfAKind(key) && hive.some((s) => s?.bee === key);
                            return (
                                <li key={b.id}>
                                    <BeeTile
                                        image={b.image}
                                        name={b.name}
                                        gift={b.gift}
                                        rarity={b.rarity}
                                        selected={key === selected}
                                        onSelect={() => onSelect(key)}
                                        inHive={inHive}
                                        showGift={giftedMode}
                                    />
                                </li>
                            );
                        })}
                        {results.length === 0 && <li className="col-span-4 px-3 py-2 text-gray-400">No bees match &ldquo;{query}&rdquo;</li>}
                    </ul>
                </>
            )}
        </>
    );
}
