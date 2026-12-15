import { auth } from "@/auth";
import { NextResponse } from "next/server";
import clientPromise from "@/lib/mongodb";
import { sanitizePlanterData } from "@/lib/planters/calendar";

export async function POST(request: Request) {
    const session = await auth();
    const email = session?.user?.email;

    // User not logged-in. Error 401
    if (!email) {
        return NextResponse.json({ error: 'User not Logged-In' }, { status: 401 });
    }

    let body: unknown;
    try {
        body = await request.json();
    } catch {
        return NextResponse.json({ error: 'Invalid JSON' }, { status: 400 });
    }

    // Never store the request body as-is: only known planter ids and well-formed dates get through
    const planterData = sanitizePlanterData(body);

    const client = await clientPromise;
    const db = client.db("test");

    await db.collection("users").updateOne(
        { email },
        { $set: { planterData } }
    );

    return NextResponse.json({ success: true });
}