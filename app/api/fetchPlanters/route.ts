import { auth } from "@/auth";
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";

export async function GET() {
    const session = await auth();
    const email = session?.user?.email;

    // Signed-out players keep their calendar in the browser, so this route is only for signed-in users
    if (!email) {
        return NextResponse.json({ error: 'User not Logged-In' }, { status: 401 });
    }

    const client = await clientPromise;
    const db = client.db("test");

    const user = await db.collection("users").findOne(
        { email },
        { projection: { planterData: 1 } }
    );

    // null = never saved anything yet (first-time setup)
    return NextResponse.json({ data: user?.planterData ?? null }, { status: 200 });
}