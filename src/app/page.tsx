import type { Metadata } from "next";
import Home from ".";
import { cms } from "@/db/schema";
import { db } from "@/db";
import { sql, and, eq, desc } from "drizzle-orm";
import { cache } from "react";
import { TypeDataHomeDashboard, CMSData } from "@/types/typedata";
import { auth } from "@/lib/auth/auth";

export const metadata: Metadata = {
  title: "Espoire Consulting - Home",
  description:
    "Espoire Consulting adalah platform konsultasi psikologi online yang menyediakan layanan konsultasi dengan psikolog profesional melalui video call, chat, dan telepon. Kami berkomitmen untuk memberikan dukungan kesehatan mental yang mudah diakses, aman, dan terpercaya bagi semua orang.",
};

const getSession = cache(async () => {
  return await auth();
});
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

    const result: TypeDataHomeDashboard[] = [];

    for (const item of rawData) {
      if (!item.cms) continue;

      try {
        const parsed: CMSData =
          typeof item.cms === "string"
            ? JSON.parse(item.cms)
            : item.cms;
        if (!parsed?.layout || parsed.layout !== "HomeDashboard") continue;

        result.push({
          id: item.id,
          cms: parsed,
        });
      } catch (err) {
        console.error("JSON ERROR:", item.cms);
      }
    }


    return result;
  } catch (error) {
    console.error("Database query error:", error);
    return [];
  }
});

export default async function HomeServer() {
  const session = await getSession();
  const homeDashboardData = await getHomeDashboardData();
  return (
    <Home DashboardData={homeDashboardData} session={session} />
  )
}