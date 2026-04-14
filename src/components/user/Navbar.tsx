"use client";

import { Bell, Settings, Home, ChevronRight, User, LogOut } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { useEffect, useState, useMemo, useCallback } from "react";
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

// Move utility functions outside component - tidak perlu useMemo karena di luar component
const formatBreadcrumb = (pathname: string) => {
    const segments = pathname.split("/").filter(seg => seg && seg !== "dashboard");

    return segments.map(segment => ({
        name: segment.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase()),
        path: segment
    }));
};

const getPageTitle = (pathname: string) => {
    if (pathname === "/dashboard") {
        return "Dashboard";
    }

    const segments = pathname.split("/").filter(seg => seg);
    const lastSegment = segments[segments.length - 1];
    return lastSegment.replace(/-/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());
};

export default function DashboardNavbar({ user }: NavbarProps) {
    const pathname = usePathname();
    const [notifications, setNotifications] = useState(0);
    const [isProfileOpen, setIsProfileOpen] = useState(false);

    const breadcrumbs = useMemo(() => formatBreadcrumb(pathname), [pathname]);
    const pageTitle = useMemo(() => getPageTitle(pathname), [pathname]);

    const displayName = useMemo(() =>
        user?.detail?.fullname || user?.name || user?.username || "User",
        [user?.detail?.fullname, user?.name, user?.username]
    );

    const avatarUrl = useMemo(() => user?.image || null, [user?.image]);
    const defaultImage = "/image/profiledefault.png";

    const toggleProfileDropdown = useCallback(() => {
        setIsProfileOpen(prev => !prev);
    }, []);

    // useCallback untuk close profile dropdown
    const closeProfileDropdown = useCallback(() => {
        setIsProfileOpen(false);
    }, []);


    const handleLogout = useCallback(async () => {
        await signOut({ callbackUrl: "/auth/login" });
    }, []);

    const breadcrumbItems = useMemo(() =>
        breadcrumbs.map((crumb, index) => (
            <li key={index}>
                <div className="flex items-center">
                    <ChevronRight size={14} className="text-gray-400 mx-2" />
                    <span className="text-sm font-medium text-gray-500">
                        {crumb.name}
                    </span>
                </div>
            </li>
        )),
        [breadcrumbs]
    );

    const profileDropdown = useMemo(() => {
        if (!isProfileOpen) return null;

        return (
            <>
                <div
                    className="fixed inset-0 z-40"
                    onClick={closeProfileDropdown}
                />
                <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
                    <div className="p-3 border-b border-gray-100">
                        <p className="text-sm font-medium text-gray-800 truncate">
                            {displayName}
                        </p>
                        <p className="text-xs text-gray-500 truncate">
                            {user?.email}
                        </p>
                    </div>
                    <Link href="/dashboard/profile">
                        <button
                            onClick={closeProfileDropdown}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                        >
                            <User size={14} />
                            <span>Profil Saya</span>
                        </button>
                    </Link>
                    <Link href="/dashboard/">
                        <button
                            onClick={closeProfileDropdown}
                            className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 flex items-center space-x-2"
                        >
                            <Settings size={14} />
                            <span>Pengaturan</span>
                        </button>
                    </Link>
                    <hr className="my-1" />
                    <Link href="/">
                        <button
                            onClick={closeProfileDropdown}
                            className="w-full text-left px-4 py-2 text-sm text-green-600 hover:bg-green-50 flex items-center space-x-2"
                        >
                            <Home size={14} />
                            <span>Home</span>
                        </button>
                    </Link>
                    <button
                        onClick={handleLogout}
                        className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 rounded-b-lg flex items-center space-x-2"
                    >
                        <LogOut size={14} />
                        <span>Keluar</span>
                    </button>
                </div>
            </>
        );
    }, [isProfileOpen, closeProfileDropdown, displayName, user?.email, handleLogout]);

    const AvatarButton = useMemo(() => (
        <button
            onClick={toggleProfileDropdown}
            className="flex items-center space-x-2 p-1 rounded-full hover:bg-gray-100 transition-colors"
        >
            <div className="relative w-8 h-8 rounded-full overflow-hidden border-2 border-gray-300">
                <Image
                    src={avatarUrl || defaultImage}
                    alt={displayName}
                    fill
                    className="object-cover"
                    onError={(e) => {
                        const target = e.target as HTMLImageElement;
                        target.src = defaultImage;
                    }}
                />
            </div>
        </button>
    ), [avatarUrl, defaultImage, displayName, toggleProfileDropdown]);

    return (
        <nav className="sticky top-0 z-30 bg-white/95 backdrop-blur-sm border-b border-gray-200 shadow-sm">
            <div className="flex items-center justify-between gap-4 h-16 px-4 md:px-6">
                <div className="hidden md:block flex-1 min-w-0">
                    <nav className="flex" aria-label="Breadcrumb">
                        <ol className="inline-flex items-center space-x-1 md:space-x-3">
                            <li className="inline-flex items-center">
                                <Link
                                    href="/dashboard"
                                    className="inline-flex items-center text-sm font-medium text-gray-700 hover:text-[#042C49]"
                                >
                                    <Home size={16} className="mr-2" />
                                    <span>Dashboard</span>
                                </Link>
                            </li>
                            {breadcrumbItems}
                        </ol>
                    </nav>
                </div>

                <div className="md:hidden flex-1">
                    <h1 className="text-lg font-bold text-gray-800 truncate ml-10">
                        {pageTitle}
                    </h1>
                </div>

                <div className="flex items-center space-x-2">
                    <button className="relative p-2 text-gray-600 hover:text-[#042C49] hover:bg-gray-100 rounded-full transition-colors">
                        <Bell size={20} />
                        {notifications > 0 && (
                            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full" />
                        )}
                    </button>

                    <div className="relative">
                        {AvatarButton}
                        {profileDropdown}
                    </div>
                </div>
            </div>
        </nav>
    );
}