import type { HiveSlot } from "@/app/components/hiveBuilder/beeHelpers";
import { toSavedHive } from "@/lib/hive/savedHive";

export type SaveHiveResult = "saved" | "not-logged-in" | "invalid" | "error";

// Saves the hive to the user's account: turns it into the stored format (bee ids instead of keys),
// sends it as JSON to the saveHive API, and says how it went so the Save button can show it.
export async function postHive(hive: HiveSlot[]): Promise<SaveHiveResult> {
    const jsonHive = JSON.stringify(toSavedHive(hive)); // Create JSON

    try {
        const response = await fetch('/api/hiveBuilder/saveHive',
            {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: jsonHive,
            });

        if (response.ok) return "saved";
        if (response.status === 401) return "User not logged-in";
        if (response.status === 400) return "Invalid hive";
        return "error";
    } catch {
        return "error"; // offline, or the server couldn't be reached
    }
}
