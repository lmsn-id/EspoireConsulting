import { db } from "./";
import { users } from "./schema";
import { eq } from "drizzle-orm";
import bcrypt from "bcryptjs";
import crypto from "crypto";

function generateId() {
  return crypto.randomBytes(8).toString("hex");
}

async function main() {
  console.log("🌱 Seeding default user...");

  const username = "EspoireAdmin";
  const plainPassword = "Espoire123";
  const existing = await db
    .select()
    .from(users)
    .where(eq(users.username, username));

  if (existing.length > 0) {
    console.log("✅ User already exists.");
    return;
  }

  const hashedPassword = await bcrypt.hash(plainPassword, 10);

  await db.insert(users).values({
    id: generateId(),
    name: "Espoire Admin",
    username,
    email: "Espoire.consultant@gmail.com",
    password: hashedPassword,
    role: "superadmin",
    isVerified: true,
    isDeleted: false,
  });

  console.log("✅ Default user created successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error("❌ Error seeding users:", err);
    process.exit(1);
  });
