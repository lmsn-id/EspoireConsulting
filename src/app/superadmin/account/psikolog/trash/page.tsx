import AccountPsikologTrashClient from ".";
import { db } from "@/db";
import { users, psikolog } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { cache } from "react";
import path from "path";
import fs from "fs/promises";

interface TypeDataTrash {
    id: string;
    name: string;
    email: string;
    image: string;
    isVerified: boolean;
    username?: string;
    isDelete?: Date;
}

const GetTrashData = cache(async (): Promise<TypeDataTrash[]> => {
    try {
        const query = await db
            .select({
                id: users.id,
                name: users.name,
                email: users.email,
                image: users.image,
                isVerified: users.isVerified,
                username: users.username,
                updatedAt: users.updatedAt
            })
            .from(users)
            .where(and(
                eq(users.role, "psikolog"),
                eq(users.isDeleted, true)
            ))
            .orderBy(desc(users.updatedAt));

        const result: TypeDataTrash[] = query.map((user) => ({
            id: user.id,
            name: user.name ?? "",
            email: user.email ?? "",
            image: user.image ?? "",
            isVerified: user.isVerified ?? false,
            username: user.username ?? "",
            deletedAt: user.updatedAt
        }));

        return result;

    } catch (err) {
        console.log(err);
        return [];
    }
});

async function deleteUserStorage(username: string): Promise<void> {
    try {
        if (!username) return;

        const storagePath = path.join(process.cwd(), "public", "storage", username);

        try {
            await fs.access(storagePath);
            await fs.rm(storagePath, { recursive: true, force: true });
            console.log(`✅ Storage folder untuk ${username} berhasil dihapus: ${storagePath}`);
        } catch (accessError) {
            console.warn(`⚠️ Storage folder tidak ditemukan untuk ${username}, skipping: ${storagePath}`);
        }
    } catch (error) {
        console.error("❌ Error dalam deleteUserStorage:", error);
        throw error;
    }
}

async function hardDeletePsikolog(formData: FormData): Promise<{ success: boolean; message: string }> {
    "use server";

    const userId = formData.get("id") as string;

    if (!userId) {
        return {
            success: false,
            message: "ID pengguna tidak valid"
        };
    }

    try {
        // Cari data user untuk mendapatkan username
        const userData = await db
            .select({
                username: users.username
            })
            .from(users)
            .where(and(
                eq(users.id, userId),
                eq(users.role, "psikolog")
            ))
            .limit(1);

        if (userData.length === 0) {
            return {
                success: false,
                message: "Data psikolog tidak ditemukan"
            };
        }

        const username = userData[0].username;

        // Hapus semua file dari storage menggunakan username
        if (username) {
            await deleteUserStorage(username);
        }

        // Hapus data dari database menggunakan transaction
        await db.transaction(async (tx) => {
            // Hapus dari tabel psikolog terlebih dahulu (foreign key)
            await tx.delete(psikolog).where(eq(psikolog.user_id, userId));

            // Hapus dari tabel users
            await tx.delete(users).where(eq(users.id, userId));
        });

        return {
            success: true,
            message: "Akun psikolog dan semua file terkait berhasil dihapus permanen"
        };

    } catch (error) {
        console.error("❌ Error dalam hardDeletePsikolog:", error);
        return {
            success: false,
            message: "Gagal menghapus data: " + (error instanceof Error ? error.message : "Terjadi kesalahan")
        };
    }
}

async function softDeletePsikolog(formData: FormData): Promise<{ success: boolean; message: string }> {
    "use server";

    const userId = formData.get("id") as string;

    if (!userId) {
        return {
            success: false,
            message: "ID pengguna tidak valid"
        };
    }

    try {
        await db
            .update(users)
            .set({
                isDeleted: true,
                updatedAt: new Date()
            })
            .where(eq(users.id, userId));

        return {
            success: true,
            message: "Akun psikolog berhasil dipindahkan ke trash"
        };

    } catch (error) {
        console.error("Error dalam softDeletePsikolog:", error);
        return {
            success: false,
            message: "Gagal memindahkan ke trash"
        };
    }
}

async function restorePsikolog(formData: FormData): Promise<{ success: boolean; message: string }> {
    "use server";

    const userId = formData.get("id") as string;

    if (!userId) {
        return {
            success: false,
            message: "ID pengguna tidak valid"
        };
    }

    try {
        await db
            .update(users)
            .set({
                isDeleted: false,
                updatedAt: new Date()
            })
            .where(eq(users.id, userId));

        return {
            success: true,
            message: "Akun psikolog berhasil direstore"
        };

    } catch (error) {
        console.error("Error dalam restorePsikolog:", error);
        return {
            success: false,
            message: "Gagal merestore akun"
        };
    }
}

export default async function AccountPsikologTrashServer() {
    const data = await GetTrashData();

    return (
        <AccountPsikologTrashClient
            initialData={data}
            hardDeleteAction={hardDeletePsikolog}
            softDeleteAction={softDeletePsikolog}
            restoreAction={restorePsikolog}
        />
    );
}