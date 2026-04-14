"use client";
import Link from "next/link";
import { signOut } from "next-auth/react";
import { motion, AnimatePresence } from "framer-motion";
import { MessageCircle, User, LogOut, Settings, ChevronDown, Home, Users, FileText, UserPlus, Briefcase } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState, useEffect, useRef, useMemo } from "react";
import { Session } from "next-auth";
import Image from "next/image";

interface Props {
    session: Session | null
}

export default function Navbar({ session }: Props) {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const [userMenuOpen, setUserMenuOpen] = useState(false);
    const [joinMenuOpen, setJoinMenuOpen] = useState(false);
    const [registerMenuOpen, setRegisterMenuOpen] = useState(false);
    const [atTop, setAtTop] = useState(true);
    const [isScrolled, setIsScrolled] = useState(false);
    const mobileMenuRef = useRef<HTMLDivElement>(null);
    const userMenuRef = useRef<HTMLDivElement>(null);
    const joinMenuRef = useRef<HTMLDivElement>(null);
    const registerMenuRef = useRef<HTMLDivElement>(null);
    const hiddenRoutes = ["/superadmin", "/admin", "/psikolog", "/auth", "/404", "/psikotes", "/dashboard"];
    const pathname = usePathname();

    const userData = useMemo(() => {
        if (session?.user) {
            return {
                id: session.user.id || "",
                name:
                    session.user.name || session.user.email?.split("@")[0] || "User",
                email: session.user.email || "",
                role: session.user.role || "user",
            };
        }
        return null;
    }, [session]);

    const isLoggedIn = useMemo(
        () => !!session && !!userData,
        [session, userData]
    );

    const getRoleBasedLinks = () => {
        if (!userData) return [];

        switch (userData.role) {
            case 'admin':
                return [
                    { href: "/admin/", label: "Dashboard", icon: <Home className="w-4 h-4" /> },
                ];
            case 'psikolog':
                return [
                    { href: "/psikolog/", label: "Dashboard", icon: <Home className="w-4 h-4" /> },
                ];
            case 'superadmin':
                return [
                    { href: "/superadmin/", label: "Dashboard", icon: <Home className="w-4 h-4" /> },
                ];
            default:
                return [];
        }
    };

    useEffect(() => {
        function handleScroll() {
            const scrollTop = window.scrollY;
            setAtTop(scrollTop <= 0);
            setIsScrolled(scrollTop > 50);
        }

        window.addEventListener("scroll", handleScroll, { passive: true });
        handleScroll();
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    useEffect(() => {
        function handleClickOutside(event: MouseEvent) {
            const target = event.target as Node;
            const hamburgerButton = document.getElementById("hamburger-button");
            const userMenuButton = document.getElementById("user-menu-button");
            const joinMenuButton = document.getElementById("join-menu-button");
            const registerMenuButton = document.getElementById("register-menu-button");

            if (hamburgerButton && hamburgerButton.contains(target)) return;
            if (userMenuButton && userMenuButton.contains(target)) return;
            if (joinMenuButton && joinMenuButton.contains(target)) return;
            if (registerMenuButton && registerMenuButton.contains(target)) return;

            if (
                mobileMenuRef.current &&
                !mobileMenuRef.current.contains(target) &&
                mobileMenuOpen
            ) {
                setMobileMenuOpen(false);
            }

            if (
                userMenuRef.current &&
                !userMenuRef.current.contains(target) &&
                userMenuOpen
            ) {
                setUserMenuOpen(false);
            }

            if (
                joinMenuRef.current &&
                !joinMenuRef.current.contains(target) &&
                joinMenuOpen
            ) {
                setJoinMenuOpen(false);
            }

            if (
                registerMenuRef.current &&
                !registerMenuRef.current.contains(target) &&
                registerMenuOpen
            ) {
                setRegisterMenuOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [mobileMenuOpen, userMenuOpen, joinMenuOpen, registerMenuOpen]);

    useEffect(() => {
        if (mobileMenuOpen || userMenuOpen || joinMenuOpen || registerMenuOpen) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "unset";
        }
        return () => {
            document.body.style.overflow = "unset";
        };
    }, [mobileMenuOpen, userMenuOpen, joinMenuOpen, registerMenuOpen]);

    const handleProfile = () => {
        setUserMenuOpen(false);
        window.location.href = "/dashboard";
    };

    const handleDashboard = () => {
        setUserMenuOpen(false);
        if (userData?.role === 'admin') {
            window.location.href = "/admin/";
        } else if (userData?.role === 'psikolog') {
            window.location.href = "/psikolog/";
        } else if (userData?.role === 'superadmin') {
            window.location.href = "/superadmin/";
        }
    };

    const UserMenu = () => (
        <AnimatePresence>
            {userMenuOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
                        onClick={() => setUserMenuOpen(false)}
                    />

                    <motion.div
                        ref={userMenuRef}
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="fixed right-4 top-16 w-64 bg-white/95 backdrop-blur-xl rounded-xl shadow-2xl border border-gray-200 z-50 overflow-hidden"
                    >
                        <div className="p-4 border-b border-gray-200">
                            <div className="flex items-center space-x-3">
                                <div className="w-10 h-10 bg-[#8A9A7A] rounded-full flex items-center justify-center text-white font-semibold">
                                    {userData?.name?.charAt(0).toUpperCase()}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-gray-900 truncate">
                                        {userData?.name}
                                    </p>
                                    <p className="text-xs text-gray-900 truncate">
                                        {userData?.email}
                                    </p>
                                    <div className="flex items-center mt-1">
                                        <span className="text-xs px-2 py-1 bg-gray-200 text-gray-700 rounded-full capitalize">
                                            {userData?.role}
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="p-2">
                            {(userData?.role === 'admin' || userData?.role === 'psikolog' || userData?.role === 'superadmin') && (
                                <button
                                    onClick={handleDashboard}
                                    className="flex items-center space-x-3 w-full p-3 text-sm text-gray-900 hover:bg-gray-300 rounded-lg transition-all duration-200 mb-2"
                                >
                                    <Home className="w-4 h-4" />
                                    <span>Dashboard {userData?.role}</span>
                                </button>
                            )}

                            <button
                                onClick={handleProfile}
                                className="flex items-center space-x-3 w-full p-3 text-sm text-gray-900 hover:bg-gray-300 rounded-lg transition-all duration-200"
                            >
                                <User className="w-4 h-4" />
                                <span>Dashboard</span>
                            </button>

                            <button
                                type="button"
                                onClick={async () => {
                                    await signOut({ callbackUrl: "/" });
                                }}
                                className="flex items-center space-x-3 w-full p-3 text-sm text-gray-900 hover:bg-gray-300 rounded-lg transition-all duration-200 mt-2"
                            >
                                <LogOut className="w-4 h-4" />
                                <span>Logout</span>
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );

    const JoinMenu = () => (
        <AnimatePresence>
            {joinMenuOpen && (
                <>
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40"
                        onClick={() => setJoinMenuOpen(false)}
                    />

                    <motion.div
                        ref={joinMenuRef}
                        initial={{ opacity: 0, scale: 0.95, y: -10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, y: -10 }}
                        transition={{ duration: 0.2 }}
                        className="fixed right-4 top-16 w-56 bg-white/95 backdrop-blur-xl rounded-xl shadow-2xl border border-orange-100 z-50 overflow-hidden"
                    >
                        <div className="p-2">
                            <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: 'auto' }}
                                exit={{ opacity: 0, height: 0 }}
                                transition={{ duration: 0.2 }}
                                className="overflow-hidden"
                            >
                                <div className="p-2 space-y-1">
                                    <Link
                                        href="/auth/register/client"
                                        onClick={() => {
                                            setJoinMenuOpen(false);
                                            setRegisterMenuOpen(false);
                                        }}
                                        className="group flex items-center font-medium space-x-3 w-full p-3 text-sm text-gray-700 hover:bg-[#8A9A7A] hover:text-white rounded-lg transition-all duration-200"
                                    >
                                        <UserPlus className="w-4 h-4 text-[#8A9A7A] group-hover:text-gray-700 transition-colors duration-200 " />
                                        <span>Daftar sebagai Client</span>
                                    </Link>
                                    <Link
                                        href="/auth/register/psikolog"
                                        onClick={() => {
                                            setJoinMenuOpen(false);
                                            setRegisterMenuOpen(false);
                                        }}
                                        className="group flex items-center space-x-3 font-medium w-full p-3 text-sm text-gray-700 hover:bg-[#8A9A7A] hover:text-white rounded-lg transition-all duration-200"
                                    >
                                        <Briefcase className="w-4 h-4 text-[#8A9A7A] group-hover:text-gray-700 transition-colors duration-200" />
                                        <span>Daftar sebagai Psikolog</span>
                                    </Link>
                                </div>
                            </motion.div>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );

    if (hiddenRoutes.some((route) => pathname?.startsWith(route))) {
        return null;
    }

    const navLinks = [
        { href: "/", label: "Beranda" },
        { href: "#layanan", label: "Layanan" },
        { href: "#psikolog", label: "Psikolog" },
        { href: "#tentang", label: "Tentang Kami" },
        { href: "#kontak", label: "Kontak" },
    ];

    const roleBasedLinks = getRoleBasedLinks();

    const navLinkClass = `
    font-medium text-base transition-all duration-300 relative
    ${isScrolled ? "text-gray-700 hover:text-[#8A9A7A]" : "text-gray-700 hover:text-[#8A9A7A]"}
  `;

    const navBackgroundClass = `
    w-full border-b flex items-center justify-between px-6 lg:px-16 py-4 z-50 sticky top-0 transition-all duration-300
    ${!atTop
            ? isScrolled
                ? "bg-white/95 backdrop-blur-md shadow-lg border-orange-100"
                : "bg-white/90 backdrop-blur-sm shadow-md border-orange-50"
            : "bg-white border-orange-100"
        }
  `;

    const hamburgerTop = {
        open: { rotate: 45, y: -1 },
        closed: { rotate: 0, y: -7 }
    };

    const hamburgerMiddle = {
        open: { opacity: 0 },
        closed: { opacity: 1 }
    };

    const hamburgerBottom = {
        open: { rotate: -45, y: -2 },
        closed: { rotate: 0, y: 7 }
    };

    return (
        <>
            <motion.nav
                initial={{ y: -100 }}
                animate={{ y: 0 }}
                transition={{ duration: 0.6 }}
                className={navBackgroundClass}
            >
                <motion.div
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5 }}
                    className="flex items-center space-x-3"
                >
                    <div className="w-12 h-12 bg-gray-200 rounded-full flex items-center justify-center">
                        <Image src="/icon.ico" alt="logo" width={100} height={100} />
                    </div>
                    {session ? (
                        ""
                    ) : (
                        <>
                            <span className="text-2xl font-bold text-gray-900 mr-2">Espoire</span>
                            <span className="hidden lg:block text-2xl font-bold text-gray-900">Consulting</span>
                        </>
                    )}
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 }}
                    className="hidden md:flex items-center space-x-8"
                >
                    <div className="hidden md:flex space-x-8">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={navLinkClass}
                            >
                                <motion.span
                                    whileHover={{ y: -2 }}
                                    className="relative"
                                >
                                    {link.label}
                                    <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-orange-500 transition-all duration-300 group-hover:w-full" />
                                </motion.span>
                            </Link>
                        ))}
                    </div>

                    {isLoggedIn && roleBasedLinks.length > 0 && (
                        <div className="hidden md:flex space-x-6 border-l border-gray-200 pl-6">
                            {roleBasedLinks.map((link) => (
                                <Link
                                    key={link.href}
                                    href={link.href}
                                    className="flex items-center space-x-2 text-[#8A9A7A] hover:text-gray-900 font-medium text-sm"
                                >
                                    {link.icon}
                                    <span>{link.label}</span>
                                </Link>
                            ))}
                        </div>
                    )}

                    {isLoggedIn ? (
                        <div className="relative" ref={userMenuRef}>
                            <motion.button
                                id="user-menu-button"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setUserMenuOpen(!userMenuOpen)}
                                className="flex items-center space-x-2 bg-[#8A9A7A] text-white px-4 py-2 rounded-full font-medium hover:bg-[#6B7A5A] transition-colors"
                            >
                                <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                                    <span className="text-xs font-semibold">
                                        {userData?.name?.charAt(0).toUpperCase()}
                                    </span>
                                </div>
                                <span>{userData?.name}</span>
                                <motion.div
                                    animate={{ rotate: userMenuOpen ? 180 : 0 }}
                                    transition={{ duration: 0.2 }}
                                >
                                    <ChevronDown className="w-4 h-4" />
                                </motion.div>
                            </motion.button>
                        </div>
                    ) : (
                        <div className="flex items-center space-x-4">
                            <Link
                                href="/auth/login"
                                className="text-[#8A9A7A] font-medium hover:text-gray-900 transition-colors"
                            >
                                Masuk
                            </Link>
                            <div className="relative">
                                <motion.button
                                    id="join-menu-button"
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={() => setJoinMenuOpen(!joinMenuOpen)}
                                    className="bg-[#8A9A7A] text-white px-6 py-2 rounded-full font-medium hover:bg-[#6B7A5A] hover:text-gray-900 transition-colors flex items-center space-x-2"
                                >
                                    <span>Daftar</span>
                                    <motion.div
                                        animate={{ rotate: joinMenuOpen ? 180 : 0 }}
                                        transition={{ duration: 0.2 }}
                                    >
                                        <ChevronDown className="w-4 h-4" />
                                    </motion.div>
                                </motion.button>
                            </div>
                        </div>
                    )}
                </motion.div>

                <div className="flex items-center space-x-4 md:hidden">
                    {isLoggedIn ? (
                        <motion.button
                            id="user-menu-button"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => setUserMenuOpen(!userMenuOpen)}
                            className="w-10 h-10 bg-[#8A9A7A] rounded-full flex items-center justify-center text-white font-semibold text-sm"
                        >
                            {userData?.name?.charAt(0).toUpperCase()}
                        </motion.button>
                    ) : (
                        <div className="flex space-x-2">
                            <Link
                                href="/auth/login"
                                className="px-3 py-2 text-[#8A9A7A] font-medium hover:text-gray-900 text-sm transition-colors"
                            >
                                Masuk
                            </Link>
                            <motion.button
                                id="join-menu-button"
                                whileHover={{ scale: 1.05 }}
                                whileTap={{ scale: 0.95 }}
                                onClick={() => setJoinMenuOpen(!joinMenuOpen)}
                                className="bg-[#8A9A7A] text-white px-4 py-2 rounded-full font-medium hover:bg-[#6B7A5A] text-sm transition-colors flex items-center space-x-1"
                            >
                                <span>Daftar</span>
                                <ChevronDown className={`w-3 h-3 transition-transform duration-200 ${joinMenuOpen ? 'rotate-180' : ''}`} />
                            </motion.button>
                        </div>
                    )}

                    <motion.button
                        id="hamburger-button"
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                        className="flex flex-col justify-center items-center w-8 h-8 relative"
                    >
                        <motion.span
                            variants={hamburgerTop}
                            animate={mobileMenuOpen ? "open" : "closed"}
                            className="absolute w-6 h-0.5 bg-gray-900 rounded-full"
                        />
                        <motion.span
                            variants={hamburgerMiddle}
                            animate={mobileMenuOpen ? "open" : "closed"}
                            className="absolute w-6 h-0.5 bg-gray-900 rounded-full"
                        />
                        <motion.span
                            variants={hamburgerBottom}
                            animate={mobileMenuOpen ? "open" : "closed"}
                            className="absolute w-6 h-0.5 bg-gray-900 rounded-full"
                        />
                    </motion.button>
                </div>
            </motion.nav>

            <AnimatePresence>
                {mobileMenuOpen && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            className="fixed inset-0 bg-black/20 backdrop-blur-sm z-40 md:hidden"
                            onClick={() => setMobileMenuOpen(false)}
                        />

                        <motion.div
                            ref={mobileMenuRef}
                            initial={{ opacity: 0, y: -100 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -100 }}
                            transition={{ type: "spring", damping: 25, stiffness: 300 }}
                            className="fixed top-18 left-0 right-0 bg-white/95 backdrop-blur-xl border-b border-orange-100 z-50 shadow-2xl md:hidden"
                        >
                            <div className="max-h-[70vh] overflow-y-auto">
                                <div className="p-4 space-y-2">
                                    {navLinks.map((link) => (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            className="block p-4 text-gray-900 font-medium rounded-lg hover:bg-orange-50 transition-all duration-200"
                                            onClick={() => setMobileMenuOpen(false)}
                                        >
                                            {link.label}
                                        </Link>
                                    ))}

                                    {isLoggedIn && roleBasedLinks.length > 0 && (
                                        <div className="border-t border-orange-100 pt-4 mt-4">
                                            <p className="px-4 py-2 text-xs font-semibold text-gray-900 uppercase tracking-wide">
                                                Dashboard {userData?.role}
                                            </p>
                                            {roleBasedLinks.map((link) => (
                                                <Link
                                                    key={link.href}
                                                    href={link.href}
                                                    className="flex items-center space-x-3 p-4 text-gray-900 font-medium rounded-lg hover:bg-orange-50 transition-all duration-200"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                >
                                                    {link.icon}
                                                    <span>{link.label}</span>
                                                </Link>
                                            ))}
                                        </div>
                                    )}

                                    <div className="border-t border-orange-100 pt-4 mt-4">
                                        {isLoggedIn ? (
                                            <>
                                                <button
                                                    onClick={handleProfile}
                                                    className="flex items-center space-x-3 w-full p-4 text-orange-700 font-medium rounded-lg hover:bg-orange-50 transition-all duration-200"
                                                >
                                                    <User className="w-5 h-5" />
                                                    <span>Profile</span>
                                                </button>
                                                <button
                                                    onClick={async () => {
                                                        await signOut({ callbackUrl: "/" });
                                                    }}
                                                    className="flex items-center space-x-3 w-full p-4 text-red-600 font-medium rounded-lg hover:bg-red-50 transition-all duration-200"
                                                >
                                                    <LogOut className="w-5 h-5" />
                                                    <span>Logout</span>
                                                </button>
                                            </>
                                        ) : (
                                            <>
                                                <Link
                                                    href="/auth/login"
                                                    className="flex items-center space-x-3 p-4 text-orange-700 font-medium rounded-lg hover:bg-orange-50 transition-all duration-200"
                                                    onClick={() => setMobileMenuOpen(false)}
                                                >
                                                    <User className="w-5 h-5" />
                                                    <span>Login</span>
                                                </Link>

                                                <div className="space-y-1">
                                                    <div className="px-4 py-2 text-xs font-semibold text-gray-500 uppercase tracking-wide">
                                                        Pilih Role Daftar
                                                    </div>
                                                    <Link
                                                        href="/auth/register?role=client"
                                                        className="flex items-center space-x-3 p-4 pl-8 text-orange-700 font-medium rounded-lg hover:bg-orange-50 transition-all duration-200"
                                                        onClick={() => setMobileMenuOpen(false)}
                                                    >
                                                        <UserPlus className="w-5 h-5" />
                                                        <span>Daftar sebagai Client</span>
                                                    </Link>
                                                    <Link
                                                        href="/auth/register?role=psikolog"
                                                        className="flex items-center space-x-3 p-4 pl-8 text-orange-700 font-medium rounded-lg hover:bg-orange-50 transition-all duration-200"
                                                        onClick={() => setMobileMenuOpen(false)}
                                                    >
                                                        <Briefcase className="w-5 h-5" />
                                                        <span>Daftar sebagai Psikolog</span>
                                                    </Link>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>

            <UserMenu />
            <JoinMenu />
        </>
    );
}