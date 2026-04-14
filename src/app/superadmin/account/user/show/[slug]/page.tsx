import UserShowClient from ".";
import { db } from "@/db";
import { users, usersdata } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { redirect } from "next/navigation";

interface UserDetail {
    user: {
        id: string;
        name: string | null;
        username: string | null;
        email: string | null;
        image: string | null;
        isVerified: boolean;
        role: string | null;
        createdAt: Date | null;
        updatedAt: Date | null;
    };
    usersdata: {
        fullname: string | null;
        gender: string | null;
        phone: string | null;
        birthdate: string | null;
        address: string | null;
        work: string | null;
        storage: any;
        createdAt: Date | null;
        updatedAt: Date | null;
    };
}

async function getUserDetail(userId: string): Promise<UserDetail | null> {
    try {
        // Ambil data user
        const userData = await db
            .select({
                id: users.id,
                name: users.name,
                username: users.username,
                email: users.email,
                image: users.image,
                isVerified: users.isVerified,
                role: users.role,
                createdAt: users.createdAt,
                updatedAt: users.updatedAt,
            })
            .from(users)
            .where(and(
                eq(users.id, userId),
                eq(users.role, "user"),
                eq(users.isDeleted, false)
            ))
            .limit(1);

        if (userData.length === 0) return null;

        // Ambil data usersdata
        const usersData = await db
            .select({
                fullname: usersdata.fullname,
                gender: usersdata.gender,
                phone: usersdata.phone,
                birthdate: usersdata.birthdate,
                address: usersdata.address,
                work: usersdata.work,
                storage: usersdata.storage,
                createdAt: usersdata.createdAt,
                updatedAt: usersdata.updatedAt,
            })
            .from(usersdata)
            .where(eq(usersdata.userid, userId))
            .limit(1);

        // Pastikan data tidak null dengan memberikan default values
        const user = {
            ...userData[0],
            isVerified: userData[0].isVerified ?? false,
        };

        const usersDataItem = usersData[0] || {
            fullname: null,
            gender: null,
            phone: null,
            birthdate: null,
            address: null,
            work: null,
            storage: {},
            createdAt: null,
            updatedAt: null,
        };

        return {
            user: user,
            usersdata: usersDataItem,
        };
    } catch (error) {
        console.error("Error getting user detail:", error);
        return null;
    }
}

export default async function UserShowServer({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;

    // Ambil data user berdasarkan ID
    const userDetail = await getUserDetail(slug);

    if (!userDetail) {
        redirect("/superadmin/account/user");
    }

    return (
        <UserShowClient
            userId={slug}
            detailData={userDetail}
        />
    );
}