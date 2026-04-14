// components/psikolog/Sidebar.tsx
"use client";

import {
    LayoutDashboard,
    Users,
    FileText,
    User,
    Settings,
    LogOut,
    Menu,
    Activity,
    ClipboardList,
    BarChart3,
    Calendar,
    MessageSquare,
    ChevronDown,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, useMemo, useCallback } from "react";
import { signOut } from "next-auth/react";

interface UserData {
    id: string;
    name: string | null;
    username: string | null;
    email: string | null;
    role: string | null;
    image: string | null;
    detail: {
        fullname: string | null;
        gender: string | null;
        phone: string | null;
        birthdate: string | null;
        address: string | null;
        work: string | null;
    } | null;
}

interface SidebarProps {
    user: UserData;
}

export default function PsikologSidebar({ user }: SidebarProps) {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);

    const checkMobile = useCallback(() => {
        const mobile = window.innerWidth < 768;
        setIsMobile(mobile);
        if (window.innerWidth >= 768) {
            setIsOpen(true);
        } else {
            setIsOpen(false);
        }
    }, []);

    useEffect(() => {
        checkMobile();
        window.addEventListener("resize", checkMobile);
        return () => window.removeEventListener("resize", checkMobile);
    }, [checkMobile]);

    const toggleSidebar = useCallback(() => setIsOpen(prev => !prev), []);
    const closeSidebar = useCallback(() => setIsOpen(false), []);

    const menuItems = useMemo(() => [
        { Icon: LayoutDashboard, name: "Dashboard", href: "/psikolog" },
        { Icon: Users, name: "Kelola Peserta", href: "/psikolog/participants" },
        { Icon: ClipboardList, name: "Hasil Tes", href: "/psikolog/results" },
        { Icon: BarChart3, name: "Statistik", href: "/psikolog/statistics" },
        { Icon: Calendar, name: "Jadwal Tes", href: "/psikolog/schedule" },
        { Icon: MessageSquare, name: "Konsultasi", href: "/psikolog/consultations" },
        { Icon: FileText, name: "Laporan", href: "/psikolog/reports" },
        { Icon: User, name: "Profil Saya", href: "/psikolog/profile" },
        { Icon: Settings, name: "Pengaturan", href: "/psikolog/settings" },
    ], []);

    const isActive = useCallback((href: string) => {
        if (href === "/psikolog") {
            return pathname === href;
        }
        return pathname.startsWith(href);
    }, [pathname]);

    const displayName = useMemo(() =>
        user?.detail?.fullname || user?.name || user?.username || "Psikolog",
        [user?.detail?.fullname, user?.name, user?.username]
    );

    const renderedMenuItems = useMemo(() =>
        menuItems.map((item, index) => {
            const active = isActive(item.href);
            return (
                <li key={index}>
                    <Link href={item.href} onClick={() => isMobile && closeSidebar()}>
                        <div
                            className={`flex items-center space-x-3 px-4 py-3 rounded-xl transition-all duration-200
                                ${active
                                    ? "bg-white/20 text-white shadow-sm"
                                    : "text-white/70 hover:bg-white/10 hover:text-white"
                                }`}
                        >
                            <item.Icon size={20} />
                            <span className="font-medium">{item.name}</span>
                        </div>
                    </Link>
                </li>
            );
        }),
        [menuItems, isActive, isMobile, closeSidebar]
    );

    const handleLogout = useCallback(async () => {
        await signOut({ callbackUrl: "/auth/login" });
    }, []);

    return (
        <>
            {isOpen && isMobile && (
                <div className="fixed inset-0 bg-black/30 z-40 md:hidden" onClick={closeSidebar} />
            )}

            <button
                onClick={toggleSidebar}
                className="fixed top-4 left-4 z-50 md:hidden bg-[#4A90A4] text-white p-2 rounded-xl shadow-lg"
            >
                <Menu size={20} />
            </button>

            <aside
                className={`fixed md:relative z-40 h-screen bg-linear-to-br from-[#4A90A4] to-[#3A7B8E] text-white transition-all duration-300 ease-in-out
                    ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
                    ${isMobile ? "w-72" : "w-72"}
                    shadow-xl flex flex-col`}
            >

                <div className="p-4 mx-3 mt-3 bg-white/10 rounded-xl shrink-0">
                    <div className="flex items-center space-x-3">
                        <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center">
                            <User size={18} className="text-white" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <p className="font-semibold text-sm truncate">{displayName}</p>
                            <p className="text-xs text-white/70">Psikolog</p>
                        </div>
                    </div>
                </div>

                <nav className="flex-1 overflow-y-auto py-4 px-3 scrollbar-thin scrollbar-track-white/10 scrollbar-thumb-white/30 hover:scrollbar-thumb-white/50">
                    <ul className="space-y-1">{renderedMenuItems}</ul>
                </nav>

                <div className="p-4 border-t border-white/20 shrink-0">
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 w-full px-4 py-3 rounded-xl hover:bg-red-500/20 text-white/80 hover:text-white transition-all duration-200"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Keluar</span>
                    </button>

                </div>
            </aside>
        </>
    );
}