import { db } from "@/db";
import { intelligenzstrukturtestResults, users, usersdata } from "@/db/schema";
import { eq } from "drizzle-orm";
import { cache } from "react";
import IntelligenzResultsDetailsClient from "./";

interface AnswerItem {
    id: number;
    answer: string;
}

interface UserData {
    id: string;
    name: string | null;
    username: string | null;
    email: string | null;
}

interface UserDetailData {
    fullname: string;
    gender: string;
    phone: string;
    birthdate: string;
    address: string;
    work: string;
    is_married: string;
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
    user: UserData | null;
    userDetail: UserDetailData;
}

const DetailDataIntelligenz = cache(async (slug: string): Promise<ResultData | null> => {
    try {
        console.log("=== START FETCHING DATA ===");
        console.log("Slug:", slug);

        // Fetch main result
        const result = await db
            .select({
                id: intelligenzstrukturtestResults.id,
                userId: intelligenzstrukturtestResults.userId,
                sessionId: intelligenzstrukturtestResults.sessionId,
                psikotesId: intelligenzstrukturtestResults.psikotesId,
                answers: intelligenzstrukturtestResults.answers,
                startedAt: intelligenzstrukturtestResults.startedAt,
                completedAt: intelligenzstrukturtestResults.completedAt,
                timeSpent: intelligenzstrukturtestResults.timeSpent,
                status: intelligenzstrukturtestResults.status,
                deviceInfo: intelligenzstrukturtestResults.deviceInfo,
                voucherClaimed: intelligenzstrukturtestResults.voucherClaimed,
                voucherCode: intelligenzstrukturtestResults.voucherCode,
                createdAt: intelligenzstrukturtestResults.createdAt,
                updatedAt: intelligenzstrukturtestResults.updatedAt,
            })
            .from(intelligenzstrukturtestResults)
            .where(eq(intelligenzstrukturtestResults.id, slug))
            .limit(1);

        const data = result[0];

        if (!data) {
            console.log("No data found for slug:", slug);
            return null;
        }

        let parsedAnswers: AnswerItem[] = [];

        if (data.answers) {
            if (Array.isArray(data.answers)) {
                parsedAnswers = data.answers;
                console.log("Answers already array, length:", parsedAnswers.length);
            } else if (typeof data.answers === "string") {
                try {
                    let parsed = JSON.parse(data.answers);
                    if (typeof parsed === "string") {
                        parsed = JSON.parse(parsed);
                    }
                    if (Array.isArray(parsed)) {
                        parsedAnswers = parsed;
                        console.log("Successfully parsed JSON, length:", parsedAnswers.length);
                    }
                } catch (e) {
                    console.error("Error parsing JSON:", e);
                }
            }
        }

        let userData: UserData | null = null;
        let userDetailData: UserDetailData = {
            fullname: '-',
            gender: '-',
            phone: '-',
            birthdate: '-',
            address: '-',
            work: '-',
            is_married: '-'
        };

        if (data.userId) {
            console.log("Fetching user data for userId:", data.userId);
            try {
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
                    console.log("User data found:", userData);
                }

                const userDetailResult = await db
                    .select({
                        fullname: usersdata.fullname,
                        gender: usersdata.gender,
                        phone: usersdata.phone,
                        birthdate: usersdata.birthdate,
                        address: usersdata.address,
                        work: usersdata.work,
                        is_married: usersdata.is_married,
                    })
                    .from(usersdata)
                    .where(eq(usersdata.userid, data.userId))
                    .limit(1);

                if (userDetailResult[0]) {
                    userDetailData = {
                        fullname: userDetailResult[0].fullname || '-',
                        gender: userDetailResult[0].gender || '-',
                        phone: userDetailResult[0].phone || '-',
                        birthdate: userDetailResult[0].birthdate || '-',
                        address: userDetailResult[0].address || '-',
                        work: userDetailResult[0].work || '-',
                        is_married: userDetailResult[0].is_married || '-',
                    };
                    console.log("User detail found:", userDetailData);
                } else {
                    console.log("No user detail found, using default '-' values");
                }
            } catch (err) {
                console.error("Error fetching user data:", err);
            }
        }

        const finalResult: ResultData = {
            id: data.id,
            userId: data.userId,
            sessionId: data.sessionId,
            psikotesId: data.psikotesId,
            answers: parsedAnswers,
            startedAt: data.startedAt,
            completedAt: data.completedAt,
            timeSpent: data.timeSpent,
            status: data.status ?? "unknown",
            deviceInfo: data.deviceInfo,
            voucherClaimed: data.voucherClaimed,
            voucherCode: data.voucherCode,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt,
            user: userData,
            userDetail: userDetailData,
        };
        return finalResult;

    } catch (error) {
        console.error("Error fetching intelligenz result:", error);
        return null;
    }
});

export default async function IntelligenzResultsDetailsServer({
    params
}: {
    params: Promise<{ slug: string }>
}) {
    const { slug } = await params;
    const resultData = await DetailDataIntelligenz(slug);

    return (
        <IntelligenzResultsDetailsClient resultData={resultData} />
    );
}