import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { users, usersdata } from "@/db/schema";
import { eq, and, ne } from "drizzle-orm";
import PersonalUpgradeClient from "./";

async function updatePersonalData(
    userId: string,
    data: {
        fullname: string;
        username: string;
        email: string;
        gender: string;
        phone: string;
        birthdate: string;
    }
) {
    "use server";

    try {
        if (!data.username || data.username.trim() === "") {
            return {
                success: false,
                message: "Username tidak boleh kosong"
            };
        }

        if (!data.email || data.email.trim() === "") {
            return {
                success: false,
                message: "Email tidak boleh kosong"
            };
        }

        const existingUsername = await db.query.users.findFirst({
            where: and(
                eq(users.username, data.username),
                ne(users.id, userId)
            )
        });

        if (existingUsername) {
            return {
                success: false,
                message: "Username sudah digunakan oleh pengguna lain"
            };
        }

        const existingEmail = await db.query.users.findFirst({
            where: and(
                eq(users.email, data.email),
                ne(users.id, userId)
            )
        });

        if (existingEmail) {
            return {
                success: false,
                message: "Email sudah digunakan oleh pengguna lain"
            };
        }

        await db.update(users)
            .set({
                username: data.username,
                email: data.email,
                updatedAt: new Date()
            })
            .where(eq(users.id, userId));

        const existingUserData = await db.query.usersdata.findFirst({
            where: eq(usersdata.userid, userId)
        });

        if (existingUserData) {
            await db.update(usersdata)
                .set({
                    fullname: data.fullname,
                    gender: data.gender,
                    phone: data.phone,
                    birthdate: data.birthdate,
                    updatedAt: new Date()
                })
                .where(eq(usersdata.userid, userId));
        } else {
            await db.insert(usersdata).values({
                userid: userId,
                fullname: data.fullname,
                gender: data.gender,
                phone: data.phone,
                birthdate: data.birthdate,
                createdAt: new Date(),
                updatedAt: new Date()
            });
        }

        return {
            success: true,
            message: "Data personal berhasil diperbarui"
        };

    } catch (error) {
        console.error("Error updating personal data:", error);
        return {
            success: false,
            message: "Terjadi kesalahan saat memperbarui data"
        };
    }
}

// Server action untuk validasi realtime
async function validateField(
    userId: string,
    field: "username" | "email",
    value: string
) {
    "use server";

    if (!value || value.trim() === "") {
        return { valid: true, message: "" };
    }

    if (field === "username") {
        const existing = await db.query.users.findFirst({
            where: and(
                eq(users.username, value),
                ne(users.id, userId)
            )
        });

        if (existing) {
            return { valid: false, message: "Username sudah digunakan" };
        }
        return { valid: true, message: "Username tersedia" };
    }

    if (field === "email") {
        const existing = await db.query.users.findFirst({
            where: and(
                eq(users.email, value),
                ne(users.id, userId)
            )
        });

        if (existing) {
            return { valid: false, message: "Email sudah digunakan" };
        }
        return { valid: true, message: "Email tersedia" };
    }

    return { valid: true, message: "" };
}

async function getUserPersonalData(userId: string) {
    const user = await db.query.users.findFirst({
        where: eq(users.id, userId)
    });

    const userData = await db.query.usersdata.findFirst({
        where: eq(usersdata.userid, userId)
    });

    return {
        userId: user?.id,
        fullname: userData?.fullname || user?.name || "",
        username: user?.username || "",
        email: user?.email || "",
        gender: userData?.gender || "",
        phone: userData?.phone || "",
        birthdate: userData?.birthdate || ""
    };
}

export default async function PersonalUpgradePage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/auth/login");
    }

    const personalData = await getUserPersonalData(session.user.id);

    return (
        <PersonalUpgradeClient
            initialData={personalData}
            userId={session.user.id}
            updatePersonalData={updatePersonalData}
            validateField={validateField}
        />
    );
}