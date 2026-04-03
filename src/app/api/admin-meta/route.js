import { NextResponse } from "next/server";
import { getDb } from "@/lib/mongodb";

const COLLECTION = "admin_users";

export async function GET() {
  try {
    const db = await getDb();
    if (!db) {
      return NextResponse.json({ error: "Database tidak tersedia" }, { status: 503 });
    }
    const count = await db.collection(COLLECTION).countDocuments();
    return NextResponse.json({ hasAdmin: count > 0, count });
  } catch (err) {
    console.error("admin-meta GET", err);
    return NextResponse.json({ error: "Failed to fetch admin status" }, { status: 500 });
  }
}

