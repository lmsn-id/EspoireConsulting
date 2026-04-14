import StrukturIntelligenzResultsClient from "./";
import { db } from "@/db";
import { users, intelligenzstrukturtestResults } from "@/db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { cache } from "react";


export interface StrukturIntelligenzResultRow {
    id: string;
    userId: string | null;
    name: string;
    status: string | null;
    voucherCode: string | null;
    createdAt: Date;
}

const psikotesKey = "TestStrukturIntelligenz-537472756B747572496E74656C6C6967656E7A";

const getResults = cache(async (): Promise<StrukturIntelligenzResultRow[]> => {
    try {

        const result = await db
            .select({
                id: intelligenzstrukturtestResults.id,
                userId: intelligenzstrukturtestResults.userId,
                name: sql<string>`COALESCE(${users.name}, 'Guest')`,
                status: intelligenzstrukturtestResults.status,
                voucherCode: intelligenzstrukturtestResults.voucherCode,
                createdAt: intelligenzstrukturtestResults.createdAt,
            })
            .from(intelligenzstrukturtestResults)
            .leftJoin(users, eq(users.id, intelligenzstrukturtestResults.userId))
            .where(eq(intelligenzstrukturtestResults.psikotesId, psikotesKey))
            .orderBy(desc(intelligenzstrukturtestResults.createdAt));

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
            .update(intelligenzstrukturtestResults)
            .set({
                status: "success",
                updatedAt: new Date(),
            })
            .where(eq(intelligenzstrukturtestResults.id, id));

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

export default async function StrukturIntelligenzResultsServer() {
    const results = await getResults();

    return <StrukturIntelligenzResultsClient UpdateStatusAction={UpdateStatusAction}
        data={results} />;
}