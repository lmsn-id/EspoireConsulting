"use client";
import { useEffect, useState } from "react";
import { Settings, Bell } from "lucide-react";
import { useSidebarStore } from "@/lib/tools";
import { usePathname } from "next/navigation";

function formatTitle(pathname: string) {
    const prefix = "/superadmin";
    if (!pathname.startsWith(prefix)) return "";

    let subpath = pathname.slice(prefix.length);
    if (!subpath || subpath === "/") return "Dashboard";

    if (subpath.startsWith("/")) subpath = subpath.slice(1);

    return subpath
        .replace(/-/g, " ")
        .replace(/\b\w/g, (char) => char.toUpperCase());
}

export default function NavbarSuperAdmin() {
    const { isCollapsed, toggleDesktop, isMobile, isOpen, toggleMobile } =
        useSidebarStore();
    const isSidebarActive = isMobile ? isOpen : !isCollapsed;
    const pathname = usePathname();
    const pageTitle = formatTitle(pathname);

    const [mounted, setMounted] = useState(false);
    useEffect(() => setMounted(true), []);

    return (
        <nav className="w-full p-4 bg-white shadow-sm flex justify-end md:flex-row gap-3 items-center sm:justify-between">
            <div className="hidden sm:block">
                <div className="flex space-x-2 font-semibold">
                    <h3 className="text-gray-500">Pages</h3>
                    <span>/</span>
                    <h3>{pageTitle}</h3>
                </div>
                <h1 className="text-xl font-bold text-[#fd7903]">{pageTitle}</h1>
            </div>

            <div className="flex items-center space-x-5 justify-end">
                <div className="cursor-pointer hover:text-[#fd7903]">
                    <Settings size={18} className="text-[#004466]" />
                </div>

                <div className="cursor-pointer hover:text-[#fd7903] relative">
                    <Bell size={18} className="text-[#004466]" />
                    <span className="absolute top-0 right-0 h-2 w-2 rounded-full bg-[#fd7903]" />
                </div>

                <button
                    className="cursor-pointer hover:text-[#fd7903] h-full focus:outline-none"
                    onClick={isMobile ? toggleMobile : toggleDesktop}
                    aria-label="Toggle menu"
                >
                    <div className="w-6 flex flex-col items-end">
                        <span
                            className={`block h-0.5 w-6 bg-[#004466] rounded-full transition-all duration-300 ${mounted && isSidebarActive ? "transform rotate-45" : "mb-1.5"
                                }`}
                        />
                        <span
                            className={`block h-0.5 bg-[#004466] rounded-full transition-all duration-300 ${mounted && isSidebarActive ? "opacity-0" : "w-6 mb-1.5"
                                }`}
                        />
                        <span
                            className={`block h-0.5 bg-[#004466] rounded-full transition-all duration-300 ${mounted && isSidebarActive
                                ? "transform -rotate-45 -translate-y-1 w-6"
                                : "w-4"
                                }`}
                        />
                    </div>
                </button>
            </div>
        </nav>
    );
}