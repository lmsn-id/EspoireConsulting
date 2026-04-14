import UserCreateClient from "./";
import { users, usersdata } from "@/db/schema";
import { db } from "@/db";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";
import sharp from "sharp";
import fs from "fs/promises";
import bcrypt from "bcryptjs";
import path from "path";
import { revalidatePath } from "next/cache";

async function generateUUID(): Promise<string> {
    return crypto.randomUUID();
}

interface ProcessResult {
    success: boolean;
    fileName?: string;
    fileBuffer?: Buffer;
    error?: string;
    originalName?: string;
}

async function ensureDirectoryExists(dirPath: string): Promise<void> {
    try {
        await fs.access(dirPath);
    } catch {
        await fs.mkdir(dirPath, { recursive: true });
    }
}

async function processAndCompressImage(
    file: File,
    maxSizeInMB: number = 1,
): Promise<ProcessResult> {
    try {
        const allowedImageTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/gif",
            "image/bmp",
            "image/tiff",
        ];

        if (!allowedImageTypes.includes(file.type)) {
            return { success: false, error: "Tipe file gambar tidak didukung" };
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(new Uint8Array(arrayBuffer));

        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 15);
        const fileName = `${timestamp}_${randomString}.webp`;

        // Kompresi gambar
        let compressedBuffer = await sharp(buffer)
            .webp({
                quality: 80,
                effort: 6,
                lossless: false,
                alphaQuality: 80,
            })
            .resize({
                width: 800,
                height: 800,
                fit: "inside",
                withoutEnlargement: true,
            })
            .toBuffer();

        let quality = 80;
        let effort = 6;

        while (
            compressedBuffer.length > maxSizeInMB * 1024 * 1024 &&
            quality > 40
        ) {
            quality -= 5;
            effort = Math.max(4, effort - 1);

            compressedBuffer = await sharp(buffer)
                .webp({
                    quality: quality,
                    effort: effort,
                    lossless: false,
                    alphaQuality: Math.max(70, quality - 10),
                })
                .resize({
                    width: 800,
                    height: 800,
                    fit: "inside",
                    withoutEnlargement: true,
                })
                .toBuffer();
        }

        let width = 800;
        while (
            compressedBuffer.length > maxSizeInMB * 1024 * 1024 &&
            width > 400
        ) {
            width -= 100;
            compressedBuffer = await sharp(buffer)
                .webp({
                    quality: Math.max(quality, 50),
                    effort: 6,
                    lossless: false,
                    alphaQuality: Math.max(60, quality - 20),
                })
                .resize({
                    width: width,
                    height: width,
                    fit: "inside",
                    withoutEnlargement: true,
                })
                .toBuffer();
        }

        if (compressedBuffer.length > maxSizeInMB * 1024 * 1024) {
            compressedBuffer = await sharp(buffer)
                .webp({
                    quality: 50,
                    effort: 6,
                    lossless: false,
                    alphaQuality: 50,
                })
                .resize({
                    width: 500,
                    height: 500,
                    fit: "inside",
                    withoutEnlargement: true,
                })
                .toBuffer();
        }

        const fileSizeInMB = compressedBuffer.length / (1024 * 1024);
        console.log(`✅ File berhasil diproses: ${fileSizeInMB.toFixed(2)}MB`);

        return {
            success: true,
            fileName: fileName,
            fileBuffer: compressedBuffer,
            originalName: file.name,
        };
    } catch (err) {
        console.error("Error processing file:", err);
        return { success: false, error: "Gagal memproses file" };
    }
}

async function saveFileToStorage(
    fileBuffer: Buffer,
    fileName: string,
    username: string,
): Promise<string> {
    const storageDir = path.join(
        process.cwd(),
        "public",
        "storage",
        username,
        "image",
    );
    await ensureDirectoryExists(storageDir);

    const filePath = path.join(storageDir, fileName);
    await fs.writeFile(filePath, fileBuffer);
    return `/storage/${username}/image/${fileName}`;
}

interface ValidationResult {
    valid: boolean;
    error?: string;
}

async function validateImage(file: File): Promise<ValidationResult> {
    const maxSize = 5 * 1024 * 1024; // 5MB

    if (file.size > maxSize) {
        return {
            valid: false,
            error: `Ukuran file terlalu besar. Maksimal 5MB`,
        };
    }

    const allowedImageTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/bmp",
        "image/tiff",
    ];

    if (!allowedImageTypes.includes(file.type)) {
        return {
            valid: false,
            error: "Hanya file gambar (JPEG, JPG, PNG, WebP, GIF, BMP, TIFF) yang diperbolehkan",
        };
    }

    return { valid: true };
}

interface CreateUserResult {
    success: boolean;
    message: string;
    errors?: Record<string, string>;
}

