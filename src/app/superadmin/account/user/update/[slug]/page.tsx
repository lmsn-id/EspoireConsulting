import UserUpdateClient from "./";
import { db } from "@/db";
import { users, usersdata } from "@/db/schema";
import { eq, and, ne } from "drizzle-orm";
import crypto from "crypto";
import sharp from "sharp";
import fs from "fs/promises";
import bcrypt from "bcryptjs";
import path from "path";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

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

async function deleteFileFromStorage(filePath: string): Promise<void> {
    try {
        if (!filePath) return;

        const fullPath = path.join(process.cwd(), "public", filePath);

        try {
            await fs.access(fullPath);
            await fs.unlink(fullPath);
            console.log(`✅ File berhasil dihapus: ${filePath}`);
        } catch (error) {
            console.warn(`⚠️ File tidak ditemukan: ${filePath}`);
        }
    } catch (error) {
        console.error("Error deleting file:", error);
    }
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

interface UserData {
    user: {
        id: string;
        name: string | null;
        username: string | null;
        email: string | null;
        image: string | null;
        isVerified: boolean;
        role: string | null;
    };
    usersdata: {
        fullname: string | null;
        gender: string | null;
        phone: string | null;
        birthdate: string | null;
        address: string | null;
        work: string | null;
        storage: Record<string, any>;
    };
}

async function getUserData(userId: string): Promise<UserData | null> {
    try {
        // Ambil data user
        const userData = await db
            .select({
                id: users.id,
                name: users.name,
                username: users.username,
                email: users.email,
                image: users.image,
                isVerified: users.isVerified,
                role: users.role,
            })
            .from(users)
            .where(and(
                eq(users.id, userId),
                eq(users.role, "user"),
                eq(users.isDeleted, false)
            ))
            .limit(1);

        if (userData.length === 0) return null;

        // Ambil data usersdata
        const usersData = await db
            .select({
                fullname: usersdata.fullname,
                gender: usersdata.gender,
                phone: usersdata.phone,
                birthdate: usersdata.birthdate,
                address: usersdata.address,
                work: usersdata.work,
                storage: usersdata.storage,
            })
            .from(usersdata)
            .where(eq(usersdata.userid, userId))
            .limit(1);

        // Pastikan isVerified tidak null
        const user = {
            ...userData[0],
            isVerified: userData[0].isVerified ?? false
        };

        // Pastikan storage adalah object
        const usersDataItem = usersData[0] || {
            fullname: null,
            gender: null,
            phone: null,
            birthdate: null,
            address: null,
            work: null,
            storage: {} as Record<string, any>,
        };

        const usersDataWithStorage = {
            ...usersDataItem,
            storage: usersDataItem.storage || {} as Record<string, any>
        };

        return {
            user: user,
            usersdata: usersDataWithStorage,
        };
    } catch (error) {
        console.error("Error getting user data:", error);
        return null;
    }
}

interface UpdateResult {
    success: boolean;
    message: string;
    errors?: Record<string, string>;
}

export default async function UserUpdateServer({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const userData = await getUserData(slug);

    if (!userData) {
        redirect("/superadmin/account/user");
    }

    async function updateUser(
        formData: FormData
    ): Promise<UpdateResult> {
        "use server";

        const name = formData.get("name") as string;
        const username = formData.get("username") as string;
        const email = formData.get("email") as string;
        const password = formData.get("password") as string;

        // Data dari form (usersdata table)
        const gender = formData.get("gender") as string || null;
        const phone = formData.get("phone") as string || null;
        const birthdate = formData.get("birthdate") as string || null;
        const work = formData.get("work") as string || null;
        const address = formData.get("address") as string || null;

        // File upload
        const fotoProfil = formData.get("fotoProfil") as File | null;

        // Flag untuk hapus file
        const hapusFotoProfil = formData.get("hapusFotoProfil") === "true";

        const errors: Record<string, string> = {};

        // Validasi data wajib
        if (!name) errors.name = "Nama lengkap harus diisi";
        if (!username) errors.username = "Username harus diisi";
        if (!email) errors.email = "Email harus diisi";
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
            // Cek email sudah terdaftar (kecuali untuk user ini)
            const existingEmail = await db
                .select()
                .from(users)
                .where(and(
                    eq(users.email, email),
                    eq(users.isDeleted, false),
                    ne(users.id, slug)
                ))
                .limit(1);

            if (existingEmail.length > 0) {
                errors.email = "Email sudah terdaftar";
                return { success: false, message: "Email sudah terdaftar", errors };
            }

            // Cek username sudah terdaftar (kecuali untuk user ini)
            const existingUsername = await db
                .select()
                .from(users)
                .where(and(
                    eq(users.username, username),
                    eq(users.isDeleted, false),
                    ne(users.id, slug)
                ))
                .limit(1);

            if (existingUsername.length > 0) {
                errors.username = "Username sudah terdaftar";
                return { success: false, message: "Username sudah terdaftar", errors };
            }

            // Ambil data user existing
            const existingUser = await db
                .select({
                    username: users.username,
                    image: users.image,
                })
                .from(users)
                .where(eq(users.id, slug))
                .limit(1);

            if (existingUser.length === 0) {
                return { success: false, message: "Data user tidak ditemukan" };
            }

            const oldUsername = existingUser[0].username;
            const oldImagePath = existingUser[0].image;

            let fotoProfilResult: { fileName: string; buffer: Buffer; originalName: string } | null = null;
            let fotoProfilPath: string | null = oldImagePath;

            // Proses Foto Profil jika ada file baru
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

            await db.transaction(async (tx) => {
                if ((fotoProfilResult || hapusFotoProfil) && oldImagePath) {
                    await deleteFileFromStorage(oldImagePath);
                    fotoProfilPath = null;
                }

                if (fotoProfilResult) {
                    fotoProfilPath = await saveFileToStorage(
                        fotoProfilResult.buffer,
                        fotoProfilResult.fileName,
                        username,
                    );
                }

                // Update data users
                const updateUserData: any = {
                    name: name,
                    username: username,
                    email: email,
                    image: fotoProfilPath,
                    updatedAt: new Date(),
                };

                if (password) {
                    updateUserData.password = await bcrypt.hash(password, 10);
                }

                await tx
                    .update(users)
                    .set(updateUserData)
                    .where(eq(users.id, slug));

                await tx
                    .update(usersdata)
                    .set({
                        fullname: name,
                        gender: gender,
                        phone: phone,
                        birthdate: birthdate,
                        address: address,
                        work: work,
                        updatedAt: new Date(),
                    })
                    .where(eq(usersdata.userid, slug));

                if (oldUsername !== username && oldUsername) {
                    const oldStoragePath = path.join(process.cwd(), "public", "storage", oldUsername);
                    const newStoragePath = path.join(process.cwd(), "public", "storage", username);

                    try {
                        await fs.access(oldStoragePath);
                        await fs.rename(oldStoragePath, newStoragePath);
                        console.log(`✅ Folder storage dipindahkan dari ${oldUsername} ke ${username}`);
                    } catch (error) {
                        console.warn(`⚠️ Gagal memindahkan folder storage:`, error);
                    }
                }
            });

            revalidatePath("/superadmin/account/user/update/[slug]");
            return {
                success: true,
                message: "Data user berhasil diperbarui",
            };

        } catch (error) {
            console.error("Error saat update user:", error);
            return {
                success: false,
                message: "Terjadi kesalahan saat memperbarui data",
                errors: { general: "Terjadi kesalahan server" }
            };
        }
    }

    return (
        <UserUpdateClient
            initialData={userData}
            updateAction={updateUser}
        />
    );
}