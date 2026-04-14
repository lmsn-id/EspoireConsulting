import PapiKostickResultsClient from "./";
import { db } from "@/db";
import { users, papikostickResults } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { cache } from "react";


export interface WoodworthResultRow {
    id: string;
    userId: string | null;
    name: string;
    status: string | null;
    voucherCode: string | null;
    createdAt: Date;
}

const psikotesKey = "PapiKostick-506170694B6F737469636B";

const getResults = cache(async (): Promise<WoodworthResultRow[]> => {
    try {

        const result = await db
            .select({
                id: papikostickResults.id,
                userId: papikostickResults.userId,
                name: sql<string>`COALESCE(${users.name}, 'Guest')`,
                status: papikostickResults.status,
                voucherCode: papikostickResults.voucherCode,
                createdAt: papikostickResults.createdAt,
            })
            .from(papikostickResults)
            .leftJoin(users, eq(users.id, papikostickResults.userId))
            .where(eq(papikostickResults.psikotesId, psikotesKey))
            .orderBy(desc(papikostickResults.createdAt));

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
            .update(papikostickResults)
            .set({
                status: "success",
                updatedAt: new Date(),
            })
            .where(eq(papikostickResults.id, id));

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

export default async function PapiKostickResultsServer() {
    const results = await getResults();

    return <PapiKostickResultsClient UpdateStatusAction={UpdateStatusAction}
        data={results} />;
}