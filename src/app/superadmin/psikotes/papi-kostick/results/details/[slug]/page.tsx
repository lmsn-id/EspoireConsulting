import PapiKostickResultsDetailsClient from ".";
import { db } from "@/db";
import { papikostickResults, users, usersdata } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cache } from "react";

interface AnswerItem {
    id: number;
    answer: 'a' | 'b';
}

interface UserData {
    id: string;
    name: string | null;
    username: string | null;
    email: string | null;
}

interface UserDetailData {
    fullname: string | null;
    gender: string | null;
    phone: string | null;
    birthdate: string | null;
    address: string | null;
    work: string | null;
    is_married: string | null; // Tambahan
}

interface ResultData {
    id: string;
    userId: string | null;
    sessionId: string;
    psikotesId: string;
    answers: AnswerItem[];
    startedAt: Date;
    completedAt: Date | null;
    timeSpent: number | null;
    status: string;
    deviceInfo: any;
    voucherClaimed: boolean | null;
    voucherCode: string | null;
    createdAt: Date;
    updatedAt: Date;
    user?: UserData | null;
    userDetail?: UserDetailData | null;
}

const DetailDataPapiKostick = cache(async (slug: string) => {
    try {
        const result = await db
            .select({
                id: papikostickResults.id,
                userId: papikostickResults.userId,
                sessionId: papikostickResults.sessionId,
                psikotesId: papikostickResults.psikotesId,
                answers: papikostickResults.answers,
                startedAt: papikostickResults.startedAt,
                completedAt: papikostickResults.completedAt,
                timeSpent: papikostickResults.timeSpent,
                status: papikostickResults.status,
                deviceInfo: papikostickResults.deviceInfo,
                voucherClaimed: papikostickResults.voucherClaimed,
                voucherCode: papikostickResults.voucherCode,
                createdAt: papikostickResults.createdAt,
                updatedAt: papikostickResults.updatedAt,
            })
            .from(papikostickResults)
            .where(eq(papikostickResults.id, slug))
            .limit(1);

        const data = result[0];

        if (!data) return null;

        let parsedAnswers = data.answers;
        if (typeof data.answers === "string") {
            parsedAnswers = JSON.parse(data.answers);
        }

        // Fetch user data jika ada userId
        let userData: UserData | null = null;
        let userDetailData: UserDetailData | null = null;

        if (data.userId) {
            const userResult = await db
                .select({
                    id: users.id,
                    name: users.name,
                    username: users.username,
                    email: users.email,
                })
                .from(users)
                .where(eq(users.id, data.userId))
                .limit(1);

            if (userResult[0]) {
                userData = userResult[0];
            }

            const userDetailResult = await db
                .select({
                    fullname: usersdata.fullname,
                    gender: usersdata.gender,
                    phone: usersdata.phone,
                    birthdate: usersdata.birthdate,
                    address: usersdata.address,
                    work: usersdata.work,
                    is_married: usersdata.is_married, // Tambahan
                })
                .from(usersdata)
                .where(eq(usersdata.userid, data.userId))
                .limit(1);

            if (userDetailResult[0]) {
                userDetailData = userDetailResult[0];
            }
        }

        return {
            ...data,
            answers: parsedAnswers as AnswerItem[],
            user: userData,
            userDetail: userDetailData,
        } as ResultData;

    } catch (error) {
        console.error("Error fetching papikostick result:", error);
        return null;
    }
});

export default async function PapiKostickResultsDetailsServer({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;
    const resultData = await DetailDataPapiKostick(slug);

    return (
        <PapiKostickResultsDetailsClient resultData={resultData} />
    );
}