import { MongoClient } from "mongodb";

const uri = process.env.MONGODB_URI;
const DB_NAME = "portfolio";
let hasLoggedMongoReady = false;

// Opsi untuk serverless (Vercel): timeout lebih pendek, satu koneksi dipakai ulang
const options = {
  maxPoolSize: 10,
  minPoolSize: 1,
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 10000,
};

let clientPromise = null;
if (uri) {
  if (process.env.NODE_ENV === "development" && global._mongoClientPromise) {
    clientPromise = global._mongoClientPromise;
  } else {
    const client = new MongoClient(uri, options);
    clientPromise = client
      .connect()
      .then((connectedClient) => {
        // Log sekali agar mudah cek di terminal apakah DB sudah tersambung.
        if (!hasLoggedMongoReady) {
          hasLoggedMongoReady = true;
          console.log(`[MongoDB] Connected to database "${DB_NAME}"`);
        }
        return connectedClient;
      })
      .catch((err) => {
        console.error("[MongoDB] Connection error:", err.message);
        return null;
      });
    if (process.env.NODE_ENV === "development") {
      global._mongoClientPromise = clientPromise;
    }
  }
} else {
  console.warn("[MongoDB] MONGODB_URI tidak diset!");
}

/**
 * Get MongoDB database "portfolio". Call only on server.
 * Returns null if MONGODB_URI is not set (API dapat mengembalikan []).
 * @returns {Promise<import('mongodb').Db | null>}
 */
export async function getDb() {
  if (!clientPromise) return null;
  const c = await clientPromise;
  if (!c) {
    console.error("[MongoDB] getDb() gagal: client null (cek URI / akses Atlas).");
    return null;
  }
  return c.db(DB_NAME);
}
