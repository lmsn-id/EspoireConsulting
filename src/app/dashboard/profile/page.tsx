// app/dashboard/profile/page.tsx
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users, usersdata } from "@/db/schema";
import { eq, and, ne } from "drizzle-orm";
import { cache } from "react";
import ProfileClient from "./index";
import { Suspense } from "react";
import crypto from "crypto";
import sharp from "sharp";
import fs from "fs/promises";
import path from "path";
import bcrypt from "bcryptjs";


async function ensureDirectoryExists(dirPath: string): Promise<void> {
    try {
        await fs.access(dirPath);
    } catch {
        await fs.mkdir(dirPath, { recursive: true });
    }
}

async function deleteFileFromStorage(filePath: string): Promise<void> {
    try {
        if (!filePath) return;
        // Remove leading slash if exists
        const cleanPath = filePath.startsWith('/') ? filePath.slice(1) : filePath;
        const fullPath = path.join(process.cwd(), "public", cleanPath);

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

async function processAndCompressImage(
    file: File,
    maxSizeInMB: number = 1,
): Promise<{ success: boolean; fileName?: string; fileBuffer?: Buffer; error?: string }> {
    try {
        const allowedImageTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

        if (!allowedImageTypes.includes(file.type)) {
            return { success: false, error: "Tipe file gambar tidak didukung" };
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(new Uint8Array(arrayBuffer));

        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 15);
        const fileName = `${timestamp}_${randomString}.webp`;

        let compressedBuffer = await sharp(buffer)
            .webp({ quality: 80, effort: 6 })
            .resize({ width: 400, height: 400, fit: "cover" })
            .toBuffer();

        let quality = 80;
        while (compressedBuffer.length > maxSizeInMB * 1024 * 1024 && quality > 40) {
            quality -= 10;
            compressedBuffer = await sharp(buffer)
                .webp({ quality: quality, effort: 6 })
                .resize({ width: 400, height: 400, fit: "cover" })
                .toBuffer();
        }

        return {
            success: true,
            fileName: fileName,
            fileBuffer: compressedBuffer,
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
    const storageDir = path.join(process.cwd(), "public", "storage", username, "image");
    await ensureDirectoryExists(storageDir);

    const filePath = path.join(storageDir, fileName);
    await fs.writeFile(filePath, fileBuffer);
    return `/storage/${username}/image/${fileName}`;
}

// ============ SERVER ACTIONS ============

// Server action untuk update foto profile
async function updateProfileImage(userId: string, formData: FormData): Promise<{ success: boolean; message: string; imageUrl?: string }> {
    "use server";

    try {
        const file = formData.get("image") as File | null;
        const hapusFoto = formData.get("hapusFoto") === "true";

        if (!file && !hapusFoto) {
            return { success: false, message: "Tidak ada file yang diupload" };
        }

        // Get current user data
        const currentUser = await db.query.users.findFirst({
            where: eq(users.id, userId)
        });

        if (!currentUser) {
            return { success: false, message: "User tidak ditemukan" };
        }

        let newImageUrl: string | null = null;

        // Handle delete foto
        if (hapusFoto) {
            if (currentUser.image) {
                await deleteFileFromStorage(currentUser.image);
            }
            newImageUrl = null;
        }
        // Handle upload new foto
        else if (file && file.size > 0) {
            // Validate file
            if (file.size > 5 * 1024 * 1024) {
                return { success: false, message: "Ukuran file maksimal 5MB" };
            }

            // Process image
            const result = await processAndCompressImage(file);
            if (!result.success || !result.fileBuffer || !result.fileName) {
                return { success: false, message: result.error || "Gagal memproses gambar" };
            }

            // Delete old image if exists
            if (currentUser.image) {
                await deleteFileFromStorage(currentUser.image);
            }

            const username = currentUser.username || `user_${userId}`;
            newImageUrl = await saveFileToStorage(result.fileBuffer, result.fileName, username);
        }

        await db.update(users)
            .set({
                image: newImageUrl,
                updatedAt: new Date()
            })
            .where(eq(users.id, userId));

        return {
            success: true,
            message: hapusFoto ? "Foto profile berhasil dihapus" : "Foto profile berhasil diperbarui",
            imageUrl: newImageUrl || undefined
        };

    } catch (error) {
        console.error("Error updating profile image:", error);
        return { success: false, message: "Terjadi kesalahan saat memperbarui foto profile" };
    }
}

// Cache function untuk mengambil data user
const getUserProfile = cache(async (userId: string) => {
    const user = await db.query.users.findFirst({
        where: eq(users.id, userId)
    });

    if (!user) return null;

    const userData = await db.query.usersdata.findFirst({
        where: eq(usersdata.userid, userId)
    });

    return {
        id: user.id,
        name: user.name,
        username: user.username,
        email: user.email,
        image: user.image,
        role: user.role,
        isVerified: user.isVerified ?? false,
        createdAt: user.createdAt,
        fullname: userData?.fullname || user.name,
        gender: userData?.gender || null,
        phone: userData?.phone || null,
        birthdate: userData?.birthdate || null,
        address: userData?.address || null,
        work: userData?.work || null,
        storage: userData?.storage || null
    };
});

export default async function ProfilePage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/auth/login");
    }

    const profile = await getUserProfile(session.user.id);

    if (!profile) {
        redirect("/dashboard");
    }

    return (
        <Suspense fallback={<ProfileSkeleton />}>
            <ProfileClient
                profile={profile}
                userId={session.user.id}
                updateProfileImage={updateProfileImage}
            />
        </Suspense>
    );
}

function ProfileSkeleton() {
    return (
        <div className="max-w-7xl mx-auto px-4 py-8">
            <div className="animate-pulse">
                <div className="bg-gray-200 h-32 rounded-xl mb-6"></div>
                <div className="bg-gray-200 h-64 rounded-xl"></div>
            </div>
        </div>
    );
}