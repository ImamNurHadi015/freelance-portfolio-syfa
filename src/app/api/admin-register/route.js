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
    const password = typeof body?.password === "string" ? body.password : "";
    const favoriteFood = normalizeUsername(body?.favoriteFood);

    if (!username || !password || !favoriteFood) {
      return NextResponse.json({ error: "Missing data" }, { status: 400 });
    }

    const db = await getDb();
    if (!db) {
      return NextResponse.json({ error: "Database tidak tersedia" }, { status: 503 });
    }

    const col = db.collection(COLLECTION);
    const count = await col.countDocuments();
    // Sesuai permintaan: hanya boleh register saat belum ada user admin.
    if (count > 0) {
      return NextResponse.json({ error: "Registrasi sudah ditutup" }, { status: 409 });
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const favoriteFoodHash = await bcrypt.hash(favoriteFood, 10);

    const result = await col.insertOne({
      username,
      passwordHash,
      favoriteFoodHash,
      createdAt: new Date(),
    });

    const cookieValue = createAdminCookie();
    if (!cookieValue) {
      return NextResponse.json({ error: "Konfigurasi server tidak lengkap" }, { status: 503 });
    }

    const res = NextResponse.json({ ok: true, id: result.insertedId?.toString?.() ?? null });
    res.cookies.set(COOKIE_NAME, cookieValue, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 24 * 60 * 60,
      path: "/",
    });
    return res;
  } catch (err) {
    console.error("admin-register POST", err);
    return NextResponse.json({ error: "Registrasi gagal" }, { status: 500 });
  }
}

