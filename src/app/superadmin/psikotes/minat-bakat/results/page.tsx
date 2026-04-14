import MinatBakatResultsClient from ".";
import { db } from "@/db";
import { users, minatbakatResults } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { cache } from "react";

export interface MinatBakatResultRow {
    id: string;
    userId: string | null;
    name: string;
    status: string | null;
    voucherCode: string | null;
    createdAt: Date;
}


const psikotesId = "TestMinatBakat-4D696E617442616B6174";

const getResults = cache(async (): Promise<MinatBakatResultRow[]> => {
    try {

        const result = await db
            .select({
                id: minatbakatResults.id,
                userId: minatbakatResults.userId,
                name: sql<string>`COALESCE(${users.name}, 'Guest')`,
                status: minatbakatResults.status,
                voucherCode: minatbakatResults.voucherCode,
                createdAt: minatbakatResults.createdAt,
            })
            .from(minatbakatResults)
            .leftJoin(users, eq(users.id, minatbakatResults.userId))
            .where(eq(minatbakatResults.psikotesId, psikotesId))
            .orderBy(desc(minatbakatResults.createdAt));

        return result;

    } catch (e) {
        console.log(e);
        return [];
    }
});


async function UpdateStatusAction(formData: FormData) {
    "use server";

    const id = formData.get("id") as string;

    if (!id) {
        return { success: false, message: "ID hasil tes tidak ditemukan" };
    }

    try {

        await db
            .update(minatbakatResults)
            .set({
                status: "success",
                updatedAt: new Date(),
            })
            .where(eq(minatbakatResults.id, id));

        return {
            success: true,
            message: "Status berhasil diubah menjadi success",
        };

    } catch (error) {
        console.error("Database error:", error);

        return {
            success: false,
            message: "Terjadi kesalahan pada server",
        };
    }
}


export default async function MinatBakatResults() {
    const results = await getResults();

    return (
        <MinatBakatResultsClient UpdateStatusAction={UpdateStatusAction}
            data={results} />
    )
}