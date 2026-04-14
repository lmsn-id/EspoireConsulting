import AccountPsikologClient from ".";
import { db } from "@/db";
import { users } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { cache } from "react"

interface TypeData {
    id: string;
    name: string;
    email: string;
    image: string;
    isVerified: boolean;
}

const GetDataUser = cache(async (): Promise<TypeData[]> => {
    try {
        const query = await db
            .select({
                id: users.id,
                name: users.name,
                email: users.email,
                image: users.image,
                isVerified: users.isVerified
            })
            .from(users)
            .where(and(
                eq(users.role, "psikolog"),
                eq(users.isDeleted, false)))
            .orderBy(desc(users.createdAt));

        const result: TypeData[] = query.map((user) => ({
            id: user.id,
            name: user.name ?? "",
            email: user.email ?? "",
            image: user.image ?? "",
            isVerified: user.isVerified ?? false,
        }));

        return result

    } catch (err) {
        console.log(err);
        return [];
    }
})


async function UpdateVerifiedAcount(formData: FormData) {
    "use server";

    const id = formData.get("id") as string;
    const isVerified = formData.get("isVerified") as string;

    if (!id) {
        return { success: false, message: "ID Psikotes tidak ditemukan" };
    }

    try {
        const newStatus = isVerified === "true";

        const ruleData = await db
            .select({
                id: users.id
            })
            .from(users)
            .where(eq(users.id, id))
            .limit(1);

        if (!ruleData.length) {
            return { success: false, message: "Rule tidak ditemukan" };
        }

        const accountId = ruleData[0].id;

        if (newStatus) {
            await db
                .update(users)
                .set({
                    isVerified: false,
                    updatedAt: new Date()
                })
                .where(eq(users.id, id));
        }

        await db
            .update(users)
            .set({
                isVerified: newStatus,
                updatedAt: new Date()
            })
            .where(eq(users.id, id));

        return {
            success: true,
            message: "Status berhasil diperbarui",
            newStatus,
        };

    } catch (error) {
        console.error("Database query error:", error);
        return { success: false, message: "Internal server error" };
    }
}


async function DeleteUser(formData: FormData) {
    "use server";

    const id = formData.get("id") as string;

    if (!id) {
        return { success: false, message: "ID tidak ditemukan" };
    }

    try {
        const userData = await db
            .select({
                id: users.id,
                name: users.name
            })
            .from(users)
            .where(and(
                eq(users.id, id),
                eq(users.isDeleted, false)
            ))
            .limit(1);

        if (!userData.length) {
            return { success: false, message: "User tidak ditemukan atau sudah dihapus" };
        }

        await db
            .update(users)
            .set({
                isDeleted: true,
                updatedAt: new Date()
            })
            .where(eq(users.id, id));

        console.log(`🗑️ User ${userData[0].name} (ID: ${id}) berhasil dipindahkan ke trash`);

        return {
            success: true,
            message: "User berhasil dipindahkan ke trash",
        };

    } catch (error) {
        console.error("Database query error:", error);
        return { success: false, message: "Gagal menghapus user" };
    }
}

export default async function AccountPsikologServer() {
    const data = await GetDataUser();
    return <AccountPsikologClient initialData={data} isVerifiedAction={UpdateVerifiedAcount} deleteAction={DeleteUser} />;
}