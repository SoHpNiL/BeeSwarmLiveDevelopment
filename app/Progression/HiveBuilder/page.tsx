import Link from 'next/link';
import NavigationBar from '@/app/components/navigationBar';
import HomeButton from '@/app/components/homeButton';
import { Honeycomb } from '@/app/components/honeycomb';

/*
Function: This page lets users build and plan their own hive.
*/

// Left to right: pick bees, place them in the hive, see the result
const COLUMNS = ["Bee Library", "Your Hive", "Hive Stats"];

export default function HiveBuilderPage() {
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
                            <div className="relative mt-4">
                                <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400">
                                    <circle cx="11" cy="11" r="7" />
                                    <path d="m20 20-3.5-3.5" />
                                </svg>
                                <input
                                    type="search"
                                    aria-label="Search bees"
                                    placeholder="Search bees..."
                                    className="w-full rounded-full bg-[#30302E] py-2.5 pl-11 pr-4 text-gray-100 placeholder:text-gray-500 ring-1 ring-white/10 focus:outline-none focus:ring-2 focus:ring-amber-400"
                                />
                            </div>
                        )}
                        <p className="mt-2 text-gray-400">Coming soon.</p>
                    </section>
                ))}
            </div>

            {/* Rendered last so the hero's stacking context never covers it */}
            <HomeButton />
        </main>
    );
}
