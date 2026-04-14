import StrukturIntelligenzRuleTrashClient from ".";
import { db } from "@/db";
import { rules } from "@/db/schema";
import { eq, desc, and } from "drizzle-orm";
import { cache } from "react"

interface RuleJSON {
    lockscreen?: boolean;
    leavingpage?: string;
    voucher?: boolean;
    cs?: string | null;
    oncam?: boolean;
    timer?: string | null;
}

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
                    eq(
                        rules.psikotesId,
                        "TestStrukturIntelligenz-537472756B747572496E74656C6C6967656E7A"
                    )
                )
            )
            .orderBy(desc(rules.updatedAt));

        const result: TypeData[] = rawData.map((item) => {
            let ruleData: RuleJSON | null = null;

            if (item.rules) {
                if (typeof item.rules === "string") {
                    try {
                        ruleData = JSON.parse(item.rules) as RuleJSON;
                    } catch {
                        ruleData = null;
                    }
                } else {
                    ruleData = item.rules as RuleJSON;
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

export default async function StrukturIntelligenzRuleTrashServer() {
    const data = await getPsikotesRule();

    return (
        <StrukturIntelligenzRuleTrashClient initialData={data} RestoreAction={Restore} HardDeleteAction={HardDelete} />
    )
}