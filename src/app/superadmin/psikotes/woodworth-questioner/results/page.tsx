import WoodworthQuestionerResultsClient from ".";
import { db } from "@/db";
import { users, woodworthResults } from "@/db/schema";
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

const psikotesKey = "WoodworthQuestioner-576F6F64776F7274685175657374696F6E6572";

const getResults = cache(async (): Promise<WoodworthResultRow[]> => {
    try {

        const result = await db
            .select({
                id: woodworthResults.id,
                userId: woodworthResults.userId,
                name: sql<string>`COALESCE(${users.name}, 'Guest')`,
                status: woodworthResults.status,
                voucherCode: woodworthResults.voucherCode,
                createdAt: woodworthResults.createdAt,
            })
            .from(woodworthResults)
            .leftJoin(users, eq(users.id, woodworthResults.userId))
            .where(eq(woodworthResults.psikotesId, psikotesKey))
            .orderBy(desc(woodworthResults.createdAt));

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
            .update(woodworthResults)
            .set({
                status: "success",
                updatedAt: new Date(),
            })
            .where(eq(woodworthResults.id, id));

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

export default async function WoodworthQuestionerResultsServer() {
    const results = await getResults();

    return <WoodworthQuestionerResultsClient
        UpdateStatusAction={UpdateStatusAction}
        data={results} />;
}