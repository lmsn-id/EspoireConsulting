// app/dashboard/profile/upgrade/additional/page.tsx
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { usersdata } from "@/db/schema";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import AdditionalUpgradeClient from "./";

// Server action untuk update additional data
async function updateAdditionalData(
    userId: string,
    data: {
        work: string;
        address: string;
    }
) {
    "use server";

    try {
        // Cek apakah user memiliki record di usersdata
        const existingUserData = await db.query.usersdata.findFirst({
            where: eq(usersdata.userid, userId)
        });

        if (existingUserData) {
            // Update existing
            await db.update(usersdata)
                .set({
                    work: data.work || null,
                    address: data.address || null,
                    updatedAt: new Date()
                })
                .where(eq(usersdata.userid, userId));
        } else {
            // Insert new record
            await db.insert(usersdata).values({
                userid: userId,
                work: data.work || null,
                address: data.address || null,
                createdAt: new Date(),
                updatedAt: new Date()
            });
        }

        revalidatePath("/dashboard/profile");
        revalidatePath("/dashboard/profile/upgrade/additional");

        return {
            success: true,
            message: "Data tambahan berhasil diperbarui"
        };

    } catch (error) {
        console.error("Error updating additional data:", error);
        return {
            success: false,
            message: "Terjadi kesalahan saat memperbarui data"
        };
    }
}

async function getUserAdditionalData(userId: string) {
    const userData = await db.query.usersdata.findFirst({
        where: eq(usersdata.userid, userId)
    });

    return {
        userId: userId,
        work: userData?.work || "",
        address: userData?.address || ""
    };
}

export default async function AdditionalUpgradePage() {
    const session = await auth();

    if (!session?.user?.id) {
        redirect("/auth/login");
    }

    const additionalData = await getUserAdditionalData(session.user.id);

    return (
        <AdditionalUpgradeClient
            initialData={additionalData}
            userId={session.user.id}
            updateAdditionalData={updateAdditionalData}
        />
    );
}