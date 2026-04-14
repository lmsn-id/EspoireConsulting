import PsikotesStrukturIntelligenzVoucherClient from "./";
import { db } from "@/db";
import { vouchers } from "@/db/schema";
import { eq, desc } from "drizzle-orm";
import { psikotesList } from "@/lib/psikotes";
import { cache } from "react";

interface VoucherStatus {
    id: string;
    name: string;
    used: boolean;
    usedAt: string | null;
}

interface Voucher {
    id: string;
    code: string;
    psikotesId: string[];
    category: string;
    timeline: string;
    status: VoucherStatus[];
    expiresAt: Date;
    createdAt: Date;
}
interface Psikotes {
    id: string;
    name: string;
    description: string;
    route: string;
}

const IST_ID = "TestStrukturIntelligenz-537472756B747572496E74656C6C6967656E7A";

const getVouchers = cache(async (): Promise<Voucher[]> => {
    try {
        const query = await db
            .select({
                code: vouchers.code,
                psikotesId: vouchers.psikotesId,
                category: vouchers.category,
                timeline: vouchers.timeline,
                status: vouchers.status,
                expiresAt: vouchers.expiresAt,
                createdAt: vouchers.createdAt,
            })
            .from(vouchers)
            .orderBy(desc(vouchers.createdAt));

        // Parse dan filter data voucher (mirip dengan getPsikotesRule)
        const rawData = query;

        const result: Voucher[] = rawData
            .map((item) => {
                // Parse psikotesId - bisa string JSON atau sudah array
                let psikotesIds: string[] = [];
                if (item.psikotesId) {
                    if (typeof item.psikotesId === "string") {
                        try {
                            psikotesIds = JSON.parse(item.psikotesId);
                        } catch {
                            psikotesIds = [];
                        }
                    } else if (Array.isArray(item.psikotesId)) {
                        psikotesIds = item.psikotesId;
                    } else {
                        psikotesIds = [];
                    }
                }

                // Filter: hanya mengambil data yang mengandung IST_ID
                if (!psikotesIds.includes(IST_ID)) return null;

                // Parse status - bisa string JSON atau sudah array
                let statusData: any[] = [];
                if (item.status) {
                    if (typeof item.status === "string") {
                        try {
                            statusData = JSON.parse(item.status);
                        } catch {
                            statusData = [];
                        }
                    } else if (Array.isArray(item.status)) {
                        statusData = item.status;
                    } else {
                        statusData = [];
                    }
                }

                // Filter status hanya untuk psikotesId yang termasuk dalam voucher
                const filteredStatus = statusData
                    .filter((s: any) => psikotesIds.includes(s.id))
                    .map((s: any) => ({
                        id: s.id,
                        name: s.name,
                        used: s.used || false,
                        usedAt: s.usedAt || null
                    }));

                // Hanya return voucher yang memiliki status valid
                if (filteredStatus.length === 0) return null;

                return {
                    id: item.code,
                    code: item.code,
                    psikotesId: psikotesIds,
                    category: item.category,
                    timeline: item.timeline,
                    status: filteredStatus,
                    expiresAt: item.expiresAt ? new Date(item.expiresAt) : new Date(),
                    createdAt: item.createdAt ? new Date(item.createdAt) : new Date(),
                };
            })
            .filter((voucher): voucher is Voucher => voucher !== null);

        return result;

    } catch (err) {
        console.error("Error fetching vouchers:", err);
        return [];
    }
});

async function HardDeleteAction(formData: FormData) {
    "use server";

    const code = formData.get("code") as string;

    if (!code) {
        return { success: false, message: "Kode Voucher tidak ditemukan" };
    }

    try {
        await db
            .delete(vouchers)
            .where(eq(vouchers.code, code));

        return {
            success: true,
            message: "Voucher berhasil dihapus permanen"
        };

    } catch (error) {
        console.error("Database query error:", error);
        return {
            success: false,
            message: "Gagal menghapus voucher: " + (error instanceof Error ? error.message : "Unknown error")
        };
    }
}

export default async function PsikotesStrukturIntelligenzVoucherServer() {
    const vouchersData = await getVouchers();

    return (
        <PsikotesStrukturIntelligenzVoucherClient
            vouchers={vouchersData}
            psikotesList={psikotesList}
            HardDeleteAction={HardDeleteAction}
        />
    );
}