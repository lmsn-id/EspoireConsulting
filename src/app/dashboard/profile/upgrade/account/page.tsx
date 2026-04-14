// app/dashboard/profile/upgrade/account/page.tsx
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, and, ne } from "drizzle-orm";
import bcrypt from "bcryptjs";
import AccountUpgradeClient from "./";

// Server action untuk update account
async function updateAccount(
    userId: string,
    data: {
        username: string;
        email: string;
        currentPassword: string;
        newPassword?: string;
    }
) {
    "use server";

    try {
        // Get current user
        const currentUser = await db.query.users.findFirst({
            where: eq(users.id, userId)
        });

        if (!currentUser) {
            return { success: false, message: "User tidak ditemukan" };
        }

        // Validate current password if trying to change password
        if (data.newPassword) {
            const isValidPassword = await bcrypt.compare(
                data.currentPassword,
                currentUser.password || ""
            );

            if (!isValidPassword) {
                return { success: false, message: "Password saat ini salah" };
            }
        }

        // Check username uniqueness
        if (data.username !== currentUser.username) {
            const existingUsername = await db.query.users.findFirst({
                where: and(
                    eq(users.username, data.username),
                    ne(users.id, userId)
                )
            });

            if (existingUsername) {
                return { success: false, message: "Username sudah digunakan" };
            }
        }

        // Check email uniqueness
        if (data.email !== currentUser.email) {
            const existingEmail = await db.query.users.findFirst({
                where: and(
                    eq(users.email, data.email),
                    ne(users.id, userId)
                )
            });

            if (existingEmail) {
                return { success: false, message: "Email sudah digunakan" };
            }
        }

        // Update user
        const updateData: any = {
            username: data.username,
            email: data.email,
            updatedAt: new Date()
        };

        if (data.newPassword) {
            updateData.password = await bcrypt.hash(data.newPassword, 10);
        }

        await db.update(users)
            .set(updateData)
            .where(eq(users.id, userId));

        return { success: true, message: "Akun berhasil diperbarui" };

    } catch (error) {
        console.error("Error updating account:", error);
        return { success: false, message: "Terjadi kesalahan saat memperbarui akun" };
    }
}

// Server action untuk delete account
async function deleteAccount(userId: string, password: string) {
    "use server";

    try {
        const currentUser = await db.query.users.findFirst({
            where: eq(users.id, userId)
        });

        if (!currentUser) {
            return { success: false, message: "User tidak ditemukan" };
        }

        // Verify password
        const isValidPassword = await bcrypt.compare(
            password,
            currentUser.password || ""
        );

        if (!isValidPassword) {
            return { success: false, message: "Password salah" };
        }

        await db.update(users)
            .set({
                isDeleted: true,
                updatedAt: new Date()
            })
            .where(eq(users.id, userId));

        return { success: true, message: "Akun berhasil dihapus" };

    } catch (error) {
        console.error("Error deleting account:", error);
        return { success: false, message: "Terjadi kesalahan saat menghapus akun" };
    }
}

async function getUserAccountData(userId: string) {
    const user = await db.query.users.findFirst({
        where: eq(users.id, userId)
    });

    if (!user) return null;

    return {
        id: user.id,
        username: user.username || "",
        email: user.email || ""
    };
}

export default async function AccountUpgradePage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/auth/login");
    }

    const accountData = await getUserAccountData(session.user.id);

    if (!accountData) {
        redirect("/dashboard/profile");
    }

    return (
        <AccountUpgradeClient
            initialData={accountData}
            userId={session.user.id}
            updateAccount={updateAccount}
            deleteAccount={deleteAccount}
        />
    );
}