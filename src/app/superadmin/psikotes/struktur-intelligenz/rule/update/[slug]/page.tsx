import StrukturIntelligenzRuleUpdateClient from ".";
import { db } from "@/db";
import { rules } from "@/db/schema";
import { eq, and, desc } from "drizzle-orm";
import { cache } from "react";

interface TypeData {
    id: string;
    psikotesId: string;
    status: boolean | null;
    lockscreen: boolean;
    leavingpage: string;
    voucher: boolean;
    cs?: string | null;
    oncam: boolean;
    timer?: string | null;
}

interface RuleData {
    lockscreen: boolean;
    leavingpage: string;
    voucher: boolean;
    cs?: string;
    oncam: boolean;
    timer?: string | null;
}


const getPsikotesRule = cache(async (slug: string): Promise<TypeData | null> => {
    try {
        const query = await db
            .select({
                id: rules.id,
                psikotesId: rules.psikotesId,
                rules: rules.rules,
                status: rules.status,
            })
            .from(rules)
            .where(
                and(
                    eq(
                        rules.psikotesId,
                        "TestStrukturIntelligenz-537472756B747572496E74656C6C6967656E7A"
                    ),
                    eq(rules.id, slug)
                )
            )
            .limit(1);

        if (query.length === 0) {
            return null;
        }

        const item = query[0];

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
            psikotesId: item.psikotesId,
            status: item.status,
            lockscreen: ruleData?.lockscreen ?? false,
            leavingpage: ruleData?.leavingpage ?? "0",
            voucher: ruleData?.voucher ?? false,
            cs: ruleData?.cs ?? null,
            oncam: ruleData?.oncam ?? false,
            timer: ruleData?.timer ?? null,
        };
    } catch (err) {
        console.error("Error fetching psikotes rule:", err);
        return null;
    }
});


export default async function StrukturIntelligenzRuleUpdateServer({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const data = await getPsikotesRule(slug);

    if (!data) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="text-center">
                    <h1 className="text-2xl font-bold text-red-500">Data tidak ditemukan</h1>
                    <p className="text-gray-600 mt-2">Aturan psikotes yang Anda cari tidak ada</p>
                </div>
            </div>
        );
    }

    async function UpdatePsikotesRule(formData: FormData) {
        "use server";

        const psikotesId = formData.get("psikotesId") as string;
        const lockscreen = formData.get("lockscreen") === "true";
        const leavingpage = formData.get("leavingpage") as string;
        const voucher = formData.get("voucher") === "true";
        const cs = formData.get("cs") as string;
        const oncam = formData.get("oncam") === "true";
        const timer = formData.get("timer") as string;

        if (!slug || !psikotesId) {
            return {
                success: false,
                message: "ID tidak ditemukan",
            };
        }

        try {
            const existingRule = await db.query.rules.findFirst({
                where: eq(rules.id, slug)
            });

            if (!existingRule) {
                return {
                    success: false,
                    message: "Data aturan tidak ditemukan",
                };
            }

            const ruleData: RuleData = {
                lockscreen,
                leavingpage,
                voucher,
                oncam,
            };

            if (timer && timer.trim() !== "") {
                ruleData.timer = timer;
            }

            if (voucher && cs) {
                ruleData.cs = cs;
            }

            await db.update(rules)
                .set({
                    rules: ruleData,
                    updatedAt: new Date(),
                })
                .where(eq(rules.id, slug));

            return {
                success: true,
                message: "Aturan psikotes berhasil diupdate",
                redirect: `/superadmin/psikotes/struktur-intelligenz/rule`,
            };
        } catch (err) {
            console.error("Error updating psikotes rule:", err);
            return {
                success: false,
                message: "Gagal mengupdate aturan psikotes: " + (err instanceof Error ? err.message : "Unknown error")
            };
        }
    }
    return (
        <StrukturIntelligenzRuleUpdateClient initialData={data} UpdateServerAction={UpdatePsikotesRule} />
    )
}