import PsikologRegisterClient from "./";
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
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Espoire Consulting | Register Psikolog",
  description: "Espoire Consulting",
};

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

    const originalExt = path.extname(file.name);
    const originalName = file.name;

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
        fileName = `${timestamp}_${randomString}${originalExt || '.pdf'}`;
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

    console.log(
      `✅ File ${type} berhasil diproses di memory: ${fileSizeInMB.toFixed(2)}MB`,
    );
    return {
      success: true,
      fileName: fileName,
      fileBuffer: processedBuffer,
      originalName: originalName,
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

interface RegisterResult {
  success: boolean;
  message: string;
  redirect?: string;
}

async function RegisterPsikolog(formData: FormData): Promise<RegisterResult> {
  "use server";

  const fullname = formData.get("namaLengkap") as string;
  const email = formData.get("email") as string;
  const gender = formData.get("gender") as string;
  const telepone = formData.get("noTelepon") as string;
  const tanggalLahir = formData.get("tanggalLahir") as string;
  const pendidikan = formData.get("pendidikan") as string;
  const jurusan = formData.get("jurusan") as string;
  const keahlianLain = formData.get("keahlianLain") as string;
  const bidangKeahlian = formData.get("bidangKeahlian") as string;
  const username = formData.get("username") as string;
  const password = formData.get("password") as string;
  const is_married = formData.get("is_married") as string; // Tambahan
  const fotoProfil = formData.get("fotoProfil") as File | null;
  const fotoSIPP = formData.get("fotoSIPP") as File | null;
  const createdAt = new Date();

  const checkOnly = formData.get("checkOnly") === "true";

  if (checkOnly) {
    const existingAccount = await db
      .select()
      .from(users)
      .where(and(eq(users.email, email), eq(users.isDeleted, false)))
      .limit(1);

    if (existingAccount.length > 0) {
      return { success: false, message: "Email sudah terdaftar" };
    }

    const existingUsername = await db
      .select()
      .from(users)
      .where(and(eq(users.username, username), eq(users.isDeleted, false)))
      .limit(1);

    if (existingUsername.length > 0) {
      return { success: false, message: "Username sudah terdaftar" };
    }

    return { success: true, message: "Email dan username tersedia" };
  }

  let fotoProfilResult: { fileName: string; buffer: Buffer; originalName: string } | null = null;
  let fotoSIPPResult: { fileName: string; buffer: Buffer; originalName: string } | null = null;

  // Object untuk menyimpan path dokumen SIPP (hanya satu)
  let dokumenSIPP: string | null = null;

  try {
    const accountId = await generateUUID();

    const existingAccount = await db
      .select()
      .from(users)
      .where(and(eq(users.email, email), eq(users.isDeleted, false)))
      .limit(1);

    if (existingAccount.length > 0) {
      return { success: false, message: "Email sudah terdaftar" };
    }

    const existingUsername = await db
      .select()
      .from(users)
      .where(and(eq(users.username, username), eq(users.isDeleted, false)))
      .limit(1);

    if (existingUsername.length > 0) {
      return { success: false, message: "Username sudah terdaftar" };
    }

    // Validasi is_married
    if (!is_married) {
      return { success: false, message: "Status pernikahan wajib dipilih" };
    }

    // Proses Foto Profil
    if (fotoProfil && fotoProfil.size > 0) {
      const validation = await validateFile(fotoProfil, "image");
      if (!validation.valid) {
        return { success: false, message: validation.error! };
      }

      const result = await processAndCompressImage(fotoProfil, "image", 1);

      if (result.success && result.fileName && result.fileBuffer) {
        fotoProfilResult = {
          fileName: result.fileName,
          buffer: result.fileBuffer,
          originalName: result.originalName || fotoProfil.name,
        };
        console.log(`✅ Foto profil berhasil diproses di memory`);
      } else {
        return {
          success: false,
          message:
            "Gagal memproses foto profil: " + (result.error || "Unknown error"),
        };
      }
    }

    // Proses Foto SIPP
    if (fotoSIPP && fotoSIPP.size > 0) {
      const validation = await validateFile(fotoSIPP, "document");
      if (!validation.valid) {
        return { success: false, message: validation.error! };
      }

      const result = await processAndCompressImage(fotoSIPP, "document", 5);

      if (result.success && result.fileName && result.fileBuffer) {
        fotoSIPPResult = {
          fileName: result.fileName,
          buffer: result.fileBuffer,
          originalName: result.originalName || fotoSIPP.name,
        };
        console.log(`✅ Dokumen SIPP berhasil diproses di memory`);
      } else {
        return {
          success: false,
          message:
            "Gagal memproses foto SIPP: " + (result.error || "Unknown error"),
        };
      }
    }

    await db.transaction(async (tx) => {
      let fotoProfilPath: string | null = null;
      let fotoSIPPPath: string | null = null;

      // Simpan foto profil
      if (fotoProfilResult) {
        fotoProfilPath = await saveFileToStorage(
          fotoProfilResult.buffer,
          fotoProfilResult.fileName,
          username,
          "image",
        );
        console.log(`💾 Foto profil disimpan ke storage: ${fotoProfilPath}`);
      }

      // Simpan dokumen SIPP
      if (fotoSIPPResult) {
        fotoSIPPPath = await saveFileToStorage(
          fotoSIPPResult.buffer,
          fotoSIPPResult.fileName,
          username,
          "dokumen",
        );
        console.log(`💾 Dokumen SIPP disimpan ke storage: ${fotoSIPPPath}`);

        // Simpan path SIPP sebagai string, bukan array
        dokumenSIPP = fotoSIPPPath;
      }

      // Insert ke tabel users - foto profil disimpan di kolom image
      await tx.insert(users).values({
        id: accountId,
        name: fullname,
        username: username,
        email: email,
        password: await bcrypt.hash(password, 10),
        role: "psikolog",
        isDeleted: false,
        isVerified: false,
        image: fotoProfilPath, // Foto profil disimpan di kolom image
        createdAt: createdAt,
        updatedAt: createdAt,
      });

      // Insert ke tabel psikolog - dokumen SIPP disimpan di kolom storage sebagai object dengan key "sipp"
      await tx.insert(psikolog).values({
        user_id: accountId,
        fullname: fullname,
        gender: gender,
        email: email,
        telepone: telepone,
        tanggal_lahir: tanggalLahir,
        pendidikan: pendidikan,
        jurusan: jurusan,
        keahlian_lain: keahlianLain ? JSON.parse(keahlianLain) : [],
        bidang: bidangKeahlian,
        profesi: "Psikolog",
        jadwal: [],
        is_married: is_married, // Tambahan
        storage: dokumenSIPP ? { sipp: dokumenSIPP } : {}, // Format: { "sipp": "/storage/username/dokumen/file.pdf" }
        status: false,
        createdAt: createdAt,
        updatedAt: createdAt,
      });
    });

    console.log(`🎉 Pendaftaran berhasil! Dokumen SIPP:`, dokumenSIPP);
    return {
      success: true,
      message: "Pendaftaran berhasil! Menunggu verifikasi admin.",
      redirect: "/auth/login",
    };
  } catch (error) {
    console.error("Error during registration:", error);

    // Cleanup jika terjadi error
    try {
      const storagePath = path.join(
        process.cwd(),
        "public",
        "storage",
        username,
      );
      await fs.rm(storagePath, { recursive: true, force: true });
      console.log(
        `🧹 Cleanup storage: ${username} (karena gagal transaction)`,
      );
    } catch (cleanupError) {
      console.error(`Gagal cleanup storage ${username}:`, cleanupError);
    }

    return {
      success: false,
      message: "Terjadi kesalahan saat mendaftar. Data tidak tersimpan.",
    };
  }
}

export default async function PsikologRegisterServer() {
  return <PsikologRegisterClient RegisterAction={RegisterPsikolog} />;
}