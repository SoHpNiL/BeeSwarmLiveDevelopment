import type { HiveSlot } from "@/app/components/hiveBuilder/beeHelpers";

// Fetches the user's saved hive, or an empty one if they aren't logged in
export async function getHive(): Promise<HiveSlot[]> {
    const hive = await fetch('/api/fetchHive').then(response => response.json()) // fetch hive and unpack json file
    return hive;
}
