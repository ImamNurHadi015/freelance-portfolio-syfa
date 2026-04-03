import { NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { getDb } from "@/lib/mongodb";
import { createAdminCookie, COOKIE_NAME } from "@/lib/admin-auth";

const COLLECTION = "admin_users";

function normalizeUsername(v) {
  return typeof v === "string" ? v.trim() : "";
}

export async function POST(request) {
  try {
    const body = await request.json();
    const username = normalizeUsername(body?.username);
    const favoriteFood = normalizeUsername(body?.favoriteFood);
    const newPassword = typeof body?.newPassword === "string" ? body.newPassword : "";

    if (!username || !favoriteFood || !newPassword) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    const db = await getDb();
    if (!db) {
      return NextResponse.json({ error: "Database tidak tersedia" }, { status: 503 });
    }

    const col = db.collection(COLLECTION);
    const user = await col.findOne({ username });
    if (!user || !user.passwordHash || !user.favoriteFoodHash) {
      return NextResponse.json({ error: "Reset gagal" }, { status: 401 });
    }

    const okFood = await bcrypt.compare(favoriteFood, user.favoriteFoodHash);
    if (!okFood) {
      return NextResponse.json({ error: "Reset gagal" }, { status: 401 });
    }

    const passwordHash = await bcrypt.hash(newPassword, 10);
    await col.updateOne(
      { _id: user._id },
      { $set: { passwordHash } }
    );

    const cookieValue = createAdminCookie();
    if (!cookieValue) {
      return NextResponse.json({ error: "Konfigurasi server tidak lengkap" }, { status: 503 });
    }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(COOKIE_NAME, cookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60,
      path: "/",
    });
    return res;
  } catch (err) {
    console.error("admin-reset-password POST", err);
    return NextResponse.json({ error: "Reset gagal" }, { status: 500 });
  }
}

