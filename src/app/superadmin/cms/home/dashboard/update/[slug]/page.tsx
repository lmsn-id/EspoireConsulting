import SuperadminUserInterfaceHomeDashboardUpdateClient from ".";
import { cms } from "@/db/schema";
import { db } from "@/db/";
import { eq } from "drizzle-orm";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import sharp from "sharp";

interface CMSData {
    template: string;
    layout: string;
    description?: string[];
    image?: string[];
    name?: string;
    title?: string;
    "button-1"?: {
        text: string;
        subText?: string;
        href: string;
        icon: string;
    };
    "button-2"?: {
        text: string;
        subText?: string;
        href: string;
        icon: string;
    };
}

function tryParse<T>(value: string | null, fallback: T): T {
    try {
        return JSON.parse(value ?? "") as T;
    } catch {
        return fallback;
    }
}

function safeSlug(input: string) {
    return (input ?? "")
        .toString()
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/gi, "-")
        .replace(/^-+|-+$/g, "");
}

interface ButtonData {
    text: string;
    subText?: string;
    href: string;
    icon: string;
}

async function convertToWebPWithCompression(
    file: File,
    saveDir: string,
    subfolder: string,
    layout: string
) {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const layoutSlug = safeSlug(layout);
    const randomHex = crypto.randomBytes(8).toString("hex");
    const newFilename = `${layoutSlug}-${randomHex}.webp`;
    const savePath = path.join(saveDir, subfolder, newFilename);

    await fs.mkdir(path.dirname(savePath), { recursive: true });

    let quality = 80;
    let compressedBuffer: Buffer;

    compressedBuffer = await sharp(buffer)
        .webp({ quality, effort: 6 })
        .toBuffer();

    while (compressedBuffer.length > 1024 * 1024 && quality > 10) {
        quality -= 5;
        compressedBuffer = await sharp(buffer)
            .webp({ quality, effort: 6 })
            .toBuffer();
    }

    if (compressedBuffer.length > 1024 * 1024) {
        compressedBuffer = await sharp(buffer)
            .resize(1200, 800, {
                fit: 'inside',
                withoutEnlargement: true
            })
            .webp({ quality: 70, effort: 6 })
            .toBuffer();
    }

    await fs.writeFile(savePath, compressedBuffer);

    return `/storage/cms/${layout}/${subfolder}/${newFilename}`;
}

async function deleteOldImages(imagePaths: string[]) {
    for (const imagePath of imagePaths) {
        try {
            const fullPath = path.join(process.cwd(), "public", imagePath);
            await fs.unlink(fullPath);
        } catch (error) {
            console.warn(`Could not delete image: ${imagePath}`, error);
        }
    }
}

async function getDataById(slug: string): Promise<CMSData | null> {
    try {
        const result = await db
            .select({
                cms: cms.cms,
            })
            .from(cms)
            .where(eq(cms.id, slug));

        if (result.length === 0) {
            return null;
        }

        const cmsData = result[0].cms;

        if (typeof cmsData === "string") {
            return JSON.parse(cmsData);
        } else {
            return cmsData as CMSData;
        }
    } catch (error) {
        console.error("Error fetching data:", error);
        return null;
    }
}

export default async function SuperadminUserInterfaceHomedashboardUpdateServer({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const data = await getDataById(slug);

    async function UpdateUserInterfaceHomeDashboard(formData: FormData) {
        "use server";

        const template = formData.get("template") as string;
        const layout = formData.get("layout") as string;
        const existingImages = tryParse<string[]>(formData.get("existingImages") as string, []);

        if (!template) {
            return {
                success: false,
                message: "Template harus dipilih",
            };
        }

        if (!slug) {
            return {
                success: false,
                message: "ID tidak ditemukan",
            };
        }

        try {
            const existingData = await db
                .select({ cms: cms.cms })
                .from(cms)
                .where(eq(cms.id, slug));

            if (existingData.length === 0) {
                return {
                    success: false,
                    message: "Data tidak ditemukan",
                };
            }

            const basePath = path.join(process.cwd(), "public", "storage", "cms", layout || "home");
            await fs.mkdir(basePath, { recursive: true });

            let cmsData: any = {};

            if (template === "information") {
                const titles = tryParse<string[]>(formData.get("titles") as string, []);
                const descriptions = tryParse<string[]>(formData.get("descriptions") as string, []);
                const buttons = tryParse<ButtonData[]>(formData.get("buttons") as string, []);

                cmsData = {
                    template: "information",
                    layout: layout || "HomeDashboard",
                    title: titles.filter(t => t.trim() !== ""),
                    description: descriptions.filter(d => d.trim() !== ""),
                };

                buttons.forEach((button, index) => {
                    if (button && (button.text || button.href || button.icon || button.subText)) {
                        cmsData[`button-${index + 1}`] = {
                            text: button.text || "",
                            subText: button.subText || "",
                            href: button.href || "",
                            icon: button.icon || ""
                        };
                    }
                });
            } else if (template === "psikolog") {
                const name = formData.get("name") as string;
                const title = formData.get("title") as string;

                cmsData = {
                    layout: layout || "HomeDashboard",
                    template: "psikolog",
                    name: name || "",
                    title: title || "",
                };
            }

            const imageFiles = formData.getAll("images") as File[];
            const imageUrls: string[] = [...existingImages];

            for (const file of imageFiles) {
                if (file instanceof File && file.size > 0) {
                    try {
                        const imageUrl = await convertToWebPWithCompression(
                            file,
                            basePath,
                            "images",
                            layout || "HomeDashboard"
                        );
                        imageUrls.push(imageUrl);
                    } catch (error) {
                        console.error("Error processing image:", error);
                    }
                }
            }

            if (imageUrls.length > 0) {
                cmsData.image = imageUrls;
            }

            const oldExistingData = typeof existingData[0].cms === 'string'
                ? JSON.parse(existingData[0].cms)
                : existingData[0].cms;

            const oldImages = oldExistingData.image || [];
            const imagesToDelete = oldImages.filter((oldImg: string) =>
                !existingImages.includes(oldImg)
            );

            if (imagesToDelete.length > 0) {
                await deleteOldImages(imagesToDelete);
            }

            await db
                .update(cms)
                .set({
                    cms: cmsData,
                    updatedAt: new Date(),
                })
                .where(eq(cms.id, slug));

            return {
                success: true,
                message: "User interface berhasil diupdate",
                redirect: "/superadmin/cms/home/dashboard",
            };
        } catch (err) {
            console.error("Error updating user interface:", err);
            return {
                success: false,
                message: "Gagal mengupdate user interface: " + (err instanceof Error ? err.message : "Unknown error")
            };
        }
    }

    return <SuperadminUserInterfaceHomeDashboardUpdateClient
        initialData={data}
        UpdateServerAction={UpdateUserInterfaceHomeDashboard}
    />;
}