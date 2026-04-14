import CMSHomeClient from ".";
import { TypeDataHomeDashboard, CMSData } from "@/types/typedata";
import { cms } from "@/db/schema";
import { db } from "@/db";
import { sql, and, eq, desc } from "drizzle-orm";
import { cache } from "react";

const getHomeDashboardData = cache(async (): Promise<TypeDataHomeDashboard[]> => {
    try {
        const rawData = await db
            .select({
                id: cms.id,
                cms: cms.cms,
            })
            .from(cms)
            .where(
                and(
                    eq(cms.delete, false),
                    eq(cms.status, true),
                    sql`JSON_EXTRACT(${cms.cms}, '$.layout') = 'HomeDashboard'`
                )
            )
            .orderBy(desc(cms.updatedAt));

        const data: TypeDataHomeDashboard[] = rawData
            .map((item) => {
                let cmsData: CMSData | null = null;

                if (item.cms) {
                    if (typeof item.cms === "string") {
                        try {
                            cmsData = JSON.parse(item.cms) as CMSData;
                        } catch {
                            cmsData = null;
                        }
                    } else {
                        cmsData = item.cms as CMSData;
                    }
                }

                if (!cmsData) return null;

                return {
                    id: item.id,
                    cms: cmsData,
                };
            })
            .filter((item): item is TypeDataHomeDashboard => item !== null);

        return data;
    } catch (error) {
        console.error("Database query error:", error);
        return [];
    }
});

export default async function CMSHomeServer() {
    const homeDashboardData = await getHomeDashboardData();
    return <CMSHomeClient DashboardData={homeDashboardData} />;
}