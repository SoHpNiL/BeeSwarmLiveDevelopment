import { auth } from "@/auth";
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { parseSavedHive } from "@/lib/hive/savedHive";

// Saves the logged-in user's hive: 50 cells, each null or { id, level, gifted }
export async function POST(request: Request) {
    const session = await auth();

    // User not logged-in. Error 401
    if (!session) {
        return NextResponse.json({ error: 'User not Logged-In' }, { status: 401 });
    }

    // Body isn't JSON. Error 400
    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Body must be JSON' }, { status: 400 });
    }

    // Never trust the client: check every cell and keep only id, level and gifted. Error 400 if anything's wrong
    const hive = parseSavedHive(body);
    if (!hive) {
        return NextResponse.json({ error: 'Invalid hive' }, { status: 400 });
    }

    const client = await clientPromise;
    const db = client.db("test");

    // Update/Set the hive on mongoDB for the specific user (found by their email)
    await db.collection("users").updateOne(
        { email: session.user?.email },
        { $set: { hive } }
    );

    return NextResponse.json({ success: true });
}
