// components/psikolog/Navbar.tsx
"use client";

import { Bell, Settings, Home, ChevronRight, User, LogOut } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useState, useMemo, useCallback } from "react";
import Image from "next/image";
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

interface NavbarProps {
    user: UserData;
}

export default function PsikologNavbar({ user }: NavbarProps) {
    const pathname = usePathname();
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const getPageTitle = () => {
        if (pathname === "/psikolog") return "Dashboard";
        const segments = pathname.split("/").filter(seg => seg && seg !== "psikolog");
        const lastSegment = segments[segments.length - 1];
        return lastSegment?.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()) || "Dashboard";
    };

    const displayName = useMemo(() =>
        user?.detail?.fullname || user?.name || user?.username || "Psikolog",
        [user]
    );

    const avatarUrl = user?.image || null;
    const defaultImage = "/image/profiledefault.png";

    const handleLogout = useCallback(async () => {
        await signOut({ callbackUrl: "/auth/login" });
    }, []);

    return (
        <nav className="sticky top-0 z-30 bg-white shadow-sm border-b border-[#C8DFE8]">
            <div className="flex items-center justify-between px-4 md:px-6 h-16">
                <div className="hidden md:block">
                    <h1 className="text-xl font-semibold text-[#2C3E50]">{getPageTitle()}</h1>
                </div>

                <div className="md:hidden">
                    <h1 className="text-lg font-semibold text-[#2C3E50]">{getPageTitle()}</h1>
                </div>

                <div className="flex items-center space-x-3">
                    <button className="p-2 text-[#5D7B8C] hover:text-[#4A90A4] hover:bg-[#E8F4F8] rounded-xl transition">
                        <Bell size={20} />
                    </button>

                    <div className="relative">
                        <button
                            onClick={() => setIsProfileOpen(!isProfileOpen)}
                            className="flex items-center space-x-2 p-1 rounded-full hover:bg-[#E8F4F8] transition"
                        >
                            <div className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-[#4A90A4]">
                                <Image
                                    src={avatarUrl || defaultImage}
                                    alt={displayName}
                                    fill
                                    className="object-cover"
                                />
                            </div>
                        </button>

                        {isProfileOpen && (
                            <>
                                <div className="fixed inset-0 z-40" onClick={() => setIsProfileOpen(false)} />
                                <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-lg border border-[#C8DFE8] z-50 overflow-hidden">
                                    <div className="p-3 border-b border-[#E8F4F8]">
                                        <p className="text-sm font-medium text-[#2C3E50] truncate">{displayName}</p>
                                        <p className="text-xs text-[#5D7B8C] truncate">{user?.email}</p>
                                    </div>
                                    <Link href="/psikolog/profile">
                                        <button className="w-full text-left px-4 py-2 text-sm text-[#2C3E50] hover:bg-[#E8F4F8] flex items-center space-x-2">
                                            <User size={14} />
                                            <span>Profil Saya</span>
                                        </button>
                                    </Link>
                                    <Link href="/psikolog/settings">
                                        <button className="w-full text-left px-4 py-2 text-sm text-[#2C3E50] hover:bg-[#E8F4F8] flex items-center space-x-2">
                                            <Settings size={14} />
                                            <span>Pengaturan</span>
                                        </button>
                                    </Link>
                                    <hr className="border-[#E8F4F8]" />
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 flex items-center space-x-2"
                                    >
                                        <LogOut size={14} />
                                        <span>Keluar</span>
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </nav>
    );
}