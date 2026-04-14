import { NextResponse } from "next/server";
import { db } from "@/db";
import { users } from "@/db/schema";
import { or, eq } from "drizzle-orm";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const { identifier, password } = await req.json();

    // ❌ Validasi input kosong
    if (!identifier || !password) {
      return NextResponse.json({
        exists: false,
        passwordValid: false,
        message: "Identifier dan password wajib diisi",
      });
    }

    const user = await db.query.users.findFirst({
      where: or(eq(users.email, identifier), eq(users.username, identifier)),
    });

    // ❌ User tidak ditemukan
    if (!user) {
      return NextResponse.json({
        exists: false,
        passwordValid: false,
        message: "User tidak ditemukan",
      });
    }

    // ❌ User sudah dihapus (soft delete)
    if (user.isDeleted) {
      return NextResponse.json({
        exists: true,
        deleted: true,
        passwordValid: false,
        message: "Akun telah dihapus, silakan hubungi admin",
      });
    }

    // ❌ User belum diverifikasi
    if (!user.isVerified) {
      return NextResponse.json({
        exists: true,
        deleted: false,
        verified: false,
        passwordValid: false,
        message:
          "Akun belum diverifikasi, silakan cek email atau hubungi admin",
      });
    }

    // ❌ Password salah
    const validPassword = await bcrypt.compare(password, user.password!);

    if (!validPassword) {
      return NextResponse.json({
        exists: true,
        deleted: false,
        verified: true,
        passwordValid: false,
        message: "Password salah",
      });
    }

    // ✅ Semua valid
    return NextResponse.json({
      exists: true,
      deleted: false,
      verified: true,
      passwordValid: true,
      message: "Login berhasil",
    });
  } catch (error) {
    console.error("CHECK USER ERROR:", error);

    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 },
    );
  }
}
