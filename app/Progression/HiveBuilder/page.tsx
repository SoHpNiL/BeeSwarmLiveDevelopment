"use client";

import Link from 'next/link';
import NavigationBar from '@/app/components/navigationBar';
import HomeButton from '@/app/components/homeButton';
import { Honeycomb } from '@/app/components/honeycomb';
import { useState } from 'react';
import BeeLibrary from '@/app/components/hiveBuilder/beeLibrary';
import HiveGrid from '@/app/components/hiveBuilder/hiveGrid';

/*
Function: This page lets users build and plan their own hive.
*/

// Three columns layout
const COLUMNS = ["Bee Library", "Your Hive", "Hive Stats"];


export default function HiveBuilderPage() {
    // Lives here (not in HiveGrid) so the Bee Library, grid and stats all share it
    const [hive, setHive] = useState<(string | null)[]>(Array(50).fill(null)); // preloads an empty hive or saved hives
    const [selectedBee, setSelectedBee] = useState<string | null>(null);

    // Puts the selected bee into the clicked cell (replacing whatever was there)
    const placeBee = (id: number) => {
        if (!selectedBee) return;
        setHive((prev) => prev.map((b, i) => (i === id ? selectedBee : b)));
    };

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
                        <h2 className="text-xl font-bold">{title}</h2>
                        {title === "Bee Library" && (
                            <BeeLibrary selected={selectedBee} onSelect={setSelectedBee} />
                        )}
                        {title === "Your Hive" && (
                            <HiveGrid hive={hive} onCellClick={placeBee} />
                        )}
                        {title === "Hive Stats" && (
                            <p className="mt-2 text-gray-400">Coming soon.</p>
                        )}
                    </section>
                ))}
            </div>
            <HomeButton />
        </main>
    );
}
