// app/psikolog/layout.tsx
import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { sessions, users, usersdata } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { cache } from "react";
import { Metadata } from "next/types";
import PsikologNavbar from "@/components/psikolog/Navbar";
import PsikologSidebar from "@/components/psikolog/Sidebar";

export const metadata: Metadata = {
    title: "Espoire Consulting - Psikolog Dashboard",
    description: "Dashboard psikolog untuk mengelola tes psikotes dan hasil evaluasi",
};

const getValidSession = cache(async (sessionToken: string, accessToken: string) => {
    const dbSession = await db
        .select()
        .from(sessions)
        .where(
            and(
                eq(sessions.sessionToken, sessionToken),
                eq(sessions.accessToken, accessToken),
            ),
        )
        .limit(1);

    return dbSession[0] || null;
});

const getUserData = cache(async (userId: string) => {
    const userData = await db
        .select({
            id: users.id,
            name: users.name,
            username: users.username,
            email: users.email,
            role: users.role,
            image: users.image,
        })
        .from(users)
        .where(eq(users.id, userId))
        .limit(1);

    if (!userData[0]) return null;

    const userDetailData = await db
        .select({
            fullname: usersdata.fullname,
            gender: usersdata.gender,
            phone: usersdata.phone,
            birthdate: usersdata.birthdate,
            address: usersdata.address,
            work: usersdata.work,
        })
        .from(usersdata)
        .where(eq(usersdata.userid, userId))
        .limit(1);

    return {
        ...userData[0],
        detail: userDetailData[0] || null
    };
});

const validateAndGetUser = cache(async (userId: string, sessionToken: string, accessToken: string) => {
    const validSession = await getValidSession(sessionToken, accessToken);
    if (!validSession) return null;
    const user = await getUserData(userId);
    return user;
});

export default async function PsikologLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const session = await auth();

    if (!session || !session.user || !session.user.id || !session.sessionToken || !session.accessToken) {
        redirect("/auth/login");
    }

    // Check if user has psikolog role
    const user = await validateAndGetUser(
        session.user.id,
        session.sessionToken,
        session.accessToken
    );

    if (!user || user.role !== "psikolog") {
        redirect("/dashboard");
    }

    return (
        <article className="flex h-screen bg-linear-to-br from-[#4A90A4]/20 to-[#3A7B8E]/20 overflow-hidden">
            <PsikologSidebar user={user} />
            <div className="flex flex-col flex-1 h-full overflow-hidden">
                <PsikologNavbar user={user} />
                <main className="flex-1 overflow-y-auto pb-20 md:pb-6">
                    <div className="container mx-auto px-4 py-4 md:py-6 max-w-7xl">
                        {children}
                    </div>
                </main>
            </div>
        </article>
    );
}