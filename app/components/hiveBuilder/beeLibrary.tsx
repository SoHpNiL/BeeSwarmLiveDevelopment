"use client";

import { useState } from 'react';
import { bees } from '@/lib/hive/bees';
import SearchBar from './searchBar';
import BeeTile from './beeTile';
import { beeKey, beeName } from './beeHelpers';

// The three sections of the Bee Library
const LIBRARY_TABS = ["Bee", "Combo", "Beequip"] as const;
type LibraryTab = (typeof LIBRARY_TABS)[number];

type BeeLibraryProps = {
    selected: string | null;
    onSelect: (key: string) => void;
};

// Left column: search and pick the bee that clicking a cell will place
export default function BeeLibrary({ selected, onSelect }: BeeLibraryProps) {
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
                    <SearchBar
                        value={query}
                        onChange={setQuery}
                        label="Search bees"
                        placeholder="Search bees..."
                        className="mt-4 w-1/3"
                    />

                    <p className="mt-4 text-sm text-gray-400">
                        {selected
                            ? <>Click a cell to place <span className="font-semibold text-amber-400">{beeName(selected)}</span></>
                            : "Pick a bee, then click a cell"}
                    </p>

                    <ul className="mt-3 grid max-h-[55vh] grid-cols-4 gap-2 overflow-y-auto p-1">
                        {results.map((b) => {
                            const key = beeKey(b.name);
                            return (
                                <li key={b.id}>
                                    <BeeTile
                                        image={b.image}
                                        name={b.name}
                                        gift={b.gift}
                                        rarity={b.rarity}
                                        selected={key === selected}
                                        onSelect={() => onSelect(key)}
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
