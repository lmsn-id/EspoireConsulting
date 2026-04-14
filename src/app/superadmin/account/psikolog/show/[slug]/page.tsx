import AccountPsikologShowClient from ".";
import { db } from "@/db";
import { users, psikolog } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import { redirect } from "next/navigation";

interface PsikologDetail {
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
    psikolog: {
        fullname: string | null;
        gender: string | null;
        email: string | null;
        telepone: string | null;
        tanggal_lahir: string | null;
        pendidikan: string | null;
        jurusan: string | null;
        keahlian_lain: any;
        bidang: string | null;
        profesi: string | null;
        jadwal: any;
        storage: any;
        status: boolean;
        createdAt: Date | null;
        updatedAt: Date | null;
    };
}

async function getPsikologDetail(userId: string): Promise<PsikologDetail | null> {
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
                eq(users.role, "psikolog"),
                eq(users.isDeleted, false)
            ))
            .limit(1);

        if (userData.length === 0) return null;

        // Ambil data psikolog
        const psikologData = await db
            .select({
                fullname: psikolog.fullname,
                gender: psikolog.gender,
                email: psikolog.email,
                telepone: psikolog.telepone,
                tanggal_lahir: psikolog.tanggal_lahir,
                pendidikan: psikolog.pendidikan,
                jurusan: psikolog.jurusan,
                keahlian_lain: psikolog.keahlian_lain,
                bidang: psikolog.bidang,
                profesi: psikolog.profesi,
                jadwal: psikolog.jadwal,
                storage: psikolog.storage,
                status: psikolog.status,
                createdAt: psikolog.createdAt,
                updatedAt: psikolog.updatedAt,
            })
            .from(psikolog)
            .where(eq(psikolog.user_id, userId))
            .limit(1);

        // Pastikan data tidak null dengan memberikan default values
        const user = {
            ...userData[0],
            isVerified: userData[0].isVerified ?? false,
        };

        const psikologItem = psikologData[0] || {
            fullname: null,
            gender: null,
            email: null,
            telepone: null,
            tanggal_lahir: null,
            pendidikan: null,
            jurusan: null,
            keahlian_lain: [],
            bidang: null,
            profesi: "Psikolog",
            jadwal: [],
            storage: {},
            status: false,
            createdAt: null,
            updatedAt: null,
        };

        return {
            user: user,
            psikolog: psikologItem,
        };
    } catch (error) {
        console.error("Error getting psikolog detail:", error);
        return null;
    }
}

export default async function AccountPsikologShowServer({ params }: { params: Promise<{ slug: string }> }) {
    const { slug } = await params;

    // Ambil data psikolog berdasarkan ID
    const psikologDetail = await getPsikologDetail(slug);

    if (!psikologDetail) {
        redirect("/superadmin/account/psikolog");
    }

    return (
        <AccountPsikologShowClient
            userId={slug}
            detailData={psikologDetail}
        />
    );
}