async function createUser(formData: FormData): Promise<CreateUserResult> {
    "use server";

    // Data dari form (users table)
    const name = formData.get("name") as string;
    const email = formData.get("email") as string;
    const username = formData.get("username") as string;
    const password = formData.get("password") as string;

    // Data dari form (usersdata table)
    const gender = formData.get("gender") as string;
    const phone = formData.get("phone") as string;
    const birthdate = formData.get("birthdate") as string;
    const work = formData.get("work") as string;
    const address = formData.get("address") as string;

    // File upload
    const fotoProfil = formData.get("fotoProfil") as File | null;

    const errors: Record<string, string> = {};

    // Validasi data wajib
    if (!name) errors.name = "Nama lengkap harus diisi";
    if (!email) errors.email = "Email harus diisi";
    if (!username) errors.username = "Username harus diisi";
    if (!password) errors.password = "Password harus diisi";
    if (!gender) errors.gender = "Jenis kelamin harus diisi";
    if (!phone) errors.phone = "Nomor telepon harus diisi";
    if (!birthdate) errors.birthdate = "Tanggal lahir harus diisi";
    if (!work) errors.work = "Pekerjaan harus diisi";

    // Validasi format
    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = "Format email tidak valid";
    }

    if (username && username.length < 3) {
        errors.username = "Username minimal 3 karakter";
    }

    if (password && password.length < 6) {
        errors.password = "Password minimal 6 karakter";
    }

    if (phone && phone.length < 10) {
        errors.phone = "Nomor telepon minimal 10 digit";
    }

    // Jika ada error validasi, kembalikan
    if (Object.keys(errors).length > 0) {
        return { success: false, message: "Validasi gagal", errors };
    }

    try {
        // Cek email sudah terdaftar
        const existingEmail = await db
            .select()
            .from(users)
            .where(and(
                eq(users.email, email),
                eq(users.isDeleted, false)
            ))
            .limit(1);

        if (existingEmail.length > 0) {
            errors.email = "Email sudah terdaftar";
            return { success: false, message: "Email sudah terdaftar", errors };
        }

        // Cek username sudah terdaftar
        const existingUsername = await db
            .select()
            .from(users)
            .where(and(
                eq(users.username, username),
                eq(users.isDeleted, false)
            ))
            .limit(1);

        if (existingUsername.length > 0) {
            errors.username = "Username sudah terdaftar";
            return { success: false, message: "Username sudah terdaftar", errors };
        }

        let fotoProfilResult: { fileName: string; buffer: Buffer; originalName: string } | null = null;
        let fotoProfilPath: string | null = null;

        // Proses Foto Profil jika ada
        if (fotoProfil && fotoProfil.size > 0) {
            const validation = await validateImage(fotoProfil);
            if (!validation.valid) {
                errors.fotoProfil = validation.error!;
                return { success: false, message: validation.error!, errors };
            }

            const result = await processAndCompressImage(fotoProfil, 1);
            if (result.success && result.fileName && result.fileBuffer) {
                fotoProfilResult = {
                    fileName: result.fileName,
                    buffer: result.fileBuffer,
                    originalName: result.originalName || fotoProfil.name,
                };
            } else {
                errors.fotoProfil = result.error || "Gagal memproses foto profil";
                return { success: false, message: errors.fotoProfil, errors };
            }
        }

        const accountId = await generateUUID();
        const hashedPassword = await bcrypt.hash(password, 10);
        const now = new Date();

        // Simpan foto profil ke storage jika ada
        if (fotoProfilResult) {
            fotoProfilPath = await saveFileToStorage(
                fotoProfilResult.buffer,
                fotoProfilResult.fileName,
                username,
            );
            console.log(`💾 Foto profil disimpan ke storage: ${fotoProfilPath}`);
        }

        // Insert ke tabel users
        await db.insert(users).values({
            id: accountId,
            name: name,
            username: username,
            email: email,
            password: hashedPassword,
            role: "user",
            isVerified: false,
            isDeleted: false,
            image: fotoProfilPath,
            createdAt: now,
            updatedAt: now,
        });

        // Insert ke tabel usersdata
        await db.insert(usersdata).values({
            userid: accountId,
            fullname: name,
            gender: gender,
            phone: phone,
            birthdate: birthdate,
            address: address || null,
            work: work,
            storage: {},
            createdAt: now,
            updatedAt: now,
        });

        console.log(`🎉 Akun user berhasil dibuat! User ID: ${accountId}`);

        revalidatePath("/superadmin/account/user");
        return {
            success: true,
            message: "Akun user berhasil dibuat",
        };

    } catch (error) {
        console.error("Error saat membuat user:", error);

        // Cleanup jika terjadi error
        try {
            const storagePath = path.join(process.cwd(), "public", "storage", username);
            await fs.rm(storagePath, { recursive: true, force: true });
            console.log(`🧹 Cleanup storage: ${username} (karena gagal transaction)`);
        } catch (cleanupError) {
            console.error(`Gagal cleanup storage ${username}:`, cleanupError);
        }

        return {
            success: false,
            message: "Terjadi kesalahan saat membuat akun",
            errors: { general: "Terjadi kesalahan server" }
        };
    }
}

export default async function UserCreateServer() {
    return <UserCreateClient createAction={createUser} />;
}