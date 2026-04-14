import MinatBakatRuleClient from ".";
import { db } from "@/db";
import { rules } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { cache } from "react"

interface TypeData {
    id: string;
    status: boolean | null;
    lockscreen: boolean;
    leavingpage: string;
    voucher: boolean;
    cs?: string | null;
    oncam: boolean;
    timer?: string | null
}

const getPsikotesRule = cache(async (): Promise<TypeData[]> => {
    try {
        const rawData = await db
            .select({
                id: rules.id,
                psikotesId: rules.psikotesId,
                rules: rules.rules,
                status: rules.status,
            })
            .from(rules)
            .where(
                and(
                    eq(rules.delete, false),
                    eq(rules.psikotesId, "TestMinatBakat-4D696E617442616B6174")
                )
            )
            .orderBy(desc(rules.updatedAt));

        const result: TypeData[] = rawData
            .map((item) => {
                let ruleData: any = null;

                if (item.rules) {
                    if (typeof item.rules === "string") {
                        try {
                            ruleData = JSON.parse(item.rules);
                        } catch {
                            ruleData = null;
                        }
                    } else {
                        ruleData = item.rules;
                    }
                }

                if (!ruleData) {
                    return {
                        id: item.id,
                        psikotesId: item.psikotesId,
                        status: item.status,
                        lockscreen: false,
                        leavingpage: "0",
                        voucher: false,
                        cs: null,
                        oncam: false,
                        timer: null,
                    };
                }

                return {
                    id: item.id,
                    psikotesId: item.psikotesId,
                    status: item.status,
                    lockscreen: ruleData.lockscreen ?? false,
                    leavingpage: ruleData.leavingpage ?? "0",
                    voucher: ruleData.voucher ?? false,
                    cs: ruleData.cs ?? null,
                    oncam: ruleData.oncam ?? false,
                    timer: ruleData.timer ?? null,
                };
            });

        return result;
    } catch (err) {
        console.error("Error fetching psikotes rule:", err);
        return [];
    }
});

async function UpdateStatusAction(formData: FormData) {
    "use server";

    const id = formData.get("id") as string;
    const status = formData.get("status") as string;

    if (!id) {
        return { success: false, message: "ID Psikotes tidak ditemukan" };
    }

    try {
        const newStatus = status === "true";

        const ruleData = await db
            .select({
                psikotesId: rules.psikotesId
            })
            .from(rules)
            .where(eq(rules.id, id))
            .limit(1);

        if (!ruleData.length) {
            return { success: false, message: "Rule tidak ditemukan" };
        }

        const psikotesId = ruleData[0].psikotesId;

        if (newStatus) {
            await db
                .update(rules)
                .set({
                    status: false,
                    updatedAt: new Date()
                })
                .where(eq(rules.psikotesId, psikotesId));
        }

        await db
            .update(rules)
            .set({
                status: newStatus,
                updatedAt: new Date()
            })
            .where(eq(rules.id, id));

        return {
            success: true,
            message: "Status berhasil diperbarui",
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
        return { success: false, message: "ID Psikotes tidak ditemukan" };
    }

    try {
        await db
            .update(rules)
            .set({
                status: false,
                delete: true,
                updatedAt: new Date()
            })
            .where(eq(rules.id, id));

        return { success: true, message: "Data berhasil dihapus" };

    } catch (error) {
        console.error("Database query error:", error);
        return { success: false, message: "Internal server error" };
    }
}

export default async function MinatBakatRuleServer() {
    const rulesData = await getPsikotesRule();

    return (
        <MinatBakatRuleClient
            initialData={rulesData}
            UpdateStatusAction={UpdateStatusAction}
            DeleteAction={DeleteAction}
        />
    );
}