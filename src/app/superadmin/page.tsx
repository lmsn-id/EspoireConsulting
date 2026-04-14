import SuperAdminClient from "./";
import { db } from "@/db";
import {
  vouchers,
  woodworthResults,
  papikostickResults,
  intelligenzstrukturtestResults,
  users,
  psikolog
} from "@/db/schema";
import { count, eq, and, gte, sql } from "drizzle-orm";
import { cache } from "react";

interface DashboardStats {
  // Voucher Stats
  totalVouchers: number;
  todayVouchers: number;
  activeVouchers: number;
  expiredVouchers: number;

  // Test Results Stats
  totalTestCompleted: number;
  todayTestCompleted: number;
  woodworthCompleted: number;
  papikostickCompleted: number;
  intelligenzCompleted: number;

  // Users Stats
  totalUsers: number;
  todayUsers: number;
  verifiedUsers: number;

  // Psikolog Stats
  totalPsikolog: number;
  todayPsikolog: number;
  activePsikolog: number;

  // Test by Voucher Stats
  testWithVoucher: number;
  testWithoutVoucher: number;
}

const getDashboardStats = cache(async (): Promise<DashboardStats> => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Hitung total voucher
    const [totalVouchers] = await db
      .select({ count: count() })
      .from(vouchers);

    // Hitung voucher hari ini
    const [todayVouchers] = await db
      .select({ count: count() })
      .from(vouchers)
      .where(gte(vouchers.createdAt, today));

    // Hitung voucher aktif (belum expired dan masih ada yang belum digunakan)
    const [activeVouchers] = await db
      .select({ count: count() })
      .from(vouchers)
      .where(gte(vouchers.expiresAt, new Date()));

    // Hitung voucher expired
    const [expiredVouchers] = await db
      .select({ count: count() })
      .from(vouchers)
      .where(sql`${vouchers.expiresAt} < NOW()`);

    // Hitung total test completed
    const woodworthCompleted = await db
      .select({ count: count() })
      .from(woodworthResults)
      .where(eq(woodworthResults.status, "completed"));

    const papikostickCompleted = await db
      .select({ count: count() })
      .from(papikostickResults)
      .where(eq(papikostickResults.status, "completed"));

    const intelligenzCompleted = await db
      .select({ count: count() })
      .from(intelligenzstrukturtestResults)
      .where(eq(intelligenzstrukturtestResults.status, "completed"));

    const totalTestCompleted =
      woodworthCompleted[0]?.count +
      papikostickCompleted[0]?.count +
      intelligenzCompleted[0]?.count;

    // Hitung test completed hari ini
    const woodworthToday = await db
      .select({ count: count() })
      .from(woodworthResults)
      .where(
        and(
          eq(woodworthResults.status, "completed"),
          gte(woodworthResults.completedAt, today)
        )
      );

    const papikostickToday = await db
      .select({ count: count() })
      .from(papikostickResults)
      .where(
        and(
          eq(papikostickResults.status, "completed"),
          gte(papikostickResults.completedAt, today)
        )
      );

    const intelligenzToday = await db
      .select({ count: count() })
      .from(intelligenzstrukturtestResults)
      .where(
        and(
          eq(intelligenzstrukturtestResults.status, "completed"),
          gte(intelligenzstrukturtestResults.completedAt, today)
        )
      );

    const todayTestCompleted =
      woodworthToday[0]?.count +
      papikostickToday[0]?.count +
      intelligenzToday[0]?.count;

    // Hitung total users
    const [totalUsers] = await db
      .select({ count: count() })
      .from(users);

    // Hitung users hari ini
    const [todayUsers] = await db
      .select({ count: count() })
      .from(users)
      .where(gte(users.createdAt, today));

    // Hitung verified users
    const [verifiedUsers] = await db
      .select({ count: count() })
      .from(users)
      .where(eq(users.isVerified, true));

    // Hitung total psikolog
    const [totalPsikolog] = await db
      .select({ count: count() })
      .from(psikolog);

    // Hitung psikolog hari ini
    const [todayPsikolog] = await db
      .select({ count: count() })
      .from(psikolog)
      .where(gte(psikolog.createdAt, today));

    // Hitung psikolog aktif
    const [activePsikolog] = await db
      .select({ count: count() })
      .from(psikolog)
      .where(eq(psikolog.status, true));

    // Hitung test dengan voucher
    const testWithVoucher =
      (await db.select({ count: count() }).from(woodworthResults).where(eq(woodworthResults.voucherClaimed, true)))[0]?.count +
      (await db.select({ count: count() }).from(papikostickResults).where(eq(papikostickResults.voucherClaimed, true)))[0]?.count +
      (await db.select({ count: count() }).from(intelligenzstrukturtestResults).where(eq(intelligenzstrukturtestResults.voucherClaimed, true)))[0]?.count;

    // Hitung test tanpa voucher
    const testWithoutVoucher = totalTestCompleted - testWithVoucher;

    return {
      totalVouchers: totalVouchers?.count || 0,
      todayVouchers: todayVouchers?.count || 0,
      activeVouchers: activeVouchers?.count || 0,
      expiredVouchers: expiredVouchers?.count || 0,

      totalTestCompleted,
      todayTestCompleted,
      woodworthCompleted: woodworthCompleted[0]?.count || 0,
      papikostickCompleted: papikostickCompleted[0]?.count || 0,
      intelligenzCompleted: intelligenzCompleted[0]?.count || 0,

      totalUsers: totalUsers?.count || 0,
      todayUsers: todayUsers?.count || 0,
      verifiedUsers: verifiedUsers?.count || 0,

      totalPsikolog: totalPsikolog?.count || 0,
      todayPsikolog: todayPsikolog?.count || 0,
      activePsikolog: activePsikolog?.count || 0,

      testWithVoucher,
      testWithoutVoucher,
    };

  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return {
      totalVouchers: 0,
      todayVouchers: 0,
      activeVouchers: 0,
      expiredVouchers: 0,
      totalTestCompleted: 0,
      todayTestCompleted: 0,
      woodworthCompleted: 0,
      papikostickCompleted: 0,
      intelligenzCompleted: 0,
      totalUsers: 0,
      todayUsers: 0,
      verifiedUsers: 0,
      totalPsikolog: 0,
      todayPsikolog: 0,
      activePsikolog: 0,
      testWithVoucher: 0,
      testWithoutVoucher: 0,
    };
  }
});

export default async function SuperAdminServer() {
  const stats = await getDashboardStats();

  return <SuperAdminClient stats={stats} />;
}