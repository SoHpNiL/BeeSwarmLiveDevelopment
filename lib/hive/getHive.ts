import type { HiveSlot } from "@/app/components/hiveBuilder/beeHelpers";
import { fromSavedHive } from "@/lib/hive/savedHive";

// Fetches the user's saved hive, or an empty one if they aren't logged in.
// The server sends bee ids; this turns them back into the page's bee keys.
export async function getHive(): Promise<HiveSlot[]> {
    const saved = await fetch('/api/hiveBuilder/fetchHive').then(response => response.json()) // fetch hive and unpack json file
    return fromSavedHive(saved);
}
