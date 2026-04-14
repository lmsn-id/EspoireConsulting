import SuperadminUserInterfaceHomeDashboardCreateClient from ".";
import { cms } from "@/db/schema";
import { db } from "@/db/";
import path from "path";
import fs from "fs/promises";
import crypto from "crypto";
import sharp from "sharp";

async function generateId() {
    return crypto.randomBytes(4).toString("hex");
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

async function CreateUserInterfaceHomeDashboard(formData: FormData) {
    "use server";

    const template = formData.get("template") as string;
    const layout = formData.get("layout") as string;

    if (!template) {
        return {
            success: false,
            message: "Template harus dipilih",
        };
    }

    try {
        const id = await generateId();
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
                title: titles,
                description: descriptions,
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
                image: []
            };
        }

        const imageFiles = formData.getAll("images") as File[];
        const imageUrls: string[] = [];

        for (const file of imageFiles) {
            if (file instanceof File && file.size > 0) {
                try {
                    const imageUrl = await convertToWebPWithCompression(
                        file,
                        basePath,
                        "images",
                        layout || "home"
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

        await db.insert(cms).values({
            id,
            cms: cmsData,
            delete: false,
            status: false,
            createdAt: new Date(),
            updatedAt: new Date(),
        });

        return {
            success: true,
            message: "User interface berhasil dibuat",
            redirect: "/superadmin/cms/home/dashboard",
        };
    } catch (err) {
        console.error("Error creating user interface:", err);
        return {
            success: false,
            message: "Gagal membuat user interface: " + (err instanceof Error ? err.message : "Unknown error")
        };
    }
}

export default function SuperadminUserInterfaceHomedashboardCreateServer() {
    return (
        <>
            <SuperadminUserInterfaceHomeDashboardCreateClient CreateAction={CreateUserInterfaceHomeDashboard} />
        </>
    );
}