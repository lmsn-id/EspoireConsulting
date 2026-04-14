import PsikologCreateClient from "./";
import { psikolog, users } from "@/db/schema";
import { db } from "@/db";
import { eq, and } from "drizzle-orm";
import crypto from "crypto";
import sharp from "sharp";
import fs from "fs/promises";
import bcrypt from "bcryptjs";
import path from "path";
import { PDFDocument, StandardFonts } from "pdf-lib";
import mammoth from "mammoth";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

async function generateUUID(): Promise<string> {
    return crypto.randomUUID();
}

interface ProcessResult {
    success: boolean;
    fileName?: string;
    fileBuffer?: Buffer;
    error?: string;
    originalName?: string;
}

async function ensureDirectoryExists(dirPath: string): Promise<void> {
    try {
        await fs.access(dirPath);
    } catch {
        await fs.mkdir(dirPath, { recursive: true });
    }
}

async function processAndCompressImage(
    file: File,
    type: "image" | "document",
    maxSizeInMB: number = 1,
): Promise<ProcessResult> {
    try {
        const allowedImageTypes = [
            "image/jpeg",
            "image/jpg",
            "image/png",
            "image/webp",
            "image/gif",
            "image/bmp",
            "image/tiff",
        ];

        const allowedDocumentTypes = [
            "application/pdf",
            "application/msword",
            "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ];

        if (type === "image" && !allowedImageTypes.includes(file.type)) {
            return { success: false, error: "Tipe file gambar tidak didukung" };
        }

        if (type === "document" && !allowedDocumentTypes.includes(file.type)) {
            return { success: false, error: "Tipe file dokumen tidak didukung" };
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(new Uint8Array(arrayBuffer));

        const timestamp = Date.now();
        const randomString = Math.random().toString(36).substring(2, 15);

        let fileName: string;
        let processedBuffer: Buffer;

        if (type === "image") {
            fileName = `${timestamp}_${randomString}.webp`;

            let compressedBuffer = await sharp(buffer)
                .webp({
                    quality: 80,
                    effort: 6,
                    lossless: false,
                    alphaQuality: 80,
                })
                .resize({
                    width: 800,
                    height: 800,
                    fit: "inside",
                    withoutEnlargement: true,
                })
                .toBuffer();

            let quality = 80;
            let effort = 6;

            while (
                compressedBuffer.length > maxSizeInMB * 1024 * 1024 &&
                quality > 40
            ) {
                quality -= 5;
                effort = Math.max(4, effort - 1);

                compressedBuffer = await sharp(buffer)
                    .webp({
                        quality: quality,
                        effort: effort,
                        lossless: false,
                        alphaQuality: Math.max(70, quality - 10),
                    })
                    .resize({
                        width: 800,
                        height: 800,
                        fit: "inside",
                        withoutEnlargement: true,
                    })
                    .toBuffer();
            }

            let width = 800;
            while (
                compressedBuffer.length > maxSizeInMB * 1024 * 1024 &&
                width > 400
            ) {
                width -= 100;
                compressedBuffer = await sharp(buffer)
                    .webp({
                        quality: Math.max(quality, 50),
                        effort: 6,
                        lossless: false,
                        alphaQuality: Math.max(60, quality - 20),
                    })
                    .resize({
                        width: width,
                        height: width,
                        fit: "inside",
                        withoutEnlargement: true,
                    })
                    .toBuffer();
            }

            if (compressedBuffer.length > maxSizeInMB * 1024 * 1024) {
                compressedBuffer = await sharp(buffer)
                    .webp({
                        quality: 50,
                        effort: 6,
                        lossless: false,
                        alphaQuality: 50,
                    })
                    .resize({
                        width: 500,
                        height: 500,
                        fit: "inside",
                        withoutEnlargement: true,
                    })
                    .toBuffer();
            }

            processedBuffer = compressedBuffer;
        } else if (type === "document") {
            if (file.type === "application/pdf") {
                fileName = `${timestamp}_${randomString}.pdf`;

                const pdfDoc = await PDFDocument.load(buffer);
                const newPDF = await PDFDocument.create();
                const pages = await newPDF.copyPages(pdfDoc, pdfDoc.getPageIndices());
                for (const p of pages) newPDF.addPage(p);
                processedBuffer = Buffer.from(
                    await newPDF.save({ useObjectStreams: false }),
                );
            } else if (file.type.includes("word")) {
                fileName = `${timestamp}_${randomString}.pdf`;

                const { value: textContent } = await mammoth.extractRawText({ buffer });
                const pdfDoc = await PDFDocument.create();
                const font = await pdfDoc.embedFont(StandardFonts.Helvetica);
                const page = pdfDoc.addPage();
                page.drawText(textContent.slice(0, 5000), {
                    x: 40,
                    y: 750,
                    size: 12,
                    font,
                });
                processedBuffer = Buffer.from(await pdfDoc.save());
            } else if (file.type.startsWith("image/")) {
                fileName = `${timestamp}_${randomString}.pdf`;

                const webpBuffer = await sharp(buffer)
                    .webp({ quality: 85, effort: 6 })
                    .resize({
                        width: 1200,
                        height: 1200,
                        fit: "inside",
                        withoutEnlargement: true,
                    })
                    .toBuffer();

                const imagePDF = await PDFDocument.create();
                const img = await imagePDF.embedJpg(webpBuffer);
                const page = imagePDF.addPage([img.width, img.height]);
                page.drawImage(img, {
                    x: 0,
                    y: 0,
                    width: img.width,
                    height: img.height,
                });

                processedBuffer = Buffer.from(await imagePDF.save());
            } else {
                fileName = `${timestamp}_${randomString}.pdf`;
                processedBuffer = buffer;
            }
        } else {
            return { success: false, error: "Tipe file tidak valid" };
        }

        const fileSizeInMB = processedBuffer.length / (1024 * 1024);

        if (fileSizeInMB > maxSizeInMB) {
            return {
                success: false,
                error: `File terlalu besar setelah kompresi: ${fileSizeInMB.toFixed(2)}MB`,
            };
        }

        return {
            success: true,
            fileName: fileName,
            fileBuffer: processedBuffer,
            originalName: file.name,
        };
    } catch (err) {
        console.error("Error processing file:", err);
        return { success: false, error: "Gagal memproses file" };
    }
}

async function saveFileToStorage(
    fileBuffer: Buffer,
    fileName: string,
    username: string,
    documentType: string,
): Promise<string> {
    const storageDir = path.join(
        process.cwd(),
        "public",
        "storage",
        username,
        documentType,
    );
    await ensureDirectoryExists(storageDir);

    const filePath = path.join(storageDir, fileName);
    await fs.writeFile(filePath, fileBuffer);
    return `/storage/${username}/${documentType}/${fileName}`;
}

interface ValidationResult {
    valid: boolean;
    error?: string;
}

async function validateFile(
    file: File,
    type: "image" | "document",
): Promise<ValidationResult> {
    const maxSize = type === "image" ? 10 * 1024 * 1024 : 10 * 1024 * 1024;

    if (file.size > maxSize) {
        return {
            valid: false,
            error: `Ukuran file terlalu besar. Maksimal ${maxSize / 1024 / 1024}MB`,
        };
    }

    const allowedImageTypes = [
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
        "image/gif",
        "image/bmp",
        "image/tiff",
    ];

    const allowedDocumentTypes = [
        "application/pdf",
        "application/msword",
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        "image/jpeg",
        "image/jpg",
        "image/png",
        "image/webp",
    ];

    if (type === "image" && !allowedImageTypes.includes(file.type)) {
        return {
            valid: false,
            error:
                "Hanya file gambar (JPEG, JPG, PNG, WebP, GIF, BMP, TIFF) yang diperbolehkan",
        };
    }

    if (type === "document" && !allowedDocumentTypes.includes(file.type)) {
        return {
            valid: false,
            error: "Hanya file PDF, DOC, DOCX, dan gambar yang diperbolehkan",
        };
    }

    return { valid: true };
}

interface CreateResult {
    success: boolean;
    message: string;
    errors?: Record<string, string>;
}

async function createPsikolog(formData: FormData): Promise<CreateResult> {
    "use server";

    const name = formData.get("name") as string;
    const username = formData.get("username") as string;
    const email = formData.get("email") as string;
    const password = formData.get("password") as string;

    const gender = formData.get("gender") as string || null;
    const telepone = formData.get("telepone") as string || null;
    const tanggalLahir = formData.get("tanggalLahir") as string || null;
    const pendidikan = formData.get("pendidikan") as string || null;
    const jurusan = formData.get("jurusan") as string || null;
    const bidang = formData.get("bidang") as string || null;

    const fotoProfil = formData.get("fotoProfil") as File | null;
    const fotoSIPP = formData.get("fotoSIPP") as File | null;

    const errors: Record<string, string> = {};
    if (!name) errors.name = "Nama lengkap harus diisi";
    if (!username) errors.username = "Username harus diisi";
    if (!email) errors.email = "Email harus diisi";
    if (!password) errors.password = "Password harus diisi";
    if (password && password.length < 6) errors.password = "Password minimal 6 karakter";

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        errors.email = "Format email tidak valid";
    }

    if (Object.keys(errors).length > 0) {
        return { success: false, message: "Validasi gagal", errors };
    }

    const existingEmail = await db
        .select()
        .from(users)
        .where(and(eq(users.email, email), eq(users.isDeleted, false)))
        .limit(1);

    if (existingEmail.length > 0) {
        errors.email = "Email sudah terdaftar";
        return { success: false, message: "Email sudah terdaftar", errors };
    }

    const existingUsername = await db
        .select()
        .from(users)
        .where(and(eq(users.username, username), eq(users.isDeleted, false)))
        .limit(1);

    if (existingUsername.length > 0) {
        errors.username = "Username sudah terdaftar";
        return { success: false, message: "Username sudah terdaftar", errors };
    }

    let fotoProfilResult: { fileName: string; buffer: Buffer; originalName: string } | null = null;
    let fotoSIPPResult: { fileName: string; buffer: Buffer; originalName: string } | null = null;
    let dokumenSIPP: string | null = null;

    try {
        const accountId = await generateUUID();
        const createdAt = new Date();

        if (fotoProfil && fotoProfil.size > 0) {
            const validation = await validateFile(fotoProfil, "image");
            if (!validation.valid) {
                errors.fotoProfil = validation.error!;
                return { success: false, message: validation.error!, errors };
            }

            const result = await processAndCompressImage(fotoProfil, "image", 1);
            if (result.success && result.fileName && result.fileBuffer) {
                fotoProfilResult = {
                    fileName: result.fileName,
                    buffer: result.fileBuffer,
                    originalName: result.originalName || fotoProfil.name,
                };
            } else {
                errors.fotoProfil = result.error || "Gagal memproses foto profil";
                return { success: false, message: errors.fotoProfil, errors };
            }
        }

        if (fotoSIPP && fotoSIPP.size > 0) {
            const validation = await validateFile(fotoSIPP, "document");
            if (!validation.valid) {
                errors.fotoSIPP = validation.error!;
                return { success: false, message: validation.error!, errors };
            }

            const result = await processAndCompressImage(fotoSIPP, "document", 5);
            if (result.success && result.fileName && result.fileBuffer) {
                fotoSIPPResult = {
                    fileName: result.fileName,
                    buffer: result.fileBuffer,
                    originalName: result.originalName || fotoSIPP.name,
                };
            } else {
                errors.fotoSIPP = result.error || "Gagal memproses foto SIPP";
                return { success: false, message: errors.fotoSIPP, errors };
            }
        }

        await db.transaction(async (tx) => {
            let fotoProfilPath: string | null = null;
            let fotoSIPPPath: string | null = null;

            if (fotoProfilResult) {
                fotoProfilPath = await saveFileToStorage(
                    fotoProfilResult.buffer,
                    fotoProfilResult.fileName,
                    username,
                    "image",
                );
            }

            if (fotoSIPPResult) {
                fotoSIPPPath = await saveFileToStorage(
                    fotoSIPPResult.buffer,
                    fotoSIPPResult.fileName,
                    username,
                    "dokumen",
                );
                dokumenSIPP = fotoSIPPPath;
            }

            // Insert ke tabel users
            await tx.insert(users).values({
                id: accountId,
                name: name,
                username: username,
                email: email,
                password: await bcrypt.hash(password, 10),
                role: "psikolog",
                isDeleted: false,
                isVerified: false,
                image: fotoProfilPath,
                createdAt: createdAt,
                updatedAt: createdAt,
            });

            await tx.insert(psikolog).values({
                user_id: accountId,
                fullname: name,
                gender: gender,
                email: email,
                telepone: telepone,
                tanggal_lahir: tanggalLahir,
                pendidikan: pendidikan,
                jurusan: jurusan,
                keahlian_lain: [],
                bidang: bidang,
                profesi: "Psikolog",
                jadwal: [],
                storage: dokumenSIPP ? { sipp: dokumenSIPP } : {},
                status: false,
                createdAt: createdAt,
                updatedAt: createdAt,
            });
        });

        revalidatePath("/superadmin/account/psikolog/create");
        return {
            success: true,
            message: "Akun psikolog berhasil dibuat",
        };

    } catch (error) {
        console.error("Error saat membuat akun psikolog:", error);
        try {
            const storagePath = path.join(process.cwd(), "public", "storage", username);
            await fs.rm(storagePath, { recursive: true, force: true });
        } catch (cleanupError) {
            console.error(`Gagal cleanup storage ${username}:`, cleanupError);
        }

        return {
            success: false,
            message: "Terjadi kesalahan saat membuat akun",
            errors: { general: "Terjadi kesalahan server" }
        };
    }
}

export default async function PsikologCreateServer() {
    return <PsikologCreateClient createAction={createPsikolog} />;
}