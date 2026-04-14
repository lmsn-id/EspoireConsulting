import { db } from "@/db";
import { eq, and, gt } from "drizzle-orm";
import { rules } from "@/db/schema";
import { cache } from "react";
import { papikostickResults, vouchers } from "@/db/schema";
import { revalidatePath } from "next/cache";
import PapiKostickClient from ".";
import { psikotesList } from "@/lib/psikotes";
import { auth } from "@/lib/auth/auth";
import type {
    PapiKostickRule,
    PapiKostickAnswerItem,
    PapiKostickSubmitResult,
    PapiKostickDeviceInfo
} from "@/types/papikostick";
import crypto from "crypto"
import { redirect } from "next/navigation";

async function generateId() {
    return crypto.randomBytes(4).toString("hex");
}

async function generateSessionId() {
    return crypto.randomBytes(8).toString("hex");
}

const PSIKOTES_ID = "PapiKostick-506170694B6F737469636B";
const PSIKOTES_NAME = "Tes Kepribadian";

interface RuleData {
    lockscreen?: boolean;
    leavingpage?: string;
    voucher?: boolean;
    cs?: string | null;
    oncam?: boolean;
    timer?: string | null;
}


const getPsikotesRule = cache(async (): Promise<PapiKostickRule[]> => {
    try {
        const query = await db
            .select({
                id: rules.id,
                psikotesId: rules.psikotesId,
                rules: rules.rules,
            })
            .from(rules)
            .where(
                and(
                    eq(rules.delete, false),
                    eq(rules.status, true),
                    eq(rules.psikotesId, PSIKOTES_ID)
                )
            );

        const result: PapiKostickRule[] = query.map((item) => {
            let ruleData: RuleData | null = null;

            if (item.rules) {
                if (typeof item.rules === "string") {
                    try {
                        ruleData = JSON.parse(item.rules) as RuleData;
                    } catch {
                        ruleData = null;
                    }
                } else {
                    ruleData = item.rules as RuleData;
                }
            }

            return {
                id: item.id,
                lockscreen: ruleData?.lockscreen ?? false,
                leavingpage: ruleData?.leavingpage ?? "0",
                voucher: ruleData?.voucher ?? false,
                cs: ruleData?.cs ?? null,
                oncam: ruleData?.oncam ?? false,
                timer: ruleData?.timer ?? null,
            };
        });

        return result;
    } catch (err) {
        console.error("Error fetching psikotes rule:", err);
        return [];
    }
});

// Interface untuk data voucher
interface VoucherPsikotesStatus {
    id: string;
    name: string;
    used: boolean;
    usedAt: string | null;
    userId?: string;
    sessionId?: string;
    route?: string;
}

// Fungsi untuk mendapatkan data voucher berdasarkan code dari URL
async function getVoucherData(code: string) {
    try {
        const voucher = await db.query.vouchers.findFirst({
            where: and(
                eq(vouchers.code, code),
                gt(vouchers.expiresAt, new Date())
            )
        });

        if (!voucher) return null;

        // Parse psikotesId JSON
        const psikotesIds = typeof voucher.psikotesId === 'string'
            ? JSON.parse(voucher.psikotesId)
            : voucher.psikotesId as string[];

        // Parse status JSON
        let statusData: VoucherPsikotesStatus[] = [];
        if (typeof voucher.status === 'string') {
            try {
                statusData = JSON.parse(voucher.status);
            } catch (e) {
                console.error('Error parsing status JSON:', e);
                statusData = [];
            }
        } else {
            statusData = voucher.status as VoucherPsikotesStatus[];
        }

        // Enrich status dengan route dari psikotesList
        const enrichedStatus: VoucherPsikotesStatus[] = statusData.map((s: any) => {
            const psikotes = psikotesList.find(p => p.id === s.id);
            return {
                ...s,
                route: psikotes?.route
            };
        });

        return {
            code: voucher.code,
            psikotesIds,
            status: enrichedStatus,
            expiresAt: voucher.expiresAt,
            category: voucher.category,
            timeline: voucher.timeline
        };
    } catch (error) {
        console.error('Error getting voucher data:', error);
        return null;
    }
}

// Fungsi untuk mengecek apakah user sudah memiliki progress
async function getExistingProgress(userId: string, sessionId: string) {
    try {
        const existing = await db.query.papikostickResults.findFirst({
            where: and(
                eq(papikostickResults.userId, userId),
                eq(papikostickResults.sessionId, sessionId),
                eq(papikostickResults.psikotesId, PSIKOTES_ID),
                eq(papikostickResults.status, 'in_progress')
            )
        });
        return existing;
    } catch (error) {
        console.error('Error checking existing progress:', error);
        return null;
    }
}

