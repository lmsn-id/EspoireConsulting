import { auth } from "@/lib/auth/auth";
import { redirect } from "next/navigation";
import { db } from "@/db";
import { sessions } from "@/db/schema";
import { eq, and } from "drizzle-orm";
import NavbarSuperAdmin from "@/components/superadmin/navbar";
import SidebarSuperAdmin from "@/components/superadmin/sidebar";

export default async function SuperAdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();

  if (
    !session ||
    !session.user ||
    !session.user.id ||
    !session.sessionToken ||
    !session.accessToken
  ) {
    redirect("/404");
  }
  const dbSession = await db
    .select()
    .from(sessions)
    .where(
      and(
        eq(sessions.sessionToken, session.sessionToken),
        eq(sessions.accessToken, session.accessToken),
      ),
    )
    .limit(1);

  const existingSession = dbSession[0];
  if (!existingSession) {
    redirect("/404");
  }

  return (
    <>
      <section className="flex h-screen bg-gray-50 overflow-hidden">
        <SidebarSuperAdmin />
        <div className="flex flex-col flex-1 h-full overflow-hidden">
          <NavbarSuperAdmin />
          <div className="flex-1 overflow-y-auto  bg-gray-50 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-transparent hover:scrollbar-thumb-[#fd7903] transition-all duration-300 md:p-6">
            {children}
          </div>
        </div>
      </section>
    </>
  );
}
