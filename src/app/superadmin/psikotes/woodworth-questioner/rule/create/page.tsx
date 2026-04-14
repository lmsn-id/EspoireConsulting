import WoodworthQuestionerRuleCreateClient from ".";
import { db } from "@/db/";
import { rules } from "@/db/schema";
import crypto from "crypto";
import { eq } from "drizzle-orm";

async function generateId() {
    return crypto.randomBytes(4).toString("hex");
}

interface RuleData {
    lockscreen: boolean;
    leavingpage: string;
    voucher: boolean;
    cs?: string;
    oncam: boolean;
    timer?: string | null;
}

async function CreatePsikotesRule(formData: FormData) {
    "use server";
    const lockscreen = formData.get("lockscreen") === "true";
    const leavingpage = formData.get("leavingpage") as string;
    const voucher = formData.get("voucher") === "true";
    const cs = formData.get("cs") as string;
    const oncam = formData.get("oncam") === "true";
    const timer = formData.get("timer") as string;

    try {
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

        await db.insert(rules).values({
            id: await generateId(),
            psikotesId: "WoodworthQuestioner-576F6F64776F7274685175657374696F6E6572",
            rules: ruleData,
            status: false,
            delete: false,
            createdAt: new Date(),
            updatedAt: new Date(),
        })

        return {
            success: true,
            message: "Aturan psikotes berhasil disimpan",
            redirect: `/superadmin/psikotes/woodworth-questioner/rule/`,
        };
    } catch (err) {
        console.error("Error creating psikotes rule:", err);
        return {
            success: false,
            message: "Gagal menyimpan aturan psikotes: " + (err instanceof Error ? err.message : "Unknown error")
        };
    }
}

export default async function WoodworthQuestionerRuleCreateServer() {
    return (
        <WoodworthQuestionerRuleCreateClient
            CreateAction={CreatePsikotesRule}
        />
    );
}