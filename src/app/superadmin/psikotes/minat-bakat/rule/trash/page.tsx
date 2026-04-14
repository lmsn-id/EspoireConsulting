import MinatBakatRuleTrashClient from ".";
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
                    eq(rules.delete, true),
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

async function Restore(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    if (!id) {
        return { success: false, message: "Data tidak valid" };
    }

    try {
        await db.update(rules).set({ delete: false, updatedAt: new Date() }).where(eq(rules.id, id));
        return { success: true, message: "Data berhasil dikembalikan" };
    } catch (err) {
        console.log(err);
        return { success: false, message: "Gagal mengembalikan data" };
    }
}

async function HardDelete(formData: FormData) {
    "use server";
    const id = formData.get("id") as string;
    if (!id) {
        return { success: false, message: "Data tidak valid" };
    }

    try {
        await db.delete(rules).where(eq(rules.id, id));
        return { success: true, message: "Data berhasil dihapus" };
    } catch (err) {
        console.log(err);
        return { success: false, message: "Gagal menghapus data" };
    }
}

export default async function MinatBakatRuleTrashServer() {
    const data = await getPsikotesRule();

    return (
        <MinatBakatRuleTrashClient initialData={data} RestoreAction={Restore} HardDeleteAction={HardDelete} />
    )
}