// Fungsi untuk mendapatkan tes selanjutnya yang belum digunakan
async function getNextAvailableTest(code: string) {
    try {
        const voucherData = await getVoucherData(code);

        if (!voucherData) return null;

        // Cari tes yang belum digunakan dan bukan tes saat ini
        const nextTest = voucherData.status.find((s: any) =>
            !s.used && s.id !== PSIKOTES_ID
        );

        if (nextTest && nextTest.route) {
            return {
                id: nextTest.id,
                name: nextTest.name,
                route: nextTest.route,
                message: `Anda memiliki akses ke ${nextTest.name} dengan voucher yang sama`
            };
        }

        return null;
    } catch (error) {
        console.error('Error getting next available test:', error);
        return null;
    }
}

async function saveTestResults(
    userId: string,
    sessionId: string,
    answers: PapiKostickAnswerItem[],
    timeSpent: number | null,
    deviceInfo: PapiKostickDeviceInfo,
    voucherCode?: string | null
): Promise<PapiKostickSubmitResult> {
    "use server";
    try {
        // Cek apakah sudah ada data dengan userId dan sessionId yang sama
        const existingResult = await db.query.papikostickResults.findFirst({
            where: and(
                eq(papikostickResults.userId, userId),
                eq(papikostickResults.sessionId, sessionId),
                eq(papikostickResults.psikotesId, PSIKOTES_ID)
            )
        });

        const id = await generateId();

        if (existingResult) {
            await db.update(papikostickResults)
                .set({
                    answers: JSON.stringify(answers),
                    completedAt: new Date(),
                    timeSpent,
                    deviceInfo,
                    status: 'correct',
                    updatedAt: new Date(),
                    ...(voucherCode && { voucherCode, voucherClaimed: true })
                })
                .where(and(
                    eq(papikostickResults.userId, userId),
                    eq(papikostickResults.sessionId, sessionId),
                    eq(papikostickResults.psikotesId, PSIKOTES_ID)
                ));

            if (voucherCode) {
                const updateResult = await updateVoucherUsage(voucherCode, userId, sessionId);
                console.log('Voucher update result (existing):', updateResult);
            }

            const nextTest = voucherCode ? await getNextAvailableTest(voucherCode) : null;

            return {
                success: true,
                message: 'Test results updated successfully',
                nextTest: nextTest || undefined
            };
        } else {
            const [result] = await db.insert(papikostickResults).values({
                id: id,
                sessionId,
                userId,
                answers: JSON.stringify(answers),
                completedAt: new Date(),
                timeSpent,
                deviceInfo,
                status: 'correct',
                psikotesId: PSIKOTES_ID,
                ...(voucherCode && { voucherCode, voucherClaimed: true })
            }).$returningId();

            if (voucherCode) {
                const updateResult = await updateVoucherUsage(voucherCode, userId, sessionId);
                console.log('Voucher update result (new):', updateResult);
            }

            revalidatePath('/psikotes/tes-kepribadian');

            const nextTest = voucherCode ? await getNextAvailableTest(voucherCode) : null;

            return {
                success: true,
                message: 'Test results saved successfully',
                nextTest: nextTest || undefined
            };
        }

    } catch (error) {
        console.error('Error saving test results:', error);
        return {
            success: false,
            message: 'Failed to save test results'
        };
    }
}

async function updateVoucherUsage(voucherCode: string, userId: string, sessionId: string) {
    try {
        console.log('Updating voucher usage:', { voucherCode, userId, sessionId, PSIKOTES_ID });

        const voucher = await db.query.vouchers.findFirst({
            where: eq(vouchers.code, voucherCode)
        });

        if (!voucher) {
            console.log('Voucher not found:', voucherCode);
            return { success: false, message: 'Voucher not found' };
        }

        console.log('Voucher found:', voucher);

        let statusData: VoucherPsikotesStatus[] = [];
        if (typeof voucher.status === 'string') {
            try {
                statusData = JSON.parse(voucher.status);
            } catch (e) {
                console.error('Error parsing status JSON:', e);
                statusData = [];
            }
        } else {
            statusData = voucher.status as VoucherPsikotesStatus[];
        }

        console.log('Current status:', statusData);

        const updatedStatus = statusData.map((s: any) => {
            if (s.id === PSIKOTES_ID) {
                return {
                    id: s.id,
                    name: s.name,
                    used: true,
                    usedAt: new Date().toISOString(),
                    userId: userId,
                    sessionId: sessionId
                };
            }
            return {
                id: s.id,
                name: s.name,
                used: s.used || false,
                usedAt: s.usedAt || null,
                ...(s.userId && { userId: s.userId }),
                ...(s.sessionId && { sessionId: s.sessionId })
            };
        });

        console.log('Updated status:', updatedStatus);

        await db.update(vouchers)
            .set({
                status: updatedStatus
            })
            .where(eq(vouchers.code, voucherCode));

        console.log('Voucher updated successfully');

        // Verifikasi update
        const updatedVoucher = await db.query.vouchers.findFirst({
            where: eq(vouchers.code, voucherCode)
        });
        console.log('Updated voucher:', updatedVoucher);

        return { success: true, message: 'Voucher updated successfully' };

    } catch (error) {
        console.error('Error updating voucher usage:', error);
        return { success: false, message: 'Error updating voucher' };
    }
}

