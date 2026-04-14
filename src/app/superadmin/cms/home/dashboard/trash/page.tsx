import CMSHomeDashboardTrashClient from ".";
import { db } from "@/db";
import { cms } from "@/db/schema";
import { desc, and, eq } from "drizzle-orm";
import { cache } from "react";
import path from "path";
import fs from "fs/promises";

interface TypeData {
    id: string;
    template: string;
    image: string[];
    title: string[];
    status: boolean;
    [key: string]: any;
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
            .where(eq(cms.delete, true)
            ).orderBy(desc(cms.updatedAt));

        const result: TypeData[] = query.map((item: any) => ({
            id: item.id,
            template: item.data?.template,
            image: item.data?.image ?? [],
            title: item.data?.title ?? [],
            status: item.status,
        }));

        return result;
    } catch (error) {
        console.log(error);
        return [];
    }
});


async function deleteRelatedFiles(cmsData: TypeData): Promise<void> {
    try {
        const imagesToDelete: string[] = [];
        if (cmsData.image && Array.isArray(cmsData.image)) {
            imagesToDelete.push(...cmsData.image);
        }

        Object.keys(cmsData).forEach(key => {
            if (key.startsWith('button-') && cmsData[key] && typeof cmsData[key] === 'object') {
                const buttonData = cmsData[key] as any;
            }

            if (key.startsWith('item') && cmsData[key] && typeof cmsData[key] === 'object') {
                const itemData = cmsData[key] as any;
                if (itemData.image && Array.isArray(itemData.image)) {
                    imagesToDelete.push(...itemData.image);
                }
            }
        });

        console.log(`Found ${imagesToDelete.length} images to delete:`, imagesToDelete);

        for (const imagePath of imagesToDelete) {
            try {
                if (imagePath && typeof imagePath === 'string' && imagePath.startsWith('/storage/')) {
                    const fullPath = path.join(process.cwd(), "public", imagePath);

                    try {
                        await fs.access(fullPath);
                        await fs.unlink(fullPath);
                        console.log(`✅ Deleted file: ${imagePath}`);
                    } catch (accessError) {
                        console.warn(`⚠️ File not found, skipping: ${imagePath}`);
                    }
                }
            } catch (fileError) {
                console.error(`❌ Error deleting file ${imagePath}:`, fileError);
            }
        }

        console.log(`✅ Finished deleting ${imagesToDelete.length} image files`);

    } catch (error) {
        console.error("❌ Error in deleteRelatedFiles:", error);
        throw error;
    }
}

async function permanentDelete(formData: FormData): Promise<{ success: boolean; message: string }> {
    "use server";

    const id = formData.get("id") as string;

    if (!id) {
        return {
            success: false,
            message: "ID tidak valid"
        };
    }

    try {
        const existingData = await db
            .select({ cms: cms.cms })
            .from(cms)
            .where(eq(cms.id, id));

        if (existingData.length === 0) {
            return {
                success: false,
                message: "Data tidak ditemukan"
            };
        }

        const cmsData = existingData[0].cms;
        let parsedCmsData: TypeData;

        if (typeof cmsData === "string") {
            parsedCmsData = JSON.parse(cmsData);
        } else {
            parsedCmsData = cmsData as TypeData;
        }

        await deleteRelatedFiles(parsedCmsData);

        await db
            .delete(cms)
            .where(eq(cms.id, id));

        return {
            success: true,
            message: "Data berhasil dihapus permanen"
        };

    } catch (error) {
        console.error("Error in permanentDelete:", error);
        return {
            success: false,
            message: "Gagal menghapus data: " + (error instanceof Error ? error.message : "Unknown error")
        };
    }
}

async function RestoreDataUserinterfaceHomeDasboard(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    if (!id) {
        return { success: false, message: "Data tidak valid" };
    }

    try {
        await db.update(cms).set({ delete: false }).where(eq(cms.id, id));
        return { success: true, message: "Data berhasil dikembalikan" };
    } catch (err) {
        console.log(err);
        return { success: false, message: "Gagal mengembalikan data" };
    }
}

export default async function CMSHomeDashboardTrashServer() {
    const data = await GetData();
    return (
        <CMSHomeDashboardTrashClient initialData={data} permanentDelete={permanentDelete}
            RestoreDataUserinterfaceHomeDasboard={RestoreDataUserinterfaceHomeDasboard} />
    )
}