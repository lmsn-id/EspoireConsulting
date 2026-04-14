"use client";

import {
    LayoutDashboard,
    FileText,
    User,
    Settings,
    LogOut,
    Menu,
    ChevronDown,
    Award,
    Clock,
    CheckCircle,
    XCircle,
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

export default function DashboardSidebar({ user }: SidebarProps) {
    const pathname = usePathname();
    const [isOpen, setIsOpen] = useState(false);
    const [isMobile, setIsMobile] = useState(false);
    const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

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
        {
            Icon: LayoutDashboard,
            name: "Dashboard",
            href: "/dashboard",
        },
        {
            Icon: FileText,
            name: "Hasil Tes",
            href: "/dashboard/result",
        },
        {
            Icon: User,
            name: "Profil Saya",
            href: "/dashboard/profile",
        },
        {
            Icon: Settings,
            name: "Pengaturan",
            href: "/dashboard/settings",
        },
    ], []);

    const isActive = useCallback((href: string) => {
        if (href === "/dashboard") {
            return pathname === href;
        }
        return pathname.startsWith(href);
    }, [pathname]);

    const displayName = useMemo(() =>
        user?.detail?.fullname || user?.name || user?.username || "User",
        [user?.detail?.fullname, user?.name, user?.username]
    );

    const userRole = useMemo(() =>
        user?.role === "user" ? "User" : "User",
        [user?.role]
    );

    const renderedMenuItems = useMemo(() =>
        menuItems.map((item, index) => {
            const active = isActive(item.href);
            return (
                <li key={index}>
                    <Link
                        href={item.href}
                        onClick={() => isMobile && closeSidebar()}
                    >
                        <div
                            className={`flex items-center space-x-3 px-4 py-3 rounded-lg transition-all duration-200
                                ${active
                                    ? "bg-cyan-500/20 text-cyan-300 border-l-4 border-cyan-400"
                                    : "hover:bg-white/10"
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
                <div
                    className="fixed inset-0 bg-black/50 z-40 md:hidden"
                    onClick={closeSidebar}
                />
            )}

            <button
                onClick={toggleSidebar}
                className="fixed top-4 left-4 z-50 md:hidden bg-[#042C49] text-white p-2 rounded-lg shadow-lg"
            >
                <Menu size={20} />
            </button>

            <aside
                className={`fixed md:relative z-40 h-screen bg-linear-to-b from-[#042C49] to-[#0A4B6D] text-white transition-all duration-300 ease-in-out
                    ${isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"}
                    ${isMobile ? "w-72" : "w-72"}
                    shadow-xl flex flex-col`}
            >
                <div className="p-6 border-b border-white/10">
                    <div className="flex flex-col items-center text-center">
                        <h3 className="font-semibold text-lg truncate max-w-full">
                            {displayName}
                        </h3>
                        <p className="text-sm text-cyan-300 mt-1">
                            {userRole}
                        </p>
                        <p className="text-xs text-white/60 mt-1 truncate max-w-full">
                            {user?.email}
                        </p>
                    </div>
                </div>

                <nav className="flex-1 overflow-y-auto py-4 px-3">
                    <ul className="space-y-1">
                        {renderedMenuItems}
                    </ul>
                </nav>
                <div className="p-4 border-t border-white/10">
                    <button
                        onClick={handleLogout}
                        className="flex items-center space-x-3 w-full px-4 py-3 rounded-lg hover:bg-red-500/20 text-red-300 hover:text-red-100 transition-all duration-200"
                    >
                        <LogOut size={20} />
                        <span className="font-medium">Keluar</span>
                    </button>
                </div>
            </aside>
        </>
    );
}