export async function validateVoucherFromUrl(
    code: string,
    userId: string,
    sessionId: string
): Promise<{
    valid: boolean;
    message: string;
    canProceed: boolean;
    voucherName?: string;
    existingProgress?: any;
    nextTests?: Array<{ id: string; name: string; route: string }>;
}> {
    "use server";
    try {
        // Cek apakah ada progress yang belum selesai
        const existingProgress = await getExistingProgress(userId, sessionId);

        if (existingProgress) {
            return {
                valid: true,
                message: "Melanjutkan tes yang belum selesai",
                canProceed: true,
                existingProgress
            };
        }

        // Validasi voucher
        const voucherData = await getVoucherData(code);

        if (!voucherData) {
            return {
                valid: false,
                message: "Voucher tidak valid atau sudah expired",
                canProceed: false
            };
        }

        // Cek apakah psikotes ini termasuk dalam voucher
        const isIncluded = voucherData.psikotesIds.includes(PSIKOTES_ID);
        if (!isIncluded) {
            return {
                valid: false,
                message: "Voucher tidak berlaku untuk tes ini",
                canProceed: false
            };
        }

        // Cek status penggunaan untuk psikotes ini
        const psikotesStatus = voucherData.status.find((s: any) => s.id === PSIKOTES_ID);

        if (psikotesStatus?.used) {
            return {
                valid: false,
                message: `Voucher sudah digunakan untuk ${psikotesStatus.name}`,
                canProceed: false,
                voucherName: psikotesStatus.name
            };
        }

        const otherTests = voucherData.status
            .filter((s: any) => s.id !== PSIKOTES_ID && !s.used && s.route)
            .map((s: any) => ({
                id: s.id,
                name: s.name,
                route: s.route as string
            }));

        return {
            valid: true,
            message: `Voucher valid untuk ${psikotesStatus?.name || 'tes ini'}`,
            canProceed: true,
            voucherName: psikotesStatus?.name,
            nextTests: otherTests.length > 0 ? otherTests : undefined
        };

    } catch (error) {
        console.error('Error validating voucher from URL:', error);
        return {
            valid: false,
            message: "Terjadi kesalahan saat validasi voucher",
            canProceed: false
        };
    }
}

export async function claimVoucherFromUrl(
    code: string,
    userId: string,
    sessionId: string
): Promise<{ success: boolean; message: string }> {
    "use server";
    try {
        await db.update(papikostickResults)
            .set({
                voucherClaimed: true,
                voucherCode: code
            })
            .where(and(
                eq(papikostickResults.userId, userId),
                eq(papikostickResults.sessionId, sessionId),
                eq(papikostickResults.psikotesId, PSIKOTES_ID)
            ));

        return {
            success: true,
            message: "Voucher berhasil diklaim"
        };

    } catch (error) {
        console.error('Error claiming voucher from URL:', error);
        return {
            success: false,
            message: "Gagal mengklaim voucher"
        };
    }
}

export default async function PapiKostickServer({ searchParams }: { searchParams: Promise<{ code?: string }> }) {
    const { code } = await searchParams;
    const rulesData = await getPsikotesRule();
    const session = await auth();
    if (!session) redirect("/auth/login")

    const userId = session.user.id;
    const sessionId = await generateSessionId();

    return (
        <PapiKostickClient
            rules={rulesData}
            saveTestResults={saveTestResults}
            validateVoucherCode={validateVoucherFromUrl}
            claimVoucher={claimVoucherFromUrl}
            urlVoucherCode={code}
            psikotesId={PSIKOTES_ID}
            psikotesName={PSIKOTES_NAME}
            userId={userId}
            sessionId={sessionId}
        />
    );
}