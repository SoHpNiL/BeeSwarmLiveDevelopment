import { auth } from "@/auth";
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { HIVE_COLUMNS, HIVE_ROWS } from "@/app/components/hiveBuilder/cell";

// An empty hive: one null per cell
const emptyHive = () => Array(HIVE_COLUMNS * HIVE_ROWS).fill(null);

export async function GET() {
    const session = await auth();

    // Not logged in: start with an empty hive
    if (!session) {
        return NextResponse.json(emptyHive(), { status: 200 });
    }

    const client = await clientPromise;
    const db = client.db("test");

    const user = await db.collection("users").findOne(
        { email: session.user?.email });

    // Logged in but no hive saved yet: also an empty hive
    if (!user || !Array.isArray(user.hive)) {
        return NextResponse.json(emptyHive(), { status: 200 });
    }

    // return the saved hive
    return NextResponse.json(user.hive, { status: 200 });
}
