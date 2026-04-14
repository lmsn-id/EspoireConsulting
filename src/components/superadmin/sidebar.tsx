"use client";
import {
  LayoutDashboard,
  Settings,
  BookText,
  Users,
  Home,
  GraduationCap,
  Building2,
  LogOut,
  User,
  ScreenShare,
  ShieldCheck,
  Database,
  UserCheck2,
  icons,
  LibraryBigIcon,
  BookOpen,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { useSidebarStore } from "@/lib/tools";
import { signOut } from "next-auth/react";

export default function SidebarSuperAdmin() {
  const pathname = usePathname();
  const { isOpen, isCollapsed, closeMobile, checkScreenSize } =
    useSidebarStore();
  const [isClientMobile, setIsClientMobile] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);

  useEffect(() => {
    const checkMobile = () => {
      const isMobile = window.innerWidth < 768;
      setIsClientMobile(isMobile);
      checkScreenSize();
    };

    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    if (isClientMobile && isCollapsed) {
      useSidebarStore.setState({ isOpen: true, isCollapsed: false });
    }
  }, [isClientMobile, isCollapsed]);

  const AppsItem = [
    {
      Icon: Home,
      name: "Dashboard",
      href: `${pathname.split("/").slice(0, 2).join("/")}`,
    },
    {
      Icon: User,
      name: "Account",
      dropdown: [
        {
          Icon: User,
          name: "User",
          href: `${pathname.split("/").slice(0, 2).join("/")}/account/user`,
        },
        {
          Icon: GraduationCap,
          name: "Psikolog",
          href: `${pathname.split("/").slice(0, 2).join("/")}/account/psikolog`,
        },
      ],
    },
    {
      Icon: LibraryBigIcon,
      name: "Psikotes",
      dropdown: [
        {
          Icon: BookOpen,
          name: "Tes Minat Bakat",
          href: `${pathname.split("/").slice(0, 2).join("/")}/psikotes/minat-bakat`
        },
        {
          Icon: BookOpen,
          name: "Tes Inteligensi",
          href: `${pathname.split("/").slice(0, 2).join("/")}/psikotes/struktur-intelligenz`
        },
        {
          Icon: BookOpen,
          name: "Tes Kepribadian",
          href: `${pathname.split("/").slice(0, 2).join("/")}/psikotes/papi-kostick`
        },
        {
          Icon: BookOpen,
          name: "Tes Kesehatan Mental",
          href: `${pathname.split("/").slice(0, 2).join("/")}/psikotes/woodworth-questioner `
        }
      ]
    },
    {
      Icon: Database,
      name: "Data Management",
      dropdown: [
        {
          Icon: User,
          name: "User",
          href: `${pathname.split("/").slice(0, 2).join("/")}/data-management/user`,
        },
        {
          Icon: GraduationCap,
          name: "Psikolog",
          href: `${pathname
            .split("/")
            .slice(0, 2)
            .join("/")}/data-management/psikolog`,
        },
        {
          Icon: UserCheck2,
          name: "Registration Psikolog",
          href: `${pathname
            .split("/")
            .slice(0, 2)
            .join("/")}/data-management/registration`,
        },
      ],
    },
    {
      Icon: LayoutDashboard,
      name: "CMS",
      dropdown: [
        {
          Icon: LayoutDashboard,
          name: "Home",
          href: `${pathname.split("/").slice(0, 2).join("/")}/cms/home`,
        },
        {
          Icon: LayoutDashboard,
          name: "Footer",
          href: `${pathname.split("/").slice(0, 2).join("/")}/cms/footer`,
        },
      ],
    },
  ];

  const toggleDropdown = (name: string) => {
    setActiveDropdown(activeDropdown === name ? null : name);
  };

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 md:hidden"
          onClick={closeMobile}
        />
      )}
      <aside
        className={`h-screen flex flex-col fixed md:relative z-50 transition-all duration-300 ease-in-out
                    ${isOpen
            ? "translate-x-0 bg-white"
            : "-translate-x-full md:translate-x-0"
          }
                    ${isCollapsed ? "w-20" : "w-64"} shadow-lg md:shadow-none`}
      >
        <div className="p-5 shrink-0">
          <Link
            href="/"
            className={`flex items-center justify-center space-x-3 my-5 ${isCollapsed ? "flex-col space-x-0 space-y-2" : ""
              }`}
          >
            <div className="w-10 h-10 rounded-full bg-[#fd7903] flex items-center justify-center text-white font-bold">
              SA
            </div>
            {!isCollapsed && (
              <p className={`text-xl font-bold text-[#fd7903]`}>Superadmin</p>
            )}
          </Link>
          <hr className="border-gray-200" />
        </div>

        <section className="flex-1 overflow-y-auto overflow-x-hidden p-5 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-transparent hover:scrollbar-thumb-[#fd7903] transition-all duration-300">
          <div className={`${isCollapsed ? "w-8" : "w-52"} space-y-1`}>
            {!isCollapsed && (
              <h1 className={`mb-3 font-bold text-sm ml-2 text-gray-400 `}>
                MENU UTAMA
              </h1>
            )}

            {AppsItem.map((item, index) => {
              const basePath = pathname.split("/").slice(0, 2).join("/");
              const isActive =
                item.href &&
                (item.name === "Dashboard"
                  ? pathname === basePath
                  : pathname.startsWith(item.href));

              const isDropdownOpen = activeDropdown === item.name;

              return (
                <div key={index}>
                  <div
                    className={`mb-1 py-2 rounded-lg group ${!isCollapsed &&
                      (isActive
                        ? "bg-[#fd7903]/10 p-2"
                        : "hover:bg-[#fd7903]/10 p-2")
                      }`}
                  >
                    {item.dropdown ? (
                      <div
                        className="flex items-center cursor-pointer"
                        onClick={() => toggleDropdown(item.name)}
                      >
                        <div className="p-2 rounded-md bg-[#004466]/10 text-[#004466] group-hover:bg-[#fd7903] group-hover:text-white">
                          <item.Icon size={isCollapsed ? 20 : 16} />
                        </div>
                        {!isCollapsed && (
                          <span className="ml-3 text-sm font-medium text-gray-700 group-hover:text-[#fd7903]">
                            {item.name}
                          </span>
                        )}
                      </div>
                    ) : (
                      <Link
                        href={item.href || "#"}
                        className="flex items-center"
                      >
                        <div
                          className={`p-2 rounded-md transition-colors ${isActive
                            ? "bg-[#fd7903] text-white"
                            : "bg-[#004466]/10 text-[#004466] group-hover:bg-[#fd7903] group-hover:text-white"
                            }`}
                        >
                          <item.Icon size={isCollapsed ? 20 : 16} />
                        </div>
                        {!isCollapsed && (
                          <span
                            className={`ml-3 text-sm font-medium  ${isActive
                              ? "text-[#fd7903]"
                              : "text-gray-700 group-hover:text-[#fd7903]"
                              }`}
                          >
                            {item.name}
                          </span>
                        )}
                      </Link>
                    )}
                  </div>

                  {item.dropdown && isDropdownOpen && !isCollapsed && (
                    <div className="ml-8 space-y-1">
                      {item.dropdown.map((subItem, subIndex) => {
                        const subActive = pathname.startsWith(subItem.href);
                        return (
                          <Link
                            key={subIndex}
                            href={subItem.href}
                            onClick={() => setActiveDropdown(null)}
                          >
                            <div
                              className={`flex items-center py-3 px-2 rounded-md ${subActive
                                ? "bg-[#fd7903]/10 text-[#fd7903]"
                                : "hover:bg-[#fd7903]/10 text-gray-600"
                                }`}
                            >
                              <subItem.Icon size={14} />
                              <span className="ml-2 text-xs">
                                {subItem.name}
                              </span>
                            </div>
                          </Link>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        <div className="p-4 border-t">
          <div
            className={`flex items-center ${isCollapsed ? "justify-center" : "justify-between"
              }`}
          >
            {!isCollapsed && (
              <div className="text-xs text-gray-500">
                <p>Superadmin</p>
                <p>Logout</p>
              </div>
            )}
            <button
              onClick={async () => {
                await signOut({ callbackUrl: "/auth/login" });
              }}
              className="h-8 w-8 rounded-full bg-[#004466] hover:bg-[#fd7903] cursor-pointer flex items-center justify-center text-white"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
