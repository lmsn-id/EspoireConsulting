"use client";
import Image from "next/image";
import { usePathname } from "next/navigation";
export default function Footer() {
    const pathname = usePathname();
    const hiddenRoutes = ["/superadmin", "/admin", "/psikolog", "/auth", "/404", "/psikotes", "/dashboard"];
    if (hiddenRoutes.some((route) => pathname?.startsWith(route))) {
        return null;
    }
    return (
        <footer className="bg-gray-800 text-white pt-12 pb-6 px-6">
            <div className="container mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
                    <div>
                        <div className="flex items-center mb-4">
                            <div className="w-10 h-10 bg-gray-200 rounded-full mr-3">
                                <Image src="/icon.ico" alt="logo" width={100} height={100} />
                            </div>
                            <span className="text-2xl font-bold">Espoire</span>
                        </div>
                        <p className="text-gray-400">
                            Platform konsultasi psikologi terpercaya dengan psikolog berpengalaman dan bersertifikat.
                        </p>
                    </div>

                    <div>
                        <h3 className="text-lg font-bold mb-4">Layanan</h3>
                        <ul className="space-y-2 text-gray-400">
                            <li><a href="#" className="hover:text-orange-400 transition-colors">Konsultasi Psikolog</a></li>
                            <li><a href="#" className="hover:text-orange-400 transition-colors">Tes Psikologi</a></li>
                            <li><a href="#" className="hover:text-orange-400 transition-colors">Konseling Online</a></li>
                            <li><a href="#" className="hover:text-orange-400 transition-colors">Workshop & Webinar</a></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-lg font-bold mb-4">Perusahaan</h3>
                        <ul className="space-y-2 text-gray-400">
                            <li><a href="#" className="hover:text-orange-400 transition-colors">Tentang Kami</a></li>
                            <li><a href="#" className="hover:text-orange-400 transition-colors">Karir</a></li>
                            <li><a href="#" className="hover:text-orange-400 transition-colors">Blog</a></li>
                            <li><a href="#" className="hover:text-orange-400 transition-colors">Kebijakan Privasi</a></li>
                        </ul>
                    </div>

                    <div>
                        <h3 className="text-lg font-bold mb-4">Kontak</h3>
                        <ul className="space-y-2 text-gray-400">
                            <li className="flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                                </svg>
                                <span>Jakarta, Indonesia</span>
                            </li>
                            <li className="flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                                </svg>
                                <span>+62 898-7631-016</span>
                            </li>
                            <li className="flex items-center">
                                <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                                </svg>
                                <span>Espoire.consultant@gmail.com</span>
                            </li>
                        </ul>
                    </div>
                </div>

                <div className="border-t border-gray-700 mt-8 pt-8 text-center text-gray-400">
                    <p>&copy; {new Date().getFullYear()} Espoire Consulting. All rights reserved.</p>
                </div>
            </div>
        </footer>
    )
}