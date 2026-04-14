import ClientRegisterClient from "./";
import { users, usersdata } from "@/db/schema";
import { db } from "@/db";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";
import bcrypt from "bcryptjs";
import type { Metadata } from "next";

export const metadata: Metadata = {
    title: "Espoire Consulting - Register Client",
    description: "Daftar sebagai client untuk mengakses layanan psikotes dan konseling",
};

async function generateUUID(): Promise<string> {
    return crypto.randomUUID();
}

interface RegisterClientResult {
    success: boolean;
    message: string;
    redirect?: string;
}

async function RegisterClientAction(formData: FormData): Promise<RegisterClientResult> {
    "use server";

    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    const gender = formData.get("gender") as string;
    const phone = formData.get("phone") as string;
    const birthdate = formData.get("birthdate") as string;
    const work = formData.get("work") as string;
    const address = formData.get("address") as string;
    const is_married = formData.get("is_married") as string; // Tambahan

    const checkOnly = formData.get("checkOnly") === "true";

    if (checkOnly) {
        const existingAccount = await db
            .select()
            .from(users)
            .where(and(eq(users.email, email), eq(users.isDeleted, false)))
            .limit(1);

        if (existingAccount.length > 0) {
            return { success: false, message: "Email sudah terdaftar" };
        }

        const existingUsername = await db
            .select()
            .from(users)
            .where(and(eq(users.username, username), eq(users.isDeleted, false)))
            .limit(1);

        if (existingUsername.length > 0) {
            return { success: false, message: "Username sudah terdaftar" };
        }

        return { success: true, message: "Email dan username tersedia" };
    }

    try {
        const accountId = await generateUUID();

        if (!name || !email || !username || !password || !gender || !phone || !birthdate || !work || !is_married) {
            return { success: false, message: "Semua field wajib diisi" };
        }

        const emailRegex = /^\S+@\S+$/i;
        if (!emailRegex.test(email)) {
            return { success: false, message: "Format email tidak valid" };
        }

        if (username.length < 3) {
            return { success: false, message: "Username minimal 3 karakter" };
        }

        if (password.length < 6) {
            return { success: false, message: "Password minimal 6 karakter" };
        }

        if (phone.length < 10) {
            return { success: false, message: "Nomor telepon minimal 10 digit" };
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        await db.insert(users).values({
            id: accountId,
            name: name,
            username: username,
            email: email,
            password: hashedPassword,
            role: "user",
            isVerified: true,
            isDeleted: false,
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        await db.insert(usersdata).values({
            userid: accountId,
            fullname: name,
            gender: gender,
            phone: phone,
            birthdate: birthdate,
            address: address || null,
            work: work,
            is_married: is_married,
            storage: {},
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        console.log(`🎉 Pendaftaran client berhasil! User ID: ${accountId}`);

        return {
            success: true,
            message: "Pendaftaran berhasil! Silakan login dengan akun Anda.",
            redirect: "/auth/login",
        };

    } catch (error) {
        console.error("Error during registration:", error);
        return {
            success: false,
            message: "Terjadi kesalahan saat mendaftar. Silakan coba lagi."
        };
    }
}

export default async function ClientRegisterServer() {
    return <ClientRegisterClient RegisterAction={RegisterClientAction} />;
}