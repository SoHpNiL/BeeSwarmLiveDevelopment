import { sanitizePlanterData } from './calendar';
import type { PlanterData } from './calendar';

const LOCAL_KEY = "beeswarmlive:planters";

// Returns null when this player has never saved anything (-> show first-time setup)
export async function loadPlanterData(signedIn: boolean): Promise<PlanterData | null> {
    if (signedIn) {
        const res = await fetch('/api/fetchPlanters');
        if (!res.ok) throw new Error(`Planter fetch failed: ${res.status}`);
        const { data } = await res.json();
        return data ? sanitizePlanterData(data) : null;
    }

    // Signed out: fall back to this browser's storage
    try {
        const raw = localStorage.getItem(LOCAL_KEY);
        return raw ? sanitizePlanterData(JSON.parse(raw)) : null;
    } catch {
        return null;
    }
}

export async function savePlanterData(signedIn: boolean, data: PlanterData): Promise<void> {
    if (signedIn) {
        const res = await fetch('/api/savePlanters', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(data),
        });
        if (!res.ok) throw new Error(`Planter save failed: ${res.status}`);
        return;
    }

    localStorage.setItem(LOCAL_KEY, JSON.stringify(data));
}