import CreateVoucherClient from "./";
import { db } from "@/db";
import { vouchers } from "@/db/schema";
import crypto from "crypto";
import { eq } from "drizzle-orm";
import { psikotesList } from "@/lib/psikotes";

function generateVoucherCode(): string {
    const randomPart = crypto.randomBytes(6).toString('hex').toUpperCase();
    const formatted = randomPart.match(/.{1,4}/g)?.join('-') || randomPart;
    return `VCH-${formatted}`;
}

function calculateExpiryTime(): Date {
    const expiryDate = new Date();
    expiryDate.setDate(expiryDate.getDate() + 1);
    return expiryDate;
}

async function createVoucherAction(formData: FormData) {
    "use server";

    const selectedPsikotes = formData.get("selectedPsikotes") as string;

    if (!selectedPsikotes) {
        return {
            success: false,
            message: "Pilih minimal satu psikotes",
        };
    }

    try {
        let psikotesIds: string[] = [];

        try {
            const parsed = JSON.parse(selectedPsikotes);
            psikotesIds = Array.isArray(parsed) ? parsed : [parsed];
        } catch {
            psikotesIds = selectedPsikotes.split(',').map(id => id.trim());
        }
        const selectedPsikotesDetails = psikotesList.filter(p =>
            psikotesIds.includes(p.id)
        );

        if (selectedPsikotesDetails.length === 0) {
            return {
                success: false,
                message: "Tidak ada psikotes valid yang dipilih",
            };
        }

        let code = generateVoucherCode();
        let isUnique = false;

        while (!isUnique) {
            const existing = await db.query.vouchers.findFirst({
                where: eq(vouchers.code, code)
            });

            if (!existing) {
                isUnique = true;
            } else {
                code = generateVoucherCode();
            }
        }

        const expiresAt = calculateExpiryTime();

        const initialStatus = selectedPsikotesDetails.map(p => ({
            id: p.id,
            name: p.name,
            used: false,
            usedAt: null
        }));

        await db.insert(vouchers).values({
            code,
            psikotesId: psikotesIds, // Array of IDs
            category: "Harian",
            timeline: "WIB",
            status: initialStatus,
            expiresAt,
            createdAt: new Date(),
        });

        return {
            success: true,
            message: "Voucher berhasil dibuat",
            redirect: "/superadmin/psikotes/woodworth-questioner/voucher/",
            data: {
                code,
                expiresAt: expiresAt.toLocaleString('id-ID', {
                    timeZone: 'Asia/Jakarta',
                    dateStyle: 'full',
                    timeStyle: 'long'
                }),
                psikotesCount: selectedPsikotesDetails.length,
                psikotesNames: selectedPsikotesDetails.map(p => p.name).join(', ')
            }
        };

    } catch (err) {
        console.error("Error creating voucher:", err);
        return {
            success: false,
            message: "Gagal membuat voucher: " + (err instanceof Error ? err.message : "Unknown error")
        };
    }
}

export default async function CreateVoucherPage() {
    return (
        <CreateVoucherClient
            createVoucherAction={createVoucherAction}
            psikotesList={psikotesList}
        />
    );
}