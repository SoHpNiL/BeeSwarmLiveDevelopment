import Link from 'next/link';
import NavigationBar from '@/app/components/navigationBar';
import HomeButton from '@/app/components/homeButton';
import { Honeycomb } from '@/app/components/honeycomb';

/*
Function: This page lets users view and plan their hive.
*/

// One column per hive type
const COLUMNS = [
    { title: "Blue hive", dot: "bg-blue-500" },
    { title: "Red hive", dot: "bg-red-500" },
    { title: "White hive", dot: "bg-gray-100" },
];

export default function HivesPage() {
    return (
        <main className="relative min-h-screen bg-[#30302E] text-gray-100">
            <NavigationBar />
            <Link
                href="/Progression/Overview"
                className="fixed right-4 top-20 z-50 inline-flex items-center gap-2 rounded-full bg-amber-600 px-4 py-2 font-semibold text-yellow-50 shadow-lg shadow-black/30 transition-colors hover:bg-amber-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
            >
                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                    <path d="m15 18-6-6 6-6" />
                </svg>
                Back to Overview
            </Link>

            {/* --------------------------------- Hero --------------------------------- */}
            <header className="relative overflow-hidden bg-[#494941]">
                <Honeycomb />
                <div className="relative mx-auto max-w-5xl px-4 pb-24 pt-24">
                    <h1 className="text-5xl font-extrabold tracking-tight text-amber-400 sm:text-7xl">Hives</h1>
                    <p className="mt-3 max-w-md text-lg text-gray-300">
                        Browse Popular Hive Builds and Plan Your Hive.
                    </p>
                    <Link
                        href="/Progression/HiveBuilder"
                        className="mt-6 inline-flex items-center gap-2 rounded-full bg-amber-600 px-5 py-2.5 font-semibold text-yellow-50 shadow-lg shadow-black/30 transition-colors hover:bg-amber-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-400"
                    >
                        Hive Builder
                        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5">
                            <path d="m9 18 6-6-6-6" />
                        </svg>
                    </Link>
                </div>
            </header>

            {/* -------------------------------- Content -------------------------------- */}
            <div className="relative mx-auto -mt-12 grid max-w-5xl gap-6 px-4 pb-16 md:grid-cols-3">
                {COLUMNS.map((column) => (
                    <section
                        key={column.title}
                        aria-label={column.title}
                        className="rounded-3xl bg-[#3d3d3d] p-6 shadow-xl shadow-black/30"
                    >
                        <h2 className="flex items-center gap-2 text-xl font-bold">
                            <span className={`h-3 w-3 rounded-full ring-1 ring-white/30 ${column.dot}`} />
                            {column.title}
                        </h2>
                        <p className="mt-2 text-gray-400">Coming soon.</p>
                    </section>
                ))}
            </div>

            {/* Rendered last so the hero's stacking context never covers it */}
            <HomeButton />
        </main>
    );
}
