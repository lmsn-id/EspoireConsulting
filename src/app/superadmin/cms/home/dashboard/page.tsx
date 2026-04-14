import CMSHomeDashboardClient from ".";
import { db } from "@/db";
import { cms } from "@/db/schema";
import { desc, and, eq } from "drizzle-orm";
import { cache } from "react";

interface TypeData {
    id: string;
    template: string;
    image: string[];
    title: string[];
    status: boolean;
}

const GetData = cache(async (): Promise<TypeData[]> => {
    try {
        const query = await db
            .select({
                id: cms.id,
                data: cms.cms,
                status: cms.status,
            })
            .from(cms)
            .where(eq(cms.delete, false))
            .orderBy(desc(cms.updatedAt));

        // Parse dan mapping data (mirip dengan getPsikotesRule)
        const rawData = query;

        const result: TypeData[] = rawData
            .map((item) => {
                // Parse data - bisa string JSON atau sudah object
                let parsedData: any = {};
                if (item.data) {
                    if (typeof item.data === "string") {
                        try {
                            parsedData = JSON.parse(item.data);
                        } catch {
                            parsedData = {};
                        }
                    } else {
                        parsedData = item.data;
                    }
                }

                return {
                    id: item.id,
                    template: parsedData?.template ?? null,
                    image: Array.isArray(parsedData?.image) ? parsedData.image : [],
                    title: Array.isArray(parsedData?.title) ? parsedData.title : [],
                    status: item.status,
                };
            });

        return result;

    } catch (error) {
        console.error("Error fetching CMS data:", error);
        return [];
    }
});


async function UpdateStatusAction(formData: FormData) {
    "use server";

    const id = formData.get("id") as string;
    const status = formData.get("status") as string;

    if (!id) {
        return { success: false, message: "ID not found" };
    }

    const cekItem = await db
        .select({ id: cms.id, status: cms.status })
        .from(cms)
        .where(eq(cms.id, id))
        .limit(1);

    if (!cekItem || cekItem.length === 0) {
        return { success: false, message: "Data not found" };
    }

    try {
        const newStatus = status === "true";

        await db
            .update(cms)
            .set({ status: newStatus })
            .where(eq(cms.id, id));

        return {
            success: true,
            message: "Status updated successfully",
            newStatus,
        };

    } catch (error) {
        console.error("Database query error:", error);
        return { success: false, message: "Internal server error" };
    }
}


async function DeleteAction(formData: FormData) {
    "use server";

    const id = formData.get("id") as string;

    if (!id) {
        return { success: false, message: "ID not found" };
    }

    try {
        await db
            .update(cms)
            .set({ delete: true, status: false })
            .where(eq(cms.id, id));

        return { success: true, message: "Data deleted successfully" };

    } catch (error) {
        console.error("Database query error:", error);
        return { success: false, message: "Internal server error" };
    }
}

export default async function CMSHomeDashboardServer() {
    const data = await GetData();

    return <CMSHomeDashboardClient initialData={data} UpdateStatusAction={UpdateStatusAction} DeleteAction={DeleteAction} />;
}