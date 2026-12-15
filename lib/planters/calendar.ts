import { COOLDOWN_DAYS, PLANTERS, PLANTER_BY_ID, SOURCES } from './data';
import type { Planter, WaxSource } from './data';

/* Dates are whole days in the player's local time, stored as "YYYY-MM-DD".
   Day precision keeps the maths simple and avoids daylight-saving surprises. */
export type DateKey = string;

export interface PlanterData {
    setupDone: boolean;                 // false until the player has picked their planters once
    owned: string[];                    // planter ids
    collected: Record<string, DateKey>; // WaxSource id -> day the wax was last collected
}

export const EMPTY_DATA: PlanterData = { setupDone: false, owned: [], collected: {} };

const pad = (n: number) => String(n).padStart(2, "0");
const parts = (key: DateKey) => key.split("-").map(Number) as [number, number, number];

export function toKey(date: Date): DateKey {
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export const todayKey = (): DateKey => toKey(new Date());

export function addDays(key: DateKey, days: number): DateKey {
    const [y, m, d] = parts(key);
    return toKey(new Date(y, m - 1, d + days));
}

export function daysBetween(from: DateKey, to: DateKey): number {
    const [fy, fm, fd] = parts(from);
    const [ty, tm, td] = parts(to);
    return Math.round((Date.UTC(ty, tm - 1, td) - Date.UTC(fy, fm - 1, fd)) / 86_400_000);
}

export function formatKey(key: DateKey): string {
    const [y, m, d] = parts(key);
    return new Date(y, m - 1, d).toLocaleDateString(undefined, { weekday: "short", day: "numeric", month: "short" });
}

export const dayCount = (n: number) => `${n} ${n === 1 ? "day" : "days"}`;

/* ------------------------------ cooldown status ------------------------------ */

export interface SourceStatus {
    source: WaxSource;
    planter: Planter;
    last: DateKey | null; // last collected
    dueOn: DateKey;       // day it comes off cooldown (today if never collected, can be in the past)
    daysLeft: number;     // 0 when ready
    ready: boolean;
}

export function getStatuses(data: PlanterData, today: DateKey): SourceStatus[] {
    return SOURCES.filter((source) => data.owned.includes(source.planter)).map((source) => {
        const last = data.collected[source.id] ?? null;
        const dueOn = last ? addDays(last, COOLDOWN_DAYS[source.cycle]) : today;
        const daysLeft = Math.max(0, daysBetween(today, dueOn));
        return { source, planter: PLANTER_BY_ID[source.planter], last, dueOn, daysLeft, ready: daysLeft === 0 };
    });
}

// Most overdue first; on a tie the weekly one goes first because it comes round more often
const compareDue = (a: SourceStatus, b: SourceStatus) =>
    a.dueOn.localeCompare(b.dueOn) || Number(a.source.cycle !== "week") - Number(b.source.cycle !== "week");

export function pickNext(statuses: SourceStatus[]): SourceStatus | null {
    return [...statuses].sort(compareDue)[0] ?? null;
}

/* --------------------------------- timeline --------------------------------- */

export interface TimelineEntry {
    date: DateKey;
    status: SourceStatus;
}

// Projects every owned source forward, assuming each wax is collected the day it's ready
export function buildTimeline(statuses: SourceStatus[], today: DateKey, horizonDays: number): TimelineEntry[] {
    const end = addDays(today, horizonDays);
    const entries: TimelineEntry[] = [];

    for (const status of statuses) {
        const step = COOLDOWN_DAYS[status.source.cycle];
        let date = status.dueOn < today ? today : status.dueOn;
        while (date <= end) {
            entries.push({ date, status });
            date = addDays(date, step);
        }
    }

    return entries.sort((a, b) => a.date.localeCompare(b.date) || compareDue(a.status, b.status));
}

/* ------------------------------ validate input ------------------------------ */

const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

// Used on the server before anything reaches MongoDB, and on the client when loading.
// Only known planter / source ids and well-formed dates survive.
export function sanitizePlanterData(raw: unknown): PlanterData {
    const obj = (typeof raw === "object" && raw !== null ? raw : {}) as Record<string, unknown>;

    const ownedRaw = Array.isArray(obj.owned) ? obj.owned : [];
    const owned = PLANTERS.map((p) => p.id).filter((id) => ownedRaw.includes(id));

    const collectedRaw = (typeof obj.collected === "object" && obj.collected !== null ? obj.collected : {}) as Record<string, unknown>;
    const collected: Record<string, DateKey> = {};
    for (const source of SOURCES) {
        const value = collectedRaw[source.id];
        if (typeof value === "string" && DATE_PATTERN.test(value)) collected[source.id] = value;
    }

    return { setupDone: obj.setupDone === true, owned, collected };
}