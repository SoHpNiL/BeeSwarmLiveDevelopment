"use client";

import { useEffect, useRef, useState } from 'react';
import { useSession, signIn } from 'next-auth/react';
import NavigationBar from '@/app/components/navigationBar';
import HomeButton from '@/app/components/homeButton';
import { Honeycomb } from '@/app/components/honeycomb';
import GearThumb from '@/app/components/gearThumb';
import PlanterSetup from '@/app/components/planterSetup';
import PlanterCard from '@/app/components/planterCard';
import WaxTimeline from '@/app/components/waxTimeline';
import { PILL_BASE, PILL_OUTLINE, PILL_PRIMARY } from '@/app/components/pills';
import { CYCLE_LABEL, PLANTERS, WAX } from '@/lib/planters/data';
import { EMPTY_DATA, dayCount, formatKey, getStatuses, pickNext, todayKey } from '@/lib/planters/calendar';
import type { DateKey, PlanterData } from '@/lib/planters/calendar';
import { loadPlanterData, savePlanterData } from '@/lib/planters/storage';

type LoadState = "loading" | "ready" | "error";

export default function Page() {
    const { status: sessionStatus } = useSession();
    const signedIn = sessionStatus === "authenticated";

    const [data, setData] = useState<PlanterData | null>(null);
    const [loadState, setLoadState] = useState<LoadState>("loading");
    const [attempt, setAttempt] = useState(0);          // bumped by "Try again"
    const [editing, setEditing] = useState(false);      // re-opens the planter picker
    const [showTimeline, setShowTimeline] = useState(false);
    const [saveError, setSaveError] = useState(false);
    const [today, setToday] = useState<DateKey>(todayKey);

    // Wait for the session check, then load from MongoDB (signed in) or this browser (signed out)
    useEffect(() => {
        if (sessionStatus === "loading") return;
        let cancelled = false;

        loadPlanterData(signedIn)
            .then((loaded) => {
                if (cancelled) return;
                setData(loaded ?? EMPTY_DATA);
                setLoadState("ready");
            })
            .catch((e) => {
                console.error("Planters couldn't be fetched", e);
                if (!cancelled) setLoadState("error");
            });

        return () => { cancelled = true; };
    }, [sessionStatus, signedIn, attempt]);

    // If the tab stays open past midnight, pick up the new day when the player comes back
    useEffect(() => {
        const refresh = () => setToday(todayKey());
        window.addEventListener("focus", refresh);
        return () => window.removeEventListener("focus", refresh);
    }, []);

    // Updates the screen straight away, then saves. Saves run one after another so the latest always wins.
    const saveQueue = useRef<Promise<void>>(Promise.resolve());
    const persist = (next: PlanterData) => {
        setData(next);
        setSaveError(false);
        saveQueue.current = saveQueue.current
            .then(() => savePlanterData(signedIn, next))
            .catch((e) => {
                console.error("Couldn't save planters", e);
                setSaveError(true);
            });
    };

    const collect = (sourceId: string, date: DateKey) => {
        if (!data) return;
        persist({ ...data, collected: { ...data.collected, [sourceId]: date } });
    };

    const clear = (sourceId: string) => {
        if (!data) return;
        const collected = { ...data.collected };
        delete collected[sourceId];
        persist({ ...data, collected });
    };

    const savePlanters = (owned: string[]) => {
        if (!data) return;
        persist({ ...data, setupDone: true, owned });
        setEditing(false);
    };

    // Which screen to show
    let view: "loading" | "error" | "setup" | "calendar" = "loading";
    if (loadState === "error") view = "error";
    else if (loadState === "ready" && data) {
        view = !data.setupDone || data.owned.length === 0 || editing ? "setup" : "calendar";
    }
    const firstTime = !data?.setupDone || data.owned.length === 0;

    const statuses = data && view === "calendar" ? getStatuses(data, today) : [];
    const next = pickNext(statuses);
    const readyCount = statuses.filter((s) => s.ready).length;

    let title = "Planter calendar";
    let subtitle = "Track your swirled and caustic wax cooldowns.";
    if (view === "setup") {
        title = firstTime ? "Your planters" : "Edit planters";
        subtitle = "Pick every planter you own. You can change this any time.";
    }

    return (
        <main className="relative min-h-screen bg-[#30302E] text-gray-100">
            <NavigationBar />

            {/* --------------------------------- Hero --------------------------------- */}
            <header className="relative overflow-hidden bg-[#494941]">
                <Honeycomb />
                <div className="relative mx-auto max-w-5xl px-4 pb-24 pt-24">
                    {view === "calendar" && next ? (
                        <>
                            <h1 className="sr-only">Planter calendar</h1>
                            <p className="text-base text-gray-300">Collect next</p>

                            <div className="mt-3 flex items-center gap-4 sm:gap-5">
                                <GearThumb image={WAX[next.source.wax].image} name={WAX[next.source.wax].name} size={72} />
                                <p className="text-5xl font-extrabold leading-[1.05] tracking-tight text-amber-400 sm:text-7xl">
                                    {WAX[next.source.wax].name}
                                </p>
                            </div>

                            <p className="mt-4 text-xl text-gray-100">
                                {next.planter.name} in the {next.source.field}
                            </p>

                            <div className="mt-4 flex flex-wrap gap-2">
                                <span className="rounded-full bg-black/25 px-3 py-1 text-sm font-medium text-yellow-50">
                                    {next.ready ? "Ready now" : `Ready in ${dayCount(next.daysLeft)} (${formatKey(next.dueOn)})`}
                                </span>
                                <span className="rounded-full bg-black/25 px-3 py-1 text-sm font-medium text-yellow-50">
                                    {CYCLE_LABEL[next.source.cycle]}
                                </span>
                                {readyCount > 1 && (
                                    <span className="rounded-full bg-black/25 px-3 py-1 text-sm font-medium text-yellow-50">
                                        {readyCount - 1} more ready
                                    </span>
                                )}
                            </div>

                            <div className="mt-8 flex flex-wrap gap-3">
                                {next.ready && (
                                    <button type="button" onClick={() => collect(next.source.id, today)} className={`${PILL_BASE} ${PILL_PRIMARY}`}>
                                        Mark collected
                                    </button>
                                )}
                                <button
                                    type="button"
                                    aria-pressed={showTimeline}
                                    onClick={() => setShowTimeline((v) => !v)}
                                    className={`${PILL_BASE} ${PILL_OUTLINE}`}
                                >
                                    {showTimeline ? "Hide timeline" : "See timeline"}
                                </button>
                                <button type="button" onClick={() => setEditing(true)} className={`${PILL_BASE} ${PILL_OUTLINE}`}>
                                    Edit planters
                                </button>
                            </div>
                        </>
                    ) : (
                        <>
                            <h1 className="text-5xl font-extrabold tracking-tight text-amber-400 sm:text-7xl">{title}</h1>
                            <p className="mt-3 max-w-md text-lg text-gray-300">{subtitle}</p>
                        </>
                    )}
                </div>
            </header>

            {/* -------------------------------- Content -------------------------------- */}
            <div className="relative mx-auto -mt-12 max-w-5xl space-y-6 px-4 pb-16">
                {!signedIn && sessionStatus !== "loading" && (view === "setup" || view === "calendar") && (
                    <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#262624] px-5 py-3 text-sm text-gray-300 shadow-lg shadow-black/30">
                        <p>You&apos;re signed out, so this calendar is saved in this browser only.</p>
                        <button type="button" onClick={() => signIn("google")} className="font-semibold text-amber-400 hover:text-amber-300">
                            Sign in to keep it on every device
                        </button>
                    </div>
                )}

                {saveError && (
                    <p role="alert" className="rounded-2xl bg-red-500/20 px-5 py-3 text-sm text-red-200">
                        Couldn&apos;t save your last change. It&apos;s still on screen, but it may not be kept.
                    </p>
                )}

                {view === "loading" && (
                    <div className="h-64 animate-pulse rounded-3xl bg-[#3d3d3d] motion-reduce:animate-none" aria-busy="true" />
                )}

                {view === "error" && (
                    <div className="rounded-3xl bg-[#3d3d3d] p-6 shadow-xl shadow-black/30 sm:p-8">
                        <p className="text-xl font-bold">Couldn&apos;t load your planters</p>
                        <p className="mt-1 text-gray-300">Check your connection and try again.</p>
                        <button
                            type="button"
                            onClick={() => { setLoadState("loading"); setAttempt((a) => a + 1); }}
                            className={`${PILL_BASE} ${PILL_PRIMARY} mt-5`}
                        >
                            Try again
                        </button>
                    </div>
                )}

                {view === "setup" && data && (
                    <PlanterSetup
                        initial={data.owned}
                        onSave={savePlanters}
                        onCancel={firstTime ? undefined : () => setEditing(false)}
                    />
                )}

                {view === "calendar" && data && (
                    <>
                        {showTimeline && <WaxTimeline statuses={statuses} today={today} />}

                        <div className="grid items-start gap-6 lg:grid-cols-2">
                            {PLANTERS.filter((p) => data.owned.includes(p.id)).map((planter) => (
                                <PlanterCard
                                    key={planter.id}
                                    planter={planter}
                                    statuses={statuses.filter((s) => s.source.planter === planter.id)}
                                    today={today}
                                    onCollect={collect}
                                    onClear={clear}
                                />
                            ))}
                        </div>
                    </>
                )}
            </div>

            {/* Rendered last so the hero's stacking context never covers it */}
            <HomeButton />
        </main>
    );
}