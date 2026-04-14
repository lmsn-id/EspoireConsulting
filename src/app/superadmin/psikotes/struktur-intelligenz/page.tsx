import StrukturIntelligenzClient from ".";
import { db } from "@/db";
import { intelligenzstrukturtestResults } from "@/db/schema";
import { gte, lt, and, sql } from "drizzle-orm";
import { cache } from "react";

interface TotalResultType {
    total: number;
}

const TotalResultTest = cache(async (): Promise<number> => {
    try {

        const start = new Date();
        start.setHours(0, 0, 0, 0);

        const end = new Date();
        end.setHours(23, 59, 59, 999);

        const result: TotalResultType[] = await db
            .select({
                total: sql<number>`count(*)`
            })
            .from(intelligenzstrukturtestResults)
            .where(
                and(
                    gte(intelligenzstrukturtestResults.createdAt, start),
                    lt(intelligenzstrukturtestResults.createdAt, end)
                )
            );

        return result[0]?.total ?? 0;

    } catch (e) {
        console.log(e);
        return 0;
    }
});

export default async function StrukturIntelligenzServer() {
    const dataTest: number = await TotalResultTest();
    return (
        <StrukturIntelligenzClient TotalTest={dataTest} />
    )
}